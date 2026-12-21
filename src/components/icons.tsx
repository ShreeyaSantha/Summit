import type { ReactNode, SVGProps } from 'react'
import type { Equipment } from '../types'

function Icon({ children, ...p }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...p}
    >
      {children}
    </svg>
  )
}
type P = SVGProps<SVGSVGElement>

export const HomeIcon = (p: P) => (
  <Icon {...p}><path d="M3 11l9-8 9 8" /><path d="M5 10v10h5v-6h4v6h5V10" /></Icon>
)
export const GoalsIcon = (p: P) => (
  <Icon {...p}><path d="M3 20l6-10 4 6 2-3 6 7z" /><path d="M9 10l1.5 2" /></Icon>
)
export const ProfileIcon = (p: P) => (
  <Icon {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></Icon>
)
export const PlusIcon = (p: P) => (
  <Icon strokeWidth="2.4" {...p}><path d="M12 5v14M5 12h14" /></Icon>
)
export const ChevronRightIcon = (p: P) => (
  <Icon {...p}><path d="M9 6l6 6-6 6" /></Icon>
)
export const BackIcon = (p: P) => (
  <Icon {...p}><path d="M15 6l-6 6 6 6" /></Icon>
)
const HikeIcon = (p: P) => (
  <Icon {...p}><path d="M2 20l7-12 4 6 3-4 6 10z" /></Icon>
)
const RunIcon = (p: P) => (
  <Icon {...p}><circle cx="14" cy="4.5" r="1.8" /><path d="M8 21l3-6-2-3 3-3 3 3h3M6 11l3-3" /></Icon>
)
const StrengthIcon = (p: P) => (
  <Icon {...p}><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" /></Icon>
)
const OtherIcon = (p: P) => (
  <Icon {...p}><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></Icon>
)

const StairsIcon = (p: P) => (
  <Icon {...p}><path d="M3 20h5v-5h5v-5h5V5h3" /></Icon>
)
const TreadmillIcon = (p: P) => (
  <Icon {...p}><circle cx="15" cy="4.5" r="1.8" /><path d="M10 14l3-4 3 2 2-1M3 19h18M5 16h6" /></Icon>
)

const byType: Record<Equipment, (p: P) => ReactNode> = {
  stairmaster: StairsIcon,
  treadmill: TreadmillIcon,
  hike: HikeIcon,
  run: RunIcon,
  strength: StrengthIcon,
  other: OtherIcon,
}
export const ActivityIcon = ({ equipment, ...p }: P & { equipment: Equipment }) => byType[equipment](p)
