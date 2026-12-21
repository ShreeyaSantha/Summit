import { Link } from 'react-router-dom'
import GoalCard from '../components/GoalCard'
import PageHeader, { primaryBtn } from '../components/PageHeader'
import { sortGoals } from '../lib/selectors'
import { useGoals } from '../lib/store'

export default function Goals() {
  const goals = sortGoals(useGoals())
  return (
    <>
      <PageHeader title="Goals" back="/" action={<Link to="/goals/new" className={primaryBtn}>Add goal</Link>} />
      {goals.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
          No goals yet. Use “Add goal” to set a summit date.
        </p>
      ) : (
        <ul className="space-y-3">
          {goals.map((g) => (
            <li key={g.id}><GoalCard goal={g} /></li>
          ))}
        </ul>
      )}
    </>
  )
}
