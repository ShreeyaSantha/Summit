import type { Activity, Goal } from '../types'

/** Goals ordered by nearest target date first. */
export const sortGoals = (goals: Goal[]) =>
  [...goals].sort((a, b) => a.targetDate.localeCompare(b.targetDate))

/** Newest first (ISO dates sort lexically). */
export const sortActivities = (activities: Activity[]) =>
  [...activities].sort((a, b) => b.date.localeCompare(a.date))

export const recentActivities = (activities: Activity[], n: number) =>
  sortActivities(activities).slice(0, n)

/** The upcoming goal with the nearest target date (ignores passed goals). */
export function nearestUpcomingGoal(goals: Goal[], todayIso: string): Goal | undefined {
  return sortGoals(goals).find((g) => g.targetDate >= todayIso)
}

/** Most recently dated activity (later in the list wins ties). */
export function latestActivity(activities: Activity[]): Activity | undefined {
  return activities.reduce<Activity | undefined>(
    (best, a) => (!best || a.date >= best.date ? a : best),
    undefined,
  )
}

/**
 * Order for the Home summit header: upcoming goals by nearest target date,
 * then goals whose summit day has passed.
 */
export function sortGoalsForHeader(goals: Goal[], todayIso: string): Goal[] {
  const sorted = sortGoals(goals)
  return [...sorted.filter((g) => g.targetDate >= todayIso), ...sorted.filter((g) => g.targetDate < todayIso)]
}
