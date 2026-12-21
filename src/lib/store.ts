/**
 * Tiny data layer. Everything the UI reads/writes goes through this module, so
 * swapping localStorage for a real API later only means changing the bodies of
 * these functions (see README, "Plugging in a backend").
 *
 * The API is synchronous today because localStorage is. When moving to a
 * network backend, keep the same function names, make them async, and have the
 * hooks at the bottom fetch + cache (or replace them with React Query/SWR).
 */
import { useSyncExternalStore } from 'react'
import { buildSeed } from '../data/seed'
import type { Activity, ActivityInput, Goal, GoalInput } from '../types'

const GOALS_KEY = 'summit.goals.v1'
const ACTIVITIES_KEY = 'summit.activities.v1'

let goalsCache: Goal[] | null = null
let activitiesCache: Activity[] | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function load<T>(key: string, fallback: () => T[], migrate: (raw: any) => T = (x) => x): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed.map(migrate)
    }
  } catch {
    /* corrupted or unavailable storage: fall through to seed */
  }
  const seeded = fallback()
  persist(key, seeded)
  return seeded
}

/**
 * Upgrade activities saved before equipment/effort existed: `type` becomes
 * `equipment` (the old values are a subset of the new ones) and a missing
 * `effort` defaults to 'right' (neutral: repeats the session).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function migrateActivity(raw: any): Activity {
  const { type, ...rest } = raw
  return { ...rest, equipment: raw.equipment ?? type ?? 'other', effort: raw.effort ?? 'right' }
}

function persist(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full/blocked: keep working in memory */
  }
}

/** Seed both collections together on first load so they stay consistent. */
function ensureLoaded() {
  if (goalsCache && activitiesCache) return
  const seed = buildSeed()
  goalsCache = load<Goal>(GOALS_KEY, () => seed.goals)
  activitiesCache = load<Activity>(ACTIVITIES_KEY, () => seed.activities, migrateActivity)
}

const newId = (prefix: string) =>
  `${prefix}-${crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)}`

/* ---------- Goals ---------- */

export function listGoals(): Goal[] {
  ensureLoaded()
  return goalsCache!
}

export const getGoal = (id: string) => listGoals().find((g) => g.id === id)

export function saveGoal(input: GoalInput): Goal {
  const goals = listGoals()
  const existing = input.id ? goals.find((g) => g.id === input.id) : undefined
  const goal: Goal = {
    ...input,
    id: existing?.id ?? newId('goal'),
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  }
  goalsCache = existing ? goals.map((g) => (g.id === goal.id ? goal : g)) : [...goals, goal]
  persist(GOALS_KEY, goalsCache)
  emit()
  return goal
}

export function deleteGoal(id: string) {
  goalsCache = listGoals().filter((g) => g.id !== id)
  // Keep the activities, just unlink them.
  activitiesCache = listActivities().map((a) => (a.goalId === id ? { ...a, goalId: undefined } : a))
  persist(GOALS_KEY, goalsCache)
  persist(ACTIVITIES_KEY, activitiesCache)
  emit()
}

/* ---------- Activities ---------- */

export function listActivities(): Activity[] {
  ensureLoaded()
  return activitiesCache!
}

export function addActivity(input: ActivityInput): Activity {
  const activity: Activity = { ...input, id: newId('act') }
  activitiesCache = [...listActivities(), activity]
  persist(ACTIVITIES_KEY, activitiesCache)
  emit()
  return activity
}

export function updateActivity(id: string, input: ActivityInput): Activity | undefined {
  const existing = listActivities().find((a) => a.id === id)
  if (!existing) return undefined
  const updated: Activity = { ...input, id }
  activitiesCache = listActivities().map((a) => (a.id === id ? updated : a))
  persist(ACTIVITIES_KEY, activitiesCache)
  emit()
  return updated
}

export function deleteActivity(id: string) {
  activitiesCache = listActivities().filter((a) => a.id !== id)
  persist(ACTIVITIES_KEY, activitiesCache)
  emit()
}

/* ---------- Reset ---------- */

/** Wipe stored data and re-seed. Also exposed as a button on the Profile page. */
export function resetData() {
  const seed = buildSeed()
  goalsCache = seed.goals
  activitiesCache = seed.activities
  persist(GOALS_KEY, goalsCache)
  persist(ACTIVITIES_KEY, activitiesCache)
  emit()
}

/* ---------- React bindings ---------- */

function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => {
    if (e.key === GOALS_KEY || e.key === ACTIVITIES_KEY || e.key === null) {
      goalsCache = null // another tab changed data: re-read
      activitiesCache = null
      cb()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', onStorage)
  }
}

export const useGoals = () => useSyncExternalStore(subscribe, listGoals)
export const useActivities = () => useSyncExternalStore(subscribe, listActivities)
