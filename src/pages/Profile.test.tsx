import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { listActivities, resetData } from '../lib/store'
import ActivityDetail from './ActivityDetail'
import Profile from './Profile'

const renderApp = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/profile" element={<Profile />} />
        <Route path="/activity/:id" element={<ActivityDetail />} />
        <Route path="/login" element={<p>login page</p>} />
      </Routes>
    </MemoryRouter>,
  )

beforeEach(() => resetData())
afterEach(() => cleanup())

describe('Profile', () => {
  it('lists history first (newest first, linked), then the account section', () => {
    renderApp('/profile')
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings).toEqual(['History', 'Account'])
    const rows = within(screen.getByRole('region', { name: 'History' })).getAllByRole('link')
    expect(rows).toHaveLength(listActivities().length)
    expect(rows[0].getAttribute('href')).toBe('/activity/stair-9')
    expect(screen.getByRole('link', { name: 'Goals' }).getAttribute('href')).toBe('/goals')
  })

  it('signs out to /login', async () => {
    renderApp('/profile')
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(screen.getByText('login page')).toBeTruthy()
  })
})

describe('Activity detail', () => {
  it('shows all fields', () => {
    renderApp('/activity/stair-9')
    expect(screen.getByRole('heading', { name: 'Stairmaster' })).toBeTruthy()
    expect(screen.getByText('40 min')).toBeTruthy()
    expect(screen.getByText('Level')).toBeTruthy()
    expect(screen.getByText('Easy')).toBeTruthy()
    expect(screen.getByText('Legs felt strong.')).toBeTruthy()
  })

  it('edits and saves', async () => {
    renderApp('/activity/stair-9')
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }))
    const duration = screen.getByLabelText(/duration/i)
    await userEvent.clear(duration)
    await userEvent.type(duration, '50')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(listActivities().find((a) => a.id === 'stair-9')?.durationMin).toBe(50)
    expect(screen.getByText('50 min')).toBeTruthy()
  })

  it('handles an unknown id', () => {
    renderApp('/activity/nope')
    expect(screen.getByText("We couldn't find that activity")).toBeTruthy()
  })
})
