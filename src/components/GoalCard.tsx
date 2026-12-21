import { Link } from 'react-router-dom'
import { formatDate } from '../lib/dates'
import { countdownLabel, goalProgress, isPassed, progressSentence } from '../lib/progress'
import type { Goal } from '../types'
import ProgressBar from './ProgressBar'

interface Props {
  goal: Goal
  /** Show the summit-illustration placeholder (carousel cards). */
  showIllustration?: boolean
  now?: Date
}

export default function GoalCard({ goal, showIllustration = false, now = new Date() }: Props) {
  const pct = goalProgress(goal, now)
  const passed = isPassed(goal, now)
  return (
    <Link
      to={`/goals/${goal.id}`}
      className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300"
    >
      {showIllustration && (
        // TODO: future summit illustration goes here. Reserved space only.
        <div
          data-slot="summit-illustration"
          aria-hidden="true"
          className="mb-3 flex h-24 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-stone-100 text-xs font-medium uppercase tracking-wide text-slate-400"
        >
          Summit illustration
        </div>
      )}
      <h3 className="text-lg font-semibold leading-snug text-slate-900">{goal.name}</h3>
      {goal.location && <p className="text-sm text-slate-600">{goal.location}</p>}
      <p className="mt-1 text-sm text-slate-600">
        Target: <time dateTime={goal.targetDate}>{formatDate(goal.targetDate)}</time>
      </p>

      <div className="mt-3">
        <ProgressBar
          value={pct}
          label={`${goal.name} progress`}
          valueText={progressSentence(goal, now)}
        />
        <div className="mt-2 flex items-baseline justify-between text-sm">
          <span className="font-semibold text-slate-900">{Math.round(pct)}%</span>
          <span className={passed ? 'font-medium text-slate-600' : 'font-medium text-accent-700'}>
            {countdownLabel(goal, now)}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-600">{progressSentence(goal, now)}</p>
      </div>
    </Link>
  )
}
