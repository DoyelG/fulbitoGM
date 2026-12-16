import { getFirestore, Timestamp, type QueryDocumentSnapshot } from 'firebase-admin/firestore'
import { onSchedule } from 'firebase-functions/v2/scheduler'

import { collectDeviceRefs, sendPush } from './push'

const MINUTE_IN_MS = 60 * 1000
// The job runs every 5 minutes, so the window is wider than the period to tolerate delayed runs without skipping a match.
const WINDOW_START_IN_MS = 55 * MINUTE_IN_MS
const WINDOW_END_IN_MS = 65 * MINUTE_IN_MS
// The apps save the picked hour as if it were UTC, so a 13:00 match is stored as 13:00Z. Shifting the window by the
// league's UTC offset (Argentina, no DST) turns it back into the real instant.
const MATCH_UTC_OFFSET_IN_MS = -3 * 60 * MINUTE_IN_MS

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
  const date = match.date as Timestamp
  const tournamentId = String(match.tournamentId)
  const db = getFirestore()

  // Claim the reminder for this exact date first, so a retry or a rescheduled match never notifies twice.
  const claimed = await db.runTransaction(async (transaction) => {
    const fresh = await transaction.get(matchDoc.ref)
    const sentFor = fresh.data()?.reminderSentFor as Timestamp | undefined
    if (sentFor?.toMillis() === date.toMillis()) return false
    transaction.update(matchDoc.ref, { reminderSentFor: date })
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

export const notifyMatchReminder = onSchedule('every 5 minutes', async () => {
  const now = Date.now()
  const windowStart = now + WINDOW_START_IN_MS + MATCH_UTC_OFFSET_IN_MS
  const windowEnd = now + WINDOW_END_IN_MS + MATCH_UTC_OFFSET_IN_MS
  const snapshot = await getFirestore()
    .collection('matches')
    .where('date', '>=', Timestamp.fromMillis(windowStart))
    .where('date', '<=', Timestamp.fromMillis(windowEnd))
    .get()

  const dueMatches = snapshot.docs.filter((doc) => {
    const { status, hasTime } = doc.data()
    return status !== 'draft' && hasTime === true
  })
  await Promise.all(dueMatches.map((doc) => remindMatch(doc)))
})
