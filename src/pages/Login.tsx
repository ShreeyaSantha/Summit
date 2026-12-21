import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Field from '../components/Field'
import { inputClass } from '../lib/ui'
import { primaryBtn } from '../components/PageHeader'

/** Placeholder only: no real authentication. */
export default function Login() {
  const navigate = useNavigate()
  const onSubmit = (e: FormEvent) => { e.preventDefault(); navigate('/') }
  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col justify-center bg-stone-50 px-6">
      <h1 className="text-3xl font-bold tracking-tight">Summit</h1>
      <p className="mb-6 mt-1 text-slate-600">Train toward the climb that matters.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field id="email" label="Email" required>
          {(a) => <input {...a} type="email" autoComplete="email" placeholder="you@example.com" className={inputClass(false)} />}
        </Field>
        <Field id="password" label="Password" required>
          {(a) => <input {...a} type="password" autoComplete="current-password" className={inputClass(false)} />}
        </Field>
        <button type="submit" className={`${primaryBtn} w-full`}>Sign in</button>
        <p className="text-center text-xs text-slate-600">Placeholder screen. Any input signs you in.</p>
      </form>
    </main>
  )
}
