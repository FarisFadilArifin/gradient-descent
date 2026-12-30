import { useState, type CSSProperties } from 'react'
import { RotateCcw, ArrowDown } from 'lucide-react'
import { short } from './traceSpec'
import { traces } from './traces'
import { TraceGeometry } from './TraceGeometry'
import './investigation.css'

export default function CalculationTrace({ slug }: { slug: string }) {
  const spec = traces[slug]
  const [min, max, step, original] = spec.range
  const [value, set] = useState(original)
  const [active, pick] = useState(0)
  const rows = spec.steps(value)
  const start = spec.steps(original)
  const selected = rows[Math.min(active, rows.length - 1)]
  const [name, expression, result, unit, reason] = selected
  return (
    <>
      <h2 id="trace">{spec.title}</h2>
      <p>{spec.setup}</p>
      <figure className="ixTrace">
        <div className="ixDial">
          <label>
            {spec.control} <output>{short(value)}</output>
            <input
              type="range"
              aria-label={spec.control}
              min={min}
              max={max}
              step={step}
              value={value}
              style={{ '--pos': (100 * (value - min)) / (max - min) + '%' } as CSSProperties}
              onChange={(e) => set(e.target.valueAsNumber)}
            />
          </label>
          <button
            title="Reset to the starting value"
            aria-label="Reset calculation"
            onClick={() => {
              set(original)
              pick(0)
            }}
          >
            <RotateCcw size={16} />
          </button>
        </div>
        <TraceGeometry slug={slug} value={value} />
        <div className="ixTable" role="group" aria-label="Inspect a calculation">
          <div>
            <span>Choose a step</span>
            <span>Start · {short(original)}</span>
            <span>Now · {short(value)}</span>
          </div>
          {rows.map(([label, , n, suffix], i) => {
            const prev = start[i][2]
            const delta = n - prev
            const changed = short(prev) !== short(n)
            return (
              <button key={i} aria-pressed={active === i} onClick={() => pick(i)}>
                <span>
                  <b>{i + 1}</b>
                  {label}
                </span>
                <span>{short(prev)}</span>
                <span>
                  {changed && (
                    <ArrowDown
                      className={delta > 0 ? 'ixUp' : ''}
                      size={14}
                      aria-label={delta > 0 ? 'increase' : 'decrease'}
                    />
                  )}
                  {short(n)} {suffix}
                </span>
              </button>
            )
          })}
        </div>
        <div className="ixDetail" aria-live="polite">
          <b>{name}</b>
          <code>
            {expression}{' '}
            <strong>
              {Number(short(result)) === result ? '=' : '≈'} {short(result)} {unit}
            </strong>
          </code>
          <p>{reason}</p>
        </div>
        <figcaption>{spec.read(value)}</figcaption>
      </figure>
    </>
  )
}
