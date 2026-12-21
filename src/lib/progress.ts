import type { Goal } from '../types'
import { daysBetween, parseISODate } from './dates'

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/**
 * Progress through a time window, 0–100.
 * (now − start) / (target − start), clamped.
 * A zero-length (or inverted) range has no "in between": it is 0 until the
 * target moment arrives and 100 from then on.
 */
export function progressPercent(startMs: number, targetMs: number, nowMs: number): number {
  if (![startMs, targetMs, nowMs].every(Number.isFinite)) return 0
  const span = targetMs - startMs
  if (span <= 0) return nowMs >= targetMs ? 100 : 0
  return clamp(((nowMs - startMs) / span) * 100, 0, 100)
}

export const goalStartDate = (goal: Goal) => goal.startDate ?? goal.createdAt.slice(0, 10)

export function goalProgress(goal: Goal, now: Date = new Date()): number {
  return progressPercent(
    parseISODate(goalStartDate(goal)).getTime(),
    parseISODate(goal.targetDate).getTime(),
    now.getTime(),
  )
}

/** Calendar days until the target date; 0 = today, negative = passed. */
export function daysToGo(goal: Goal, now: Date = new Date()): number {
  return daysBetween(now, parseISODate(goal.targetDate))
}

export const isPassed = (goal: Goal, now: Date = new Date()) => daysToGo(goal, now) < 0

/** Human countdown text, e.g. "42 days to go", "Summit day is today", "Summit day passed". */
export function countdownLabel(goal: Goal, now: Date = new Date()): string {
  const d = daysToGo(goal, now)
  if (d < 0) return 'Summit day passed'
  if (d === 0) return 'Summit day is today'
  return `${d} ${d === 1 ? 'day' : 'days'} to go`
}

/** Text equivalent of the progress bar. */
export function progressSentence(goal: Goal, now: Date = new Date()): string {
  const pct = Math.round(goalProgress(goal, now))
  return isPassed(goal, now) ? 'Summit day passed' : `${pct}% of the way to your goal`
}
