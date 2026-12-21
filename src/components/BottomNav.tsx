import { NavLink } from 'react-router-dom'
import { HomeIcon, PlusIcon, ProfileIcon } from './icons'

const tab = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
    isActive ? 'text-accent-700' : 'text-slate-600 hover:text-slate-900'
  }`

export default function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[480px] border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="flex items-end">
        <li className="flex flex-1"><NavLink to="/" end className={tab}><HomeIcon />Home</NavLink></li>
        <li className="flex flex-1 justify-center">
          <NavLink
            to="/record"
            aria-label="Record workout"
            className={({ isActive }) =>
              `-mt-6 mb-1 flex flex-col items-center gap-0.5 text-xs font-semibold ${isActive ? 'text-accent-700' : 'text-slate-700'}`
            }
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-on-brand shadow-lg ring-4 ring-white hover:bg-brand-hover">
              <PlusIcon width={28} height={28} />
            </span>
            Record
          </NavLink>
        </li>
        <li className="flex flex-1"><NavLink to="/profile" className={tab}><ProfileIcon />Profile</NavLink></li>
      </ul>
    </nav>
  )
}
