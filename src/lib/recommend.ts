/**
 * "Next workout" recommendation. Pure: no UI, storage or clock access.
 *
 * ALL TUNABLE NUMBERS LIVE IN THE CONSTANTS BELOW.
 * Rules (applied to the most recent session for the chosen equipment):
 *  - no history        → baseline
 *  - Easy              → one step up, alternating +minutes / +level (see lastStep)
 *  - Right             → repeat; if the last two were Right, +2 minutes
 *  - Hard              → repeat; if the last two were Hard, drop one level (or 5 min)
 *  - never below the baseline; durations round to the nearest 5 (except the +2 step)
 */
import type { Activity, Effort, Equipment } from '../types'
import { EQUIPMENT_LABELS, INTENSITY_LABEL, hasIntensity } from './equipment'

export interface Baseline {
  duration: number
  intensity?: number
  distanceKm?: number
}

export const BASELINES: Record<Equipment, Baseline> = {
  stairmaster: { duration: 20, intensity: 3 },
  treadmill: { duration: 20, intensity: 1 },
  run: { duration: 20, distanceKm: 3 },
  hike: { duration: 60, distanceKm: 3 },
  strength: { duration: 20 },
  other: { duration: 20 },
}

export const EASY_MINUTES_STEP = 5
export const EASY_LEVEL_STEP = 1
export const EASY_RUN_DISTANCE_STEP_KM = 0.5
export const RIGHT_STREAK_BONUS_MIN = 2
export const HARD_STREAK_MINUTES_DROP = 5
export const HARD_STREAK_LEVEL_DROP = 1
export const ROUND_TO_MIN = 5

export interface Recommendation {
  equipment: Equipment
  duration: number
  intensity?: number
  distanceKm?: number
  reason: string
  isBaseline: boolean
}

type Session = Pick<Activity, 'equipment' | 'date' | 'durationMin' | 'intensity' | 'distanceKm' | 'effort'>

const roundMin = (n: number) => Math.round(n / ROUND_TO_MIN) * ROUND_TO_MIN
const round1 = (n: number) => Math.round(n * 10) / 10

/** Newest first. Same-day sessions keep later-in-array first (later logged = newer). */
function history(activities: Session[], equipment: Equipment): Session[] {
  return activities
    .map((a, i) => ({ a, i }))
    .filter(({ a }) => a.equipment === equipment)
    .sort((x, y) => y.a.date.localeCompare(x.a.date) || y.i - x.i)
    .map(({ a }) => a)
}

/**
 * Which kind of increase most recently happened? Walks back through the history
 * to the latest pair of consecutive sessions where something went up.
 * More minutes → 'minutes'; a higher level with the same/less time → 'level'.
 */
function lastStep(sessions: Session[]): 'minutes' | 'level' | null {
  for (let i = 0; i < sessions.length - 1; i++) {
    const cur = sessions[i]
    const prev = sessions[i + 1]
    const durUp = (cur.durationMin ?? 0) > (prev.durationMin ?? 0)
    const lvlUp = cur.intensity != null && prev.intensity != null && cur.intensity > prev.intensity
    if (durUp) return 'minutes'
    if (lvlUp) return 'level'
  }
  return null
}

export function recommendNext(activities: Session[], equipment: Equipment): Recommendation {
  const base = BASELINES[equipment]
  const label = EQUIPMENT_LABELS[equipment]
  const sessions = history(activities, equipment)
  const last = sessions[0]

  if (!last) {
    return {
      equipment,
      duration: base.duration,
      intensity: base.intensity,
      distanceKm: base.distanceKm,
      reason: `Starting point for your first ${label} session.`,
      isBaseline: true,
    }
  }

  const prev: Effort | undefined = sessions[1]?.effort
  const lastDuration = last.durationMin ?? base.duration
  let duration = roundMin(lastDuration)
  let intensity = last.intensity
  let distanceKm = last.distanceKm
  let reason: string

  if (last.effort === 'easy') {
    reason = "Last one felt easy, so we're adding a little."
    if (hasIntensity(equipment) && intensity != null) {
      // Alternate: if the last increase was minutes, add a level now, and vice versa.
      if (lastStep(sessions) === 'minutes') intensity += EASY_LEVEL_STEP
      else duration += EASY_MINUTES_STEP
    } else if (equipment === 'run' && distanceKm != null) {
      distanceKm = round1(distanceKm + EASY_RUN_DISTANCE_STEP_KM)
    } else {
      duration += EASY_MINUTES_STEP
    }
  } else if (last.effort === 'right') {
    if (prev === 'right') {
      // Deliberately not rounded: +2 min on the logged duration so it can keep climbing.
      duration = lastDuration + RIGHT_STREAK_BONUS_MIN
      reason = "Last one felt right, so we're adding 2 minutes."
    } else {
      reason = 'Last one felt right, so keep building on it.'
    }
  } else if (prev === 'hard') {
    reason = "Two hard ones in a row, so we're easing back a little."
    if (intensity != null) intensity -= HARD_STREAK_LEVEL_DROP
    else duration -= HARD_STREAK_MINUTES_DROP
  } else {
    reason = "Last one felt hard, so we're repeating it."
  }

  // Never go below the baseline.
  duration = Math.max(base.duration, duration)
  if (intensity != null && base.intensity != null) intensity = Math.max(base.intensity, intensity)
  if (distanceKm != null && base.distanceKm != null) distanceKm = Math.max(base.distanceKm, distanceKm)

  return { equipment, duration, intensity, distanceKm, reason, isBaseline: false }
}

/** e.g. "45 min at level 5" or "20 min · 3 km". */
export function describePlan(r: Pick<Recommendation, 'equipment' | 'duration' | 'intensity' | 'distanceKm'>): string {
  let s = `${r.duration} min`
  const label = INTENSITY_LABEL[r.equipment]
  if (r.intensity != null && label) s += ` at ${label.toLowerCase()} ${r.intensity}`
  if (r.distanceKm != null) s += ` · ${round1(r.distanceKm)} km`
  return s
}
