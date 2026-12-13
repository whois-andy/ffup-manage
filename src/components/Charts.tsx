import { useState } from 'react'

export interface Bar {
  label: string // under the bar (may be shortened)
  title: string // full label in the tooltip
  value: number
  detail?: string // extra line in the tooltip
}

/** One round number at or above max, so the top grid line reads well. */
function niceMax(max: number): number {
  if (max <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(max))
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= max) return m * p
  return 10 * p
}

/**
 * Vertical bars, one series. Tap or hover a bar to see its numbers.
 * Thin bars with a rounded top, 2px gap, recessive grid, no legend (one series).
 */
export function BarChart({
  bars,
  format,
  labelEvery = 1,
  ariaLabel,
}: {
  bars: Bar[]
  format: (v: number) => string
  labelEvery?: number
  ariaLabel: string
}) {
  const [active, setActive] = useState<number | null>(null)
  const W = 340
  const H = 160
  const left = 34
  const bottom = 20
  const top = 6
  const plotW = W - left - 4
  const plotH = H - top - bottom
  const max = niceMax(Math.max(0, ...bars.map((b) => b.value)))
  const slot = plotW / Math.max(1, bars.length)
  const barW = Math.max(2, Math.min(22, slot - 2))
  const y = (v: number) => top + plotH - (v / max) * plotH
  const shown = active !== null ? bars[active] : null

  return (
    <div className="chart" onMouseLeave={() => setActive(null)}>
      <div className="chart-tip" aria-live="polite">
        {shown ? (
          <>
            <b>{shown.title}</b> · {format(shown.value)}
            {shown.detail && <span className="muted"> · {shown.detail}</span>}
          </>
        ) : (
          <span className="muted">&nbsp;</span>
        )}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="chart-svg">
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={left} x2={W - 4} y1={y(max * f)} y2={y(max * f)} className="chart-grid" />
            <text x={left - 6} y={y(max * f) + 4} className="chart-axis" textAnchor="end">
              {format(max * f)}
            </text>
          </g>
        ))}
        {bars.map((b, i) => {
          const x = left + i * slot + (slot - barW) / 2
          const h = Math.max(0, (b.value / max) * plotH)
          const r = Math.min(4, barW / 2, h)
          const yTop = top + plotH - h
          return (
            <g key={i} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)}>
              {/* bigger invisible hit area than the bar itself */}
              <rect x={left + i * slot} y={top} width={slot} height={plotH + bottom} fill="transparent" />
              {h > 0 && (
                <path
                  className={`chart-bar ${active === i ? 'chart-bar-on' : ''}`}
                  d={`M${x},${top + plotH} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + barW - r} Q${x + barW},${yTop} ${x + barW},${yTop + r} V${top + plotH} Z`}
                />
              )}
              {i % labelEvery === 0 && (
                <text x={x + barW / 2} y={H - 5} className="chart-axis" textAnchor="middle">
                  {b.label}
                </text>
              )}
            </g>
          )
        })}
        <line x1={left} x2={W - 4} y1={top + plotH} y2={top + plotH} className="chart-baseline" />
      </svg>
    </div>
  )
}

/** Ranked list with bars: name and value are written out, the bar shows the size. */
export function RankBars({ rows, format }: { rows: { name: string; tag?: string; value: number }[]; format: (v: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ol className="rank">
      {rows.map((r, i) => (
        <li key={r.name + i} className="rank-row">
          <span className="rank-n">{i + 1}</span>
          <div className="rank-main">
            <div className="rank-label">
              <span>
                {r.tag && <span className="model-tag model-tag-sm">{r.tag}</span>} <b>{r.name}</b>
              </span>
              <span className="rank-value">{format(r.value)}</span>
            </div>
            <div className="rank-track">
              <div className="rank-bar" style={{ width: `${(r.value / max) * 100}%` }} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
