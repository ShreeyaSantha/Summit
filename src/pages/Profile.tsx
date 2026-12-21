import { Link, useNavigate } from 'react-router-dom'
import ActivityRow from '../components/ActivityRow'
import EmptyState from '../components/EmptyState'
import PageHeader, { secondaryBtn } from '../components/PageHeader'
import { formatMonthYear } from '../lib/dates'
import { sortActivities } from '../lib/selectors'
import { resetData, useActivities, useGoals } from '../lib/store'
import { useTheme } from '../lib/theme'
import type { Activity } from '../types'

const USER_NAME = 'Alex Rivera' // placeholder until real auth exists

export default function Profile() {
  const navigate = useNavigate()
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  const goals = useGoals()
  const activities = sortActivities(useActivities())
  const goalName = (id?: string) => goals.find((g) => g.id === id)?.name
  const initials = USER_NAME.split(' ').map((p) => p[0]).join('')

  // Already newest-first, so Map insertion order keeps months newest-first.
  const groups = new Map<string, Activity[]>()
  for (const a of activities) {
    const key = a.date.slice(0, 7)
    groups.set(key, [...(groups.get(key) ?? []), a])
  }

  return (
    <>
      <PageHeader title="Profile" />

      <section aria-labelledby="history-heading">
        <h2 id="history-heading" className="mb-3 text-lg font-semibold">History</h2>
        {activities.length === 0 ? (
          <EmptyState title="No activity yet" message="Tap Record to log your first training session." />
        ) : (
          <div className="space-y-5">
            {[...groups].map(([month, items]) => (
              <section key={month} aria-labelledby={`m-${month}`}>
                <h3 id={`m-${month}`} className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-600">
                  {formatMonthYear(`${month}-01`)}
                </h3>
                <ul className="space-y-2">
                  {items.map((a) => (
                    <ActivityRow key={a.id} activity={a} goalName={goalName(a.goalId)} detailed to={`/activity/${a.id}`} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="account-heading" className="mt-10">
        <h2 id="account-heading" className="mb-3 text-lg font-semibold">Account</h2>
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
          <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-800 text-xl font-semibold text-white">
            {initials}
          </div>
          <div>
            <p className="text-lg font-semibold">{USER_NAME}</p>
            <p className="text-sm text-slate-600">Summit explorer</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
          <span id="dark-label" className="font-medium">Dark mode</span>
          <button
            type="button"
            role="switch"
            aria-checked={dark}
            aria-labelledby="dark-label"
            onClick={toggle}
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors motion-reduce:transition-none ${dark ? 'bg-brand' : 'bg-slate-300'}`}
          >
            <span
              aria-hidden="true"
              className={`absolute left-1 top-1 h-6 w-6 rounded-full bg-on-brand shadow transition-transform motion-reduce:transition-none ${dark ? 'translate-x-6' : ''}`}
            />
          </button>
        </div>

        <div className="mt-3 space-y-3">
          <Link to="/goals" className={`${secondaryBtn} w-full`}>Goals</Link>
          <button type="button" className={`${secondaryBtn} w-full`}
            onClick={() => { if (window.confirm('Reset all goals and activities to the demo data?')) resetData() }}>
            Reset demo data
          </button>
          <button type="button" className={`${secondaryBtn} w-full`} onClick={() => navigate('/login')}>
            Sign out
          </button>
        </div>
      </section>
    </>
  )
}
