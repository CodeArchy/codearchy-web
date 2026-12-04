import { useId, useState } from 'react'
import { TREND } from '../../data/research'

const W = 640
const H = 280
const PAD = { top: 16, right: 132, bottom: 30, left: 40 }
const MAX = 30
const TICKS = [0, 10, 20, 30]
const SERIES = [
  { key: 'all', label: 'All commits', className: 'trend__s1' },
  { key: 'median', label: 'Median repository', className: 'trend__s2' },
]

const x = (i) => PAD.left + (i / (TREND.length - 1)) * (W - PAD.left - PAD.right)
const y = (v) => PAD.top + (1 - v / MAX) * (H - PAD.top - PAD.bottom)
const path = (key) => TREND.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join('')
const pct = (v) => `${v.toLocaleString('en', { maximumFractionDigits: 2 })}%`
const short = (v) => `${v.toLocaleString('en', { maximumFractionDigits: 1 })}%`
const pretty = (q) => q.replace('-', ' ')

/**
 * The study's headline as a line chart: the share of commits that carry an AI tool's trace,
 * pooled and in the median repository. Hover, or focus and use the arrow keys, for each quarter;
 * the same numbers are in a table for screen readers.
 */
export default function TrendChart() {
  const [active, setActive] = useState(null)
  const tableId = useId()
  const last = TREND.length - 1
  const step = x(1) - x(0)

  const onKey = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const d = e.key === 'ArrowRight' ? 1 : -1
      setActive((a) => Math.min(last, Math.max(0, (a ?? last) + (a == null ? 0 : d))))
    } else if (e.key === 'Escape') setActive(null)
  }

  const a = active == null ? null : TREND[active]

  return (
    <figure className="trend">
      <ul className="trend__legend" aria-hidden="true">
        {SERIES.map((s) => (
          <li key={s.key} className={s.className}>
            <i /> {s.label}
          </li>
        ))}
      </ul>
      <div className="trend__plot">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Share of commits with an AI tool's trace, 2023 to 2026: near zero until 2025, then 28.7% of all commits and 9.3% in the median repository by late 2026."
          aria-describedby={tableId}
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
          onMouseLeave={() => setActive(null)}
        >
          {TICKS.map((t) => (
            <g key={t} className="trend__grid">
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
                {t}%
              </text>
            </g>
          ))}
          {TREND.map((d, i) =>
            d.quarter.endsWith('Q1') ? (
              <text key={d.quarter} className="trend__year" x={x(i)} y={H - 8} textAnchor={i ? 'middle' : 'start'}>
                {d.quarter.slice(0, 4)}
              </text>
            ) : null
          )}

          {a && <line className="trend__cross" x1={x(active)} x2={x(active)} y1={PAD.top} y2={H - PAD.bottom} />}

          {SERIES.map((s) => (
            <g key={s.key} className={s.className}>
              <path className="trend__line" d={path(s.key)} />
              <circle className="trend__dot" cx={x(last)} cy={y(TREND[last][s.key])} r="4" />
              {a && <circle className="trend__dot" cx={x(active)} cy={y(a[s.key])} r="4.5" />}
            </g>
          ))}

          {/* Direct labels at the end of each line. */}
          <text className="trend__end" x={x(last) + 10} y={y(TREND[last].all)} dy="0.32em">
            <tspan className="trend__end-value">{short(TREND[last].all)}</tspan>
            <tspan x={x(last) + 10} dy="1.25em">all commits</tspan>
          </text>
          <text className="trend__end" x={x(last) + 10} y={y(TREND[last].median)} dy="0.32em">
            <tspan className="trend__end-value">{short(TREND[last].median)}</tspan>
            <tspan x={x(last) + 10} dy="1.25em">median repo</tspan>
          </text>

          {TREND.map((d, i) => (
            <rect key={d.quarter} className="trend__hit" x={x(i) - step / 2} y={PAD.top} width={step} height={H - PAD.top - PAD.bottom} onMouseEnter={() => setActive(i)} />
          ))}
        </svg>

        {a && (
          // Pinned top left, where the curve never goes, so it never covers the lines.
          <div className="trend__tip" style={{ left: `${(PAD.left / W) * 100}%` }} aria-live="polite">
            <strong>{pretty(a.quarter)}</strong>
            {SERIES.map((s) => (
              <span key={s.key} className={s.className}>
                <i /> {s.label} <b>{pct(a[s.key])}</b>
              </span>
            ))}
          </div>
        )}
      </div>

      <table className="sr-only" id={tableId}>
        <caption>Share of commits with an AI tool’s trace, per quarter</caption>
        <thead>
          <tr>
            <th scope="col">Quarter</th>
            <th scope="col">All commits</th>
            <th scope="col">Median repository</th>
          </tr>
        </thead>
        <tbody>
          {TREND.map((d) => (
            <tr key={d.quarter}>
              <th scope="row">{pretty(d.quarter)}</th>
              <td>{pct(d.all)}</td>
              <td>{pct(d.median)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>Commits whose git history records an AI coding tool, per quarter, in 62 popular repositories. 2026 Q4 runs to 26 November.</figcaption>
    </figure>
  )
}
