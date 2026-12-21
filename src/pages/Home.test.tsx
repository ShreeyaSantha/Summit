import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { deleteActivity, deleteGoal, listActivities, listGoals, resetData } from '../lib/store'
import Home from './Home'

const renderHome = () =>
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  )

beforeEach(() => resetData())
afterEach(() => cleanup())

describe('Home: summit header', () => {
  it('shows the first upcoming goal with progress, countdown and text equivalent', () => {
    renderHome()
    expect(screen.getByRole('heading', { name: 'Hike Mount Fuego' })).toBeTruthy()
    const bar = screen.getByRole('progressbar', { name: 'Hike Mount Fuego progress' })
    expect(Number(bar.getAttribute('aria-valuenow'))).toBeGreaterThan(0)
    expect(bar.getAttribute('aria-valuetext')).toMatch(/% of the way to your goal/)
    expect(screen.getByText('75 days to go')).toBeTruthy()
    expect(screen.getByRole('button', { name: /show next goal/i }).textContent).toBe('1 of 3')
    expect(document.querySelector('[data-climber]')).not.toBeNull()
  })

  it('cycles through goals, ending on the passed one with the climber at the top', async () => {
    renderHome()
    const btn = () => screen.getByRole('button', { name: /show next goal/i })
    await userEvent.click(btn())
    expect(screen.getByRole('heading', { name: 'Hike the Alps' })).toBeTruthy()
    expect(btn().textContent).toBe('2 of 3')
    await userEvent.click(btn())
    expect(screen.getByRole('heading', { name: 'Half-day ridge trek' })).toBeTruthy()
    expect(screen.getByText('Summit day passed')).toBeTruthy()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100')
    await userEvent.click(btn())
    expect(screen.getByRole('heading', { name: 'Hike Mount Fuego' })).toBeTruthy()
  })

  it('with no goals: scene without a climber and a small add-goal link', () => {
    for (const g of listGoals()) deleteGoal(g.id)
    renderHome()
    expect(document.querySelector('[data-climber]')).toBeNull()
    expect(screen.getByRole('link', { name: 'Add a goal to track your summit date' }).getAttribute('href')).toBe('/goals/new')
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Next workout' })).toBeTruthy()
  })
})

describe('Home: last session line', () => {
  it('shows the latest activity and links to its detail', () => {
    renderHome()
    const link = screen.getByRole('link', { name: 'Last: Stairmaster, 40 min, level 5 · Easy' })
    expect(link.getAttribute('href')).toBe('/activity/stair-9')
  })

  it('is hidden when there are no activities', () => {
    for (const a of listActivities()) deleteActivity(a.id)
    renderHome()
    expect(screen.queryByText(/^Last:/)).toBeNull()
    expect(screen.getByRole('heading', { name: 'Next workout' })).toBeTruthy()
  })
})

describe('Home: next workout card', () => {
  it('shows the recommendation and links to a prefilled /record', () => {
    renderHome()
    expect(screen.getByText('45 min at level 5')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Start this session' }).getAttribute('href')).toBe(
      '/record?equipment=stairmaster&duration=45&intensity=5',
    )
  })

  it('updates when another equipment is chosen', async () => {
    renderHome()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Equipment' }), 'treadmill')
    expect(screen.getByText('20 min at incline 1')).toBeTruthy()
    expect(screen.getByText('Starting point for your first Treadmill session.')).toBeTruthy()
  })

  it('has no recent-activity list or See all link', () => {
    renderHome()
    expect(screen.queryByText('Recent activity')).toBeNull()
    expect(screen.queryByText(/see all/i)).toBeNull()
  })
})
