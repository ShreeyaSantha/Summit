import { describe, expect, it } from 'vitest'
import { MAX_CLIMB_COL, PEAK_COL, climberCol, heightAt } from './summit'

describe('summit geometry', () => {
  it('places the climber along the slope by progress', () => {
    expect(climberCol(0)).toBe(0)
    expect(climberCol(62)).toBe(Math.round(0.62 * MAX_CLIMB_COL))
    expect(climberCol(100)).toBe(MAX_CLIMB_COL)
  })
  it('clamps out-of-range progress', () => {
    expect(climberCol(-5)).toBe(0)
    expect(climberCol(250)).toBe(MAX_CLIMB_COL)
  })
  it('climber never overlaps the flag column and the slope rises to the peak', () => {
    expect(MAX_CLIMB_COL).toBeLessThan(PEAK_COL)
    expect(heightAt(PEAK_COL)).toBeGreaterThan(heightAt(0))
  })
})
