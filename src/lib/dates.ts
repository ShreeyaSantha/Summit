import type { ISODate } from '../types'

export const DAY_MS = 86_400_000

/** Display locale/format default. Change here to switch app-wide. */
export const DATE_LOCALE = 'en-US'

const pad = (n: number) => String(n).padStart(2, '0')

/** Parse `YYYY-MM-DD` as local midnight (avoids the UTC off-by-one of `new Date(str)`). */
export function parseISODate(iso: ISODate): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function toISODate(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const todayISO = (now: Date = new Date()): ISODate => toISODate(now)

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

/** Whole calendar days from `from` to `to` (negative if `to` is earlier). DST-safe. */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS)
}

export function addDays(iso: ISODate, days: number, base?: Date): ISODate {
  const d = iso ? parseISODate(iso) : startOfDay(base ?? new Date())
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

/** e.g. "Mar 4, 2027" */
export function formatDate(iso: ISODate): string {
  return parseISODate(iso).toLocaleDateString(DATE_LOCALE, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/** e.g. "Mar 4" */
export function formatShortDate(iso: ISODate): string {
  return parseISODate(iso).toLocaleDateString(DATE_LOCALE, { month: 'short', day: 'numeric' })
}

/** e.g. "March 2027" */
export function formatMonthYear(iso: ISODate): string {
  return parseISODate(iso).toLocaleDateString(DATE_LOCALE, { month: 'long', year: 'numeric' })
}
