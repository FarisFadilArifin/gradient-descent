import type { ReactNode } from 'react'
import { short } from './traceSpec'
import traces from './tracesFoundations'
import './foundationTrace.css'

const blue = 'var(--deep)'
const green = 'var(--ftGreen)'
const neutral = 'var(--muted)'
const ink = 'var(--ink)'
const paper = 'var(--paper)'
const line = 'var(--border)'

type Metric = [color: string, label: string, value: string]

function Diagram({
  title,
  metrics,
  caption,
  children,
}: {
  title: string
  metrics: Metric[]
  caption: string
  children: ReactNode
}) {
  return (
    <div className="ftSceneHost">
      <div className="ftScene">
        <svg
          viewBox="0 0 344 206"
          role="img"
          aria-label={title + '. ' + metrics.map(([, name, value]) => name + ' ' + value).join('. ')}
        >
          {children}
        </svg>
        <div className="ftRead">
          <strong>{title}</strong>
          {metrics.map(([color, name, value]) => (
            <div key={name}>
              <i style={{ background: color }} />
              <span>{name}</span>
              <b>{value}</b>
            </div>
          ))}
          <p>{caption}</p>
        </div>
      </div>
    </div>
  )
}

function mark(x: number, y: number, color: string, r = 5) {
  return <circle cx={x} cy={y} fill={color} r={r} stroke={paper} strokeWidth="1.5" />
}

function PriceSlopes({ h }: { h: number }) {
  const x = (p: number) => 168 + (p - 4) * 64
  const y = (v: number) => 20 + (27 - v) * 13
  const P = (p: number) => x(p) + ',' + y(p * (10 - p))
  const a = 4 - h,
    b = 4 + h
  const start = 1.9,
    end = 6.1
  // A quadratic Bézier with equally spaced x coordinates represents this parabola exactly.
  const control = start * (10 - start) + (10 - 2 * start) * (4 - start)
  return (
    <Diagram
      title="Revenue at three prices"
      metrics={[
        [blue, 'Left slope', short(2 + h)],
        [green, 'Right slope', short(2 - h)],
        [neutral, 'End to end', '2'],
      ]}
      caption="The dashed line joins the outer prices. It stays parallel to the tangent at $4 as the two samples move."
    >
      {[16, 20, 24].map((v) => (
        <g key={v}>
          <path d={`M30 ` + y(v) + 'H322'} stroke={line} />
          <text x="24" y={y(v) + 4} textAnchor="end">
            {v}
          </text>
        </g>
      ))}
      <text x="9" y="17">
        Revenue ($)
      </text>
      {[2, 3, 4, 5, 6].map((p) => (
        <text key={p} x={x(p)} y="192" textAnchor="middle">
          ${p}
        </text>
      ))}
      <path
        d={'M' + P(start) + ' Q' + x(4) + ',' + y(control) + ' ' + P(end)}
        fill="none"
        stroke={ink}
        strokeWidth="2"
        opacity=".55"
      />
      <path
        d={'M' + x(2) + ' ' + y(20) + ' L' + x(5.35) + ' ' + y(26.7)}
        stroke={neutral}
        opacity=".6"
        strokeWidth="1.4"
      />
      {[a, 4, b].map((p) => (
        <path key={p} d={'M' + P(p) + 'V174'} stroke={line} strokeDasharray="3 4" />
      ))}
      <path
        d={'M' + P(a) + ' L' + P(b)}
        stroke={neutral}
        fill="none"
        strokeWidth={1.8}
        strokeDasharray="4 4"
      />
      <path d={'M' + P(a) + ' L' + P(4)} stroke={blue} strokeWidth={3} />
      <path d={'M' + P(4) + ' L' + P(b)} stroke={green} strokeWidth={3} />
      {mark(x(a), y(a * (10 - a)), blue, h < 0.25 ? 3 : 5)}
      {mark(x(b), y(b * (10 - b)), green, h < 0.25 ? 3 : 5)}
      {mark(x(4), y(24), ink, h < 0.25 ? 3 : 5)}
      <text className="ftStrong" x={x(4)} y={y(24) - 14} textAnchor="middle">
        $24
      </text>
    </Diagram>
  )
}

function Diagonal({ reading }: { reading: number }) {
  const rows = traces.pca.steps(reading)
  const a = rows[3][2],
    b = rows[4][2]
  const x = (value: number) => 60 + 20 * value
  const y = (value: number) => 173 - 20 * value
  const original = x(5) + ',' + y(reading)
  const restored = x(a) + ',' + y(b)
  const sign = Math.sign(reading - 4)
  return (
    <Diagram
      title="Two readings, one direction"
      metrics={[
        [blue, 'Measured', '[5, ' + reading + ']'],
        [green, 'Restored', '[' + short(a) + ', ' + short(b) + ']'],
        [neutral, 'Training mean', '[3, 2]'],
      ]}
      caption={
        reading === 4
          ? 'Both marks coincide. The point already lies on the diagonal.'
          : 'The dotted segment is exactly what the one-number code loses. It meets the retained line at a right angle.'
      }
    >
      {[0, 2, 4, 6, 8].map((v) => (
        <g key={v}>
          <path d={'M' + x(v) + ' ' + y(8) + 'V173 M60 ' + y(v) + 'H260'} stroke={line} fill="none" />
          <text x={x(v)} y={192} textAnchor="middle">
            {v}
          </text>
          <text x={48} y={y(v) + 4} textAnchor="end">
            {v}
          </text>
        </g>
      ))}
      <text className="ftStrong" x={20} y={95} transform="rotate(-90 20 95)" textAnchor="middle">
        Sensor 2
      </text>
      <text className="ftStrong" x={304} y={192} textAnchor="middle">
        Sensor 1
      </text>
      <path d="M80 173 L240 13" stroke={neutral} strokeWidth="1.8" />
      <path d={'M' + x(3) + ' ' + y(2) + ' L' + restored} stroke={green} strokeWidth="3.5" />
      <path
        d={'M' + original + ' L' + restored}
        stroke={blue}
        strokeDasharray="4 4"
        strokeWidth="2"
        className="ftDash"
      />
      {Math.abs(reading - 4) >= 2 && (
        <path
          d={`M` + (x(a) - sign * 6) + ' ' + (y(b) - sign * 6) + 'l6 -6 ' + sign * 6 + ' ' + sign * 6}
          fill="none"
          stroke={neutral}
        />
      )}
      {mark(x(3), y(2), neutral, reading === 0 ? 9 : 5)}
      {mark(x(a), y(b), green, reading === 4 ? 9 : 5.5)}
      {mark(x(5), y(reading), blue, 5)}
    </Diagram>
  )
}

function Descent({ step }: { step: number }) {
  const rows = traces['gradient-descent'].steps(step)
  const start = rows[0][2]
  const next = rows[3][2]
  const x = (w: number) => 172 + (110 * w) / Math.abs(start)
  const y = (w: number) => 168 - 117 * (w / start) ** 2
  return (
    <Diagram
      title={'Update ' + step + ' on the loss curve'}
      metrics={[
        [neutral, 'Start weight', short(start)],
        [blue, 'End weight', short(next)],
        [green, 'Loss retained', '36%'],
      ]}
      caption="The axes zoom in with each update. The dotted path crosses zero and lands lower on the curve."
    >
      <path d="M20 168H324M172 10V174" stroke={line} fill="none" />
      <text x={172} y={192} textAnchor="middle">
        0
      </text>
      <path d="M46 14.487Q172 321.513 298 14.487" fill="none" stroke={green} strokeWidth="2.5" />
      <path
        d={'M' + x(start) + ' ' + y(start) + 'V168M' + x(next) + ' ' + y(next) + 'V168'}
        stroke={neutral}
        strokeDasharray="3 4"
        fill="none"
      />
      <path
        d={'M' + x(start) + ' ' + y(start) + 'L' + x(next) + ' ' + y(next)}
        stroke={blue}
        strokeDasharray="4 4"
        strokeWidth="2"
        className="ftDash"
      />
      {mark(x(start), y(start), neutral, 5)}
      <circle cx={x(next)} cy={y(next)} r="11" fill={blue} opacity=".13" />
      {mark(x(next), y(next), blue, 6)}
      <text textAnchor="middle" x={x(start)} y={192}>
        {short(start)}
      </text>
      <text textAnchor="middle" x={x(next)} y={192}>
        {short(next)}
      </text>
      <text
        x={x(start) + (start > 0 ? -12 : 12)}
        y={y(start) - 10}
        textAnchor={start > 0 ? 'end' : 'start'}
      >
        Loss {short(start * start)}
      </text>
      <text
        x={x(next) + (next > 0 ? 12 : -12)}
        y={y(next) + 10}
        style={{ fill: blue }}
        textAnchor={next > 0 ? 'start' : 'end'}
      >
        {short(next * next)}
      </text>
    </Diagram>
  )
}

// Highlight the parts of the two populations that actually enter review.
// Equal-width origin bars show conditional rates. Queue widths use absolute counts.
function Queue({ rate }: { rate: number }) {
  const rows = traces.bayes.steps(rate)
  const [faults, falseAlarms, queue, precision] = rows.map((r) => r[2])
  const boundary = 20 + (304 * faults) / queue
  const alarmX = 194 + (65 * falseAlarms) / 9900
  return (
    <Diagram
      title="Inside the review queue"
      metrics={[
        [blue, 'Defective', short(faults)],
        [green, 'Good parts', short(falseAlarms)],
        [ink, 'Precision', short(precision) + '%'],
      ]}
      caption="The top bars each represent one population. The bottom bar represents all red lights, so the bigger population can dominate it."
    >
      {[
        [20, 100, faults, blue, 'Defective'],
        [194, 9900, falseAlarms, green, 'Good parts'],
      ].map(([x, n, k, color, name]) => {
        const left = Number(x),
          count = Number(k)
        return (
          <g key={left}>
            <text x={left} y={20} className="ftStrong">
              {name}
            </text>
            <text x={left} y={43}>
              {short(count)} of {Number(n).toLocaleString('en-US')}
            </text>
            <rect x={left} y="57" width="130" height="13" rx="3" fill={line} />
            <rect
              x={left}
              y="57"
              width={(130 * count) / Number(n)}
              height="13"
              rx="2"
              fill={String(color)}
            />
          </g>
        )
      })}
      <path
        d={'M85 76 C85 123 ' + (20 + boundary) / 2 + ' 94 ' + (20 + boundary) / 2 + ' 135'}
        stroke={blue}
        fill="none"
        strokeWidth="2"
        className="ftDash"
        strokeDasharray="4 4"
      />
      {falseAlarms > 0 && (
        <path
          d={
            'M' +
            alarmX +
            ' 76 C' +
            alarmX +
            ' 123 ' +
            (324 + boundary) / 2 +
            ' 94 ' +
            (324 + boundary) / 2 +
            ' 135'
          }
          stroke={green}
          fill="none"
          strokeWidth="2"
          className="ftDash"
          strokeDasharray="4 4"
        />
      )}
      <rect x={20} y={139} width={boundary - 20} height={27} fill={blue} />
      <rect x={boundary} y={139} width={324 - boundary} height={27} fill={green} />
      <path d={'M' + boundary + ' 136V169'} stroke={paper} strokeWidth="2" />
      <text x={172} y={190} className="ftStrong" textAnchor="middle">
        {short(queue)} expected flags
      </text>
    </Diagram>
  )
}

// Probability of k supporters in 100 independent responses. Build the binomial
// coefficients recursively to avoid very large intermediate factorials.
function Survey({ support }: { support: number }) {
  const p = support / 100
  const sd = traces.sampling.steps(support)[3][2]
  let ways = 1
  const mass = Array.from({ length: 101 }, (_, k) => {
    if (k > 0) ways *= (101 - k) / k
    return ways * p ** k * (1 - p) ** (100 - k)
  })
  const peak = Math.max(...mass)
  const x = (k: number) => 22 + 3 * k
  const lo = support - sd - 1e-9
  const hi = support + sd + 1e-9
  const inside = mass.reduce((acc, v, k) => acc + (k >= lo && k <= hi ? v : 0), 0)
  return (
    <Diagram
      title="Possible polls of 100 voters"
      metrics={[
        [blue, 'Expected yes', short(support)],
        [green, 'One SD either side', '±' + short(sd)],
        [ink, 'Polls in band', short(inside * 100) + '%'],
      ]}
      caption="Each bar gives the chance of one exact vote count. The shaded band spans one standard deviation on each side of the mean."
    >
      <text x={17} y={23} className="ftStrong">
        Probability
      </text>
      <text x={326} y={23} textAnchor="end">
        Peak {short(100 * peak)}%
      </text>
      <rect
        x={x(Math.ceil(lo)) - 1.5}
        y={38}
        width={3 * (Math.floor(hi) - Math.ceil(lo) + 1)}
        height="125"
        fill={green}
        opacity=".16"
      />
      <path d="M19 38H325M19 163H325" stroke={line} fill="none" />
      {mass.map((v, k) => (
        <rect
          key={k}
          x={x(k) - 1.25}
          y={163 - (125 * v) / peak}
          width="2.5"
          height={(125 * v) / peak}
          fill={k === support ? blue : k >= lo && k <= hi ? green : neutral}
        />
      ))}
      {[0, 25, 50, 75, 100].map((n) => (
        <text key={n} x={x(n)} y={184} textAnchor="middle">
          {n}
        </text>
      ))}
      <text x={172} y={203} textAnchor="middle" className="ftStrong">
        Votes for yes
      </text>
    </Diagram>
  )
}

function Bounds({ buyers }: { buyers: number }) {
  const interval = (n: number) => {
    const rows = traces.experiments.steps(n)
    const lift = rows[1][2],
      low = rows[4][2]
    return { lift, low, high: 2 * lift - low }
  }
  const base = interval(240)
  const changed = interval(buyers)
  const x = (n: number) => 92 + 29 * n
  return (
    <Diagram
      title="Lift in percentage points"
      metrics={[
        [blue, 'Observed lift', short(changed.lift)],
        [green, 'Launch hurdle', '1 point'],
        [neutral, 'Lower bound', short(changed.low)],
      ]}
      caption={
        changed.low > 1
          ? 'The entire interval sits beyond the hurdle.'
          : 'Only part of the interval clears the shaded region’s left edge. Compare the lower endpoint with the hurdle.'
      }
    >
      <rect x={x(1)} y={33} width={x(8) - x(1)} height={132} fill={green} opacity=".1" />
      <line x1={x(0)} x2={x(0)} y1={33} y2={165} stroke={neutral} strokeDasharray="3 4" />
      <line x1={x(1)} x2={x(1)} y1={33} y2={165} stroke={green} strokeWidth={2} />
      <text x={x(1)} y={22} textAnchor="middle" style={{ fill: green }}>
        Hurdle +1
      </text>
      {[base, changed].map(({ low, high, lift }, i) => {
        const y = 77 + 63 * i
        const color = i ? blue : neutral
        return (
          <g key={i}>
            <text x={135} y={y - 18} style={{ fill: color }} className="ftStrong">
              {i ? buyers : 240} buyers{i ? ' · selected' : ' · starting point'}
            </text>
            <path
              d={'M' + x(low) + ' ' + (y - 6) + 'v12 m0 -6H' + x(high) + 'm0 -6v12'}
              stroke={color}
              strokeWidth="2.5"
              fill="none"
            />
            {mark(x(lift), y, color, 6)}
          </g>
        )
      })}
      {[-2, 0, 1, 2, 4, 6, 8].map((t) => (
        <text key={t} x={x(t)} y={188} textAnchor="middle">
          {t}
        </text>
      ))}
    </Diagram>
  )
}

export function FoundationTrace({ slug, value }: { slug: string; value: number }) {
  switch (slug) {
    case 'calculus':
      return <PriceSlopes h={value} />
    case 'pca':
      return <Diagonal reading={value} />
    case 'gradient-descent':
      return <Descent step={value} />
    case 'bayes':
      return <Queue rate={value} />
    case 'sampling':
      return <Survey support={value} />
    case 'experiments':
      return <Bounds buyers={value} />
    default:
      return null
  }
}
