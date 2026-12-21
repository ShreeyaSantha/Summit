import { Link } from 'react-router-dom'
import { formatDate, formatShortDate } from '../lib/dates'
import { EFFORT_LABELS, EQUIPMENT_LABELS, INTENSITY_LABEL } from '../lib/equipment'
import { formatDistance, formatDuration, formatWeight, keyMetric } from '../lib/format'
import type { Activity } from '../types'
import { ActivityIcon } from './icons'

interface Props {
  activity: Activity
  goalName?: string
  /** Full details (Activity page) vs. one key metric (Home). */
  detailed?: boolean
  /** Makes the whole row a link (e.g. to the activity detail). */
  to?: string
}

export default function ActivityRow({ activity: a, goalName, detailed = false, to }: Props) {
  const details = [
    a.durationMin ? formatDuration(a.durationMin) : null,
    a.distanceKm ? formatDistance(a.distanceKm) : null,
    a.weightKg ? formatWeight(a.weightKg) : null,
    a.intensity != null && INTENSITY_LABEL[a.equipment] ? `${INTENSITY_LABEL[a.equipment]} ${a.intensity}` : null,
    detailed ? `Felt ${EFFORT_LABELS[a.effort].toLowerCase()}` : null,
  ].filter(Boolean)

  const cardClass = 'flex gap-3 rounded-2xl border border-slate-200 bg-white p-3'
  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-700">
        <ActivityIcon equipment={a.equipment} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-semibold text-slate-900">{EQUIPMENT_LABELS[a.equipment]}</p>
          {detailed ? (
            <time dateTime={a.date} className="text-sm text-slate-600">{formatDate(a.date)}</time>
          ) : (
            <span className="font-semibold text-slate-900">{keyMetric(a)}</span>
          )}
        </div>
        <div className="flex items-baseline justify-between gap-2 text-sm text-slate-600">
          {detailed ? (
            <span>{details.length ? details.join(' · ') : 'No metrics logged'}</span>
          ) : (
            <time dateTime={a.date}>{formatShortDate(a.date)}</time>
          )}
          <span className="truncate text-right">{goalName ?? 'No goal'}</span>
        </div>
        {detailed && goalName && <p className="sr-only">Linked goal: {goalName}</p>}
        {detailed && a.notes && <p className="mt-1 text-sm text-slate-700">{a.notes}</p>}
      </div>
    </>
  )

  return to ? (
    <li>
      <Link to={to} className={`${cardClass} hover:border-slate-300`}>{body}</Link>
    </li>
  ) : (
    <li className={cardClass}>{body}</li>
  )
}
