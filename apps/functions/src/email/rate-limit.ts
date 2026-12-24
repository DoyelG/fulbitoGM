import { getFirestore } from 'firebase-admin/firestore'
import { HttpsError } from 'firebase-functions/https'
import { createHash } from 'node:crypto'

export type RateLimit = { windowSeconds: number; max: number }

export const LIMITS = {
  emailCooldown: { windowSeconds: 60, max: 1 },
  emailHourly: { windowSeconds: 3600, max: 5 },
}

const COLLECTION = 'emailRateLimits'
const MS_PER_SECOND = 1000
const SECONDS_PER_MINUTE = 60

function hashKey(key: string): string {
  return createHash('sha256').update(key).digest('hex')
}

function withUnit(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? '' : 's'}`
}

function friendlyWaitMessage(waitSeconds: number, blockedByCooldown: boolean): string {
  if (blockedByCooldown) {
    return `Ya pediste un correo hace un momento. Esperá ${withUnit(waitSeconds, 'segundo')} y probá de nuevo.`
  }
  const minutes = Math.ceil(waitSeconds / SECONDS_PER_MINUTE)
  return `Pediste varios correos seguidos. Probá de nuevo en ${withUnit(minutes, 'minuto')}.`
}

function readSendTimes(storedValue: unknown): number[] {
  if (!Array.isArray(storedValue)) return []
  return storedValue.filter((item): item is number => typeof item === 'number')
}

function msUntilAllowed(limit: RateLimit, sendTimes: number[], now: number): number {
  const windowMs = limit.windowSeconds * MS_PER_SECOND
  const sendsInWindow = sendTimes.filter((time) => now - time < windowMs).sort((a, b) => a - b)

  const sendsToExpire = sendsInWindow.length - limit.max + 1
  if (sendsToExpire <= 0) return 0

  const lastSendToExpire = sendsInWindow[sendsToExpire - 1]
  return lastSendToExpire + windowMs - now
}

export async function checkAndRecordSend(key: string, limits: RateLimit[]): Promise<void> {
  const db = getFirestore()
  const ref = db.collection(COLLECTION).doc(hashKey(key))
  const longestWindowMs = Math.max(...limits.map((limit) => limit.windowSeconds)) * MS_PER_SECOND

  await db.runTransaction(async (transaction) => {
    const now = Date.now()
    const snapshot = await transaction.get(ref)
    const recentSends = readSendTimes(snapshot.data()?.sentAt).filter((time) => now - time < longestWindowMs)

    const waits = limits.map((limit) => ({ limit, waitMs: msUntilAllowed(limit, recentSends, now) }))
    const longest = waits.reduce((current, candidate) => (candidate.waitMs > current.waitMs ? candidate : current))
    if (longest.waitMs > 0) {
      const retryAfterSeconds = Math.ceil(longest.waitMs / MS_PER_SECOND)
      const blockedByCooldown = longest.limit.windowSeconds <= SECONDS_PER_MINUTE
      throw new HttpsError('resource-exhausted', friendlyWaitMessage(retryAfterSeconds, blockedByCooldown), {
        retryAfterSeconds,
        blockedByCooldown,
      })
    }

    transaction.set(ref, { sentAt: [...recentSends, now] })
  })
}
