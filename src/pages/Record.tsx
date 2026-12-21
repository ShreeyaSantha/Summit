import { useNavigate, useSearchParams } from 'react-router-dom'
import ActivityForm from '../components/ActivityForm'
import type { FormInitial } from '../components/ActivityForm'
import PageHeader from '../components/PageHeader'
import { isEquipment } from '../lib/equipment'
import { addActivity } from '../lib/store'

export default function Record() {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  // Prefill from a recommendation, e.g. /record?equipment=stairmaster&duration=45&intensity=5
  const num = (k: string) => {
    const v = params.get(k)
    const n = v ? Number(v) : NaN
    return Number.isFinite(n) && n >= 0 ? String(n) : ''
  }
  const eq = params.get('equipment')
  const initial: FormInitial = {
    equipment: isEquipment(eq) ? eq : undefined,
    duration: num('duration'),
    intensity: num('intensity'),
    distance: num('distance'),
  }

  return (
    <>
      <PageHeader title="Record workout" back="/" />
      <ActivityForm
        initial={initial}
        submitLabel="Save workout"
        cancelTo="/"
        onSubmit={(input) => {
          addActivity(input)
          navigate('/')
        }}
      />
    </>
  )
}
