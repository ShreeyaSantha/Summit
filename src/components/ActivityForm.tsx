import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { ActivityInput } from '../types'
import Field from './Field'
import { primaryBtn, secondaryBtn } from './PageHeader'
import { todayISO } from '../lib/dates'
import { EFFORTS, EFFORT_LABELS, EQUIPMENT_LABELS, EQUIPMENT_LIST, INTENSITY_LABEL, hasIntensity } from '../lib/equipment'
import { KM_PER_MI } from '../lib/format'
import { nearestUpcomingGoal, sortGoals } from '../lib/selectors'
import { useGoals } from '../lib/store'
import { inputClass } from '../lib/ui'
import type { Effort, Equipment } from '../types'

export interface FormInitial {
  equipment?: Equipment
  effort?: Effort
  date?: string
  duration?: string
  intensity?: string
  distance?: string
  weight?: string
  /** '' means "No goal". Leave undefined to default to the goal with the nearest target date. */
  goalId?: string
  notes?: string
}

interface Props {
  initial?: FormInitial
  submitLabel: string
  cancelTo: string
  onSubmit: (input: ActivityInput) => void
}

/** Shared by /record (new) and /activity/:id (edit). */
export default function ActivityForm({ initial = {}, submitLabel, cancelTo, onSubmit: save }: Props) {
  const goals = sortGoals(useGoals())
  const today = todayISO()

  const [equipment, setEquipment] = useState<Equipment | ''>(initial.equipment ?? '')
  const [effort, setEffort] = useState<Effort | ''>(initial.effort ?? '')
  const [date, setDate] = useState(initial.date ?? today)
  const [duration, setDuration] = useState(initial.duration ?? '')
  const [intensity, setIntensity] = useState(initial.intensity ?? '')
  const [distance, setDistance] = useState(initial.distance ?? '')
  const [unit, setUnit] = useState<'km' | 'mi'>('km')
  const [weight, setWeight] = useState(initial.weight ?? '')
  const [goalId, setGoalId] = useState(() => initial.goalId ?? nearestUpcomingGoal(goals, today)?.id ?? '')
  const [notes, setNotes] = useState(initial.notes ?? '')
  const [submitted, setSubmitted] = useState(false)

  const errors: Record<string, string | undefined> = {}
  if (!equipment) errors.equipment = 'Choose the equipment you used.'
  if (!effort) errors.effort = 'Tell us how it felt.'
  if (!date) errors.date = 'Choose a date.'
  else if (date > today) errors.date = "Date can't be in the future."
  if (!(Number(duration) > 0)) errors.duration = 'Enter the duration in minutes.'
  if (intensity && !(Number(intensity) >= 0)) errors.intensity = 'Enter a valid number.'
  if (distance && !(Number(distance) >= 0)) errors.distance = 'Enter a valid distance.'
  if (weight && !(Number(weight) >= 0)) errors.weight = 'Enter a valid weight.'
  const err = (k: string) => (submitted ? errors[k] : undefined)

  const showIntensity = equipment !== '' && hasIntensity(equipment)
  const isStrength = equipment === 'strength'

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (Object.values(errors).some(Boolean) || !equipment || !effort) {
      setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    const dist = Number(distance)
    save({
      equipment,
      effort,
      date,
      durationMin: Number(duration),
      intensity: showIntensity && intensity !== '' ? Number(intensity) : undefined,
      distanceKm: !isStrength && dist > 0 ? Number((unit === 'mi' ? dist * KM_PER_MI : dist).toFixed(2)) : undefined,
      weightKg: isStrength && Number(weight) > 0 ? Number(weight) : undefined,
      goalId: goalId || undefined,
      notes: notes.trim() || undefined,
    })
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field id="equipment" label="Equipment" required error={err('equipment')}>
          {(a) => (
            <select {...a} value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment | '')} className={inputClass(!!err('equipment'))}>
              <option value="">Choose equipment</option>
              {EQUIPMENT_LIST.map((eq) => <option key={eq} value={eq}>{EQUIPMENT_LABELS[eq]}</option>)}
            </select>
          )}
        </Field>

        <Field id="date" label="Date" required error={err('date')}>
          {(a) => <input {...a} type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} className={inputClass(!!err('date'))} />}
        </Field>

        <Field id="duration" label="Duration (minutes)" required error={err('duration')}>
          {(a) => <input {...a} type="number" inputMode="numeric" min="1" step="1" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g., 90" className={inputClass(!!err('duration'))} />}
        </Field>

        {showIntensity && (
          <Field id="intensity" label={INTENSITY_LABEL[equipment as Equipment]!} error={err('intensity')}>
            {(a) => <input {...a} type="number" inputMode="decimal" min="0" step="any" value={intensity} onChange={(e) => setIntensity(e.target.value)} className={inputClass(!!err('intensity'))} />}
          </Field>
        )}

        {isStrength ? (
          <Field id="weight" label="Weight (kg)" error={err('weight')}>
            {(a) => <input {...a} type="number" inputMode="decimal" min="0" step="any" value={weight} onChange={(e) => setWeight(e.target.value)} className={inputClass(!!err('weight'))} />}
          </Field>
        ) : (
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Field id="distance" label={`Distance (${unit})`} error={err('distance')}>
                {(a) => <input {...a} type="number" inputMode="decimal" min="0" step="any" value={distance} onChange={(e) => setDistance(e.target.value)} className={inputClass(!!err('distance'))} />}
              </Field>
            </div>
            <div role="group" aria-label="Distance unit" className="flex overflow-hidden rounded-xl border border-slate-300">
              {(['km', 'mi'] as const).map((u) => (
                <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)}
                  className={`min-h-11 min-w-12 px-3 text-sm font-semibold ${unit === u ? 'bg-slate-800 text-white' : 'bg-white text-slate-800'}`}>
                  {u}
                </button>
              ))}
            </div>
          </div>
        )}

        <fieldset>
          <legend className="mb-1 text-sm font-medium text-slate-800">How did it feel?<span aria-hidden="true"> *</span></legend>
          <div className="grid grid-cols-3 gap-2" aria-describedby={err('effort') ? 'effort-error' : undefined}>
            {EFFORTS.map((f) => (
              <label key={f} className="relative">
                <input type="radio" name="effort" value={f} checked={effort === f} onChange={() => setEffort(f)}
                  aria-invalid={!!err('effort')} className="peer sr-only" />
                <span className="flex min-h-14 items-center justify-center rounded-xl border border-slate-300 bg-white text-base font-semibold text-slate-800 peer-checked:border-brand peer-checked:bg-brand peer-checked:text-on-brand peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-600">
                  {EFFORT_LABELS[f]}
                </span>
              </label>
            ))}
          </div>
          {err('effort') && <p id="effort-error" role="alert" className="mt-1 text-sm font-medium text-red-700">{err('effort')}</p>}
        </fieldset>

        <Field id="goal" label="Linked goal">
          {(a) => (
            <select {...a} value={goalId} onChange={(e) => setGoalId(e.target.value)} className={inputClass(false)}>
              <option value="">No goal</option>
              {goals.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          )}
        </Field>

        <Field id="notes" label="Notes">
          {(a) => <textarea {...a} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputClass(false)} py-2`} />}
        </Field>

        <div className="flex gap-2 pt-2">
          <button type="submit" className={`${primaryBtn} flex-1`}>{submitLabel}</button>
          <Link to={cancelTo} className={secondaryBtn}>Cancel</Link>
        </div>
      </form>
    </>
  )
}
