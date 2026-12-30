import { useRef, type ReactNode } from 'react'
import { useOnScreen, useReducedMotion } from './motion'
import networks from './tracesNetworks'
import { short } from './traceSpec'
import './networkTrace.css'

const blue = 'var(--deep)'
const teal = 'var(--secondDot)'
const line = 'var(--border)'
const ink = 'var(--ink)'
const muted = 'var(--muted)'

// Each diagram uses the same trace values as the adjacent calculation table.
type Props = { x: number; v: number[] }
type Graphic = { image: ReactNode; label: string; note: string }

function drawArrow(x: number, y: number, x2: number, y2: number, color: string, width = 3) {
  const angle = (180 * Math.atan2(y2 - y, x2 - x)) / Math.PI
  if (Math.hypot(x2 - x, y2 - y) < 2) return <circle cx={x} cy={y} r={4} fill={color} />
  return (
    <g transform={`translate(${x2} ${y2}) rotate(${angle})`} fill={color}>
      <line x1={-Math.hypot(x2 - x, y2 - y)} x2={-5} stroke={color} strokeWidth={width} />
      <path d="M0 0L-9 5V-5Z" />
    </g>
  )
}
const signed = (n: number) => (n > 0 ? '+' + short(n) : short(n))

function gradients({ v }: Props): Graphic {
  const names = ['First', 'Second', 'Sum']
  const values = v.slice(1, 4)
  return {
    label: 'Adding gradients',
    note:
      values[2] === 0
        ? 'The two arrows balance exactly. The shared weight stays at 3.'
        : `The sum is ${signed(v[3])}. Gradient descent moves the weight ${v[3] > 0 ? 'left' : 'right'} to ${short(v[4])}.`,
    image: (
      <>
        <line x1={191} x2={191} y1="10" y2="124" stroke={muted} strokeDasharray="3 4" />
        {values.map((g, i) => {
          const y = 27 + i * 40
          return (
            <g key={i}>
              <text x="8" y={y + 5}>
                {names[i]}
              </text>
              <line x1="76" x2="305" y1={y} y2={y} stroke={line} strokeWidth="2" />
              {drawArrow(191, y, 191 + 14 * g, y, [blue, teal, ink][i], 5)}
              <text x="344" y={y + 5} textAnchor="end" fontWeight="650">
                {signed(g)}
              </text>
            </g>
          )
        })}
        {[-8, 0, 8].map((n) => (
          <text key={n} fill={muted} x={191 + 14 * n} y="145" textAnchor="middle">
            {signed(n)}
          </text>
        ))}
      </>
    ),
  }
}

function edge({ x, v }: Props): Graphic {
  const pixels = [1, 1, 1, x, x, x, x]
  return {
    label: 'One window, three taps',
    note: `The signed response is ${signed(v[3])}. ReLU sends ${short(v[4])} to the next layer.`,
    image: (
      <>
        {pixels.map((pixel, i) => {
          const start = 9 + i * 48
          const light = 24 + 6 * (pixel + 4)
          return (
            <g key={i}>
              <text fill={muted} x={start + 22} y="16" textAnchor="middle">
                {i}
              </text>
              <rect x={start} y="25" width="44" height="36" rx="5" fill={`hsl(220,22%,${light}%)`} />
              <text
                fill={light >= 58 ? '#0c1931' : 'white'}
                x={start + 22}
                y="48"
                textAnchor="middle"
                fontWeight="660"
              >
                {pixel}
              </text>
            </g>
          )
        })}
        <rect x="101" y="21" width="148" height="44" rx="8" stroke={blue} strokeWidth="2" fill="none" />
        {[-1, 0, 1].map((weight, i) => {
          const cx = 127 + 48 * i
          return (
            <g key={i}>
              <path
                d={`M${cx} 66V89 M${cx} 113L175 138`}
                stroke={weight ? blue : muted}
                strokeWidth="2"
                opacity={weight ? 0.7 : 0.32}
                fill="none"
              />
              <rect
                x={cx - 21}
                y="82"
                width="42"
                height="28"
                rx="5"
                fill={weight ? 'var(--soft)' : 'var(--paper)'}
                stroke={weight ? blue : line}
              />
              <text textAnchor="middle" fill={weight ? blue : muted} x={cx} y="101">
                × {weight}
              </text>
            </g>
          )
        })}
        <text x="91" y="101" fill={muted} textAnchor="end">
          Filter
        </text>
        <rect x="154" y="123" rx="7" width="42" height="28" fill={blue} />
        <text x="175" y="142" textAnchor="middle" fill="var(--primary-text)" fontWeight="650">
          {signed(v[3])}
        </text>
        <text x="205" y="142" fill={muted}>
          before ReLU
        </text>
      </>
    ),
  }
}

function vectors({ x, v }: Props): Graphic {
  // Unit circle in the plane of the document vectors. A second arc shows the query angle.
  const a = Math.atan(x)
  const ux = Math.cos(a),
    uy = Math.sin(a)
  return {
    label: 'Directions at unit length',
    note:
      Math.abs(v[4]) < 1e-9
        ? 'The query bisects the two directions. Both documents have the same cosine.'
        : `The query is closer in angle to the ${v[4] > 0 ? 'general' : 'specific'} article. Its cosine lead is ${Math.abs(v[4]).toFixed(3)}.`,
    image: (
      <>
        <path d="M 10 88 H 187 M 90 6 V 151" stroke={line} strokeWidth="1.5" />
        <path d="M90 14 A74 74 0 0 1 135 146.75" stroke={line} strokeWidth="2" fill="none" />
        <path
          d={`M90 88 L135 88 A45 45 0 0 ${x < 0 ? 1 : 0} ${90 + 45 * ux} ${88 - 45 * uy}Z`}
          fill="var(--soft)"
        />
        {drawArrow(90, 88, 90 + 74 * 0.6, 88 - 74 * 0.8, teal)}
        {drawArrow(90, 88, 164, 88, muted)}
        {drawArrow(90, 88, 90 + 74 * ux, 88 - 74 * uy, blue, 3.8)}
        <circle
          cx={90 + 74 * ux}
          cy={88 - 74 * uy}
          r="5"
          fill="var(--paper)"
          stroke={blue}
          strokeWidth="3"
        />
        <circle cx="90" cy="88" r="4" fill={ink} />
        <text x="80" y="110" textAnchor="end" fill={muted}>
          Origin
        </text>
        {[
          ['Query', blue, Math.round((a * 180) / Math.PI) + '°'],
          ['General', teal, v[2].toFixed(3)],
          ['Specific', muted, v[3].toFixed(3)],
        ].map(([name, color, n], i) => (
          <g key={name} transform={`translate(206 ${38 + 39 * i})`}>
            <circle r="5" fill={color} />
            <text x="11" y="5">
              {name}
            </text>
            <text x="139" y="5" textAnchor="end" fontWeight="620">
              {n}
            </text>
          </g>
        ))}
      </>
    ),
  }
}

function memory({ x, v }: Props): Graphic {
  return {
    label: 'Stored and exposed',
    note: `The cell retains ${short(v[2])}. Opening the gate to ${short(x)}% exposes ${short(v[4])} of a possible ${short(v[3])}.`,
    image: (
      <>
        {['Keep', 'Write'].map((s, i) => (
          <g key={s} transform={`translate(9 ${18 + i * 34})`}>
            <rect width="94" height="28" rx="6" fill="var(--paper)" stroke={line} />
            <text x="8" y="19">
              {s}
            </text>
            <text x="87" y="19" textAnchor="end" fill={blue} fontWeight="640">
              {short(v[i])}
            </text>
            <path d={`M94 14 Q112 14 126 ${i ? -3 : 31}`} stroke={blue} strokeWidth="2" fill="none" />
          </g>
        ))}
        <rect x="132" y="26" width="88" height="46" rx="8" fill="var(--soft)" stroke={blue} />
        <text textAnchor="middle" fill={blue} x="176" y="46">
          Cell
        </text>
        <text textAnchor="middle" fill={blue} x="176" y="63" fontWeight="670">
          {short(v[2])}
        </text>
        {drawArrow(220, 49, 344, 49, blue)}
        <text textAnchor="middle" x="282" y="35" fill={muted}>
          Next step
        </text>
        <path d="M176 72 V114 H199" fill="none" stroke={muted} strokeWidth="2" />
        <text textAnchor="end" x="164" y="103" fill={muted}>
          tanh
        </text>
        <text textAnchor="end" x="164" y="122">
          {short(v[3])}
        </text>
        <rect x="188" y="97" width="8" height="34" rx="3" fill={line} />
        <rect x="188" y="97" width="8" height={34 * (1 - x / 100)} rx="3" fill={ink} />
        <text x="192" y="149" textAnchor="middle" fontWeight="630">
          {x}%
        </text>
        <path d="M196 114 H264" fill="none" stroke={line} strokeWidth="11" />
        {x > 0 && (
          <path
            className="networkTraceFlow"
            d="M196 114 H264"
            fill="none"
            stroke={teal}
            strokeWidth={Math.max(1, x * 0.11)}
          />
        )}
        <text x="272" y="102" fill={muted}>
          Output
        </text>
        <text x="272" y="123" fontWeight="650">
          {short(v[4])}
        </text>
      </>
    ),
  }
}

function graph({ x, v }: Props): Graphic {
  const share = x / 100
  const a1 = 12 * (1 - share),
    b1 = v[1]
  const rounds = [
    [12, 0, 0],
    [a1, b1, 0],
    [a1 * (1 - share) + share * b1, b1 * (1 - share) + (share * a1) / 2, v[3]],
  ]
  return {
    label: 'Delay after each round',
    note:
      x === 0
        ? 'Each stop keeps its own delay. No message reaches C.'
        : `Only the blue path can carry the original delay to C in two rounds. It delivers ${short(v[3])} minutes.`,
    image: (
      <>
        {['A', 'B', 'C'].map((s, i) => (
          <text key={s} x="11" y={51 + i * 43} fontWeight="650">
            {s}
          </text>
        ))}
        {rounds.map((r, t) => (
          <g key={t} transform={`translate(${75 + t * 116} 0)`}>
            <text x="0" y="17" textAnchor="middle" fill={muted}>
              {t ? 'Round ' + t : 'Start'}
            </text>
            {r.map((n, i) => {
              const y = 46 + 43 * i,
                focus = i === t
              return (
                <g key={i}>
                  {t < 2 &&
                    r.map((_, j) => {
                      if (Math.abs(j - i) > 1 || (j === i ? share === 1 : share === 0)) return null
                      const active = focus && j === i + 1
                      return (
                        <path
                          key={j}
                          d={`M33 ${y} L83 ${46 + j * 43}`}
                          stroke={active ? blue : line}
                          strokeWidth={active ? 2 + share * 3 : 1.6}
                          className={active ? 'networkTraceFlow' : undefined}
                        />
                      )
                    })}
                  <rect
                    x="-33"
                    y={y - 15}
                    width="66"
                    height="30"
                    rx="7"
                    fill={focus ? 'var(--soft)' : 'var(--paper)'}
                    stroke={focus ? blue : line}
                  />
                  <text
                    x="0"
                    y={y + 5}
                    textAnchor="middle"
                    fill={focus ? blue : ink}
                    fontWeight={focus ? '680' : '500'}
                  >
                    {short(n)}
                  </text>
                </g>
              )
            })}
          </g>
        ))}
      </>
    ),
  }
}

function taps({ x, v }: Props): Graphic {
  return {
    label: 'Three sampled positions',
    note: `The earliest tap is at index ${v[1]}. The span covers ${short(v[4])} ms even though only three values are used.`,
    image: (
      <>
        <path d="M16 93H336" stroke={line} strokeWidth="2" />
        {Array.from({ length: 33 }, (_, i) => (
          <g key={i}>
            <line x1={16 + 10 * i} x2={16 + 10 * i} y1="93" y2={i % 8 ? 100 : 106} stroke={muted} />
            {!(i % 8) && (
              <text x={16 + 10 * i} y="123" fill={muted} textAnchor="middle">
                {32 + i}
              </text>
            )}
          </g>
        ))}
        <path d={`M${336 - 20 * x} 82 V69 H336 V82`} stroke={blue} fill="none" strokeWidth="2" />
        {[2, 1, 0].map((offset, i) => {
          const px = 336 - 10 * x * offset,
            label = 65 + i * 111
          return (
            <g key={offset}>
              <text x={label} y="20" textAnchor="middle" fill={muted}>
                {['Oldest', 'Middle', 'Current'][i]}
              </text>
              <text x={label} y="40" textAnchor="middle" fontWeight="670" fill={blue}>
                {64 - x * offset}
              </text>
              <path
                d={`M${label} 46 C${label} 65 ${px} 61 ${px} 86`}
                stroke={blue}
                strokeWidth="1.6"
                opacity=".55"
                fill="none"
              />
              <circle cx={px} cy="93" r="4.3" fill={blue} />
            </g>
          )
        })}
        <text x="176" y="148" fill={muted} textAnchor="middle">
          Sample index
        </text>
      </>
    ),
  }
}

const diagrams: Record<string, (props: Props) => Graphic> = {
  backpropagation: gradients,
  convolution: edge,
  'word-vectors': vectors,
  lstm: memory,
  'graph-networks': graph,
  'audio-convolution': taps,
}
export function NetworkTrace({ slug, value }: { slug: string; value: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const render = Object.hasOwn(diagrams, slug) ? diagrams[slug] : undefined
  const active = useOnScreen(ref, !!render && !reduced)
  if (!render) return null
  const rows = networks[slug as keyof typeof networks].steps(value)
  const { image, label, note } = render({ x: value, v: rows.map((step) => step[2]) })
  return (
    <div className="networkTrace" ref={ref} data-active={active}>
      <div>
        <svg viewBox="0 0 352 158" role="img" aria-label={label + '. ' + note}>
          {image}
        </svg>
        <div className="networkTraceNote">
          <b>{label}</b>
          <span>{note}</span>
        </div>
      </div>
    </div>
  )
}
