import { describe, expect, it } from 'vitest'
import type { Activity, Effort, Equipment } from '../types'
import { BASELINES, describePlan, recommendNext } from './recommend'

let n = 0
/** Build a session; `day` orders sessions (higher = newer). */
const s = (
  equipment: Equipment,
  day: number,
  durationMin: number,
  effort: Effort,
  extra: Partial<Activity> = {},
): Activity => ({
  id: `t${n++}`,
  equipment,
  date: `2027-01-${String(day).padStart(2, '0')}`,
  durationMin,
  effort,
  ...extra,
})
const stair = (day: number, min: number, level: number, effort: Effort) =>
  s('stairmaster', day, min, effort, { intensity: level })

describe('baselines (no history)', () => {
  const cases: [Equipment, number, number | undefined, number | undefined][] = [
    ['stairmaster', 20, 3, undefined],
    ['treadmill', 20, 1, undefined],
    ['run', 20, undefined, 3],
    ['hike', 60, undefined, 3],
    ['strength', 20, undefined, undefined],
    ['other', 20, undefined, undefined],
  ]
  it.each(cases)('%s', (eq, duration, intensity, distanceKm) => {
    const r = recommendNext([], eq)
    expect(r).toMatchObject({ equipment: eq, duration, intensity, distanceKm, isBaseline: true })
    expect(r.reason).toMatch(/^Starting point for your first .+ session\.$/)
  })
  it('ignores history of other equipment', () => {
    expect(recommendNext([s('run', 1, 40, 'easy')], 'stairmaster').isBaseline).toBe(true)
  })
  it('names the equipment in the reason', () => {
    expect(recommendNext([], 'stairmaster').reason).toBe('Starting point for your first Stairmaster session.')
  })
})

describe('Easy', () => {
  it('first easy step adds 5 minutes', () => {
    const r = recommendNext([stair(1, 30, 4, 'easy')], 'stairmaster')
    expect(r).toMatchObject({ duration: 35, intensity: 4, isBaseline: false })
    expect(r.reason).toBe("Last one felt easy, so we're adding a little.")
  })
  it('alternates: after a minutes step comes a level step', () => {
    const r = recommendNext(
      [stair(1, 30, 5, 'right'), stair(2, 35, 5, 'right'), stair(3, 40, 5, 'easy')],
      'stairmaster',
    )
    expect(r).toMatchObject({ duration: 40, intensity: 6 }) // the required example
  })
  it('alternates: after a level step comes a minutes step', () => {
    const r = recommendNext([stair(1, 40, 4, 'easy'), stair(2, 40, 5, 'easy')], 'stairmaster')
    expect(r).toMatchObject({ duration: 45, intensity: 5 })
  })
  it('works on the treadmill (incline)', () => {
    const r = recommendNext([s('treadmill', 1, 30, 'easy', { intensity: 2 }), s('treadmill', 2, 35, 'easy', { intensity: 2 })], 'treadmill')
    expect(r).toMatchObject({ duration: 35, intensity: 3 })
  })
  it('equipment without intensity always adds 5 minutes', () => {
    expect(recommendNext([s('hike', 1, 60, 'easy', { distanceKm: 5 })], 'hike')).toMatchObject({ duration: 65, distanceKm: 5 })
    expect(recommendNext([s('strength', 1, 30, 'easy')], 'strength').duration).toBe(35)
    expect(recommendNext([s('strength', 1, 30, 'easy'), s('strength', 2, 35, 'easy')], 'strength').duration).toBe(40)
  })
  it('run with a distance adds 0.5 km instead of time', () => {
    expect(recommendNext([s('run', 1, 30, 'easy', { distanceKm: 5 })], 'run')).toMatchObject({ duration: 30, distanceKm: 5.5 })
  })
  it('run without a distance adds 5 minutes', () => {
    expect(recommendNext([s('run', 1, 30, 'easy')], 'run').duration).toBe(35)
  })
})

describe('Right', () => {
  it('repeats the session', () => {
    const r = recommendNext([stair(1, 30, 4, 'hard'), stair(2, 40, 5, 'right')], 'stairmaster')
    expect(r).toMatchObject({ duration: 40, intensity: 5 })
    expect(r.reason).toBe('Last one felt right, so keep building on it.')
  })
  it('adds 2 minutes after two Right in a row', () => {
    const r = recommendNext([stair(1, 40, 5, 'right'), stair(2, 40, 5, 'right')], 'stairmaster')
    expect(r).toMatchObject({ duration: 42, intensity: 5 })
    expect(r.reason).toBe("Last one felt right, so we're adding 2 minutes.")
  })
  it('keeps climbing by 2 on a longer Right streak', () => {
    expect(recommendNext([stair(1, 40, 5, 'right'), stair(2, 42, 5, 'right')], 'stairmaster').duration).toBe(44)
  })
})

describe('Hard', () => {
  it('repeats after one Hard', () => {
    const r = recommendNext([stair(1, 40, 5, 'right'), stair(2, 40, 5, 'hard')], 'stairmaster')
    expect(r).toMatchObject({ duration: 40, intensity: 5 })
    expect(r.reason).toBe("Last one felt hard, so we're repeating it.")
  })
  it('drops one level after two Hard in a row', () => {
    const r = recommendNext([stair(1, 40, 5, 'hard'), stair(2, 40, 5, 'hard')], 'stairmaster')
    expect(r).toMatchObject({ duration: 40, intensity: 4 })
  })
  it('drops 5 minutes after two Hard when there is no intensity', () => {
    expect(recommendNext([s('hike', 1, 90, 'hard'), s('hike', 2, 90, 'hard')], 'hike').duration).toBe(85)
  })
})

describe('floor and rounding', () => {
  it('never goes below the baseline level', () => {
    const r = recommendNext([stair(1, 30, 3, 'hard'), stair(2, 30, 3, 'hard')], 'stairmaster')
    expect(r.intensity).toBe(3)
  })
  it('never goes below the baseline minutes', () => {
    expect(recommendNext([s('strength', 1, 20, 'hard'), s('strength', 2, 20, 'hard')], 'strength').duration).toBe(20)
    expect(recommendNext([s('hike', 1, 30, 'right')], 'hike').duration).toBe(60)
  })
  it('rounds repeated durations to the nearest 5', () => {
    expect(recommendNext([s('strength', 1, 37, 'right')], 'strength').duration).toBe(35)
    expect(recommendNext([s('strength', 1, 38, 'hard')], 'strength').duration).toBe(40)
  })
  it('rounds before adding the easy step', () => {
    expect(recommendNext([s('strength', 1, 42, 'easy')], 'strength').duration).toBe(45)
  })
})

describe('ordering', () => {
  it('uses the newest session regardless of array order', () => {
    const r = recommendNext([stair(5, 40, 5, 'hard'), stair(1, 20, 3, 'easy')], 'stairmaster')
    expect(r).toMatchObject({ duration: 40, intensity: 5 })
  })
})

describe('describePlan', () => {
  it('formats level, incline and distance', () => {
    expect(describePlan({ equipment: 'stairmaster', duration: 45, intensity: 5 })).toBe('45 min at level 5')
    expect(describePlan({ equipment: 'treadmill', duration: 20, intensity: 1 })).toBe('20 min at incline 1')
    expect(describePlan({ equipment: 'run', duration: 20, distanceKm: 3 })).toBe('20 min · 3 km')
    expect(describePlan({ equipment: 'strength', duration: 20 })).toBe('20 min')
  })
  it('baseline table matches the spec', () => {
    expect(BASELINES.hike).toEqual({ duration: 60, distanceKm: 3 })
  })
})
