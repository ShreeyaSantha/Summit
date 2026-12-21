/** Dates are stored as local calendar dates in `YYYY-MM-DD` form. */
export type ISODate = string

export interface Goal {
  id: string
  name: string
  location?: string
  /** Defaults to the creation date when absent. */
  startDate?: ISODate
  targetDate: ISODate
  note?: string
  /** Full ISO timestamp. */
  createdAt: string
}

export type Equipment = 'stairmaster' | 'treadmill' | 'run' | 'hike' | 'strength' | 'other'

/** How the session felt. Drives the next recommendation. */
export type Effort = 'easy' | 'right' | 'hard'

export interface Activity {
  id: string
  /** What was used/done. Replaces the old `type` field (see store migration). */
  equipment: Equipment
  /** Stairmaster level or treadmill incline. Empty for other equipment. */
  intensity?: number
  effort: Effort
  date: ISODate
  durationMin?: number
  /** Always stored in kilometres; converted for display/entry. */
  distanceKm?: number
  /** Strength sessions: heaviest/total working weight in kilograms. */
  weightKg?: number
  goalId?: string
  notes?: string
}

export type GoalInput = Omit<Goal, 'id' | 'createdAt'> & { id?: string }
export type ActivityInput = Omit<Activity, 'id'>
