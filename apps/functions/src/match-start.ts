const MINUTE_IN_MS = 60 * 1000
// Same sign as Date#getTimezoneOffset: minutes behind UTC, so UTC-3 is 180. Matches saved before the offset existed,
// or by older app versions, were all saved in Argentina.
const FALLBACK_UTC_OFFSET_MINUTES = 180
// getTimezoneOffset spans UTC+14 (-840) to UTC-12 (720).
const MIN_UTC_OFFSET_MINUTES = -840
const MAX_UTC_OFFSET_MINUTES = 720
// The job runs every 10 minutes, so the window is wider than the period to tolerate delayed runs without skipping a match.
export const REMINDER_WINDOW_START_IN_MS = 50 * MINUTE_IN_MS
export const REMINDER_WINDOW_END_IN_MS = 70 * MINUTE_IN_MS

// The offset comes from clients, so anything that isn't a plausible whole-minute offset falls back instead of
// shifting the reminder to a nonsense time.
function resolveUtcOffsetMinutes(utcOffsetMinutes: unknown): number {
  if (
    typeof utcOffsetMinutes === 'number' &&
    Number.isInteger(utcOffsetMinutes) &&
    utcOffsetMinutes >= MIN_UTC_OFFSET_MINUTES &&
    utcOffsetMinutes <= MAX_UTC_OFFSET_MINUTES
  ) {
    return utcOffsetMinutes
  }
  return FALLBACK_UTC_OFFSET_MINUTES
}

// The apps save the picked hour as if it were UTC (a 13:00 match is stored as 13:00Z), so the real start is that
// wall-clock value shifted by the saving device's offset.
export function matchStartMillis(dateMillis: number, utcOffsetMinutes: unknown): number {
  return dateMillis + resolveUtcOffsetMinutes(utcOffsetMinutes) * MINUTE_IN_MS
}

// Bounds on the stored `date` wide enough to include every match whose real start can be due now, whatever its offset.
export function reminderQueryRange(nowMillis: number): { start: number; end: number } {
  return {
    start: nowMillis + REMINDER_WINDOW_START_IN_MS - MAX_UTC_OFFSET_MINUTES * MINUTE_IN_MS,
    end: nowMillis + REMINDER_WINDOW_END_IN_MS - MIN_UTC_OFFSET_MINUTES * MINUTE_IN_MS,
  }
}

export function isDueForReminder(realStartMillis: number, nowMillis: number): boolean {
  return (
    realStartMillis >= nowMillis + REMINDER_WINDOW_START_IN_MS &&
    realStartMillis <= nowMillis + REMINDER_WINDOW_END_IN_MS
  )
}
