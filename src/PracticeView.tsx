import { type CSSProperties } from 'react'
import { type ExerciseGuide } from './exerciseGuides'
import { fmt } from './experiments'

export const amount = (n: number, unit: string) => {
  // Rounding day 69 up to 50% would contradict the lesson.
  const number =
    unit === '%' && n !== 50 && Math.abs(n - 50) < 0.05
      ? fmt(n)
      : n.toLocaleString('en-US', { maximumFractionDigits: Math.abs(n) < 1 ? 3 : 2 })
  return unit === '$' ? '$' + number : number + unit
}

const controls: Record<string, string> = {
  'first-lab': 'Chance assigned to teal (%)',
  pca: 'Ruler angle (°)',
  framing: 'Visitors reaching checkout (%)',
  'chess-engine': 'Turns ahead',
  sampling: 'Replies in the first poll',
  hypotheses: 'Trips',
  calculus: 'Price ($)',
  'gradient-descent': 'Step size',
  regularization: 'Penalty strength',
  recurrent: 'Quiet hours',
  variational: 'Width of the spread',
  diffusion: 'Signal strength',
  'graph-networks': 'Rounds of messages',
  contrastive: 'Lead over each rival',
  'policy-gradient': 'Expected points',
  retrieval: 'Passage slots',
  decisions: 'Extra visitors per 100',
  cbam: 'Fraction of edge kept',
  unet: 'Saved maps',
  'neighbor-scores': 'Similarity to you',
  'anomaly-detection': 'Vibration relative to normal',
  mahalanobis: 'Usual correlation',
}
export function inputName(id: string, fallback: string) {
  return controls[id] ?? fallback
}

function Tanks({ values, guide }: { values: number[]; guide: ExerciseGuide }) {
  return (
    <div className="memoryPair">
      {values.map((value, j) => (
        <div key={j} className="memoryExample">
          <span>{guide.labels[j]}</span>
          <div className="vessel">
            <div className="volume" style={{ height: value + '%' }} />
            <div className="graduations" />
          </div>
          <strong>{amount(value, '%')}</strong>
          <small>remaining</small>
        </div>
      ))}
      <div className="halfLevel">
        <span>50%</span>
      </div>
    </div>
  )
}

function ContextPicture({ id, x }: { id: string; x: number }) {
  if (id === 'sql' || id === 'python') {
    const sql = id === 'sql'
    return (
      <div
        className="orderCopies"
        aria-label={sql ? 'Order 1 on each row' : 'All receipts, including retries'}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} inert={i >= (sql ? x : x + 2)} data-repeat={sql ? i > 0 : i > 1}>
            {sql ? 'Order 1' : i === 1 ? 'ID B' : 'ID A'}
            <b>{sql ? '$30' : i === 1 ? '$8' : '$12'}</b>
          </span>
        ))}
      </div>
    )
  }
  if (id === 'graph-networks')
    return (
      <div className="stopRow">
        {['A', 'B', 'C'].map((stop, k) => (
          <span key={k} data-lit={k <= x}>
            {stop}
          </span>
        ))}
      </div>
    )
  if (id === 'ranking' || id === 'alpha-beta' || id === 'retrieval' || id === 'audio-convolution') {
    const list =
      id === 'ranking'
        ? 'ranking'
        : id === 'retrieval'
          ? 'facts'
          : id === 'alpha-beta'
            ? 'replies'
            : 'audio'
    const labels =
      list === 'facts'
        ? ['Camera', 'Camera', 'Battery', 'Camera', 'Warranty', 'Battery']
        : Array.from({ length: list === 'replies' ? 8 : list === 'ranking' ? 10 : 9 }, (_, i) =>
            list === 'audio' ? String(i) : String(i + 1),
          )
    return (
      <div className={'sampleCells ' + list}>
        {labels.map((t, i) => (
          <span
            key={i}
            data-lit={
              list === 'facts' || list === 'replies'
                ? i < x
                : list === 'ranking'
                  ? i < 5
                  : i >= 2 && i < 5
            }
            data-selected={
              list === 'facts'
                ? i < x && labels.indexOf(t) === i
                : list === 'audio'
                  ? x === i
                  : x === i + 1
            }
          >
            {list === 'ranking' && x === i + 1
              ? '★'
              : list === 'replies'
                ? x === i + 1
                  ? '3'
                  : '9'
                : t}
          </span>
        ))}
      </div>
    )
  }
  if (id === 'segmentation-training' || id === 'trees') {
    const mask = id === 'segmentation-training'
    return (
      <div className="pixelGroups">
        {[0, 1].map((j) => {
          const count = mask ? (j ? 40 : 50) : j ? 6 : 4,
            filled = mask ? (j ? 40 - x : x) : j ? 4 - x : x
          return (
            <div key={j}>
              <div className={mask ? 'maskPixels' : 'treeDots'}>
                {Array.from({ length: count }, (_, i) => (
                  <i key={i} data-lit={i < filled} />
                ))}
              </div>
              {mask
                ? j
                  ? 'Extra marks'
                  : 'Correct marks'
                : (j ? 'Active' : 'Inactive') + ' · ' + filled + ' cancel'}
            </div>
          )
        })}
      </div>
    )
  }
  if (id === 'pca') {
    const angle = (x * Math.PI) / 180,
      dx = 80 * Math.cos(angle),
      dy = -80 * Math.sin(angle)
    const k = 0.55 * (Math.cos(angle) + Math.sin(angle))
    return (
      <svg
        className="miniProjection"
        viewBox="-120 -92 240 184"
        aria-label="Dotted lines project the blue dots onto the ruler"
      >
        <line x1={-dx} x2={dx} y1={-dy} y2={dy} stroke="var(--muted)" strokeWidth={3} />
        {[-1, 1].map((s) => (
          <g key={s}>
            <line
              x1={44 * s}
              y1={-44 * s}
              x2={s * k * dx}
              y2={s * k * dy}
              stroke="var(--deep)"
              strokeDasharray="3 3"
            />
            <circle cx={s * k * dx} cy={s * k * dy} r={8} fill="var(--secondDot)" />
            <circle
              cx={44 * s}
              cy={-44 * s}
              r={5}
              fill="var(--deep)"
              stroke="var(--bg)"
              strokeWidth={2}
            />
          </g>
        ))}
      </svg>
    )
  }
  return null
}

export function PracticeView({
  guide,
  id,
  x,
  values,
  limits,
}: {
  guide: ExerciseGuide
  id: string
  x: number
  values: number[]
  limits: [number, number]
}) {
  if (id === 'lstm')
    return (
      <div className="practiceView">
        <Tanks values={values} guide={guide} />
      </div>
    )
  const min = limits[0]
  const max =
    guide.unit === '%'
      ? 100
      : [
            'channel-attention',
            'spatial-attention',
            'ranking',
            'segmentation-training',
            'recommender',
          ].includes(id)
        ? 1
        : limits[1]
  const percent = (v: number) => (100 * (v - min)) / (max - min || 1)
  const base = percent(0)
  return (
    <div className="practiceView">
      <ContextPicture id={id} x={x} />
      {guide.labels.map((l, j) => {
        const endpoint = percent(values[j])
        return (
          <div key={j} className="measureRow">
            <span>{l}</span>
            <strong>{amount(values[j], guide.unit)}</strong>
            <div className="measureTrack" aria-hidden="true">
              <i
                style={
                  {
                    left: Math.min(endpoint, base) + '%',
                    width: Math.abs(endpoint - base) + '%',
                  } as CSSProperties
                }
              />
              {min < 0 && <b style={{ left: base + '%' }} />}
            </div>
          </div>
        )
      })}
    </div>
  )
}
