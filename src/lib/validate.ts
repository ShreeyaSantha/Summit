export type Errors = Partial<Record<'name' | 'startDate' | 'targetDate', string>>

export function validateGoal(v: { name: string; startDate: string; targetDate: string }): Errors {
  const e: Errors = {}
  if (!v.name.trim()) e.name = 'Give your goal a name.'
  if (!v.startDate) e.startDate = 'Choose a start date.'
  if (!v.targetDate) e.targetDate = 'Choose a target date.'
  else if (v.startDate && v.targetDate <= v.startDate) e.targetDate = 'Target date must be after the start date.'
  return e
}
