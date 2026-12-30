import { useMemo, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowUpRight, RotateCcw } from 'lucide-react'
import { StudyLayer } from './StudyLayer'
import { TrainedLab } from './TrainedLab'
import { modelResearch } from './ModelResearchData'
import { number, type Probe } from './ModelResearchSpec'

const colors = ['var(--deep)', 'var(--secondDot, #009b89)']
function Comparison({ lab }: { lab: Probe }) {
  const [min, max, step, initial] = lab.range
  const [x, change] = useState(initial)
  const data = useMemo(
    () =>
      Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) =>
        lab.values(+(min + i * step).toFixed(9)),
      ),
    [min, max, step, lab],
  )
  const current = lab.values(x)
  const top = Math.max(0, ...data.flat()),
    bottom = Math.min(0, ...data.flat())
  const y = (v: number) => 16 + ((top - v) / (top - bottom)) * 118
  const project = (v: number) => 78 + ((v - min) / (max - min)) * 520
  function scrub(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    const pos = (((e.clientX - box.left) / box.width) * 620 - 78) / 520
    const tick = Math.round(Math.max(0, Math.min(1, pos)) * (data.length - 1))
    change(+(min + tick * step).toFixed(9))
  }
  const label = lab.labels.map((s, i) => s + ' ' + number(current[i])).join('. ')
  return (
    <>
      <p>{lab.setup}</p>
      <div className="modelNumbers">
        {lab.labels.map((name, i) => (
          <div key={name}>
            <span>
              <span
                aria-hidden
                style={{
                  display: 'inline-block',
                  width: 19,
                  verticalAlign: 'middle',
                  borderTop: '3px ' + (i ? 'dashed' : 'solid') + ' ' + colors[i],
                  marginRight: 6,
                }}
              />
              {name}
            </span>
            <b>{number(current[i])}</b>
          </div>
        ))}
      </div>
      <strong style={{ fontSize: 15 }}>{lab.metric}</strong>
      <svg
        style={{
          display: 'block',
          width: '100%',
          height: 'auto',
          overflow: 'visible',
          cursor: 'ew-resize',
          touchAction: 'pan-y',
          userSelect: 'none',
        }}
        viewBox="0 0 620 177"
        role="img"
        aria-label={lab.metric + '. ' + lab.control + ' ' + number(x) + '. ' + label}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          scrub(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) scrub(e)
        }}
      >
        {[top, ...(bottom < 0 && top > 0 ? [0] : []), bottom].map((v) => (
          <g key={v}>
            <line x1="78" x2="598" y1={y(v)} y2={y(v)} stroke="var(--border)" />
            <text x="69" y={y(v) + 5} textAnchor="end" fontSize="17" fill="var(--muted)">
              {number(v)}
            </text>
          </g>
        ))}
        <line
          x1={project(x)}
          x2={project(x)}
          y1="12"
          y2="139"
          stroke="var(--muted)"
          strokeDasharray="3 4"
        />
        {colors.map((color, k) => (
          <g key={k}>
            {lab.discrete ? (
              data.map((pair, i) => (
                <circle
                  key={i}
                  cx={project(min + i * step)}
                  cy={y(pair[k])}
                  r={k ? 3 : 4.6}
                  fill={color}
                />
              ))
            ) : (
              <polyline
                points={data.map((pair, i) => project(min + i * step) + ',' + y(pair[k])).join(' ')}
                fill="none"
                stroke={color}
                strokeWidth={3.6}
                strokeLinejoin="round"
                strokeDasharray={k ? '8 5' : undefined}
              />
            )}
            <circle
              cx={project(x)}
              cy={y(current[k])}
              r={k ? 5 : 8}
              fill={color}
              stroke="var(--bg)"
              strokeWidth="2"
            />
          </g>
        ))}
        {[min, max].map((v) => (
          <text key={v} x={project(v)} y="161" fill="var(--muted)" fontSize="18" textAnchor="middle">
            {number(v)}
          </text>
        ))}
      </svg>
      <div className="modelControl">
        <label>
          {lab.control} <strong>{number(x)}</strong>
          <input
            aria-label={lab.control}
            type="range"
            min={min}
            max={max}
            step={step}
            value={x}
            style={{ '--pos': ((x - min) * 100) / (max - min) + '%' } as CSSProperties}
            onChange={(e) => change(e.currentTarget.valueAsNumber)}
          />
        </label>
        <button aria-label="Reset comparison" title="Reset comparison" onClick={() => change(initial)}>
          <RotateCcw size={17} />
        </button>
      </div>
      <p role="status">{lab.explain(x, ...current)}</p>
      <h3>Derive the result</h3>
      <p>{lab.derive}</p>
      <h3>Test the prediction</h3>
      <p>{lab.check}</p>
      {lab.reference && (
        <a className="modelPaper" target="_blank" rel="noreferrer" href={lab.reference[1]}>
          {lab.reference[0]} <ArrowUpRight size={16} />
        </a>
      )}
    </>
  )
}

export function ModelResearch({ id }: { id: string }) {
  const lab = Object.hasOwn(modelResearch, id) ? modelResearch[id] : undefined
  if (!lab) return null
  return (
    <StudyLayer id="model-research" label="Advanced" title={lab.title}>
      <TrainedLab key={id} id={id}>
        <Comparison lab={lab} />
      </TrainedLab>
    </StudyLayer>
  )
}
