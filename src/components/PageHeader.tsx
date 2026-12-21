import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BackIcon } from './icons'

export default function PageHeader({ title, back, action }: { title: string; back?: string; action?: ReactNode }) {
  return (
    <header className="mb-4 flex items-center gap-2">
      {back && (
        <Link to={back} aria-label="Back" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-slate-700 hover:bg-slate-200">
          <BackIcon />
        </Link>
      )}
      <h1 className="flex-1 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      {action}
    </header>
  )
}

export const primaryBtn =
  'inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-on-brand hover:bg-brand-hover'
export const secondaryBtn =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50'
