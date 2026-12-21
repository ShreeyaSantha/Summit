import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { listActivities, resetData } from '../lib/store'
import Record from './Record'

const renderAt = (url = '/record') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Record />
    </MemoryRouter>,
  )

beforeEach(() => resetData())
afterEach(() => cleanup())

describe('Record form', () => {
  it('requires equipment and effort', async () => {
    renderAt()
    await userEvent.type(screen.getByLabelText(/duration/i), '30')
    await userEvent.click(screen.getByRole('button', { name: 'Save workout' }))
    expect(screen.getByText('Choose the equipment you used.')).toBeTruthy()
    expect(screen.getByText('Tell us how it felt.')).toBeTruthy()
  })

  it('has no effort preselected', () => {
    renderAt()
    for (const r of screen.getAllByRole('radio')) expect((r as HTMLInputElement).checked).toBe(false)
  })

  it('shows intensity only for stairmaster and treadmill, with the right label', async () => {
    renderAt()
    const select = screen.getByLabelText(/equipment/i)
    expect(screen.queryByLabelText(/^(level|incline)/i)).toBeNull()

    await userEvent.selectOptions(select, 'stairmaster')
    expect(screen.getByLabelText(/^level/i)).toBeTruthy()

    await userEvent.selectOptions(select, 'treadmill')
    expect(screen.getByLabelText(/^incline/i)).toBeTruthy()

    for (const eq of ['run', 'hike', 'strength', 'other']) {
      await userEvent.selectOptions(select, eq)
      expect(screen.queryByLabelText(/^(level|incline)/i)).toBeNull()
    }
  })

  it('prefills from query params', () => {
    renderAt('/record?equipment=stairmaster&duration=45&intensity=5')
    expect((screen.getByLabelText(/equipment/i) as HTMLSelectElement).value).toBe('stairmaster')
    expect((screen.getByLabelText(/duration/i) as HTMLInputElement).value).toBe('45')
    expect((screen.getByLabelText(/^level/i) as HTMLInputElement).value).toBe('5')
  })

  it('ignores an invalid equipment param', () => {
    renderAt('/record?equipment=jetpack')
    expect((screen.getByLabelText(/equipment/i) as HTMLSelectElement).value).toBe('')
  })

  it('saves an activity with equipment, intensity and effort', async () => {
    const before = listActivities().length
    renderAt('/record?equipment=stairmaster&duration=45&intensity=5')
    fireEvent.click(screen.getByLabelText('Easy'))
    await userEvent.click(screen.getByRole('button', { name: 'Save workout' }))
    const saved = listActivities().at(-1)!
    expect(listActivities().length).toBe(before + 1)
    expect(saved).toMatchObject({ equipment: 'stairmaster', durationMin: 45, intensity: 5, effort: 'easy' })
  })
})
