import { SizedText } from './SizedText'
import { useReducedMotion, useOnScreen } from './motion'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowLeft, Check, Copy, Download, ArrowUpRight, CodeXml } from 'lucide-react'
import {
  training,
  trainingNotebook,
  trainingScript,
  formatValue as fmt,
  metric,
  verdict,
  stages,
  tasks,
  pitfalls,
  install,
  sourceURL,
  type Run,
} from './training'
import { useSaved } from './memory'
import { modules } from './path'
import './training.css'

const ticks = (length: number) => Array.from({ length }, (_, i) => i)
const blue = '#71d3ff',
  lilac = '#b9a5ff',
  ink = '#203954'
function Scan({ data, x, y, size }: { data: number[]; x: number; y: number; size: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {data.slice(0, 64).map((v, i) => (
        <rect
          key={i}
          x={(i % 8) * size}
          y={Math.floor(i / 8) * size}
          width={size - 1}
          height={size - 1}
          rx="2"
          fill={blue}
          opacity={0.06 + Math.max(0, Math.min(1, v)) * 0.94}
        />
      ))}
    </g>
  )
}
function path(values: number[], x: number, y: number, w: number, h: number, min: number, max: number) {
  return values
    .map(
      (v, i) =>
        (i ? 'L' : 'M') +
        (x + (w * i) / Math.max(1, values.length - 1)) +
        ' ' +
        (y + h - (h * (v - min)) / (max - min || 1)),
    )
    .join(' ')
}
function Data({ r, phase }: { r: Run; phase: number }) {
  const t = r.trace,
    values = t.input,
    cols = ['Train', 'Validation', 'Test']
  const image = r.source.includes('handwritten')
  const active = phase % 3
  return (
    <>
      {image ? (
        <Scan
          data={values.map((v) => (r.title.includes('noise predictor') ? (v + 1) / 2 : v))}
          x={54}
          y={37}
          size={22}
        />
      ) : (
        <>
          <path d="M22 125H261" stroke={ink} />
          <path
            d={path(values, 26, 48, 228, 153, Math.min(0, ...values), Math.max(1, ...values))}
            fill="none"
            stroke={blue}
            strokeWidth="3"
          />
          {values.length < 24 &&
            values.map((v, i) => (
              <circle
                key={i}
                cx={26 + (228 * i) / (values.length - 1)}
                cy={
                  201 -
                  (153 * (v - Math.min(0, ...values))) /
                    (Math.max(1, ...values) - Math.min(0, ...values))
                }
                r={i === phase % values.length ? 7 : 4}
                fill={blue}
              />
            ))}
        </>
      )}
      <rect
        x={image ? 54 : 26}
        y={image ? 37 + (phase % 8) * 22 : 46}
        width={image ? 176 : 15}
        height={image ? 22 : 162}
        fill="#9fe1ff26"
        stroke={blue}
        transform={image ? '' : 'translate(' + (phase % 8) * 30 + ' 0)'}
      />
      <text x={141} y={248}>
        Training example
      </text>
      {t.counts.map((n, i) => (
        <g key={i} transform={'translate(307 ' + (49 + i * 72) + ')'}>
          <text textAnchor="start" fill={i === active ? blue : 'currentColor'}>
            {cols[i]}
          </text>
          <text x={220} textAnchor="end">
            {n}
          </text>
          <rect y={14} width={220} height={13} fill={ink} rx="3" />
          <rect
            y={14}
            width={(220 * n) / Math.max(...t.counts)}
            height={13}
            rx="3"
            fill={i === active ? blue : '#5377a1'}
          />
        </g>
      ))}
    </>
  )
}
function Layers({ r, phase, slug }: { r: Run; phase: number; slug: string }) {
  const t = r.trace,
    rows = t.intermediate as number[][],
    units = t.intermediate as number[]
  if (slug === 'recurrent' || slug === 'lstm') {
    const month = phase % 12
    const scale = Math.max(...rows.flat().map(Math.abs))
    return (
      <>
        <text x="280" y="22">
          Month {month + 1} · growth {fmt(t.input[month])}
        </text>
        {rows.map((h, i) => (
          <g key={i} opacity={i <= month ? 1 : 0.2}>
            {h.map((a, j) => (
              <rect
                key={j}
                x={46 + i * 39}
                y={44 + j * 13}
                width={35}
                height={11}
                rx="2"
                fill={a > 0 ? blue : lilac}
                opacity={0.12 + (0.88 * Math.abs(a)) / scale}
              />
            ))}
            <text x={63 + i * 39} y={219} fill={i === month ? blue : 'currentColor'} fontSize={14}>
              {i + 1}
            </text>
          </g>
        ))}
        <rect x={43 + month * 39} y="41" height="160" width="41" rx="3" fill="none" stroke="white" />
        <text x={280} y={256}>
          12 hidden units · <tspan fill={blue}>positive</tspan> / <tspan fill={lilac}>negative</tspan>
        </text>
      </>
    )
  }
  if (slug === 'convolution') {
    const i = phase % 8,
      peak = Math.max(...rows.flat())
    return (
      <>
        <Scan data={t.input} x={40} y={44} size={20} />
        <path d="M214 123H344" stroke={ink} strokeWidth={4} />
        <path d="M214 123H344" pathLength="100" className="sparkLine" />
        <text x={280} y="104">
          Filter {i + 1}
        </text>
        <text x={280} y="157">
          + ReLU
        </text>
        <Scan data={rows[i].map((v) => v / peak)} x={360} y={44} size={20} />
        <text x={120} y={242}>
          Input
        </text>
        <text x={440} y={242}>
          Map {i + 1} of 8
        </text>
      </>
    )
  }
  if (slug === 'audio-convolution') {
    const i = phase % 12
    return (
      <>
        <text x="280" y="26">
          Input · 128 samples
        </text>
        <path d={path(t.input, 32, 43, 496, 65, -1.8, 1.8)} stroke={lilac} fill="none" strokeWidth={2} />
        <path
          d={path(rows[i], 32, 142, 496, 75, 0, Math.max(...rows.flat()))}
          stroke={blue}
          fill="none"
          strokeWidth={3}
        />
        <text x="280" y="248">
          Filter {i + 1} · 120 responses after ReLU
        </text>
      </>
    )
  }
  if (slug === 'graph-networks') {
    const i = phase % 6
    const cx = (j: number) => 174 + 96 * Math.cos((j * Math.PI) / 3),
      cy = (j: number) => 132 + 96 * Math.sin((j * Math.PI) / 3)
    const neighbors = [(i + 5) % 6, (i + 1) % 6]
    return (
      <>
        {ticks(6).map((j) => (
          <path
            key={j}
            d={'M' + cx(j) + ' ' + cy(j) + 'L' + cx(j + 1) + ' ' + cy(j + 1)}
            stroke="#537395"
            strokeWidth={2}
          />
        ))}
        {neighbors.map((j) => (
          <path
            key={j}
            pathLength={100}
            className="sparkLine"
            d={'M' + cx(j) + ' ' + cy(j) + 'L' + cx(i) + ' ' + cy(i)}
          />
        ))}
        {t.input.map((n, j) => (
          <g key={j}>
            <circle
              cx={cx(j)}
              cy={cy(j)}
              r={29}
              fill={i === j ? '#1163a3' : ink}
              stroke={neighbors.includes(j) ? lilac : blue}
            />
            <text x={cx(j)} y={cy(j) + 5} fontSize="15">
              {n.toFixed(2)}
            </text>
          </g>
        ))}
        <text x="425" y="87">
          Node {i + 1} receives
        </text>
        <text x="425" y="134" fill={lilac}>
          ({neighbors.map((j) => t.input[j].toFixed(2)).join(' + ')}) / 2
        </text>
        <text x="425" y="181" fill={blue}>
          ≈ {units[i].toFixed(3)}
        </text>
      </>
    )
  }
  if (slug === 'word-vectors') {
    const i = phase % 8
    return (
      <>
        {[...rows, rows[0].map((x, k) => (x + rows[1][k]) / 2)].map((v, j) => (
          <g key={j}>
            <text x="16" y={66 + j * 75} textAnchor="start">
              {j === 2 ? 'Mean' : 'Word ' + (j + 1)}
            </text>
            {v.map((a, k) => (
              <g key={k}>
                <rect
                  x={100 + k * 56}
                  y={34 + j * 75}
                  width="52"
                  height="52"
                  rx="5"
                  fill={a > 0 ? '#156293' : '#5a4393'}
                  opacity={k === i ? 1 : 0.65}
                  stroke={k === i ? 'white' : 'none'}
                />
                <text fontSize="14" x={126 + k * 56} y={66 + j * 75}>
                  {a.toFixed(2)}
                </text>
              </g>
            ))}
          </g>
        ))}
        <text x={280} y="264">
          Average coordinate {i + 1} across the two words
        </text>
      </>
    )
  }
  if (units.length) {
    const i = phase % 48,
      max = Math.max(...units.map(Math.abs))
    return (
      <>
        {units.map((a, k) => (
          <g key={k} transform={'translate(' + (30 + k * 10.5) + ' 0)'}>
            <rect
              y={Math.min(100, 100 - (80 * a) / max)}
              height={Math.abs((80 * a) / max)}
              width="8"
              fill={a > 0 ? blue : lilac}
              opacity={k === i ? 1 : 0.55}
            />
            <rect
              y={211 - (80 * Math.max(0, a)) / max}
              height={(80 * Math.max(0, a)) / max}
              width="8"
              fill={blue}
              opacity={k === i ? 1 : 0.55}
            />
          </g>
        ))}
        <path d="M26 100H535 M26 211H535" stroke="#6386ad" />
        <rect x={28 + i * 10.5} width="12" y="15" height="201" fill="#88caff19" stroke="white" />
        <text x="280" y="251">
          Unit {i + 1} · {units[i].toFixed(3)} → ReLU → {Math.max(0, units[i]).toFixed(3)}
        </text>
      </>
    )
  }
  const count = [5, 7, 5, 3]
  const x = (i: number) => 68 + i * 142
  const y = (i: number, j: number) => 121 + 24 * (j - (count[i] - 1) / 2)
  return (
    <>
      {ticks(3).map((i) =>
        ticks(count[i]).map((j) =>
          ticks(count[i + 1]).map((k) => (
            <path
              key={[i, j, k].join('-')}
              d={'M' + x(i) + ' ' + y(i, j) + ' L' + x(i + 1) + ' ' + y(i + 1, k)}
              stroke={i === (phase % 4) - 1 ? '#4788c6' : '#28415d'}
              opacity=".66"
              fill="none"
            />
          )),
        ),
      )}
      {r.path.map((name, i) => (
        <g key={i}>
          {i > 0 &&
            phase % 4 === i &&
            ticks(count[i]).map((j) => (
              <path
                key={j}
                className="sparkLine"
                pathLength="100"
                d={'M' + x(i - 1) + ' ' + y(i - 1, j % count[i - 1]) + ' L' + x(i) + ' ' + y(i, j)}
              />
            ))}
          {ticks(count[i]).map((j) => (
            <circle
              key={j}
              cx={x(i)}
              cy={y(i, j)}
              r={i === phase % 4 ? 9 : 7}
              fill={i === phase % 4 ? blue : ink}
              stroke={i === phase % 4 ? 'white' : '#5c8bbb'}
            />
          ))}
          <text x={x(i)} y="249" fill={phase % 4 === i ? blue : 'currentColor'} fontSize={16}>
            {name}
          </text>
        </g>
      ))}
    </>
  )
}
function Output({ r, phase, slug }: { r: Run; phase: number; slug: string }) {
  const t = r.trace,
    v = t.output,
    low = Math.min(0, ...v),
    high = Math.max(0.00001, ...v)
  if (v.length === 1)
    return (
      <>
        <text x="280" y="35">
          12 monthly growth inputs → 1 estimate
        </text>
        <path
          d={path(t.input, 44, 75, 303, 102, Math.min(...t.input), Math.max(...t.input))}
          stroke={lilac}
          fill="none"
          strokeWidth={3}
        />
        <path d="M352 126H416" stroke={ink} strokeWidth="4" />
        <path d="M352 126H416" className="sparkLine" pathLength={100} />
        <circle cx="472" cy="126" r="54" fill={ink} stroke={phase % 2 ? blue : lilac} />
        <text x="472" y="132">
          {fmt(v[0])}
        </text>
        <text x={280} y={238} fill={blue}>
          Batch MSE · {fmt(t.firstLoss)}
        </text>
      </>
    )
  const label =
    slug === 'diffusion'
      ? 'Noise'
      : slug === 'graph-networks'
        ? 'Node'
        : slug === 'contrastive'
          ? 'Pair probability'
          : slug === 'policy-gradient'
            ? 'Action probability'
            : slug === 'variational' || slug === 'autoencoders'
              ? 'Pixel'
              : 'Class probability'
  const y = (n: number) => 205 - ((n - low) / (high - low)) * 155
  const w = Math.min(110, 480 / v.length),
    i = phase % v.length
  return (
    <>
      <path d={'M30 ' + y(0) + 'H530'} stroke="#53799c" />
      {v.map((a, j) => (
        <rect
          key={j}
          x={280 - (w * v.length) / 2 + w * j + (w - Math.min(69, w - 2)) / 2}
          width={Math.min(69, w - 2)}
          height={Math.max(1, Math.abs(y(a) - y(0)))}
          y={Math.min(y(a), y(0))}
          fill={i === j ? blue : '#4c79ab'}
          rx={w > 10 ? 3 : 0}
        />
      ))}
      <text x={280} y={25}>
        {label} {slug === 'graph-networks' ? i + 1 : i} · {fmt(v[i])}
      </text>
      <text x={280} y={249} fill={blue}>
        Batch objective · {fmt(t.firstLoss)}
      </text>
    </>
  )
}
function Update({ r, phase }: { r: Run; phase: number }) {
  const t = r.trace
  return (
    <>
      <text x={280} y="34">
        {t.name} · flat index {t.index}
      </text>
      {['Weight', 'Gradient', 'Updated'].map((a, i) => (
        <g transform={'translate(' + (98 + i * 182) + ' 126)'} key={a}>
          {i < 2 && (
            <>
              <path d="M60 0H122" stroke="#4b7ea7" />
              <path d="M60 0H122" className="sparkLine" pathLength="100" />
            </>
          )}
          <circle
            r="61"
            fill={phase % 3 === i ? '#134777' : '#14263b'}
            stroke={phase % 3 === i ? blue : '#416895'}
          />
          <text y="6" fontSize="17">
            {fmt([t.before, t.gradient, t.after][i])}
          </text>
          <text y="98" fill={phase % 3 === i ? blue : 'currentColor'}>
            {a}
          </text>
        </g>
      ))}
    </>
  )
}
function Curve({ r, phase }: { r: Run; phase: number }) {
  const t = r.trace,
    n = t.history.length,
    v = phase % n
  const series = [t.history.map((a) => a[0]), t.history.map((a) => a[1])]
  if (t.comparison.length) series.push(t.comparison.map((a) => a[1]))
  const low = Math.min(...series.flat()),
    high = Math.max(...series.flat())
  const x = (i: number) => 70 + (457 * i) / (n - 1)
  return (
    <>
      {ticks(4).map((i) => (
        <g key={i}>
          <path d={'M70 ' + (45 + i * 54) + 'h457'} stroke={ink} />
          <text x="60" y={50 + i * 54} fontSize={14} textAnchor="end">
            {Number((high - ((high - low) * i) / 3).toPrecision(3))}
          </text>
        </g>
      ))}
      {series.map((ys, j) => (
        <g key={j}>
          <path
            d={path(ys, 70, 45, 457, 162, low, high)}
            fill="none"
            stroke={[blue, lilac, '#ffbc77'][j]}
            strokeWidth="3"
          />
          <circle
            cx={x(v)}
            cy={207 - (162 * (ys[v] - low)) / (high - low || 1)}
            r={5}
            fill={[blue, lilac, '#ffbc77'][j]}
          />
        </g>
      ))}
      <path d={'M' + x(t.best_epoch - 1) + ' 32V219'} stroke="white" strokeDasharray="4 6" />
      <path d={'M' + x(v) + ' 32V219'} stroke={blue} opacity=".55" />
      <text x="70" y="245">
        1
      </text>
      <text x={280} y="245" fill={blue}>
        Epoch {v + 1}
      </text>
      <text x="527" y="245">
        {n}
      </text>
    </>
  )
}
function Evaluation({ r, phase, slug }: { r: Run; phase: number; slug: string }) {
  const t = r.trace
  if (slug === 'autoencoders') {
    const row = t.samples[phase % 4] as number[][]
    return (
      <>
        {['Noisy', 'Clean', 'Restored'].map((name, i) => (
          <g key={i}>
            <Scan data={row[i]} x={26 + i * 185} y={50} size={17} />
            <text x={94 + i * 185} y={230}>
              {name}
            </text>
          </g>
        ))}
      </>
    )
  }
  if (slug === 'variational' || slug === 'diffusion')
    return (
      <>
        {ticks(3).map((i) => (
          <Scan
            key={i}
            data={t.samples[(phase + i) % 8] as number[]}
            x={26 + i * 185}
            y={45}
            size={17}
          />
        ))}
        <text x={280} y={230}>
          {slug === 'diffusion'
            ? 'Generated after 40 reverse steps'
            : 'Samples from the trained decoder'}
        </text>
      </>
    )
  if (slug === 'lstm' || slug === 'recurrent') {
    const rows = t.samples as number[][],
      v = phase % 12
    return (
      <>
        {['Actual', 'Forecast', 'Last year'].map((label, i) => (
          <g key={label}>
            <path
              d={path(
                rows.map((a) => a[i]),
                34,
                45,
                490,
                156,
                300,
                660,
              )}
              stroke={[blue, lilac, '#ffbc77'][i]}
              fill="none"
              strokeWidth={3}
            />
            <text x={100 + i * 175} y={246} fill={[blue, lilac, '#ffbc77'][i]} fontSize={16}>
              {label} {Math.round(rows[v][i])}
            </text>
          </g>
        ))}
        <path d={'M' + (34 + (490 * v) / 11) + ' 36V212'} stroke="#bfd4ec" />
        <text x={280} y={22}>
          1960 · month {v + 1} · thousands
        </text>
      </>
    )
  }
  const max = Math.max(t.score, t.baseline, 0.001)
  return (
    <>
      {[t.baseline, t.score].map((a, i) => (
        <g key={i} transform={'translate(35 ' + (65 + i * 114) + ')'}>
          <text textAnchor="start">{i ? 'PyTorch model' : t.reference_name}</text>
          <text x={490} textAnchor="end">
            {metric(r, a)}
          </text>
          <rect width={490} height={36} y={14} fill={ink} rx={5} />
          <rect
            width={(490 * a) / max}
            height={36}
            y={14}
            fill={i ? blue : lilac}
            opacity={phase % 2 === i ? 1 : 0.65}
            rx={5}
          />
        </g>
      ))}
    </>
  )
}
function Figure({ r, stage, slug, blocked }: { r: Run; stage: number; slug: string; blocked: boolean }) {
  const t = r.trace
  const [phase, change] = useState(0)
  const [slow, pace] = useSaved('training-slow', false)
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const visible = useOnScreen(ref)
  const hold = useRef(0)
  const count = [
    24,
    slug === 'word-vectors' ? 8 : t.intermediate.length || 4,
    Math.max(2, t.output.length),
    3,
    t.history.length,
    slug === 'lstm' || slug === 'recurrent' ? 12 : 8,
  ][stage]
  useEffect(() => {
    if (reduced || blocked || !visible) return
    const timer = setInterval(
      () => {
        if (!document.hidden && performance.now() > hold.current) change((v) => (v + 1) % count)
      },
      (stage === 4 ? 540 : stage === 2 ? 700 : 1150) * (slow ? 2 : 1),
    )
    return () => clearInterval(timer)
  }, [count, stage, reduced, slow, blocked, visible])
  const Component = [Data, Layers, Output, Update, Curve, Evaluation][stage]
  const point = t.history[phase % t.history.length]
  const title = [
    'Split before training',
    'Follow the signal',
    'Inspect the first batch',
    'One optimizer step',
    'Follow the loss',
    'Evaluate the checkpoint',
  ][stage]
  const notes = [
    'Batch shape · [' + t.inputShape.join(' × ') + ']',
    t.parameters.toLocaleString('en-US') +
      ' parameters · ' +
      (t.intermediate.length ? 'before training' : 'schematic'),
    'Raw output shape · [' + t.outputShape.join(' × ') + ']',
    'Change ' + fmt(t.after - t.before) + ' · Gradient norm ' + fmt(t.norm),
    'Selected epoch ' + t.best_epoch + ' of ' + t.history.length,
    t.metric + ' · ' + (r.higher ? 'higher' : 'lower') + ' is better',
  ]
  return (
    <div className="trainFig" ref={ref}>
      <div className="between">
        <span>Recorded CPU run</span>
        {!reduced && (
          <button aria-pressed={slow} onClick={() => pace(!slow)}>
            {slow ? 'Slower pace' : 'Normal pace'}
          </button>
        )}
      </div>
      <h3>{title}</h3>
      <svg viewBox="0 0 560 270" role="img" aria-label={title + ' · ' + notes[stage]}>
        <Component r={r} phase={phase} slug={slug} />
      </svg>
      <div className="traceTag">
        {notes[stage]}
        {stage === 1 && (
          <>
            <br />
            {r.path.join(' → ')}
          </>
        )}
      </div>
      {stage === 4 && (
        <div className="epochInspect">
          <input
            aria-label="Inspect epoch"
            type="range"
            min={1}
            max={count}
            value={phase + 1}
            onChange={(e) => {
              hold.current = performance.now() + 6000
              change(+e.target.value - 1)
            }}
          />
          <div>
            <span>Train {fmt(point[0])}</span>
            <span>Validation {fmt(point[1])}</span>
            {!!t.comparison.length && (
              <span>
                {t.alternative} {fmt(t.comparison[phase][1])}
              </span>
            )}
          </div>
        </div>
      )}
      {stage === 5 && (
        <p>
          Model {metric(r, t.score)} · {t.reference_name} {metric(r, t.baseline)}
          <br />
          {verdict(r)}
        </p>
      )}
      {reduced && stage !== 4 && (
        <button onClick={() => change((phase + 1) % count)}>
          Next frame <ArrowRight />
        </button>
      )}
    </div>
  )
}
function Reason({ stage, r }: { stage: number; r: Run }) {
  const [choice, pick] = useState(-1)
  const t = r.trace
  const higher = t.after > t.before
  const wins = t.score > t.baseline === r.higher
  const questions = [
    [
      'Which rows can change the weights directly?',
      ['Training', 'Validation', 'Test'],
      0,
      'Only training batches call backward. Validation helps select an epoch. The test partition stays sealed until evaluation.',
    ],
    [
      'Where does PyTorch find the trainable weights?',
      ['In the input batch', 'In model.parameters()', 'In the loss value'],
      1,
      'Assign layers or nn.Parameter objects to the module. PyTorch registers them so the optimizer can receive all ' +
        t.parameters.toLocaleString('en-US') +
        ' values.',
    ],
    [
      'What must the loss return for loss.backward() here?',
      ['One score per class', 'A prediction vector', 'One scalar'],
      2,
      'The model can return many values. Reducing the objective to one number lets PyTorch start differentiation with derivative one.',
    ],
    [
      'With this first gradient, which way does the tracked weight move?',
      ['Up', 'Down'],
      higher ? 0 : 1,
      'The gradient is ' +
        fmt(t.gradient) +
        '. The first step moves against its sign, from ' +
        fmt(t.before) +
        ' to ' +
        fmt(t.after) +
        '.',
    ],
    [
      'Which value selects the saved checkpoint?',
      ['Lowest validation objective', 'Last training loss', 'Best test score'],
      0,
      'Epoch ' +
        t.best_epoch +
        ' has the lowest validation objective, ' +
        fmt(t.history[t.best_epoch - 1][1]) +
        '. Copy the weights then, even if training continues.',
    ],
    [
      'Which method won on the recorded test split?',
      ['Baseline', 'PyTorch model'],
      wins ? 1 : 0,
      verdict(r) + ' ' + t.metric + ' is better when it is ' + (r.higher ? 'higher.' : 'lower.'),
    ],
  ] as const
  const [question, answers, correct, explanation] = questions[stage]
  return (
    <div className="trainReason">
      <div className="micro">Check your reasoning</div>
      <p>{question}</p>
      <div>
        {answers.map((answer, i) => (
          <button key={answer} aria-pressed={choice === i} onClick={() => pick(i)}>
            {answer}
          </button>
        ))}
      </div>
      {choice >= 0 && (
        <p role="status">
          <b>{choice === correct ? 'Correct. ' : 'Try again. '}</b>
          {explanation}
        </p>
      )}
    </div>
  )
}
const copyLabels = ['Copy cell', 'Copied', 'Use Ctrl+C or ⌘C'] as const
function Python({ code }: { code: string }) {
  const [status, notify] = useState<(typeof copyLabels)[number]>('Copy cell')
  const ref = useRef<HTMLElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      notify('Copied')
    } catch {
      if (!ref.current) return
      const range = document.createRange()
      range.selectNodeContents(ref.current)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
      notify('Use Ctrl+C or ⌘C')
    }
  }
  return (
    <div className="cellCode">
      <div className="between">
        <span>Python</span>
        <button onClick={copy} aria-live="polite">
          <Copy />
          <SizedText options={copyLabels} active={copyLabels.indexOf(status)} />
        </button>
      </div>
      <pre tabIndex={0}>
        <code ref={ref}>
          {code
            .split(
              /(#[^\n]*|"[^"\n]*"|\b(?:from|import|class|def|with|for|return|as|in|if|else|assert|True|False|None|self)\b|\b(?:nn|F|torch|optimizer|model)\b)/g,
            )
            .map((word, i) =>
              i % 2 ? (
                <span
                  key={i}
                  className={
                    word.startsWith('#')
                      ? 'comment'
                      : word.startsWith('"')
                        ? 'string'
                        : /^(nn|F|torch|optimizer|model)$/.test(word)
                          ? 'module'
                          : 'keyword'
                  }
                >
                  {word}
                </span>
              ) : (
                word
              ),
            )}
        </code>
      </pre>
    </div>
  )
}
export function TrainingLab({
  slug,
  blocked,
  quiz,
}: {
  slug: string
  blocked: boolean
  quiz: () => void
}) {
  const r = training[slug]
  const [step, set] = useSaved('build-step-' + slug, 0)
  const [done, save] = useSaved<number[]>('build-done-' + slug, [])
  const ids = modules[5].ids
  const next = ids[ids.indexOf(slug) + 1]
  const source = sourceURL(r)
  const download = (script: boolean) =>
    'data:' +
    (script ? 'text/plain' : 'application/x-ipynb+json') +
    ';charset=utf-8,' +
    encodeURIComponent(script ? trainingScript(slug) : trainingNotebook(slug))
  return (
    <section className="torchLab">
      <header>
        <div>
          <div className="micro">PyTorch workshop · {r.source}</div>
          <h2>{r.title}</h2>
        </div>
        <div className="trainFiles">
          <a className="primary" href={download(false)} download={slug + '-pytorch.ipynb'}>
            <Download />
            Notebook
          </a>
          <a className="link" href={download(true)} download={slug + '-pytorch.py'}>
            <CodeXml />
            Python file
          </a>
        </div>
      </header>
      <details className="torchSetup">
        <summary>Run this yourself · Python setup and data source</summary>
        <p>
          Download the notebook and open it in JupyterLab or upload it to Google Colab. Run the six code
          cells from top to bottom in a fresh kernel. The diagrams here replay a PyTorch {r.trace.torch}{' '}
          run. Your edits run in your Python environment.
        </p>
        <p>
          For local use, start with Python 3.12 in a virtual environment and run these commands in a
          terminal. A CPU is enough.
        </p>
        <pre>{install + '\npython -m jupyterlab'}</pre>
        <p>
          Prefer a script? Download the Python file and run <code>python {slug}-pytorch.py</code>. Close
          each plot window to continue. Restart from the beginning before comparing configurations.
        </p>
        <div>
          {source && (
            <a className="link" href={source} target="_blank" rel="noreferrer">
              Dataset documentation <ArrowUpRight />
            </a>
          )}
          <a
            className="link"
            href="https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html"
            target="_blank"
            rel="noreferrer"
          >
            PyTorch training guide <ArrowUpRight />
          </a>
        </div>
      </details>
      <div className="stageAnchor">
        <nav className="trainSteps" aria-label="Training stages">
          {stages.map((title, i) => (
            <button key={title} aria-current={step === i ? 'step' : undefined} onClick={() => set(i)}>
              <span>{done.includes(i) ? <Check /> : '0' + (i + 1)}</span>
              {title}
            </button>
          ))}
        </nav>
        <div className="trainNavigation">
          <button className="link" disabled={step === 0} onClick={() => set(step - 1)}>
            <ArrowLeft />
            Back
          </button>
          <label>
            <input
              type="checkbox"
              checked={done.includes(step)}
              onChange={() =>
                save((old) => (old.includes(step) ? old.filter((x) => x !== step) : [...old, step]))
              }
            />
            I ran this cell · {done.length}/6
          </label>
          <button
            className="primary"
            onClick={() => {
              if (step < 5) set(step + 1)
              else {
                quiz()
                window.scrollTo(0, 0)
              }
            }}
          >
            <SizedText options={['Next step', 'Take the quiz']} active={Number(step === 5)} />
            <ArrowRight />
          </button>
        </div>
        <div className="trainColumns" key={step}>
          <div className="trainingStory">
            <Figure key={step} r={r} slug={slug} stage={step} blocked={blocked} />
            <div className="trainCopy">
              <h3>{stages[step]}</h3>
              <p>{r.notes[step]}</p>
            </div>
            <Reason stage={step} r={r} />
          </div>
          <div className="trainCode">
            <div className="trainTask">
              <div className="micro">Before running cell {step + 1}</div>
              <p>{tasks[step]}</p>
            </div>
            <Python code={r.code[step]} />
            <details>
              <summary>Debug this step</summary>
              <p>{pitfalls[step]}</p>
            </details>
          </div>
        </div>
        {step === 5 && (
          <section className="torchExtension">
            <div className="micro">Independent build</div>
            <p>{r.challenge}</p>
            {next && (
              <a className="link" href={'#torch-' + next}>
                Next PyTorch workshop <ArrowRight />
              </a>
            )}
          </section>
        )}
      </div>
    </section>
  )
}
