import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ActivityForm from '../components/ActivityForm'
import EmptyState from '../components/EmptyState'
import PageHeader, { secondaryBtn } from '../components/PageHeader'
import { formatDate } from '../lib/dates'
import { EFFORT_LABELS, EQUIPMENT_LABELS, INTENSITY_LABEL } from '../lib/equipment'
import { formatDistance, formatDuration, formatWeight } from '../lib/format'
import { deleteActivity, updateActivity, useActivities, useGoals } from '../lib/store'

export default function ActivityDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const activity = useActivities().find((a) => a.id === id)
  const goal = useGoals().find((g) => g.id === activity?.goalId)
  const [editing, setEditing] = useState(false)

  if (!activity) {
    return (
      <>
        <PageHeader title="Activity not found" back="/profile" />
        <EmptyState title="We couldn't find that activity" action={{ label: 'Back to profile', to: '/profile' }} />
      </>
    )
  }

  if (editing) {
    return (
      <>
        <PageHeader title="Edit activity" back="/profile" />
        <ActivityForm
          initial={{
            equipment: activity.equipment,
            effort: activity.effort,
            date: activity.date,
            duration: activity.durationMin != null ? String(activity.durationMin) : '',
            intensity: activity.intensity != null ? String(activity.intensity) : '',
            distance: activity.distanceKm != null ? String(activity.distanceKm) : '',
            weight: activity.weightKg != null ? String(activity.weightKg) : '',
            goalId: activity.goalId ?? '',
            notes: activity.notes ?? '',
          }}
          submitLabel="Save changes"
          cancelTo={`/activity/${activity.id}`}
          onSubmit={(input) => {
            updateActivity(activity.id, input)
            setEditing(false)
          }}
        />
      </>
    )
  }

  const rows: [string, React.ReactNode][] = [
    ['Date', formatDate(activity.date)],
    ['Equipment', EQUIPMENT_LABELS[activity.equipment]],
    ['Duration', activity.durationMin ? formatDuration(activity.durationMin) : '—'],
    [INTENSITY_LABEL[activity.equipment] ?? 'Intensity', activity.intensity ?? '—'],
    ['Distance', activity.distanceKm ? formatDistance(activity.distanceKm) : '—'],
    ['Weight', activity.weightKg ? formatWeight(activity.weightKg) : '—'],
    ['How it felt', EFFORT_LABELS[activity.effort]],
    ['Linked goal', goal ? <Link to={`/goals/${goal.id}`} className="text-accent-700 underline">{goal.name}</Link> : 'None'],
  ]

  return (
    <>
      <PageHeader title={EQUIPMENT_LABELS[activity.equipment]} back="/profile" />
      <dl className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-4">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 py-3 text-sm">
            <dt className="text-slate-600">{k}</dt>
            <dd className="text-right font-medium text-slate-900">{v}</dd>
          </div>
        ))}
        <div className="py-3 text-sm">
          <dt className="text-slate-600">Notes</dt>
          <dd className="mt-1 text-slate-900">{activity.notes || '—'}</dd>
        </div>
      </dl>
      <div className="mt-4 flex gap-2">
        <button type="button" className={secondaryBtn} onClick={() => setEditing(true)}>Edit</button>
        <button
          type="button"
          className={`${secondaryBtn} text-red-700`}
          onClick={() => {
            if (window.confirm('Delete this activity?')) {
              deleteActivity(activity.id)
              navigate('/profile', { replace: true })
            }
          }}
        >
          Delete
        </button>
      </div>
    </>
  )
}
