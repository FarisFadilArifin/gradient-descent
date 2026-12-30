import { useReducedMotion } from './motion'
import { useEffect, useState, useRef, type CSSProperties } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  RotateCcw,
} from 'lucide-react'
import { W, H, scan, sample, sobelX, sobelY } from './wing'
import { useSaved } from './memory'

const studies = [
  [
    'chess-engine',
    'Game AI',
    'Build a chess engine',
    'Play a move, score the board and follow the search for the best reply.',
  ],
  [
    'cbam',
    'Computer vision',
    'Segment images with CBAM',
    'Follow one pixel through a U-Net and see how attention shapes its prediction.',
  ],
  [
    'recommender',
    'Recommender systems',
    'Recommend the next film',
    'Use a few overlapping ratings to predict what a viewer might like.',
  ],
]
export function Plate({ index }: { index: number }) {
  return (
    <div className={'print print' + index} aria-hidden="true">
      <svg viewBox="0 0 380 190" fill="none" stroke="currentColor" strokeWidth="1.1">
        {index === 0 ? (
          <>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${80 + i * 110} 93)`}>
                <path d="M -27 58 V 20 H 27 V 58 M0 20V-18" />
                <circle cy="-18" r="4" />
                <circle cx="-27" cy="58" r="4" />
                <circle cx="27" cy="58" r="4" />
              </g>
            ))}
            <path d="M80 71V40H299V71 M190 40V16" />
            <path strokeDasharray="3 5" d="M20 132H360M30 55H350" />
          </>
        ) : index === 1 ? (
          <>
            {[0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x={76 + i * 15}
                y={25 + i * 5}
                width="167"
                height="122"
                strokeDasharray={i === 4 ? '' : '3 4'}
                opacity={0.43 + i * 0.12}
              />
            ))}
            <path d="M69 90h19m-9-10v20M290 107h30m-15-15v30M134 48h163v94H134Z" />
          </>
        ) : (
          <>
            {[52, 75, 99, 127, 149].map((r) => (
              <ellipse
                key={r}
                cx="184"
                cy="94"
                rx={r * 1.11}
                ry={r * 0.49}
                transform="rotate(-18 184 94)"
                strokeDasharray={r === 99 ? '3 3' : ''}
                opacity=".6"
              />
            ))}
            {[
              [77, 74],
              [299, 96],
              [310, 14],
              [81, 145],
              [255, 132],
              [60, 116],
              [307, 39],
              [139, 43],
            ].map(([cx, cy]) => (
              <circle key={cx} cx={cx} cy={cy} r="3" fill="currentColor" />
            ))}
          </>
        )}
      </svg>
      <div className="specimen" />
      {index === 1 && <div className="patchGrid" />}
    </div>
  )
}
export function Collection() {
  return (
    <section className="curated">
      <div className="between">
        <h2>Featured studies</h2>
        <a href="#curriculum">
          View curriculum <ArrowRight />
        </a>
      </div>
      <div className="studyRow">
        {studies.map(([slug, label, title, desc], i) => (
          <a key={slug} className="study" href={'#' + slug}>
            <Plate index={i} />
            <span className="micro">{label}</span>
            <h3>
              {title}
              <ArrowUpRight />
            </h3>
            <p>{desc}</p>
          </a>
        ))}
      </div>
    </section>
  )
}

function readWing(img: HTMLImageElement) {
  const buffer = document.createElement('canvas')
  buffer.width = W
  buffer.height = H
  const context = buffer.getContext('2d')!
  context.imageSmoothingQuality = 'high'
  context.drawImage(img, 0, 0, W, H)
  const rgba = context.getImageData(0, 0, W, H).data
  return { rgba, ...scan(rgba) }
}
type Wing = ReturnType<typeof readWing>
const at = (v: number, max: number) => Math.max(0, Math.min(max - 1, v))
function MapLayer({ data, edge, gray }: { data: Wing; edge: boolean; gray: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    const scale = 10
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, W * scale, H * scale)
    for (let i = 0; i < W * H; i++) {
      const intensity = edge ? 255 - (255 * data.edges[i]) / (data.peak || 1) : data.gray[i]
      ctx.fillStyle =
        edge || gray
          ? 'rgb(' + [intensity, intensity, intensity].join(',') + ')'
          : 'rgb(' + data.rgba.slice(4 * i, 4 * i + 3).join(',') + ')'
      ctx.fillRect((i % W) * scale, Math.floor(i / W) * scale, scale - 0.65, scale - 0.65)
    }
  }, [data, edge, gray])
  return <canvas width={W * 10} height={H * 10} ref={canvas} aria-hidden="true" />
}
function WingFigure({
  scanX,
  guided,
  stage,
  x,
  y,
  pick,
  data,
  onLoad,
  paused,
}: {
  guided: boolean
  stage: number
  scanX: number
  x: number
  y: number
  pick: (x: number, y: number) => void
  data?: Wing
  onLoad: (w: Wing) => void
  paused: boolean
}) {
  const reduced = useReducedMotion()
  const [split, move] = useState(51)
  const [edges, show] = useState(false)

  const manual = useRef(0)
  const inspect = guided && stage > 0
  const showEdges = inspect ? stage > 1 : edges
  useEffect(() => {
    if (paused || inspect || reduced) return
    let id = 0,
      previous = 0,
      phase = 0
    function animate(t: number) {
      const delta = Math.min(t - previous, 50)
      previous = t
      if (!document.hidden && t > manual.current) {
        phase += delta / 2200
        move(Math.round(51 + 32 * Math.sin(phase)))
      }
      id = requestAnimationFrame(animate)
    }
    id = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(id)
  }, [paused, inspect, reduced])
  return (
    <figure className="wingFig">
      <div className="plateFrame">
        <i />
        <i />
        <i />
        <i />
        <div className="wingSurface" style={{ '--split': (inspect ? 0 : split) + '%' } as CSSProperties}>
          <img
            alt="Monarch butterfly with orange wings and black veins"
            draggable={false}
            onLoad={(e) => onLoad(readWing(e.currentTarget))}
            src="/monarch.png"
          />
          {data && (
            <div className="mapClip" key={String(showEdges) + inspect}>
              <MapLayer edge={showEdges} gray={inspect} data={data} />
            </div>
          )}
          {inspect ? (
            <>
              <div
                className="sampleBox"
                style={{ left: ((x - 1) * 100) / W + '%', top: ((y - 1) * 100) / H + '%' }}
              />
              {stage === 2 && (
                <span
                  className="scanDot"
                  style={{ left: ((scanX + 0.5) * 100) / W + '%', top: ((y + 0.5) * 100) / H + '%' }}
                />
              )}
              <button
                className="sampler"
                aria-label="Sample a pixel with the arrow keys or pointer"
                onKeyDown={(e) => {
                  if (e.key.startsWith('Arrow')) {
                    e.preventDefault()
                    pick(
                      at(x + Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft'), W),
                      at(y + Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp'), H),
                    )
                  }
                }}
                onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                onPointerMove={(e) => {
                  if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
                  const r = e.currentTarget.getBoundingClientRect()
                  pick(
                    at(Math.floor((W * (e.clientX - r.left)) / r.width), W),
                    at(Math.floor((H * (e.clientY - r.top)) / r.height), H),
                  )
                }}
                onClick={(e) => {
                  if (e.detail === 0) return
                  const r = e.currentTarget.getBoundingClientRect()
                  pick(
                    at(Math.floor((W * (e.clientX - r.left)) / r.width), W),
                    at(Math.floor((H * (e.clientY - r.top)) / r.height), H),
                  )
                }}
              />
            </>
          ) : (
            <>
              <div className="divider">
                <span>
                  <ChevronLeft />
                  <ChevronRight />
                </span>
              </div>
              <input
                type="range"
                aria-label="Compare original with model input"
                aria-valuetext={split + '% original'}
                min="0"
                max="100"
                value={split}
                onChange={(e) => {
                  manual.current = performance.now() + 6000
                  move(+e.target.value)
                }}
              />
            </>
          )}
        </div>
        {!inspect && (
          <div className="annotations" aria-hidden="true">
            <span>Original</span>
            <span>{showEdges ? 'Edge map' : '60 × 40 px'}</span>
          </div>
        )}
      </div>
      <figcaption>
        <span>
          <b>Fig. 01</b> <em>Danaus plexippus</em>
        </span>
        {inspect ? (
          <small>
            {showEdges ? 'Edge strength' : 'Brightness'} · x {x}, y {y}
          </small>
        ) : (
          <div className="mapActions">
            {['Pixels', 'Edges'].map((name, i) => (
              <button
                key={name}
                aria-pressed={edges === !!i}
                onClick={() => {
                  show(!!i)
                  if (split > 90) move(51)
                }}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </figcaption>
    </figure>
  )
}
function Matrix({ values, label }: { values: number[]; label: string }) {
  return (
    <div className="matrixBlock">
      <div className="pixelGrid">
        {values.map((v, i) => (
          <span
            key={i}
            style={
              label === 'Patch'
                ? { background: 'rgb(' + [v, v, v].join(',') + ')', color: v > 117 ? 'black' : 'white' }
                : {}
            }
          >
            {v}
          </span>
        ))}
      </div>
      <small>{label}</small>
    </div>
  )
}
const questions = [
  'What makes an edge?',
  'How does a filter measure change?',
  'Where are the strongest edges?',
  'What did the filter miss?',
]
export function Field({
  guided,
  paused,
  resume,
  resumeTitle,
}: {
  guided: boolean
  paused: boolean
  resume: string
  resumeTitle: string
}) {
  const [step, setStep] = useSaved('wing-stage', 0)
  const [guess, predict] = useSaved('wing-guess', -1)
  const [answer, check] = useSaved('wing-answer', -1)
  const [coord, setCoord] = useSaved('wing-sample', [45, 11])
  const [x, y] = coord
  const [axis, turn] = useSaved('wing-axis', 0)
  const reduced = useReducedMotion()
  const [scanX, trace] = useState(0)
  const [data, load] = useState<Wing>()
  const stage = guided ? step : 0

  useEffect(() => {
    if (stage !== 2 || paused || reduced) return
    const timer = window.setInterval(() => {
      if (!document.hidden) trace((v) => (v + 1) % W)
    }, 150)
    return () => clearInterval(timer)
  }, [stage, paused, reduced])
  const patch = data && sample(data.gray, x, y)
  function choose(u: number, v: number) {
    setCoord([u, v])
  }
  const figure = (
    <WingFigure scanX={scanX} {...{ data, guided, stage, x, y, paused }} pick={choose} onLoad={load} />
  )
  if (!guided)
    return (
      <>
        <section className="cover">
          <div className="intro">
            <div className="micro">
              <i />
              Field study 01 <span>/</span> Computer vision
            </div>
            <h1>
              How do machines
              <br />
              <em>
                see
                <svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 10Q40 -1 98 4Q47 3 14 11Z" />
                </svg>
              </em>{' '}
              a butterfly?
            </h1>
            <p>
              Slide across the wings to see how a computer turns an image into pixels, then finds its
              edges.
            </p>
            <div className="entry row">
              <a className="primary" href="#wing-study">
                {step > 0 ? 'Resume experiment' : 'Start experiment'} <ArrowRight />
              </a>
              <span className="row">
                <Clock3 />5 min
              </span>
            </div>
            {resumeTitle && resume !== '#wing-study' && (
              <a href={resume} className="returnLink">
                Continue · {resumeTitle}
                <ArrowUpRight />
              </a>
            )}
          </div>
          {figure}
        </section>
        <a className="visualInvitation" href="#module-6">
          <svg viewBox="0 0 128 85" aria-hidden="true">
            {[2, 1, 0].map((j) => (
              <g key={j} transform={'translate(30 ' + (18 + j * 18) + ') matrix(1,-.16,.65,.48,0,0)'}>
                {Array.from({ length: 25 }, (_, i) => (
                  <rect
                    key={i}
                    x={(i % 5) * 11}
                    y={Math.floor(i / 5) * 11}
                    width="10"
                    height="10"
                    fill={i % 2 ? '#1d3958' : '#347ccc'}
                    stroke="#97daff"
                    strokeWidth=".65"
                  />
                ))}
              </g>
            ))}
          </svg>
          <div>
            <small>15 animated lessons</small>
            <h2>Deep learning</h2>
          </div>
          <span>Trace speech, memory, diffusion, graph networks and a robot’s next move.</span>
          <b>
            Explore lessons <ArrowRight />
          </b>
        </a>
        <Collection />
        <div className="routeFoot between">
          <div>
            <h2>Start with the foundations</h2>
            <p>Follow the full course from framing a problem to testing your own models.</p>
          </div>
          <a className="link" href="#framing">
            Open lesson 01 <ArrowRight />
          </a>
        </div>
      </>
    )
  const filter = axis ? sobelY : sobelX
  const answers =
    step === 0
      ? ['A uniform patch of bright orange', 'A black vein beside bright orange']
      : ['It would disappear from the edge map', 'It would get a stronger edge score']
  const picked = step === 0 ? guess : answer
  const correct = step === 0 ? 1 : 0
  return (
    <section className="fieldStudy">
      <div className="between">
        <a href="#home" className="back">
          <ArrowLeft />
          Overview
        </a>
        <button
          className="reset"
          onClick={() => {
            predict(-1)
            check(-1)
            turn(0)
            choose(45, 11)
            setStep(0)
          }}
        >
          <RotateCcw />
          Start over
        </button>
      </div>
      <div className="micro">Field study 01 · Step {step + 1} of 4</div>
      <h1 aria-live="polite">
        {questions.map((question, i) => (
          <span key={question} aria-hidden={stage !== i}>
            {question}
          </span>
        ))}
      </h1>
      <div className="stepLine">
        {questions.map((q, i) => (
          <button
            key={q}
            title={q}
            aria-label={q}
            aria-pressed={i === step}
            onClick={() => setStep(i)}
            className={i <= stage ? 'filled' : ''}
          />
        ))}
      </div>
      <div className="inquiry">
        <div>
          {figure}
          {stage === 2 && data && (
            <div className="profile">
              <svg viewBox="0 0 600 90" role="img" aria-label="Edge strength along the selected row">
                {data.edges.slice(y * W, (y + 1) * W).map((v, i) => (
                  <rect
                    x={i * 10 + 1}
                    width="8"
                    height={Math.max(2, (v * 88) / data.peak)}
                    y={90 - Math.max(2, (v * 88) / data.peak)}
                    key={i}
                    fill={i === scanX ? 'var(--blue)' : i === x ? 'var(--accent)' : 'var(--muted)'}
                  />
                ))}
              </svg>
              <div className="between">
                <small>Row {y} · Edge strength by column</small>
                <small>Blue scan · Orange sample</small>
              </div>
            </div>
          )}
        </div>
        <div key={stage} className="question">
          {(stage === 0 || stage === 3) && (
            <>
              <h2>{stage === 0 ? 'Predict before you look' : 'Test your intuition'}</h2>
              <p>
                {stage === 0
                  ? 'We’ll shrink the picture to 60 × 40 pixels and measure changes in brightness. Where would you expect a stronger response?'
                  : 'Imagine a red patch touching a green patch. Both convert to exactly the same shade of gray. What happens to their shared boundary?'}
              </p>
              <div className="answers">
                {answers.map((a, i) => (
                  <button
                    key={a}
                    className={picked === i ? (picked === correct ? 'right' : 'wrong') : ''}
                    onClick={() => (stage === 0 ? predict : check)(i)}
                  >
                    {a}
                  </button>
                ))}
              </div>
              {picked !== -1 && (
                <p aria-live="polite">
                  <b>{picked === correct ? 'Exactly. ' : 'Look again. '}</b>
                  {stage === 0
                    ? 'A bright area can be perfectly flat. It’s the jump across neighboring pixels that signals an edge. Switch to Edges to check the veins.'
                    : 'The filter only sees brightness. Two colors can map to the same value, leaving no jump to measure. A color model could learn different filters for each channel.'}
                </p>
              )}
            </>
          )}
          {stage === 1 && patch && (
            <>
              <h2>Inspect nine pixels</h2>
              <p>
                Drag the square over a vein. Each number is a brightness, from 0 for black to 255 for
                white. A Sobel filter compares opposite sides of this patch.
              </p>
              <div className="mapActions">
                {['Left to right', 'Top to bottom'].map((s, i) => (
                  <button key={i} aria-pressed={axis === i} onClick={() => turn(i)}>
                    {s}
                  </button>
                ))}
              </div>
              <div className="matrices">
                <Matrix values={patch.values} label="Patch" /> ×{' '}
                <Matrix values={filter} label={axis ? 'Filter Y' : 'Filter X'} />
                <strong>= {axis ? patch.gy : patch.gx}</strong>
              </div>
              <p>
                Multiply matching cells and add. The middle {axis ? 'column' : 'row'} counts twice to
                emphasize nearby pixels.
              </p>
              <code>
                {patch.values
                  .map((v, i) =>
                    filter[i] ? (filter[i] < 0 ? '− ' : '+ ') + v * Math.abs(filter[i]) : '',
                  )
                  .filter(Boolean)
                  .join(' ')}{' '}
                = {axis ? patch.gy : patch.gx}
              </code>
              <p>
                {(axis ? patch.gy : patch.gx) === 0
                  ? 'Both sides balance.'
                  : (axis ? patch.gy : patch.gx) > 0
                    ? 'Brightness increases'
                    : 'Brightness decreases'}
                {(axis ? patch.gy : patch.gx) !== 0 &&
                  (axis ? ' from top to bottom.' : ' from left to right.')}
              </p>
            </>
          )}
          {stage === 2 && patch && data && (
            <>
              <h2>Join both directions</h2>
              <p>
                The blue dot scans each column. Tall bars mean a sharp change. Drag the orange sample to
                a peak and compare it with the blank paper.
              </p>
              <code>
                √(({patch.gx})² + ({patch.gy})²) ≈ {patch.strength.toFixed(1)}
              </code>
              <p>
                Think of the horizontal and vertical changes as the two sides of a right triangle. The
                length of its diagonal measures the strength of the edge, whichever way it points.
              </p>
              <p>
                Darker pixels mark stronger edges. Your pixel is{' '}
                <b>{Math.round((100 * patch.strength) / data.peak)}%</b> of the strongest response in
                this image.
              </p>
              <details>
                <summary>What happens near the border?</summary>
                <p>
                  We copy the nearest outer pixels to fill missing cells. Padding with black instead
                  would create a false edge against the white paper.
                </p>
              </details>
            </>
          )}
          <div className="row">
            {stage > 0 && (
              <button className="square" aria-label="Previous step" onClick={() => setStep(stage - 1)}>
                <ChevronLeft />
              </button>
            )}
            {stage < 3 ? (
              <button
                className="primary"
                disabled={stage === 0 && guess < 0}
                onClick={() => setStep(stage + 1)}
              >
                {['Inspect the filter', 'See the edge map', 'Try a new case'][stage]}
                <ArrowRight />
              </button>
            ) : (
              <a href="#convolution" className="primary">
                Try convolution <ArrowRight />
              </a>
            )}
          </div>
          {stage === 3 && (
            <a className="link" href="#cbam">
              Explore image segmentation <ArrowUpRight />
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
