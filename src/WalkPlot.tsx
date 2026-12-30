import { displayValue, operators, program, variables, type Plot, type Reading } from './walkSpec'

const blue = 'var(--cw-blue)',
  green = 'var(--cw-teal)',
  orange = 'var(--cw-orange)'
const paper = 'var(--paper)',
  muted = 'var(--muted)',
  grid = 'var(--cw-grid)',
  pale = 'var(--cw-pale)',
  on = 'var(--cw-on)'
const label = (key: string) => key.replaceAll('_', ' ')
const number = (value: number) => displayValue(value)

function Bars({ fields, values, current }: { fields: string[]; values: number[]; current: string }) {
  const min = Math.min(0, ...values)
  const span = Math.max(0, ...values) - min || 1
  const zero = 93 - (151 * min) / span
  const height = 120 / fields.length
  return (
    <>
      <path d={'M' + zero + ' 34V154'} stroke={muted} strokeDasharray="3 3" />
      {fields.map((name, i) => {
        const value = values[i],
          y = 34 + (i + 0.5) * height
        const length = (151 * value) / span
        const color = value < 0 ? orange : i === fields.length - 1 ? green : blue
        const active = current === name
        return (
          <g key={name}>
            {active && <rect x="3" y={y - 15} width="314" height="30" rx="7" fill={pale} />}
            <text x="84" y={y + 5} textAnchor="end" fontSize="13" fill={active ? blue : muted}>
              {label(name)}
            </text>
            <rect x="93" y={y - 7} width="151" height="14" rx="5" fill={grid} />
            <rect
              x={zero + Math.min(0, length)}
              y={y - 7}
              width={Math.abs(length)}
              height="14"
              rx="4"
              fill={color}
              opacity={active ? 1 : 0.78}
            />
            <circle cx={zero + length} cy={y} r="4" fill={color} />
            <text x="311" y={y + 5} textAnchor="end" fill={color}>
              {number(value)}
            </text>
          </g>
        )
      })}
    </>
  )
}

function Series({
  labels,
  values,
  at,
  connected,
}: {
  labels: string[]
  values: number[]
  at: number
  connected: boolean
}) {
  const min = Math.min(...values, 0),
    span = Math.max(...values, 0) - min || 1
  const y = (value: number) => 126 - ((value - min) / span) * 65
  const x = (i: number) => 38 + (244 * i) / (values.length - 1)
  return (
    <>
      {[61, 93.5, 126].map((v) => (
        <path key={v} d={'M25 ' + v + 'H295'} stroke={grid} strokeDasharray="4 4" />
      ))}
      {connected && (
        <polyline
          points={values.map((v, i) => x(i) + ',' + y(v)).join(' ')}
          fill="none"
          stroke={blue}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {values.map((value, i) => {
        const color = i === at ? orange : blue
        return (
          <g key={i}>
            {!connected && (
              <rect
                x={x(i) - 21}
                y={Math.min(y(value), y(0))}
                width="42"
                height={Math.max(1, Math.abs(y(value) - y(0)))}
                rx="5"
                fill={i === at ? orange : blue}
                opacity=".75"
              />
            )}
            {i === at && <circle cx={x(i)} cy={y(value)} r="12" fill={orange} opacity=".2" />}
            <circle cx={x(i)} cy={y(value)} r="6" fill={color} stroke={paper} strokeWidth="2" />
            <text x={x(i)} y={y(value) - 15} fontSize="13" fill={color}>
              {number(value)}
            </text>
            <text x={x(i)} y="151" fontSize="13" fill={i === at ? orange : muted}>
              {labels[i]}
            </text>
          </g>
        )
      })}
    </>
  )
}

function Timeline({ days, today }: { days: number[]; today: number }) {
  const x = (day: number) => 30 + (260 * day) / (Math.max(...days) + 1)
  return (
    <>
      <rect x="25" y="64" width={x(today) - 25} height="70" fill={pale} rx="5" />
      <path d="M25 98 H295" stroke={muted} strokeWidth="2" />
      <path d={'M' + x(today) + ' 56 V141'} stroke={orange} strokeDasharray="3 3" strokeWidth="2" />
      <text x={x(today)} y="48" fill={orange}>
        Today
      </text>
      {days.map((day, i) => (
        <g key={day}>
          <circle
            cx={x(day)}
            cy="98"
            r="10"
            fill={day <= today ? green : grid}
            stroke={paper}
            strokeWidth="2"
          />
          <text x={x(day)} y="103" fill={day <= today ? on : muted}>
            {day <= today ? '✓' : '?'}
          </text>
          <text x={x(day)} y="128" fontSize="13" fill={day <= today ? green : muted}>
            Day {day}
          </text>
        </g>
      ))}
      <text x="160" y="155" fill={green}>
        {days.filter((d) => d <= today).length} of {days.length} labels ready
      </text>
    </>
  )
}

function Branches({
  fields,
  values,
  current,
  operator,
}: {
  fields: string[]
  values: Reading[]
  current: string
  operator: string
}) {
  return (
    <>
      <path d="M76 83 Q76 103 160 103 T244 83 M160 103v12" stroke={blue} strokeWidth="2.4" fill="none" />
      {fields.map((name, i) => {
        const x = [76, 244, 160][i],
          y = i === 2 ? 113 : 34
        const active = current === name,
          color = i === 2 ? green : blue
        return (
          <g key={name}>
            <rect
              x={x - 60}
              y={y}
              width="120"
              height="48"
              rx="9"
              fill={active ? color : paper}
              stroke={color}
              strokeWidth="1.7"
            />
            <text x={x} y={y + 17} fill={active ? on : muted} fontSize="13">
              {label(name)}
            </text>
            <text x={x} y={y + 38} fill={active ? on : color} fontSize="16">
              {displayValue(values[i])}
            </text>
          </g>
        )
      })}
      <text x="160" y="66" fontSize={operator.length > 1 ? 12 : 21} fill={muted}>
        {operator}
      </text>
      <path d="M155 107l5 6 5-6" fill="none" stroke={blue} strokeWidth="2" />
    </>
  )
}

function Tiles({
  fields,
  rows,
  current,
  marked,
}: {
  fields: string[]
  rows: number[][]
  current: string
  marked?: number
}) {
  const cell = Math.min(53, 284 / Math.max(...rows.map((row) => row.length)))
  return (
    <>
      {rows.map((row, i) => {
        const top = 28 + i * 70,
          color = i === 0 ? blue : green
        return (
          <g key={i}>
            <text x="160" y={top + 13} fontSize="13" fill={fields[i] === current ? color : muted}>
              {label(fields[i])}
            </text>
            {row.map((value, j) => {
              const x = 160 + (j - row.length / 2) * cell
              const highlight =
                marked !== undefined && Math.floor((marked * row.length) / rows[0].length) === j
              return (
                <g key={j}>
                  <rect
                    x={x + 2}
                    y={top + 19}
                    width={cell - 4}
                    height="35"
                    rx="6"
                    fill={highlight ? orange : paper}
                    stroke={highlight ? orange : color}
                    strokeWidth={current === fields[i] ? 2.5 : 1.2}
                  />
                  <text x={x + cell / 2} y={top + 42} fill={highlight ? on : color}>
                    {number(value)}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}
    </>
  )
}

function Footprint({ mode, size, step }: { mode: string; size: number; step: number }) {
  const n =
    mode === 'grid' || mode === 'dense'
      ? size * 2 + 1
      : mode === 'patch'
        ? 48 / size
        : mode === 'window'
          ? 12
          : size
  const side = 126 / n,
    start = 97
  const dilation = mode === 'grid' && size > 1
  const selected = Math.floor(n / 2)
  return (
    <>
      {Array.from({ length: n * n }, (_, i) => {
        const r = Math.floor(i / n),
          c = i % n
        const skipped = dilation && (r % size !== 0 || c % size !== 0)
        let fill = blue
        if (mode === 'maskgrid') fill = c > r ? grid : c === r ? green : blue
        if (mode === 'window')
          fill = (Math.floor(c / size) + Math.floor(r / size)) % 2 === 0 ? blue : green
        if (mode === 'patch') fill = r === c ? orange : (r + c) % 2 === 0 ? blue : green
        if (mode === 'grid' || mode === 'dense')
          fill = r === selected && c === selected ? orange : skipped ? grid : blue
        const emph =
          mode === 'maskgrid'
            ? step < 2 || (step === 4 ? fill === grid : fill !== grid)
            : mode === 'window'
              ? step === 2 || (r < size && c < size)
              : mode === 'grid'
                ? step !== 3 || !skipped
                : step === 1
                  ? r === selected
                  : true
        return (
          <rect
            key={i}
            x={start + c * side + 1}
            y={33 + r * side + 1}
            width={side - 2}
            height={side - 2}
            rx={n > 7 ? 1.5 : 3}
            fill={fill}
            opacity={emph ? 1 : 0.56}
          />
        )
      })}
      <text x="49" y="89" fill={muted}>
        {n} × {n}
      </text>
      <text x="49" y="108" fill={muted} fontSize="12">
        {mode === 'maskgrid'
          ? 'scores'
          : mode === 'patch'
            ? 'patches'
            : mode === 'window'
              ? 'tokens'
              : 'pixels'}
      </text>
      <text x="271" y="89" fill={green}>
        {mode === 'maskgrid'
          ? (n * (n + 1)) / 2
          : mode === 'window'
            ? size ** 2
            : mode === 'grid'
              ? 9
              : n * n}
      </text>
      <text x="271" y="108" fill={muted} fontSize="12">
        {mode === 'maskgrid'
          ? 'allowed'
          : mode === 'window'
            ? 'per window'
            : mode === 'patch'
              ? 'tokens'
              : mode === 'dense'
                ? 'sites'
                : 'taps'}
      </text>
    </>
  )
}
function ChessFile({ file, step }: { file: number; step: number }) {
  const dest = step < 2 ? 4 : file
  const blocked = dest === 4
  return (
    <>
      {Array.from({ length: 24 }, (_, i) => (
        <rect
          key={i}
          x={49 + (i % 3) * 32}
          y={29 + Math.floor(i / 3) * 16}
          width="32"
          height="16"
          fill={i % 2 === 0 ? pale : grid}
        />
      ))}
      {['d', 'e', 'f'].map((f, i) => (
        <text key={i} x={65 + i * 32} y="170" fontSize="11" fill={muted}>
          {f}
        </text>
      ))}
      <path
        d={'M97 43V' + (blocked ? (step < 2 ? 124 : 108) : 141)}
        stroke={orange}
        strokeWidth="3"
        strokeDasharray="4 2"
      />
      {[
        [97, 37, 'R', orange],
        [97, 149, 'K', blue],
        [97 + (dest - 4) * 32, blocked && step >= 2 ? 117 : 133, 'R', green],
      ].map(([x, y, p, c], i) => (
        <g key={i}>
          <rect x={Number(x) - 12} y={Number(y) - 8} width="24" height="16" rx="3" fill={String(c)} />
          <text x={x} y={Number(y) + 5} fill={on} fontSize="13">
            {p}
          </text>
        </g>
      ))}
      <text x="227" y="50" fill={orange}>
        Attacking rook
      </text>
      <text x="227" y="96" fill={blocked ? green : orange}>
        {blocked ? 'Ray blocked' : 'King exposed'}
      </text>
      <text x="227" y="147" fill={blue}>
        White king
      </text>
    </>
  )
}

function Overlap({ shift, width }: { shift: number; width: number }) {
  const unit = width === 2 ? 48 : 33
  const x = (320 - unit * (width + shift)) / 2,
    d = shift * unit,
    w = width * unit,
    h = width === 2 ? 54 : 92
  return (
    <>
      <rect
        x={x}
        y={94 - h / 2}
        width={w}
        height={h}
        fill={pale}
        stroke={blue}
        strokeWidth="2.5"
        rx="3"
      />
      <rect
        x={x + d}
        y={94 - h / 2}
        width={w}
        height={h}
        fill={orange}
        fillOpacity=".18"
        stroke={orange}
        strokeWidth="2.5"
        rx="3"
        strokeDasharray="6 3"
      />
      <rect x={x + d} y={96 - h / 2} width={w - d} height={h - 4} fill={green} opacity=".65" />
      {Array.from({ length: width + shift - 1 }, (_, i) => (
        <path
          key={i}
          d={'M' + (x + (i + 1) * unit) + ' ' + (94 - h / 2) + 'v' + h}
          stroke={paper}
          opacity=".65"
        />
      ))}
      <text x="160" y="161" fill={green}>
        {width - shift} of {width} columns shared
      </text>
    </>
  )
}

// Substitute the live values in short arithmetic. For longer expressions,
// show the variables that supply this line and keep the full Python alongside.
function expression(plot: Plot, step: number) {
  const { spec, selected, runs } = plot,
    names = variables(spec),
    vals = runs[selected].values
  if (step === 5) return 'print(' + names[4] + ') → ' + runs[selected].output
  const rhs = program(spec, selected)[step].split(' = ')[1]
  const parents = names.slice(0, step).filter((n) => rhs.split(/\W+/).includes(n))
  const evaluated = rhs.replace(/\b[a-z_]+\b/g, (k) => {
    if (!parents.includes(k)) return k
    const v = vals[names.indexOf(k)]
    return typeof v === 'number' && v < 0 ? '(' + displayValue(v) + ')' : displayValue(v)
  })
  const result = displayValue(vals[step])
  const eq = evaluated + ' → ' + result
  if (parents.length && eq.length <= 30) return eq
  if (parents.length) return parents.join(', ') + ' → ' + names[step]
  return names[step] + ' ← ' + result
}

export function WalkPlot({ plot, step }: { plot: Plot; step: number }) {
  const { spec, runs, selected } = plot
  const { values } = runs[selected]
  const names = variables(spec)
  const [type, ...fields] = spec.diagram
  const current = names[Math.min(step, 4)]
  const get = (name: string) => values[names.indexOf(name)]
  const data = fields.map(get)
  const numeric = data.map(Number)
  const options = spec.choices ?? spec.options.map(String)
  const formula = expression(plot, step)
  function graphic() {
    switch (type) {
      case 'bars':
        return <Bars fields={fields} values={numeric} current={current} />
      case 'split': {
        const [a, b] = numeric,
          split = (280 * a) / (a + b)
        return (
          <>
            <text x="87" y="61" fill={blue}>
              {fields[0]} · {number(a)}
            </text>
            <text x="233" y="61" fill={green}>
              {fields[1]} · {number(b)}
            </text>
            <rect x="20" y="76" width={split} height="40" rx="5" fill={blue} />
            <rect x={20 + split} y="76" width={280 - split} height="40" rx="5" fill={green} />
            <text x="160" y="146" fill={muted}>
              Total {number(a + b)}
            </text>
          </>
        )
      }
      case 'trail':
        return <Series labels={fields} values={numeric} at={fields.indexOf(current)} connected />
      case 'timeline':
        return <Timeline days={data[0] as number[]} today={numeric[1]} />
      case 'line': {
        const row = data[0] as number[]
        const at = fields.length > 1 ? numeric[1] : -1
        return <Series labels={row.map((_, i) => String(i))} values={row} at={at} connected />
      }
      case 'trend':
        return (
          <Series
            labels={options}
            values={runs.map((r) => Number(r.values[names.indexOf(fields[0])]))}
            at={selected}
            connected={false}
          />
        )
      case 'tiles':
        return (
          <Tiles
            rows={data as number[][]}
            fields={fields}
            current={current}
            marked={names.includes('i') ? Number(get('i')) : undefined}
          />
        )
      case 'fork':
      case 'min':
      case 'max':
      case 'greater':
      case 'mean':
      case 'subtract':
      case 'mix':
        return <Branches fields={fields} values={data} current={current} operator={operators[type]} />
      case 'pin':
        return <ChessFile file={numeric[0]} step={step} />
      case 'boxes':
      case 'overlap':
        return <Overlap shift={numeric[0]} width={type === 'boxes' ? 4 : 2} />
      case 'patch':
      case 'window':
      case 'maskgrid':
      case 'dense':
      case 'grid':
        return <Footprint mode={type} size={numeric[0]} step={step} />
    }
  }
  return (
    <>
      <text x="160" y="18" fontSize="14">
        {spec.caption}
      </text>
      {graphic()}
      <text
        x="160"
        y="189"
        fill={blue}
        fontFamily="var(--mono)"
        fontSize={formula.length > 29 ? 11 : 14}
      >
        {formula}
      </text>
    </>
  )
}
