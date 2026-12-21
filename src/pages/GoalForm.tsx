import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Field from '../components/Field'
import PageHeader, { primaryBtn, secondaryBtn } from '../components/PageHeader'
import { todayISO } from '../lib/dates'
import { goalStartDate } from '../lib/progress'
import { getGoal, saveGoal } from '../lib/store'
import { inputClass } from '../lib/ui'
import { validateGoal } from '../lib/validate'
import type { Errors } from '../lib/validate'

export default function GoalForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const existing = id ? getGoal(id) : undefined

  const [name, setName] = useState(existing?.name ?? '')
  const [location, setLocation] = useState(existing?.location ?? '')
  const [startDate, setStartDate] = useState(existing ? goalStartDate(existing) : todayISO())
  const [targetDate, setTargetDate] = useState(existing?.targetDate ?? '')
  const [note, setNote] = useState(existing?.note ?? '')
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [submitted, setSubmitted] = useState(false)

  if (id && !existing) {
    return <PageHeader title="Goal not found" back="/goals" />
  }

  const errors = validateGoal({ name, startDate, targetDate })
  const show = (k: keyof Errors) => (submitted || touched[k] ? errors[k] : undefined)
  const blur = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }))

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    saveGoal({
      id: existing?.id,
      name: name.trim(),
      location: location.trim() || undefined,
      startDate,
      targetDate,
      note: note.trim() || undefined,
    })
    navigate('/')
  }

  return (
    <>
      <PageHeader title={existing ? 'Edit goal' : 'New goal'} back={existing ? `/goals/${existing.id}` : '/goals'} />
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field id="name" label="Goal name" required error={show('name')}>
          {(a) => (
            <input {...a} type="text" value={name} onChange={(e) => setName(e.target.value)} onBlur={blur('name')}
              placeholder="e.g., Hike Mount Fuego" autoComplete="off" className={inputClass(!!show('name'))} />
          )}
        </Field>
        <Field id="location" label="Location">
          {(a) => (
            <input {...a} type="text" value={location} onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Antigua, Guatemala" className={inputClass(false)} />
          )}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="startDate" label="Start date" required error={show('startDate')}>
            {(a) => (
              <input {...a} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                onBlur={blur('startDate')} className={inputClass(!!show('startDate'))} />
            )}
          </Field>
          <Field id="targetDate" label="Target date" required error={show('targetDate')}>
            {(a) => (
              <input {...a} type="date" value={targetDate} min={startDate || undefined}
                onChange={(e) => setTargetDate(e.target.value)} onBlur={blur('targetDate')}
                className={inputClass(!!show('targetDate'))} />
            )}
          </Field>
        </div>
        <Field id="note" label="Note" hint="A short reminder of why this goal matters.">
          {(a) => (
            <textarea {...a} rows={3} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)}
              className={`${inputClass(false)} py-2`} />
          )}
        </Field>
        <div className="flex gap-2 pt-2">
          <button type="submit" className={`${primaryBtn} flex-1`}>Save goal</button>
          <Link to={existing ? `/goals/${existing.id}` : '/goals'} className={secondaryBtn}>Cancel</Link>
        </div>
      </form>
    </>
  )
}
