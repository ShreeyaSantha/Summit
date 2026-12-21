import type { Activity, Goal } from '../types'
import { addDays, todayISO } from '../lib/dates'

/**
 * Seed data is generated relative to "today" so every screen has believable
 * content no matter when the app is first opened:
 *  - an upcoming goal with activities
 *  - a goal whose target date has passed
 *  - a goal with no activities
 */
export function buildSeed(now: Date = new Date()): { goals: Goal[]; activities: Activity[] } {
  const today = todayISO(now)
  const d = (offset: number) => addDays(today, offset)

  const goals: Goal[] = [
    {
      id: 'goal-fuego',
      name: 'Hike Mount Fuego',
      location: 'Antigua, Guatemala',
      startDate: d(-60),
      targetDate: d(75),
      note: 'Overnight camp on Acatenango, then sunrise at the ridge.',
      createdAt: new Date(now.getTime() - 60 * 86_400_000).toISOString(),
    },
    {
      id: 'goal-alps',
      name: 'Hike the Alps',
      location: 'Chamonix, France',
      startDate: d(-20),
      targetDate: d(240),
      createdAt: new Date(now.getTime() - 20 * 86_400_000).toISOString(),
    },
    {
      id: 'goal-ridge',
      name: 'Half-day ridge trek',
      location: 'Blue Ridge, Virginia',
      startDate: d(-100),
      targetDate: d(-10),
      note: 'Warm-up goal. Done and dusted.',
      createdAt: new Date(now.getTime() - 100 * 86_400_000).toISOString(),
    },
  ]

  const activities: Activity[] = [
    // Stairmaster history. Oldest first; walks through the recommendation rules:
    // two Hard in a row -> eased back a level -> Easy steps alternating +5 min / +1 level.
    // Next recommendation from this history: 45 min at level 5 (last step was a level).
    { id: 'stair-1', equipment: 'stairmaster', date: d(-30), durationMin: 30, intensity: 4, effort: 'hard', goalId: 'goal-fuego' },
    { id: 'stair-2', equipment: 'stairmaster', date: d(-27), durationMin: 30, intensity: 4, effort: 'hard', goalId: 'goal-fuego' },
    { id: 'stair-3', equipment: 'stairmaster', date: d(-24), durationMin: 30, intensity: 3, effort: 'right', goalId: 'goal-fuego' },
    { id: 'stair-4', equipment: 'stairmaster', date: d(-20), durationMin: 30, intensity: 3, effort: 'easy', goalId: 'goal-fuego' },
    { id: 'stair-5', equipment: 'stairmaster', date: d(-16), durationMin: 35, intensity: 3, effort: 'easy', goalId: 'goal-fuego' },
    { id: 'stair-6', equipment: 'stairmaster', date: d(-12), durationMin: 35, intensity: 4, effort: 'right', goalId: 'goal-fuego' },
    { id: 'stair-7', equipment: 'stairmaster', date: d(-8), durationMin: 35, intensity: 4, effort: 'easy', goalId: 'goal-fuego' },
    { id: 'stair-8', equipment: 'stairmaster', date: d(-4), durationMin: 40, intensity: 4, effort: 'easy', goalId: 'goal-fuego' },
    { id: 'stair-9', equipment: 'stairmaster', date: d(0), durationMin: 40, intensity: 5, effort: 'easy', goalId: 'goal-fuego', notes: 'Legs felt strong.' },

    { id: 'act-1', equipment: 'hike', date: d(-1), durationMin: 185, distanceKm: 12.4, effort: 'right', goalId: 'goal-fuego', notes: 'Steady climb, good pace on the switchbacks.' },
    { id: 'act-2', equipment: 'run', date: d(-3), durationMin: 42, distanceKm: 7.5, effort: 'easy', goalId: 'goal-fuego' },
    { id: 'act-3', equipment: 'strength', date: d(-5), durationMin: 55, weightKg: 60, effort: 'right', goalId: 'goal-fuego', notes: 'Weighted step-ups and squats.' },
    { id: 'act-4', equipment: 'hike', date: d(-9), durationMin: 240, distanceKm: 16.2, effort: 'hard', goalId: 'goal-fuego' },
    { id: 'act-5', equipment: 'run', date: d(-14), durationMin: 35, distanceKm: 5.8, effort: 'right', goalId: 'goal-fuego', notes: 'Easy recovery run.' },
    { id: 'act-6', equipment: 'other', date: d(-18), durationMin: 60, effort: 'right', notes: 'Yoga and mobility.' },
    { id: 'act-7', equipment: 'hike', date: d(-34), durationMin: 150, distanceKm: 9.1, effort: 'right', goalId: 'goal-ridge' },
    { id: 'act-8', equipment: 'strength', date: d(-41), durationMin: 50, weightKg: 45, effort: 'easy', goalId: 'goal-ridge' },
  ]

  return { goals, activities }
}
