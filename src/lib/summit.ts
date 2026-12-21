/** Geometry for the pixel summit scene. Pure, so it is easy to test. */
export const CELL = 8
export const COLS = 40
export const ROWS = 20
export const PEAK_COL = 27
export const WIDTH = COLS * CELL
export const HEIGHT = ROWS * CELL

/** Mountain height in cells at a column (stepped slope up to the peak, steeper down the far side). */
export function heightAt(col: number): number {
  return col <= PEAK_COL
    ? 3 + Math.round((col * 14) / PEAK_COL)
    : Math.max(2, 17 - Math.round(((col - PEAK_COL) * 14) / 12))
}

/** Top edge (px) of the mountain at a column. */
export const topAt = (col: number) => HEIGHT - heightAt(col) * CELL

/** Last climbable column: one short of the peak, which holds the flag. */
export const MAX_CLIMB_COL = PEAK_COL - 1

/** Column the climber stands in for a progress percentage (0-100). */
export function climberCol(percent: number): number {
  const p = Math.min(100, Math.max(0, percent))
  return Math.round((p / 100) * MAX_CLIMB_COL)
}
