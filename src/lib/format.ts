import type { Activity } from '../types'
import { EFFORT_LABELS, EQUIPMENT_LABELS, INTENSITY_LABEL } from './equipment'

export const KM_PER_MI = 1.609344
export const KG_PER_LB = 0.45359237

const trim = (n: number, digits = 1) => String(Number(n.toFixed(digits)))

export function formatDuration(min: number): string {
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${m} min`
}

export const formatDistance = (km: number) => `${trim(km)} km`
export const formatWeight = (kg: number) => `${trim(kg)} kg`

/** The single headline metric for a row, chosen by activity type. */
export function keyMetric(a: Activity): string {
  const dur = a.durationMin ? formatDuration(a.durationMin) : undefined
  const dist = a.distanceKm ? formatDistance(a.distanceKm) : undefined
  const wt = a.weightKg ? formatWeight(a.weightKg) : undefined
  const pick =
    a.equipment === 'strength'
      ? (wt ?? dur ?? dist)
      : a.equipment === 'other' || a.equipment === 'stairmaster'
        ? (dur ?? dist ?? wt)
        : (dist ?? dur ?? wt)
  return pick ?? '—'
}

/** e.g. "Last: Stairmaster, 40 min, level 5 · Easy" */
export function lastSessionLine(a: Activity): string {
  const parts: string[] = [EQUIPMENT_LABELS[a.equipment]]
  if (a.durationMin) parts.push(formatDuration(a.durationMin))
  const label = INTENSITY_LABEL[a.equipment]
  if (a.intensity != null && label) parts.push(`${label.toLowerCase()} ${a.intensity}`)
  if (a.distanceKm) parts.push(formatDistance(a.distanceKm))
  return `Last: ${parts.join(', ')} · ${EFFORT_LABELS[a.effort]}`
}
