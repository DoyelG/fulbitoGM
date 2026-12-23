import { getFirestore, Timestamp, type QueryDocumentSnapshot } from 'firebase-admin/firestore'
import { onSchedule } from 'firebase-functions/v2/scheduler'

import { isDueForReminder, matchStartMillis, reminderQueryRange } from './match-start'
import { collectDeviceRefs, sendPush } from './push'

function reminderBody(match: FirebaseFirestore.DocumentData): string {
  const title = typeof match.name === 'string' && match.name ? match.name : 'Tu partido'
  const place = match.location?.name
  return typeof place === 'string' && place ? `${title} · ${place}` : title
}

function mapsUrl(match: FirebaseFirestore.DocumentData): string | null {
  const { name, street } = match.location ?? {}
  const query = [name, street].filter((part): part is string => typeof part === 'string' && part !== '').join(', ')
  return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : null
}

async function remindMatch(matchDoc: QueryDocumentSnapshot): Promise<void> {
  const match = matchDoc.data()
  const tournamentId = String(match.tournamentId)
  const db = getFirestore()

  // Claim the reminder for this exact real start first, so a retry never notifies twice, while a new date, hour or
  // offset still gets one reminder. The start is read from the fresh doc so an edit since the query is honoured.
  const claimed = await db.runTransaction(async (transaction) => {
    const fresh = (await transaction.get(matchDoc.ref)).data()
    if (!(fresh?.date instanceof Timestamp)) return false
    const realStart = matchStartMillis(fresh.date.toMillis(), fresh.utcOffsetMinutes)
    const sentFor = fresh.reminderSentFor as Timestamp | undefined
    if (sentFor?.toMillis() === realStart) return false
    transaction.update(matchDoc.ref, { reminderSentFor: Timestamp.fromMillis(realStart) })
    return true
  })
  if (!claimed) return

  const matchPlayersSnap = await db
    .collection('matchPlayers')
    .where('tournamentId', '==', tournamentId)
    .where('matchId', '==', matchDoc.id)
    .get()
  const playerIds = [...new Set(matchPlayersSnap.docs.map((doc) => String(doc.data().playerId)))]
  if (playerIds.length === 0) return

  const linkSnaps = await Promise.all(
    playerIds.map((playerId) => db.doc(`tournaments/${tournamentId}/playerLinks/${playerId}`).get()),
  )
  const uids = [...new Set(linkSnaps.flatMap((snap) => (snap.exists ? [String(snap.data()?.uid)] : [])))]
  if (uids.length === 0) return

  const url = mapsUrl(match)
  const deviceRefs = await collectDeviceRefs(uids)
  await sendPush(deviceRefs, {
    title: 'Tu partido empieza en 1 hora',
    body: reminderBody(match),
    data: { type: 'match-reminder', tournamentId, matchId: matchDoc.id, ...(url ? { url } : {}) },
    collapseKey: `match-${matchDoc.id}`,
  })
}

export const notifyMatchReminder = onSchedule('every 10 minutes', async () => {
  const now = Date.now()
  const { start, end } = reminderQueryRange(now)
  const snapshot = await getFirestore()
    .collection('matches')
    .where('date', '>=', Timestamp.fromMillis(start))
    .where('date', '<=', Timestamp.fromMillis(end))
    .get()

  const dueMatches = snapshot.docs.filter((doc) => {
    const { status, hasTime, date, utcOffsetMinutes } = doc.data()
    if (status === 'draft' || hasTime !== true || !(date instanceof Timestamp)) return false
    return isDueForReminder(matchStartMillis(date.toMillis(), utcOffsetMinutes), now)
  })
  await Promise.all(dueMatches.map((doc) => remindMatch(doc)))
})
