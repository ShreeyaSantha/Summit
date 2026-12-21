import type { Effort, Equipment } from '../types'

export const EQUIPMENT_LIST: Equipment[] = ['stairmaster', 'treadmill', 'run', 'hike', 'strength', 'other']

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  stairmaster: 'Stairmaster',
  treadmill: 'Treadmill',
  run: 'Run',
  hike: 'Hike',
  strength: 'Strength',
  other: 'Other',
}

export const isEquipment = (v: unknown): v is Equipment => EQUIPMENT_LIST.includes(v as Equipment)

/** Only these have a level/incline setting. */
export const hasIntensity = (e: Equipment) => e === 'stairmaster' || e === 'treadmill'

export const INTENSITY_LABEL: Partial<Record<Equipment, string>> = {
  stairmaster: 'Level',
  treadmill: 'Incline',
}

export const EFFORTS: Effort[] = ['easy', 'right', 'hard']
export const EFFORT_LABELS: Record<Effort, string> = { easy: 'Easy', right: 'Right', hard: 'Hard' }
