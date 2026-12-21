import { describe, expect, it } from 'vitest'
import type { Goal } from '../types'
import { countdownLabel, daysToGo, goalProgress, progressPercent } from './progress'

const D = 86_400_000
const start = new Date(2027, 0, 1).getTime()
const target = start + 100 * D

describe('progressPercent', () => {
  it('is 50% midway', () => {
    expect(progressPercent(start, target, start + 50 * D)).toBe(50)
  })
  it('is 0% before the start date (clamped)', () => {
    expect(progressPercent(start, target, start - 10 * D)).toBe(0)
  })
  it('is 100% after the target date (clamped)', () => {
    expect(progressPercent(start, target, target + 10 * D)).toBe(100)
  })
  it('is 0% at start and 100% at target exactly', () => {
    expect(progressPercent(start, target, start)).toBe(0)
    expect(progressPercent(start, target, target)).toBe(100)
  })
  it('handles zero-length ranges without dividing by zero', () => {
    expect(progressPercent(start, start, start - D)).toBe(0)
    expect(progressPercent(start, start, start)).toBe(100)
    expect(progressPercent(start, start, start + D)).toBe(100)
  })
  it('treats an inverted range like a zero-length one', () => {
    expect(progressPercent(target, start, start - D)).toBe(0)
    expect(progressPercent(target, start, target)).toBe(100)
  })
  it('returns 0 for non-finite input', () => {
    expect(progressPercent(NaN, target, start)).toBe(0)
  })
})

describe('goal helpers', () => {
  const goal: Goal = {
    id: 'g',
    name: 'Test',
    startDate: '2027-01-01',
    targetDate: '2027-04-11', // 100 days later
    createdAt: '2026-12-01T10:00:00.000Z',
  }
  it('computes progress from dates', () => {
    expect(goalProgress(goal, new Date(2027, 1, 20))).toBeCloseTo(50, 1) // tolerance: DST shifts the span by an hour
  })
  it('falls back to createdAt when startDate is absent', () => {
    const g = { ...goal, startDate: undefined, createdAt: '2027-01-01T08:00:00.000Z' }
    expect(goalProgress(g, new Date(2027, 1, 20))).toBeCloseTo(50, 1) // tolerance: DST shifts the span by an hour
  })
  it('counts days and labels the countdown', () => {
    expect(daysToGo(goal, new Date(2027, 3, 1))).toBe(10)
    expect(countdownLabel(goal, new Date(2027, 3, 10))).toBe('1 day to go')
    expect(countdownLabel(goal, new Date(2027, 3, 11))).toBe('Summit day is today')
    expect(countdownLabel(goal, new Date(2027, 3, 12))).toBe('Summit day passed')
  })
})
