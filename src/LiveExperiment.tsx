import { useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { filters } from './math'
import { attentionRow, convolve, fmt, introPlot, sample, type Experiment } from './experiments'
import basics from './plotsBasics'
import deep from './plotsDeep'
import applied from './plotsApplied'
import { exerciseGuides } from './exerciseGuides'
import { PracticeView, inputName } from './PracticeView'
import './practice.css'
import { comparisonScene, trial } from './visionPractice'
import { SpatialStage } from './SpatialStage'
import { useReducedMotion } from './motion'
import { visuals } from './visuals'
import { plotChoices } from './plotChoices'
import { worldScene } from './world'
import { cacheScene } from './transformSpaceCache'

const plots: Record<string, Experiment> = { ...basics, ...deep, ...applied, 'first-lab': introPlot }
const colors = ['var(--deep)', 'var(--secondDot)']
function Panel({
  title,
  prompt,
  reset,
  children,
}: {
  title: string
  prompt: string
  reset: () => void
  children: ReactNode
}) {
  return (
    <div className="experiment">
      <div className="experimentBar">
        <strong>{title}</strong>
        <button onClick={reset} aria-label="Reset experiment" title="Reset experiment">
          <RotateCcw />
        </button>
      </div>
      <p>{prompt}</p>
      {children}
    </div>
  )
}

function Dial({
  name,
  min,
  max,
  step,
  value,
  set,
}: {
  name: string
  min: number
  max: number
  step: number
  value: number
  set: (n: number) => void
}) {
  return (
    <label className="liveDial">
      <span>{name}</span>
      <b>{fmt(value)}</b>
      <input
        type="range"
        style={{ '--pos': (100 * (value - min)) / (max - min) + '%' } as CSSProperties}
        aria-label={name}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(e.currentTarget.valueAsNumber)}
      />
    </label>
  )
}

export function Sweep({ spec, slug }: { spec: Experiment; slug?: string }) {
  const choices = slug ? plotChoices[slug] : undefined
  const [min, max, step, start] = spec.range
  const initial = slug === 'lstm' ? 1 : (choices?.[0] ?? start)
  const [x, set] = useState(initial)
  const guide = slug ? exerciseGuides[slug] : undefined
  const { xs, ys } = sample(spec)
  const i = Math.round((x - min) / step)
  const bars = xs.length <= 12
  const low = Math.min(0, ...ys.flat()),
    high = Math.max(0, ...ys.flat())
  const px = (j: number) => ((j + (bars ? 0.5 : 0)) / (xs.length - (bars ? 0 : 1))) * 100
  const py = (y: number) => (100 * (high - y)) / (high - low || 1)
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const t = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    set(xs[Math.min(xs.length - 1, bars ? Math.floor(t * xs.length) : Math.round(t * (xs.length - 1)))])
  }
  const ticks = [high, low < 0 && high > 0 ? 0 : (low + high) / 2, low]
  const plot = (
    <>
      <div className="liveLegend">
        {spec.series.map(([label], k) => (
          <div key={k}>
            <span>{label}</span>
            <b>{fmt(ys[k][i])}</b>
          </div>
        ))}
      </div>
      <div
        className="livePlot"
        role="img"
        aria-label={spec.series
          .map(([label], k) => label + ' at ' + x + ' is ' + fmt(ys[k][i]))
          .join('. ')}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e)
        }}
      >
        {ticks.map((v, k) => (
          <div className="plotTick" key={k} style={{ top: py(v) + '%' }}>
            <span>{Math.abs(v) >= 10000 ? v.toExponential(1) : +v.toPrecision(3)}</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line
            x1={px(i)}
            x2={px(i)}
            y1={0}
            y2={100}
            stroke="var(--muted)"
            strokeDasharray="3 4"
            vectorEffect="non-scaling-stroke"
          />
          {ys.map((row, k) =>
            bars ? (
              <g key={k} fill={colors[k]}>
                {row.map((y, j) => (
                  <rect
                    key={j}
                    x={px(j) + (k ? 2 : -32) / xs.length}
                    width={30 / xs.length}
                    height={Math.abs(py(y) - py(0))}
                    y={Math.min(py(y), py(0))}
                    opacity={j === i ? 1 : 0.46}
                  />
                ))}
              </g>
            ) : (
              <polyline
                key={k}
                points={row.map((y, j) => px(j) + ',' + py(y)).join(' ')}
                fill="none"
                stroke={colors[k]}
                strokeWidth={3}
                strokeDasharray={k ? '6 5' : undefined}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
            ),
          )}
        </svg>
        {!bars &&
          ys.map((row, k) => (
            <i key={k} style={{ left: px(i) + '%', top: py(row[i]) + '%', background: colors[k] }} />
          ))}
        {xs.map(
          (v, j) =>
            ((bars && xs.length < 8) ||
              j === 0 ||
              j === xs.length - 1 ||
              j === Math.floor((xs.length - 1) / 2)) && (
              <span key={j} style={{ left: px(j) + '%' }}>
                {fmt(v)}
              </span>
            ),
        )}
      </div>
    </>
  )
  const dial = (
    <Dial
      name={slug ? inputName(slug, spec.control) : spec.control}
      min={min}
      max={max}
      step={step}
      value={x}
      set={set}
    />
  )
  if (!guide || !choices || !slug)
    return (
      <Panel title={spec.title} prompt={spec.prompt} reset={() => set(start)}>
        {plot}
        {dial}
        <div className="labReading" aria-live="polite">
          {spec.read(x)}
        </div>
      </Panel>
    )
  const values = ys.map((row) => row[i])
  const [headline, reason] = guide.observe(x, values[0], values[1])
  const options: [number, string][] =
    slug === 'lstm'
      ? [
          [1, 'Day 1'],
          [14, 'Day 14'],
          [69, 'Day 69'],
        ]
      : [
          [choices[0], choices[2]],
          [choices[1], choices[3]],
        ]
  return (
    <Panel title={guide.question} prompt={guide.setup} reset={() => set(initial)}>
      <div role="group" aria-label="Try a setting" className="readingChoices">
        {options.map(([v, label]) => (
          <button key={v} onClick={() => set(v)} aria-pressed={x === v}>
            {label}
          </button>
        ))}
      </div>
      <PracticeView id={slug} guide={guide} values={values} x={x} limits={[low, high]} />
      {dial}
      <div className="labReading" aria-live="polite" aria-atomic="true">
        <strong>{headline}</strong>
        {reason}
      </div>
      <details className="plotMore">
        <summary>Explore the graph and math</summary>
        <p>{spec.prompt}</p>
        {plot}
        <div className="axisTitle">{spec.control} →</div>
        <p>{spec.read(x)}</p>
      </details>
    </Panel>
  )
}

const patterns = [
  [0, 0, 4, 0, 0, 4, 0, 0, 4],
  [4, 0, 0, 4, 0, 0, 4, 0, 0],
  [0, 0, 0, 0, 0, 0, 4, 4, 4],
  Array(9).fill(2),
]
function Kernel() {
  const [pixels, paint] = useState<number[]>(patterns[0])
  const [axis, rotate] = useState(0)
  const [offset, shift] = useState(0)
  const kernel = filters[axis]
  const { products, sum, activation } = convolve(pixels, kernel, offset)
  const positive = products.reduce((a, p) => a + Math.max(p, 0), 0)
  const negative = positive - sum
  return (
    <Panel
      title="Does a brighter picture have a stronger edge?"
      prompt="This is one tiny patch like the one on the wing. Brighten all nine pixels, then reverse the pattern. Watch the difference between the two sides."
      reset={() => {
        paint(patterns[0])
        rotate(0)
        shift(0)
      }}
    >
      <div className="liveOptions">
        {['Vertical', 'Reversed', 'Horizontal', 'Flat'].map((name, i) => (
          <button key={i} onClick={() => paint(patterns[i])} aria-pressed={pixels === patterns[i]}>
            {name}
          </button>
        ))}
      </div>
      <div className="patchTrial">
        <div className="kernelGrid">
          {pixels.map((v, i) => (
            <button
              key={i}
              aria-label={'Pixel ' + (i + 1) + ', brightness ' + (v + offset)}
              style={{
                background: 'hsl(218 26% ' + (10 + 10 * (v + offset)) + '%)',
                color: v + offset >= 5 ? '#101623' : 'white',
              }}
              onClick={() => paint(pixels.map((p, j) => (i === j ? (p + 1) % 5 : p)))}
            >
              {v + offset}
            </button>
          ))}
        </div>
        <div className="patchTotals">
          <span>
            {axis ? 'Bottom row' : 'Right column'} <b>{positive}</b>
          </span>
          <span>
            {axis ? 'Top row' : 'Left column'} <b>{negative}</b>
          </span>
          <span>
            Difference{' '}
            <b>
              {sum > 0 ? '+' : ''}
              {sum}
            </b>
          </span>
        </div>
      </div>
      <small className="patchHint">Tap a pixel to change only that square.</small>
      <div className="liveOptions">
        <span>Detect</span>
        {['Vertical edges', 'Horizontal edges'].map((label, i) => (
          <button key={i} onClick={() => rotate(i)} aria-pressed={axis === i}>
            {label}
          </button>
        ))}
      </div>
      <Dial name="Added brightness" min={0} max={4} step={1} value={offset} set={shift} />
      <div className="labReading" aria-live="polite">
        <strong>
          {sum === 0
            ? 'Both sides are equally bright.'
            : (axis ? (sum > 0 ? 'Bottom' : 'Top') : sum > 0 ? 'Right' : 'Left') +
              ' is brighter by ' +
              Math.abs(sum) +
              '.'}
        </strong>
        {offset === 0
          ? 'Move Added brightness. Both sides have three pixels, so both totals will grow by the same amount.'
          : `Adding ${offset} to each pixel raises both totals by ${3 * offset}. The difference stays the same.`}
      </div>
      <details className="plotMore">
        <summary>See the nine multiplications</summary>
        <div className="kernelFlow">
          {[pixels.map((v) => v + offset), kernel, products].map((row, k) => (
            <div key={k}>
              <b>{['Pixels', 'Filter', 'Products'][k]}</b>
              <div className="kernelGrid">
                {row.map((v, i) => (
                  <span key={i} className={v === 0 ? 'zero' : v < 0 ? 'neg' : 'pos'}>
                    {v}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p>
          Add the products to get {positive} − {negative} = {sum}. ReLU keeps positive results and
          replaces negative ones with zero. Its output here is {activation}.
        </p>
      </details>
    </Panel>
  )
}

function ReadTokens({ context }: { context: boolean }) {
  const [masked, mask] = useState(context)
  const [score, adjust] = useState(2)
  const [temp, warm] = useState(1)
  const tokens = context ? ['river', 'bank', 'loan'] : ['the', 'red', 'kite']
  const values = context ? [1, 0, -1] : [1, 0, 4]
  const scores = context ? [score, 0, 4] : [0, score, 1]
  const { max, mass, total, weights, contributions, output } = attentionRow(
    scores,
    values,
    masked ? 1 : 2,
    temp,
  )
  return (
    <Panel
      title={context ? 'Can the model peek ahead?' : 'Does more attention always add more?'}
      prompt={
        context
          ? 'Read “river bank loan” one word at a time. At “bank”, hide or reveal the next word. A positive result suggests a river bank. A negative result suggests money.'
          : 'The model is reading “kite”. Give “red” more attention. Watch how much it adds when its value is zero.'
      }
      reset={() => {
        mask(context)
        adjust(2)
        warm(1)
      }}
    >
      <div className="tokenMatrix">
        <b>Token</b>
        {tokens.map((t) => (
          <strong key={t}>{t}</strong>
        ))}
        <b>Share</b>
        {weights.map((v, i) => (
          <span key={i} className="tokenBar" style={{ backgroundSize: 100 * v + '% 100%' }}>
            {(v * 100).toFixed(1)}%
          </span>
        ))}
        <b>Value</b>
        {values.map((v, i) => (
          <span key={i}>{v}</span>
        ))}
        <b>Added</b>
        {contributions.map((v, i) => (
          <strong key={i}>{fmt(v)}</strong>
        ))}
      </div>
      {context && (
        <label className="maskOption">
          <input type="checkbox" checked={masked} onChange={(e) => mask(e.target.checked)} />
          Hide “loan” until we reach it
        </label>
      )}
      <Dial
        name={(context ? 'River' : 'Red') + ' score'}
        min={-2}
        max={6}
        step={0.1}
        value={score}
        set={adjust}
      />
      <div className="labReading" aria-live="polite">
        <strong>
          {context
            ? (output > 0 ? 'River bank' : output < 0 ? 'Financial bank' : 'No preference') +
              ' · ' +
              fmt(output)
            : '“Red” adds zero. The total is ' + fmt(output) + '.'}
        </strong>
        {context
          ? masked
            ? 'Only the first two words get a share. The causal mask hides the next word so the model can practice predicting it.'
            : 'The model can see “loan” too early. Its negative value now pulls the result toward money.'
          : 'Each word adds its share times its value. Giving “red” a bigger share leaves less for “the” and “kite”.'}
      </div>
      <details className="plotMore">
        <summary>How the scores become shares</summary>
        {!context && <Dial name="Temperature" min={0.5} max={3} step={0.1} value={temp} set={warm} />}
        <div className="tokenMatrix">
          <b>Word</b>
          {tokens.map((t) => (
            <strong key={t}>{t}</strong>
          ))}
          <b>Score</b>
          {scores.map((v, i) => (
            <span key={i}>{i === 2 && masked ? 'hidden' : v}</span>
          ))}
          <b>Exp.</b>
          {mass.map((v, i) => (
            <span key={i}>{fmt(v)}</span>
          ))}
        </div>
        <p>
          To reproduce the table, subtract the highest visible score ({max}) from each visible score
          {!context ? ' and divide by temperature' : ''}. Exponentiate, then divide each result by their
          sum ({fmt(total)}). Multiply those weights by the values.
        </p>
      </details>
    </Panel>
  )
}

function Cache({ blocked }: { blocked: boolean }) {
  const [n, set] = useState(5)
  const reduced = useReducedMotion()
  const total = (n * (n + 1)) / 2
  const label =
    'Through step ' +
    n +
    ', starting over computes ' +
    total +
    ' key–value pairs. Reusing the earlier pairs computes ' +
    n +
    '.'
  return (
    <Panel
      title="Why save earlier keys and values?"
      prompt="Each row adds one word. Blue pairs need fresh work. Gray pairs reuse saved results. Add a step and compare the front rows."
      reset={() => set(5)}
    >
      <div className="practiceModel">
        <SpatialStage
          compactScene
          height={400}
          active={!reduced && !blocked}
          label={label}
          draw={(view) => worldScene(view, (g) => cacheScene(g, n), 0.15, 0.55)}
        >
          {label}
        </SpatialStage>
        <div className="readPair">
          <div>
            <span>Pairs computed from scratch</span>
            <strong>{total}</strong>
          </div>
          <div>
            <span>Pairs computed with reuse</span>
            <strong>{n}</strong>
          </div>
        </div>
      </div>
      <Dial name="Generation steps" min={1} max={12} step={1} value={n} set={set} />
      <div className="labReading" aria-live="polite">
        <strong>
          {n === 1 ? 'Nothing to reuse yet.' : `The cache saves ${total - n} of ${total} calculations.`}
        </strong>
        On step {n}, starting over needs {n} {n === 1 ? 'pair' : 'pairs'} of keys and values. With a
        cache, only the newest token needs a fresh pair.
      </div>
      <details className="plotMore">
        <summary>What still takes work?</summary>
        <p>
          Each blue stack is one key–value pair for one head in one layer. Storing {n} pairs avoids
          repeating those calculations. The newest query still has to compare itself with all {n} keys.
        </p>
      </details>
    </Panel>
  )
}

function VisualTrial({ clip }: { clip: number }) {
  const reduced = useReducedMotion()
  const spec = visuals[clip]
  const [n, set] = useState(spec.initial)
  const { title, prompt, presets, labels, values, pictures, finding, reason, math } = trial(clip, n)
  return (
    <Panel title={title} prompt={prompt} reset={() => set(spec.initial)}>
      <div className="practiceModel">
        <SpatialStage
          compactScene
          active={!reduced}
          height={262}
          label={prompt}
          draw={comparisonScene(spec.id, n, pictures)}
        >
          {finding}
        </SpatialStage>
        <div className="practiceView visualPair">
          {labels.map((label, k) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{values[k]}</strong>
            </div>
          ))}
        </div>
      </div>
      <div className="readingChoices" role="group" aria-label="Try a setting">
        {presets.map((v) => (
          <button key={v} aria-pressed={v === n} onClick={() => set(v)}>
            {['maps', 'attention-maps'].includes(spec.id)
              ? 'Map '
              : spec.id === 'depthwise'
                ? 'Outputs '
                : spec.id === 'dilation'
                  ? 'Rate '
                  : spec.id === 'normalization'
                    ? 'Top left '
                    : ''}
            {v}
            {['unet-path', 'squeeze'].includes(spec.id) ? '%' : ''}
          </button>
        ))}
      </div>
      <Dial
        name={spec.control}
        min={spec.min}
        max={spec.max}
        step={spec.step ?? 1}
        value={n}
        set={set}
      />
      <div className="labReading" aria-live="polite">
        <strong>{finding}</strong>
        {reason}
      </div>
      <details className="plotMore">
        <summary>How it works</summary>
        <p>{math}</p>
      </details>
    </Panel>
  )
}

export function LiveExperiment({
  slug,
  clip = -1,
  blocked = false,
}: {
  slug: string
  clip?: number
  blocked?: boolean
}) {
  if (visuals[clip]?.link === slug) return <VisualTrial key={clip} clip={clip} />
  if (slug === 'convolution') return <Kernel />
  if (slug === 'attention' || slug === 'attention-in-context')
    return <ReadTokens context={slug !== 'attention'} />
  if (slug === 'transformers') return <Cache blocked={blocked} />
  return <Sweep key={slug} spec={plots[slug]} slug={slug} />
}
