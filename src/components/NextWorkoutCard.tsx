import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EQUIPMENT_LABELS, EQUIPMENT_LIST } from '../lib/equipment'
import { describePlan, recommendNext } from '../lib/recommend'
import { latestActivity } from '../lib/selectors'
import type { Activity, Equipment } from '../types'
import { ActivityIcon } from './icons'
import { primaryBtn } from './PageHeader'

/** Compact card pinned above the bottom nav. Pages using it add bottom padding (see Home). */
export default function NextWorkoutCard({ activities }: { activities: Activity[] }) {
  // Defaults to the equipment of the most recent activity until the user picks one.
  const defaultEquipment: Equipment = latestActivity(activities)?.equipment ?? 'stairmaster'
  const [picked, setPicked] = useState<Equipment | null>(null)
  const equipment = picked ?? defaultEquipment

  const rec = useMemo(() => recommendNext(activities, equipment), [activities, equipment])

  const params = new URLSearchParams({ equipment: rec.equipment, duration: String(rec.duration) })
  if (rec.intensity != null) params.set('intensity', String(rec.intensity))
  if (rec.distanceKm != null) params.set('distance', String(rec.distanceKm))

  return (
    <section
      aria-labelledby="next-heading"
      className="fixed inset-x-0 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-10 mx-auto w-full max-w-[480px] px-4"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <h2 id="next-heading" className="text-xs font-semibold uppercase tracking-wide text-slate-600">Next workout</h2>
          <select
            aria-label="Equipment"
            value={equipment}
            onChange={(e) => setPicked(e.target.value as Equipment)}
            className="min-h-11 rounded-xl border border-slate-300 bg-white px-2 text-sm text-slate-900"
          >
            {EQUIPMENT_LIST.map((eq) => <option key={eq} value={eq}>{EQUIPMENT_LABELS[eq]}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-700">
            <ActivityIcon equipment={rec.equipment} />
          </span>
          <div className="min-w-0">
            <p className="font-bold leading-tight text-slate-900">
              <span className="sr-only">Next up: </span>{EQUIPMENT_LABELS[rec.equipment]}
            </p>
            <p className="font-semibold text-accent-700">{describePlan(rec)}</p>
          </div>
        </div>
        <p className="mt-1 text-sm text-slate-700">{rec.reason}</p>

        <Link to={`/record?${params.toString()}`} className={`${primaryBtn} mt-2 w-full`}>Start this session</Link>
      </div>
    </section>
  )
}
