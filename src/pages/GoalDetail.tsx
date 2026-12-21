import { Link, useNavigate, useParams } from 'react-router-dom'
import ActivityRow from '../components/ActivityRow'
import EmptyState from '../components/EmptyState'
import PageHeader, { secondaryBtn } from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import { formatDate } from '../lib/dates'
import { countdownLabel, goalProgress, goalStartDate, progressSentence } from '../lib/progress'
import { sortActivities } from '../lib/selectors'
import { deleteGoal, useActivities, useGoals } from '../lib/store'

export default function GoalDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const goal = useGoals().find((g) => g.id === id)
  const activities = sortActivities(useActivities().filter((a) => a.goalId === id))

  if (!goal) {
    return (
      <>
        <PageHeader title="Goal not found" back="/goals" />
        <EmptyState title="We couldn't find that goal" action={{ label: 'Back to goals', to: '/goals' }} />
      </>
    )
  }

  const now = new Date()
  const pct = goalProgress(goal, now)

  return (
    <>
      <PageHeader title={goal.name} back="/goals" />
      <section aria-label="Goal summary" className="rounded-2xl border border-slate-200 bg-white p-4">
        {goal.location && <p className="text-sm text-slate-600">{goal.location}</p>}
        <div className="mt-3">
          <ProgressBar value={pct} label={`${goal.name} progress`} valueText={progressSentence(goal, now)} />
          <div className="mt-2 flex items-baseline justify-between text-sm">
            <span className="text-lg font-semibold">{Math.round(pct)}%</span>
            <span className="font-medium text-accent-700">{countdownLabel(goal, now)}</span>
          </div>
          <p className="mt-1 text-xs text-slate-600">{progressSentence(goal, now)}</p>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-slate-600">Start</dt><dd className="font-medium">{formatDate(goalStartDate(goal))}</dd></div>
          <div><dt className="text-slate-600">Target</dt><dd className="font-medium">{formatDate(goal.targetDate)}</dd></div>
        </dl>
        {goal.note && <p className="mt-4 text-sm text-slate-700">{goal.note}</p>}
        <div className="mt-4 flex gap-2">
          <Link to={`/goals/${goal.id}/edit`} className={secondaryBtn}>Edit</Link>
          <button
            type="button"
            className={`${secondaryBtn} text-red-700`}
            onClick={() => {
              if (window.confirm(`Delete "${goal.name}"? Its activities will be kept.`)) {
                deleteGoal(goal.id)
                navigate('/goals', { replace: true })
              }
            }}
          >
            Delete
          </button>
        </div>
      </section>

      <h2 className="mb-3 mt-8 text-lg font-semibold">Activities</h2>
      {activities.length === 0 ? (
        <EmptyState title="No activities yet" message="Record a workout and link it to this goal." action={{ label: 'Record workout', to: '/record' }} />
      ) : (
        <ul className="space-y-2">
          {activities.map((a) => <ActivityRow key={a.id} activity={a} detailed />)}
        </ul>
      )}
    </>
  )
}
