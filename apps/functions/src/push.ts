import { DocumentReference, getFirestore } from 'firebase-admin/firestore'
import { getMessaging } from 'firebase-admin/messaging'

export const MATCHES_CHANNEL_ID = 'matches'
const MULTICAST_LIMIT = 500
const INVALID_TOKEN_CODES = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
])

export type PushMessage = {
  title: string
  body: string
  data: Record<string, string>
  collapseKey: string
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let index = 0; index < items.length; index += size) chunks.push(items.slice(index, index + size))
  return chunks
}

// The same phone can stay registered under several users if a sign-out failed to remove its token.
export async function collectDeviceRefs(
  uids: string[],
  excludedTokens: Set<string> = new Set(),
): Promise<Map<string, DocumentReference[]>> {
  const db = getFirestore()
  const deviceSnaps = await Promise.all(uids.map((uid) => db.collection(`users/${uid}/devices`).get()))
  const refsByToken = new Map<string, DocumentReference[]>()
  for (const device of deviceSnaps.flatMap((snap) => snap.docs)) {
    if (excludedTokens.has(device.id)) continue
    refsByToken.set(device.id, [...(refsByToken.get(device.id) ?? []), device.ref])
  }
  return refsByToken
}

export async function sendPush(refsByToken: Map<string, DocumentReference[]>, message: PushMessage): Promise<void> {
  const tokens = [...refsByToken.keys()]
  if (tokens.length === 0) return
  const messaging = getMessaging()

  const responses = await Promise.all(
    chunk(tokens, MULTICAST_LIMIT).map(async (batch) => {
      const { responses: results } = await messaging.sendEachForMulticast({
        tokens: batch,
        notification: { title: message.title, body: message.body },
        data: message.data,
        android: { notification: { channelId: MATCHES_CHANNEL_ID, tag: message.collapseKey } },
        apns: { payload: { aps: { sound: 'default', threadId: message.collapseKey } } },
      })
      return results.map((result, index) => ({ token: batch[index], result }))
    }),
  )

  const staleRefs = responses
    .flat()
    .filter(({ result }) => !result.success && result.error && INVALID_TOKEN_CODES.has(result.error.code))
    .flatMap(({ token }) => refsByToken.get(token) ?? [])
  await Promise.all(staleRefs.map((ref) => ref.delete()))
}
