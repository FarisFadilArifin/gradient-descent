import { SizedText } from './SizedText'
import { useOnScreen, useReducedMotion } from './motion'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Lightbulb, ArrowRight, ChevronLeft, ChevronRight, Eye, EyeOff, Pause, Play } from 'lucide-react'
import {
  epochs,
  estimate,
  measure,
  samples,
  traceNeuron,
  train,
  validation,
  type Model,
  type Sample,
  type Shape,
} from './moonModel.ts'
import './firstLab.css'

import { Choices, Continue, Trail } from './Guided'

const stages = ['Predict', 'Train', 'Validate', 'Compare']
const questions = [
  'Which group does the mystery dot belong to?',
  'Can a line learn to sort the dots?',
  'Can the line sort dots it’s never seen?',
  'What if the line could bend?',
]
const tips = [
  'The dot’s position gives us two clues, x and y. These are its features. The correct group is its label. A model learns a rule that links features to labels.',
  'Training checks all 128 examples at each step. A confident wrong guess costs more than an uncertain one. The average cost is the loss. The gradient tells us how to nudge the line to reduce it.',
  'Set these dots aside before training. They’re the validation set. In a photo app, keep all images of the same person together so a familiar face can’t inflate the score.',
  'Each hidden neuron mixes its inputs, then bends the result with a function called tanh. Without those bends, combining straight-line rules would still give a straight line.',
]

const colors = ['#bca1ff', '#61f1d1']
const group = ['Violet', 'Mint']
const px = (x: number) => 360 + x * 190
const py = (y: number) => 216 - y * 190

// Use a real training point. Keep the same label hidden from the graphic and its text alternative.
const mystery = 36
const target = samples[mystery]
const distance = (point: Sample) => Math.hypot(point.x - target.x, point.y - target.y)
const neighbors = samples
  .filter((p) => p !== target)
  .sort((a, b) => distance(a) - distance(b))
  .slice(0, 5)
function Mystery({ answered, hint }: { answered: boolean; hint: boolean }) {
  const x = px(target.x),
    y = py(target.y)
  return (
    <svg
      className="mysterySky"
      viewBox="0 0 790 400"
      role="img"
      aria-label={
        answered
          ? 'The dot is violet. Its five nearest neighbors are violet circles too.'
          : 'A white question mark sits on the upper arc surrounded by violet circles. Mint diamonds trace the lower arc.'
      }
    >
      <title>What can a dot tell us?</title>
      <defs>
        <pattern id="skyDots" width="23" height="23" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="11" r=".95" fill="#c7ccff" opacity=".17" />
        </pattern>
        <filter id="moonBloom" x="-60%" width="220%" y="-100%" height="300%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
      <rect width="790" height="400" fill="url(#skyDots)" />
      <g transform="translate(35 -15)">
        <g filter="url(#moonBloom)" opacity=".3">
          {[0, 1].map((k) => (
            <path
              key={k}
              d={k ? 'M260 165 A190 190 0 0 0 640 165' : 'M75 262 A190 190 0 0 1 455 262'}
              fill="none"
              stroke={colors[k]}
              strokeWidth="45"
            />
          ))}
        </g>
        {samples.map((p, i) => {
          if (i === mystery || distance(p) < 0.19 || ((answered || hint) && neighbors.includes(p)))
            return null
          const near = distance(p) < 0.45
          const color = colors[p.label]
          return (
            <g
              key={i}
              transform={'translate(' + px(p.x) + ' ' + py(p.y) + ')'}
              opacity={(answered || hint) && !near ? 0.43 : 1}
            >
              <circle r="14" fill={color} opacity=".11" />
              {p.label === 1 ? (
                <path d="M0 -9 9 0 0 9 -9 0Z" fill={color} stroke="#103038" strokeWidth="2" />
              ) : (
                <circle r="7.7" fill={color} stroke="#271e46" strokeWidth="2" />
              )}
            </g>
          )
        })}
        {(answered || hint) &&
          neighbors.map((point, i) => (
            <g key={i}>
              <path
                d={'M' + x + ' ' + y + 'L' + px(point.x) + ' ' + py(point.y)}
                stroke="white"
                strokeDasharray="3 5"
                opacity=".75"
                strokeWidth="2"
              />
              <circle
                cx={px(point.x)}
                cy={py(point.y)}
                r="6"
                fill={colors[point.label]}
                stroke="#f4efff"
                strokeWidth="2"
              />
            </g>
          ))}
        <g transform={'translate(' + x + ' ' + y + ') scale(' + (answered || hint ? 0.48 : 1) + ')'}>
          <circle className="mysteryWave" r="32" fill="#fff" opacity=".12" />
          <circle
            r="25"
            fill={answered ? colors[target.label] : '#fff'}
            stroke="white"
            strokeWidth="3"
          />
          {answered ? (
            <path
              d="M-10 0 -3 8 11 -8"
              stroke="#27194d"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <text y="10" fill="#221936" textAnchor="middle" fontSize="31" fontWeight="700">
              ?
            </text>
          )}
        </g>
        <path
          d={
            'M' +
            (x + (answered || hint ? 12 : 23)) +
            ' ' +
            (y - (answered || hint ? 10 : 20)) +
            'L' +
            (x + 66) +
            ' ' +
            (y - 57) +
            'h37'
          }
          fill="none"
          stroke="#d8d7ed"
          strokeWidth="1.6"
        />
        <text x={x + 113} y={y - 50} fontWeight="550" fontSize="21" fill="white">
          {answered ? 'Violet' : 'Mystery dot'}
        </text>
      </g>
    </svg>
  )
}

// Interpolate the 50% boundary on the same probability function used for scoring.
function Surface({ model }: { model: Model }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const line = useRef<SVGPathElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx || !line.current) return
    const width = 120,
      height = 72
    const grid = new Float32Array(width * height)
    const image = ctx.createImageData(width, height)
    const path: string[] = []
    for (let j = 0; j < height; j++) {
      for (let i = 0; i < width; i++) {
        const x = i * 6 + 3,
          y = j * 6 + 3,
          k = j * width + i
        const value = estimate(model, (x - 360) / 190, (216 - y) / 190) - 0.5
        grid[k] = value
        const t = Math.abs(value) * 2
        const intensity = 0.34 + 0.66 * t
        image.data.set(
          value < 0 ? [88, 54, 185, 136 * intensity] : [23, 162, 158, 112 * intensity],
          k * 4,
        )
        if (!i || !j) continue
        const a = grid[k - width - 1],
          b = grid[k - width],
          c = grid[k],
          d = grid[k - 1]
        const cuts = []
        if (a < 0 !== b < 0) cuts.push([x - 6 + (6 * a) / (a - b), y - 6])
        if (b < 0 !== c < 0) cuts.push([x, y - 6 + (6 * b) / (b - c)])
        if (c < 0 !== d < 0) cuts.push([x - 6 + (6 * d) / (d - c), y])
        if (d < 0 !== a < 0) cuts.push([x - 6, y - 6 + (6 * a) / (a - d)])
        if (cuts.length === 2) path.push('M' + cuts[0] + 'L' + cuts[1])
      }
    }
    ctx.putImageData(image, 0, 0)
    line.current.setAttribute('d', path.join(''))
  }, [model])
  return (
    <>
      <canvas width="120" height="72" ref={canvas} aria-hidden />
      <svg viewBox="0 0 720 432" aria-hidden>
        <path ref={line} fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </>
  )
}

function Plot({
  data,
  selected,
  pick,
  labels,
  run,
  stats,
  probe,
  onProbe,
  pinned,
}: {
  data: Sample[]
  selected: number
  pick?: (n: number) => void
  labels: boolean
  run: ReturnType<typeof train>[number]
  stats: ReturnType<typeof measure>
  probe?: number
  onProbe?: (i: number) => void
  pinned: boolean
}) {
  const [inspected, inspect] = useState<number | null>(null)
  const index = pick ? selected : (inspected ?? probe ?? Math.max(0, stats.mistakes.indexOf(true)))
  const point = data[index]
  const p = estimate(run.model, point.x, point.y)
  const guess = p >= 0.5 ? 1 : 0
  const confidence = (Math.max(p, 1 - p) * 100).toFixed(1) + '%'
  function select(i: number) {
    if (pick) return pick(i)
    inspect(i)
    onProbe?.(i)
  }
  return (
    <div
      className="fl-plot"
      data-pick={!!pick}
      role="slider"
      tabIndex={0}
      aria-label={
        pick
          ? 'Inspect labeled dots'
          : 'Inspect predictions. Amber rings mark ' + stats.misses + ' mistakes.'
      }
      aria-valuemin={1}
      aria-valuemax={data.length}
      aria-valuenow={index + 1}
      aria-valuetext={
        'Dot ' +
        (index + 1) +
        ', x ' +
        point.x.toFixed(2) +
        ', y ' +
        point.y.toFixed(2) +
        (labels ? ', label ' + group[point.label] : '') +
        (pick ? '' : ', predicted ' + group[guess] + ' with ' + confidence + ' confidence')
      }
      onFocus={() => {
        if (!pick) select(index)
      }}
      onBlur={() => inspect(null)}
      onKeyDown={(e) => {
        const positions: Record<string, number> = {
          Home: 0,
          End: data.length - 1,
          ArrowRight: index + 1,
          ArrowUp: index + 1,
          ArrowDown: index - 1,
          ArrowLeft: index - 1,
        }
        if (e.key === 'Escape') inspect(null)
        else if (Object.hasOwn(positions, e.key)) {
          select(Math.max(0, Math.min(data.length - 1, positions[e.key])))
          e.preventDefault()
        }
      }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = ((e.clientX - rect.left) * 720) / rect.width
        const y = ((e.clientY - rect.top) * 432) / rect.height
        const distance = data.map((p) => (px(p.x) - x) ** 2 + (py(p.y) - y) ** 2)
        select(distance.indexOf(Math.min(...distance)))
      }}
    >
      {!pick && <Surface model={run.model} />}
      <svg viewBox="0 0 720 432" aria-hidden>
        <defs>
          <pattern id="fl-grid" width="47.5" height="47.5" x="360" y="216" patternUnits="userSpaceOnUse">
            <path d="M47.5 0H0V47.5" stroke="#bdc4ff" strokeOpacity=".18" fill="none" />
          </pattern>
        </defs>
        <rect width="720" height="432" fill="url(#fl-grid)" />
        <path d="M360 0V432M0 216H720" stroke="#bfc7f7" strokeOpacity=".29" />
        <g fill="#bfc6df" fontSize="18" fontFamily="monospace">
          <text x="372" y="26">
            y
          </text>
          <text x="694" y="204">
            x
          </text>
        </g>
        {pick && (
          <>
            <g className="fl-bloom">
              {data.map(({ x, y, label }, i) => (
                <circle key={i} cx={px(x)} cy={py(y)} r="24" fill={labels ? colors[label] : '#adc6ff'} />
              ))}
            </g>
            <path
              d={'M' + px(point.x) + ' 0V432M0 ' + py(point.y) + 'H720'}
              stroke="#fff"
              strokeDasharray="4 5"
              strokeOpacity=".62"
            />
          </>
        )}
        {data.map(({ x, y, label }, i) => {
          const color = labels ? colors[label] : '#ced4e5'
          return (
            <g key={i} transform={'translate(' + px(x) + ' ' + py(y) + ')'}>
              {!pick && stats.mistakes[i] && (
                <circle r="10" stroke="#ffbe69" fill="none" strokeWidth="1.8" />
              )}
              <circle r="10" fill={color} opacity=".12" />
              {labels && label === 1 ? (
                <path d="M0 -7 7 0 0 7 -7 0Z" fill={color} stroke="#132136" strokeWidth="1.6" />
              ) : (
                <circle r="5.9" fill={color} stroke="#171829" strokeWidth="1.6" />
              )}
            </g>
          )
        })}
        {(pick || pinned || inspected !== null) && (
          <circle cx={px(point.x)} cy={py(point.y)} r="15" stroke="#fff" fill="none" strokeWidth="2.5" />
        )}
      </svg>
      {!pick && inspected !== null && (
        <div className="fl-probe" style={point.y > 0 ? { bottom: '4%' } : { top: '4%' }}>
          Label <b style={{ color: colors[point.label] }}>{group[point.label]}</b>
          Prediction{' '}
          <b style={{ color: colors[guess] }}>
            {confidence} {group[guess]}
          </b>
        </div>
      )}
    </div>
  )
}

const decimal = (v: number) => v.toFixed(2).replace('-0.00', '0.00').replace('-', '−')

function InsideNetwork({ model, index, epoch }: { model: Model; index: number; epoch: number }) {
  const [[layer, neuron], choose] = useState<[0 | 1, number]>([0, 0])
  const point = validation[index]
  const trace = traceNeuron(model, point, layer, neuron)
  return (
    <div className="fl-inside">
      <div className="fl-input">
        <strong>Dot {index + 1}</strong> x {decimal(point.x)} · y {decimal(point.y)}{' '}
        <span>Step {epoch}</span>
      </div>
      <p>Pick a dot, then choose a neuron to see its calculation.</p>
      {trace.hidden.map((values, l) => (
        <div className="fl-layer" key={l}>
          <span>Hidden layer {l + 1}</span>
          <div>
            {values.map((v, j) => (
              <button
                key={j}
                onClick={() => choose([l === 0 ? 0 : 1, j])}
                aria-label={'Layer ' + (l + 1) + ', neuron ' + (j + 1) + ', activation ' + v.toFixed(3)}
                aria-pressed={layer === l && neuron === j}
                style={
                  {
                    '--strength': Math.abs(v) * 70 + 15 + '%',
                    '--signal': v < 0 ? 'var(--accent)' : 'var(--green)',
                  } as CSSProperties
                }
              >
                {decimal(v)}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="fl-input">
        Output · P(Mint) <strong>{(trace.mint * 100).toFixed(1)}%</strong>
      </div>
      <div className="fl-math">
        <b>
          Layer {layer + 1} · Neuron {neuron + 1}
        </b>
        <span>
          Multiply each input by its weight, then add the <strong>bias ({decimal(trace.bias)})</strong>.
        </span>
        <div>
          {trace.inputs.map((value, i) => (
            <span key={i}>
              {i !== 0 && (value < 0 ? '− ' : '+ ')}
              {decimal(i === 0 ? value : Math.abs(value))} ×{' '}
              {trace.weights[i] < 0
                ? '(' + decimal(trace.weights[i]) + ')'
                : decimal(trace.weights[i])}{' '}
            </span>
          ))}
          <strong>
            {trace.bias < 0 ? '− ' : '+ '}
            {decimal(Math.abs(trace.bias))}
          </strong>{' '}
          ≈ {trace.z.toFixed(3)}
        </div>
        <code>
          tanh({trace.z.toFixed(3)}) ≈ {trace.activation.toFixed(3)}
        </code>
        <span>tanh keeps the signal between −1 and 1. Values shown are rounded.</span>
      </div>
    </div>
  )
}

export function FirstLab({ blocked }: { blocked: boolean }) {
  const [step, setStep] = useState(0)
  const [answer, choose] = useState(-1)
  const [hint, showHint] = useState(false)
  const [selected, pick] = useState(mystery)
  const [labels, reveal] = useState(true)
  const [heldOut, validate] = useState(false)
  const [shape, setShape] = useState<Shape>('line')
  const [epoch, seek] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const visible = useOnScreen(stage)
  const reduced = useReducedMotion()
  const [running, play] = useState(true)
  const [seenEnd, finish] = useState(false)
  const [checking, hold] = useState(false)
  const [probe, setProbe] = useState(0)
  const [inside, showInside] = useState(false)
  const [explore, inspect] = useState(false)
  const check = useRef<HTMLDetailsElement>(null)
  const [transfer, respond] = useState(-1)
  const title = useRef<HTMLHeadingElement>(null)
  const line = useMemo(() => train('line'), [])
  const network = useMemo(() => (step === 3 ? train('network') : null), [step === 3])
  const run = shape === 'network' && network ? network[epoch] : line[epoch]
  const data = step === 3 || (step === 2 && heldOut) ? validation : samples
  const stats = data === samples ? run : measure(run.model, data)
  const baseline = measure(line[epochs].model, validation)
  const point = samples[selected]
  const playback = step === 1 || (step === 3 && shape === 'network')
  const shown = step === 0 && (!explore || answer < 0)
  const complete = epoch === epochs
  const ready = complete || seenEnd
  const playing = running && playback && !reduced && !inside && !checking
  useEffect(() => {
    if (complete) finish(true)
    if (!playing || blocked || !visible) return
    const timer = window.setTimeout(
      () => seek(complete ? 0 : Math.min(epochs, epoch + (epoch < 15 ? 1 : 3))),
      complete ? 3500 : epoch < 10 ? 160 : 65,
    )
    return () => window.clearTimeout(timer)
  }, [blocked, playing, epoch, complete, visible])
  function showCheck() {
    if (!check.current) return
    check.current.open = true
    check.current.querySelector('summary')?.focus({ preventScroll: true })
    check.current.scrollIntoView({ block: 'center' })
  }
  function go(n: number, fromTabs = false) {
    setStep(n)
    play(true)
    finish(false)
    hold(false)
    seek(n === 2 ? epochs : 0)
    setShape(n === 3 ? 'network' : 'line')
    showInside(false)
    validate(false)
    reveal(true)
    inspect(false)
    if (n === 0) {
      choose(-1)
      showHint(false)
    }
    if (n === 3) respond(-1)
    if (fromTabs) return
    const bounds = title.current?.getBoundingClientRect()
    if (bounds && (bounds.bottom <= 0 || bounds.top >= window.innerHeight))
      title.current?.scrollIntoView({ block: 'start' })
    title.current?.focus({ preventScroll: true })
  }
  function toggle() {
    if (complete && !running) seek(0)
    play(!running)
  }
  const prompt = [
    'Use the nearby shapes to make a guess.',
    'Each side predicts a group. Amber rings show mistakes. Watch which ones disappear as the line moves.',
    'We trained on 128 dots. Keep the line fixed and swap in 60 new ones.',
    'A neural network can curve around the two groups. Train it on the same 128 dots.',
  ]
  const result =
    step === 1
      ? complete
        ? stats.misses + ' mistakes remain. Look at the curved ends. A straight line cuts through them.'
        : 'The line moves to reduce the cost of wrong guesses. The number of mistakes can bounce around.'
      : step === 2
        ? 'The line gets ' +
          (validation.length - baseline.misses) +
          ' of 60 new dots right. This check on fresh examples is called validation.'
        : shape === 'line'
          ? 'The straight line misses both curved ends. Switch models to see which mistakes disappear.'
          : complete
            ? 'The network misses ' +
              stats.misses +
              ' of 60 new dots. Both models saw the same examples. The extra bends helped here.'
            : 'The shaded regions show the current predictions. Watch how the white boundary bends.'
  return (
    <section className="firstLab flowPage">
      <Trail steps={stages} current={step} move={(n) => go(n, true)} />
      <div className="flowHeading">
        <h3 ref={title} tabIndex={-1}>
          {questions[step]}
        </h3>
        <p>
          <SizedText
            options={[
              prompt[step],
              [
                'A group name like “violet” is called a label.',
                prompt[1],
                'The dots changed. The rule stayed the same.',
                'Compare both rules on the same 60 new dots.',
              ][step],
            ]}
            active={Number(step === 0 ? answer >= 0 : step === 2 ? heldOut : step === 3 && complete)}
          />
        </p>
      </div>
      <div className="fl-stage" ref={stage}>
        {shown ? (
          <Mystery answered={answer >= 0} hint={hint} />
        ) : (
          <>
            <div className="fl-key">
              <span>
                <i />
                Violet
              </span>
              <span>
                <i />
                Mint
              </span>
              {step === 0 ? (
                <button onClick={() => reveal(!labels)}>
                  {labels ? <EyeOff /> : <Eye />}
                  {labels ? 'Hide' : 'Show'} labels
                </button>
              ) : (
                <>
                  <span>
                    <i />
                    Mistake
                  </span>
                  <strong>
                    {stats.misses} / {data.length} missed
                  </strong>
                </>
              )}
            </div>
            <Plot
              key={step + '-' + data.length}
              data={data}
              pick={step === 0 ? pick : undefined}
              selected={selected}
              run={run}
              labels={labels}
              stats={stats}
              probe={step === 3 ? probe : undefined}
              onProbe={step === 3 ? setProbe : undefined}
              pinned={inside && shape === 'network'}
            />
            {step === 0 && (
              <div className="fl-bar">
                <button
                  aria-label="Previous dot"
                  onClick={() => pick((selected + samples.length - 1) % samples.length)}
                >
                  <ChevronLeft />
                </button>
                <span className="fl-current" aria-live="polite">
                  Dot {selected + 1}
                </span>
                <button aria-label="Next dot" onClick={() => pick((selected + 1) % samples.length)}>
                  <ChevronRight />
                </button>
                <span className="fl-coords">
                  x {point.x.toFixed(2)} · y {point.y.toFixed(2)}
                </span>
                <strong style={{ color: labels ? colors[point.label] : undefined }}>
                  {labels ? group[point.label] : '?'}
                </strong>
              </div>
            )}
            {playback && (
              <div className="fl-bar">
                {!reduced && !inside && !checking && (
                  <button
                    className="fl-play"
                    aria-label={running ? 'Pause training' : 'Resume training'}
                    onClick={toggle}
                  >
                    {running ? <Pause /> : <Play />}
                  </button>
                )}
                <input
                  aria-label="Training step"
                  type="range"
                  min={0}
                  max={epochs}
                  value={epoch}
                  style={{ '--pos': (epoch / epochs) * 100 + '%' } as CSSProperties}
                  onChange={(e) => {
                    play(false)
                    seek(e.currentTarget.valueAsNumber)
                  }}
                />
                <span>
                  Step <span className="fl-epoch">{epoch}</span> / {epochs}
                </span>
              </div>
            )}
          </>
        )}
        {step === 0 ? (
          <Choices
            options={group}
            answer={answer}
            correct={target.label}
            choose={(i) => {
              choose(i)
              showHint(false)
              inspect(false)
            }}
            reason="All five nearest dots are violet. Using nearby examples to predict a label is called nearest-neighbor classification."
            icon={(i) => <i className={'groupShape group' + i} />}
          >
            <Continue onClick={() => go(1)}>Fit a line</Continue>
          </Choices>
        ) : (
          <div className="fl-action">
            {step === 2 ? (
              <>
                <div className="fl-record">
                  <span>{heldOut ? 'New dots' : 'Training dots'}</span>
                  <strong>
                    {data.length - stats.misses} / {data.length} correct
                  </strong>
                </div>
                {heldOut ? (
                  <Continue onClick={() => go(3)}>Try a curve</Continue>
                ) : (
                  <Continue onClick={() => validate(true)}>Check new dots</Continue>
                )}
              </>
            ) : (
              <>
                {step === 3 && ready ? (
                  <div className="fl-compare">
                    {(['line', 'network'] as const).map((m, i) => (
                      <button
                        key={m}
                        aria-pressed={shape === m}
                        onClick={() => {
                          setShape(m)
                          play(false)
                          showInside(false)
                          seek(epochs)
                        }}
                      >
                        {i ? 'Final network' : 'Final line'} ·{' '}
                        {60 - (i ? measure(network![epochs].model, validation).misses : baseline.misses)}
                        /60
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="fl-record">
                    <span>{step === 1 ? 'Training dots' : 'New dots'}</span>
                    <strong>
                      {data.length - stats.misses} / {data.length} correct
                    </strong>
                  </div>
                )}
                {ready ? (
                  <Continue onClick={() => (step === 1 ? go(2) : showCheck())}>
                    {step === 1 ? 'Validate the line' : 'Check yourself'}
                  </Continue>
                ) : (
                  <button className="primary" onClick={() => seek(epochs)}>
                    Show final step
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
      {step === 0 && answer < 0 ? (
        <button className="flowHint" aria-pressed={hint} onClick={() => showHint(!hint)}>
          <Lightbulb />
          {hint ? 'Hide nearby dots' : 'Show me a hint'}
        </button>
      ) : (
        <>
          {step > 0 && (step !== 2 || heldOut) && (
            <p className="fl-result" aria-live={playing ? 'off' : 'polite'}>
              {result}
            </p>
          )}
          {step === 2 && heldOut && (
            <button className="flowHint" onClick={() => validate(false)}>
              View training dots
            </button>
          )}
          {step === 3 && ready && (
            <details className="transfer" ref={check} onToggle={(e) => hold(e.currentTarget.open)}>
              <summary>Would a perfect training score prove this works on new dots?</summary>
              <Choices
                options={['Yes', 'No']}
                answer={transfer}
                choose={respond}
                correct={1}
                reason="A model can memorize. After choosing a model, test it once on a fresh set that played no part in that choice."
              >
                <a className="primary" href="#framing">
                  Start lesson 1 <ArrowRight />
                </a>
              </Choices>
            </details>
          )}
          <div className="fl-extras">
            {step === 0 && (
              <button className="flowHint" onClick={() => inspect(!explore)}>
                {explore ? 'Back to the mystery' : 'Inspect individual dots'}
              </button>
            )}
            {step === 3 && shape === 'network' && (
              <details
                className="fl-disclosure"
                open={inside}
                onToggle={(e) => showInside(e.currentTarget.open)}
              >
                <summary>See inside the network</summary>
                {inside && <InsideNetwork index={probe} epoch={epoch} model={run.model} />}
              </details>
            )}
            <details key={step}>
              <summary>
                {step === 0
                  ? 'What can a dot tell us?'
                  : step === 2
                    ? 'How do I use this?'
                    : 'Why it works'}
              </summary>
              <p>{tips[step]}</p>
              {step > 0 && (
                <p>
                  {data === samples ? 'Training' : 'Validation'} loss at step {epoch} ·{' '}
                  {stats.loss.toFixed(3)}
                </p>
              )}
            </details>
          </div>
        </>
      )}
    </section>
  )
}
