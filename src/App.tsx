import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import ActivityDetail from './pages/ActivityDetail'
import GoalDetail from './pages/GoalDetail'
import GoalForm from './pages/GoalForm'
import Goals from './pages/Goals'
import Home from './pages/Home'
import Login from './pages/Login'
import Profile from './pages/Profile'
import Record from './pages/Record'

function Layout() {
  return (
    <div className="relative mx-auto min-h-dvh max-w-[480px] bg-stone-50 shadow-sm">
      {/* pb-32 keeps the last item scrollable clear of the fixed nav (+ raised Record button). */}
      <main className="px-4 pb-32 pt-6">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="goals" element={<Goals />} />
          <Route path="goals/new" element={<GoalForm />} />
          <Route path="goals/:id" element={<GoalDetail />} />
          <Route path="goals/:id/edit" element={<GoalForm />} />
          <Route path="record" element={<Record />} />
          <Route path="activity/:id" element={<ActivityDetail />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
