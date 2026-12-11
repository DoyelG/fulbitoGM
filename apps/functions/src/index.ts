import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { onDocumentCreated } from 'firebase-functions/v2/firestore'

import { collectDeviceRefs, sendPush } from './push'

initializeApp()

export { notifyMatchReminder } from './notify-match-reminder'

const BODY_MAX_LENGTH = 140

function truncate(text: string): string {
  const characters = Array.from(text)
  return characters.length > BODY_MAX_LENGTH ? `${characters.slice(0, BODY_MAX_LENGTH - 1).join('')}…` : text
}

export const notifyTournamentComment = onDocumentCreated(
  'tournaments/{tournamentId}/comments/{commentId}',
  async (event) => {
    const comment = event.data?.data()
    if (!comment) return

    const { tournamentId } = event.params
    const authorUid = String(comment.authorUid)
    const db = getFirestore()

    const [tournamentSnap, membersSnap, authorDevicesSnap] = await Promise.all([
      db.doc(`tournaments/${tournamentId}`).get(),
      db.collection(`tournaments/${tournamentId}/members`).get(),
      db.collection(`users/${authorUid}/devices`).get(),
    ])

    const recipientUids = membersSnap.docs.map((member) => member.id).filter((uid) => uid !== authorUid)
    if (recipientUids.length === 0) return

    const authorTokens = new Set(authorDevicesSnap.docs.map((device) => device.id))
    const refsByToken = await collectDeviceRefs(recipientUids, authorTokens)

    await sendPush(refsByToken, {
      title: String(tournamentSnap.data()?.name ?? 'Mensajes'),
      body: truncate(`${String(comment.authorName)}: ${String(comment.text)}`),
      data: { type: 'chat', tournamentId },
      collapseKey: tournamentId,
    })
  },
)

export { sendPasswordReset, sendVerificationEmail } from './auth-emails'
