import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDate } from '../lib/dates'
import { countdownLabel, goalProgress, isPassed, progressSentence } from '../lib/progress'
import type { Goal } from '../types'
import SummitScene from './SummitScene'

/** Top of Home: pixel summit, climber placed by progress, one goal at a time. */
export default function SummitHeader({ goals }: { goals: Goal[] }) {
  const [index, setIndex] = useState(0)
  const total = goals.length
  const goal = total > 0 ? goals[index % total] : undefined
  const next = () => setIndex((i) => (i + 1) % total)
  const now = new Date()

  if (!goal) {
    return (
      <section aria-label="Your summit" className="-mx-4 -mt-6 bg-slate-200">
        <SummitScene />
        <div className="bg-stone-50 px-4 py-2">
          <Link
            to="/goals/new"
            className="flex min-h-11 items-center text-sm font-semibold text-accent-700 hover:underline"
          >
            Add a goal to track your summit date
          </Link>
        </div>
      </section>
    )
  }

  const pct = isPassed(goal, now) ? 100 : goalProgress(goal, now)
  const rounded = Math.round(pct)

  return (
    <section aria-label="Your summit" className="-mx-4 -mt-6">
      {/* Tap the scene to cycle goals (keyboard/screen-reader users have the counter button). */}
      <div
        role="progressbar"
        aria-label={`${goal.name} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        aria-valuetext={progressSentence(goal, now)}
        onClick={total > 1 ? next : undefined}
        className={`bg-slate-200 ${total > 1 ? 'cursor-pointer' : ''}`}
      >
        <SummitScene percent={pct} />
      </div>

      <div className="px-4 pt-3" aria-live="polite">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-bold leading-tight text-slate-900">{goal.name}</h2>
            <p className="text-sm text-slate-600">
              Target: <time dateTime={goal.targetDate}>{formatDate(goal.targetDate)}</time>
              {goal.location ? ` · ${goal.location}` : ''}
            </p>
          </div>
          {total > 1 && (
            <button
              type="button"
              onClick={next}
              aria-label={`Showing goal ${index % total + 1} of ${total}. Show next goal.`}
              className="min-h-11 shrink-0 rounded-full border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              {(index % total) + 1} of {total}
            </button>
          )}
        </div>
        <div className="mt-1 flex items-baseline justify-between text-sm">
          <span className="font-semibold text-slate-900">{rounded}%</span>
          <span className={isPassed(goal, now) ? 'font-medium text-slate-600' : 'font-medium text-accent-700'}>
            {countdownLabel(goal, now)}
          </span>
        </div>
        {!isPassed(goal, now) && <p className="text-xs text-slate-600">{progressSentence(goal, now)}</p>}
        <div className="flex gap-4">
          <Link to={`/goals/${goal.id}`} className="flex min-h-11 items-center text-sm font-semibold text-accent-700 hover:underline">
            Goal details
          </Link>
          <Link to="/goals" className="flex min-h-11 items-center text-sm font-semibold text-accent-700 hover:underline">
            Manage goals
          </Link>
        </div>
      </div>
    </section>
  )
}
