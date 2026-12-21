import type { ReactNode } from 'react'

interface Props {
  id: string
  label: string
  required?: boolean
  hint?: string
  error?: string
  children: (aria: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode
}

/** Label + control + inline error wiring (aria-invalid / aria-describedby). */
export default function Field({ id, label, required, hint, error, children }: Props) {
  const errId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error && errId, hint && hintId].filter(Boolean).join(' ') || undefined
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-800">
        {label}
        {required ? <span aria-hidden="true"> *</span> : <span className="font-normal text-slate-600"> (optional)</span>}
      </label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': describedBy })}
      {hint && <p id={hintId} className="mt-1 text-xs text-slate-600">{hint}</p>}
      {error && <p id={errId} role="alert" className="mt-1 text-sm font-medium text-red-700">{error}</p>}
    </div>
  )
}
