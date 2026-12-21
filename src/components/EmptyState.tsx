import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface Props {
  title: string
  message?: string
  action?: { label: string; to: string }
  children?: ReactNode
}

export default function EmptyState({ title, message, action }: Props) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {message && <p className="mt-1 text-sm text-slate-600">{message}</p>}
      {action && (
        <Link
          to={action.to}
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-on-brand hover:bg-brand-hover"
        >
          {action.label}
        </Link>
      )}
    </div>
  )
}
