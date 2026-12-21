import { CELL, COLS, HEIGHT, PEAK_COL, WIDTH, climberCol, heightAt, topAt } from '../lib/summit'

/**
 * Static pixel summit scene. The climber stands on the slope at a column that
 * follows `percent`; with `percent` undefined (no goals) there is no climber.
 */
export default function SummitScene({ percent }: { percent?: number }) {
  const cols = Array.from({ length: COLS }, (_, c) => c)
  const col = percent == null ? null : climberCol(percent)
  const peakTop = topAt(PEAK_COL)

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="block w-full"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {/* mountain, one stepped column at a time */}
      {cols.map((c) => (
        <g key={c}>
          <rect x={c * CELL} y={topAt(c)} width={CELL} height={HEIGHT - topAt(c)} className="fill-slate-500" />
          {heightAt(c) >= 14 && (
            <rect x={c * CELL} y={topAt(c)} width={CELL} height={CELL * 2} fill="#f8fafc" />
          )}
        </g>
      ))}
      {/* summit flag */}
      <rect x={PEAK_COL * CELL + 3} y={peakTop - 24} width={2} height={24} className="fill-slate-700" />
      <rect x={PEAK_COL * CELL + 5} y={peakTop - 24} width={12} height={8} className="fill-accent-600" />
      {/* climber: 8x16 stick figure standing on the slope */}
      {col != null && (
        <g
          data-climber
          transform={`translate(${col * CELL} ${topAt(col) - 16})`}
          className="fill-slate-900 transition-transform duration-500 motion-reduce:transition-none"
        >
          <rect x={2} y={0} width={4} height={4} />
          <rect x={3} y={4} width={2} height={6} />
          <rect x={0} y={5} width={8} height={2} />
          <rect x={2} y={10} width={2} height={6} />
          <rect x={4} y={10} width={2} height={6} />
        </g>
      )}
    </svg>
  )
}
