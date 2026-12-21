import NextWorkoutCard from '../components/NextWorkoutCard'
import SummitHeader from '../components/SummitHeader'
import { todayISO } from '../lib/dates'
import {sortGoalsForHeader } from '../lib/selectors'
import { useActivities, useGoals } from '../lib/store'

export default function Home() {
  const goals = sortGoalsForHeader(useGoals(), todayISO())
  const activities = useActivities()

  return (
    // Extra bottom padding clears the pinned Next workout card (on top of the layout's nav padding).
    <div className="pb-[12rem]">
      <h1 className="sr-only pb-6">Home</h1>
      <SummitHeader goals={goals} />
      <NextWorkoutCard activities={activities} />
    </div>
  )
}
