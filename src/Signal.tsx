import { useReducedMotion } from './motion'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, X } from 'lucide-react'

type Context = CanvasRenderingContext2D
const width = 940,
  height = 470
const layers = [4, 6, 7, 5, 3].map((n, i) =>
  Array.from({ length: n }, (_, j) => ({
    x: 166 + 152 * i,
    y: 230 + (j - (n - 1) / 2) * [68, 60, 58, 65, 79][i],
    layer: i,
  })),
)
const violet = ['#669cff', '#8a81ff', '#c189ff', '#ff95cc', '#ffb585']
const daylight = ['#0c86bb', '#2165ef', '#3059f3', '#474fe4', '#068e92']
const descriptions = [
  [
    'Input layer',
    'Each dot holds a measurement. For a fruit, you might measure redness, sweetness, weight and smoothness.',
    'Gradients can tell us which measurements the prediction is sensitive to. Training usually leaves the measurements themselves alone.',
  ],
  [
    'Hidden layer 1',
    'Each neuron multiplies the four inputs by its own weights, adds a bias and applies a nonlinear function.',
    'Each line gets a gradient. It tells us how the loss would change if we nudged that weight.',
  ],
  [
    'Hidden layer 2',
    'This layer combines the first layer’s patterns. Nonlinear functions let the model bend its decision boundary.',
    'One neuron can affect many others. We add the gradient from every outgoing path to find its total effect.',
  ],
  [
    'Hidden layer 3',
    'These neurons mix earlier signals into evidence for the final choice. Extra layers help only if those combinations are useful.',
    'We multiply the incoming gradient by the local slope. A nearly flat activation can leave very little signal for earlier layers.',
  ],
  [
    'Output layer',
    'One score per class. Softmax can turn these three scores into probabilities for apple, orange and pear.',
    'The loss measures how far the prediction missed the target. Backpropagation starts here and traces the error through each layer.',
  ],
]
type Unit = (typeof layers)[number][number]
const edges = layers
  .slice(1)
  .flatMap((group, i) => layers[i].flatMap((a) => group.map((b) => ({ a, b }))))
const connect = (ctx: Context, a: Unit, b: Unit) => {
  ctx.beginPath()
  ctx.moveTo(a.x, a.y)
  ctx.bezierCurveTo(a.x + 54, a.y, b.x - 54, b.y, b.x, b.y)
}
function disk(ctx: Context, x: number, y: number, r: number, fill: string | CanvasGradient) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2 * Math.PI)
  ctx.fill()
}
function glow(ctx: Context, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  disk(ctx, x, y, r, g)
}
function prepare(canvas: HTMLCanvasElement) {
  const scale = Math.min(window.devicePixelRatio || 1, 2) * Math.min(1, canvas.clientWidth / width)
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  return ctx
}

function renderNetwork(ctx: Context, dark: boolean, selected: Unit | null) {
  const palette = dark ? violet : daylight
  let seed = 27
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const blend = ctx.createLinearGradient(166, 0, 774, 0)
  palette.forEach((c, i) => blend.addColorStop(i / 4, c))
  if (dark) ctx.globalCompositeOperation = 'lighter'
  for (const [i, layer] of layers.entries()) {
    const x = layer[0].x
    glow(ctx, x, 230, 245, palette[i] + (dark ? '16' : '13'))
    for (const node of layer) glow(ctx, x, node.y, 90, palette[i] + (dark ? '1b' : '09'))
  }
  // Faint particles behind the graph, concentrated around the stream of signals.
  for (let i = 0; i < 2700; i++) {
    const x = random() * width
    const y = 230 + (random() + random() - 1) * 375
    ctx.globalAlpha = (0.12 + random() * 0.65) * (dark ? 1 : 0.65)
    disk(ctx, x, y, 0.25 + random() ** 5 * 1.32, blend)
  }
  // The outer filaments taper into the incoming and outgoing connections.
  for (const side of [0, 4]) {
    const dir = side === 0 ? -1 : 1
    for (const { x, y } of layers[side]) {
      for (let i = 0; i < 55; i++) {
        const dy = (random() - 0.5) * 155 + (y - 230) * 0.28
        ctx.globalAlpha = 0.02 + random() * 0.09
        ctx.lineWidth = 0.4 + random() * 0.7
        ctx.strokeStyle = palette[side]
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.bezierCurveTo(x + dir * 50, y, x + dir * 97, y + dy, x + dir * 200, y + dy)
        ctx.stroke()
        for (let j = 0; j < 4; j++) {
          const t = random()
          ctx.globalAlpha = random() * 0.65
          disk(
            ctx,
            x + dir * 176 * t,
            y + dy * t * t * (3 - 2 * t),
            0.3 + random() ** 3 * 1.1,
            palette[side],
          )
        }
      }
    }
  }
  for (const { a, b } of edges) {
    const hot = a === selected || b === selected
    connect(ctx, a, b)
    ctx.globalAlpha = selected ? (hot ? 0.92 : 0.09) : 0.22 + random() ** 2 * 0.42
    ctx.strokeStyle = blend
    ctx.lineWidth = hot ? 2 : 0.65 + random() * 0.8
    ctx.stroke()
    ctx.globalAlpha *= 0.11
    ctx.lineWidth = 4.6
    ctx.stroke()
    for (let i = 0; i < 14; i++) {
      const t = random()
      ctx.globalAlpha = (selected && !hot ? 0.08 : 0.73) * random()
      const shift = (random() - 0.5) * 10
      disk(
        ctx,
        a.x + 152 * t + shift,
        a.y + (b.y - a.y) * t * t * (3 - 2 * t) + shift,
        0.25 + random() * 0.8,
        blend,
      )
    }
  }
  ctx.globalAlpha = 1
  for (const n of layers.flat()) {
    const { x, y, layer } = n
    const c = palette[layer]
    if (layer === 0 || layer === 4) {
      const input = layer === 0
      const label = (
        input ? ['Redness', 'Sweetness', 'Weight', 'Smoothness'] : ['Apple', 'Orange', 'Pear']
      )[layers[layer].indexOf(n)]
      ctx.globalCompositeOperation = 'source-over'
      ctx.textAlign = input ? 'right' : 'left'
      ctx.font = '560 18px Arial'
      ctx.fillStyle = dark ? '#cce2ff' : '#15396b'
      ctx.fillText(label, x + (input ? -28 : 28), y + 6, 124)
    }
    const r = layer === 4 ? 13 : 11
    glow(ctx, x, y, 43, c + '74')
    glow(ctx, x, y, 19, c + 'a0')
    ctx.globalCompositeOperation = 'source-over'
    const g = ctx.createRadialGradient(x - 3, y - 4, 1, x, y, r)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.26, dark ? '#ffffffe0' : c + '94')
    g.addColorStop(0.72, c)
    g.addColorStop(1, dark ? c + '90' : c)
    disk(ctx, x, y, r, g)
    ctx.strokeStyle = dark ? '#ffffffcc' : c
    ctx.lineWidth = 1.25
    ctx.stroke()
    ctx.strokeStyle = c + (n === selected ? 'ff' : '65')
    ctx.lineWidth = n === selected ? 2 : 0.78
    ctx.beginPath()
    ctx.arc(x, y, r + (n === selected ? 10 : 4), 0, 2 * Math.PI)
    ctx.stroke()
    if (dark) ctx.globalCompositeOperation = 'lighter'
  }
}
function pulse(ctx: Context, time: number, reverse: boolean, selected: Unit | null, dark: boolean) {
  ctx.clearRect(0, 0, width, height)
  ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'
  const palette = dark ? violet : daylight
  for (const { a, b } of edges) {
    if (selected && a !== selected && b !== selected) continue
    const phase = (time / 1200 + (reverse ? a.layer : 4 - a.layer)) % 4
    if (phase < 0 || phase > 1) continue
    const t = reverse ? 1 - phase : phase
    const x = a.x + 162 * t - 30 * t * t + 20 * t ** 3,
      y = a.y + (b.y - a.y) * t * t * (3 - 2 * t)
    const color = palette[t < 0.5 ? a.layer : b.layer]
    const trail = ctx.createRadialGradient(x, y, 0, x, y, 34)
    trail.addColorStop(0, dark ? '#ffffffe0' : color)
    trail.addColorStop(1, color + '00')
    connect(ctx, a, b)
    ctx.lineWidth = 1.65
    ctx.strokeStyle = trail
    ctx.stroke()
    glow(ctx, x, y, 9, color)
    disk(ctx, x, y, 1.9, dark ? '#fff' : color)
  }
}
export function Signal({
  blocked,
  dark,
  reverse,
  turn,
}: {
  blocked: boolean
  dark: boolean
  reverse: boolean
  turn: (back: boolean) => void
}) {
  const art = useRef<HTMLCanvasElement>(null)
  const motion = useRef<HTMLCanvasElement>(null)
  const [selection, select] = useState<Unit | null>(null)
  const reduced = useReducedMotion()
  const [running, play] = useState(true)
  const playing = running && !reduced
  const time = useRef(1520)
  useEffect(() => {
    const el = art.current!
    const observer = new ResizeObserver(() => renderNetwork(prepare(el), dark, selection))
    observer.observe(el)
    return () => observer.disconnect()
  }, [selection, dark])
  useEffect(() => {
    const el = motion.current!
    let ctx = prepare(el),
      id = 0,
      last = 0
    function tick(now: number) {
      if (now - last >= 1000 / 45) {
        time.current += Math.min(60, now - last)
        pulse(ctx, time.current, reverse, selection, dark)
        last = now
      }
      id = requestAnimationFrame(tick)
    }
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(id)
      if (playing && !blocked && entry.isIntersecting) id = requestAnimationFrame(tick)
    })
    const size = new ResizeObserver(() => {
      ctx = prepare(el)
      pulse(ctx, time.current, reverse, selection, dark)
    })
    visible.observe(el)
    size.observe(el)
    return () => {
      visible.disconnect()
      size.disconnect()
      cancelAnimationFrame(id)
    }
  }, [selection, playing, reverse, blocked, dark])
  const info = selection && descriptions[selection.layer]
  return (
    <section
      className="signal"
      aria-label="Explore a neural network"
      onKeyDown={(e) => {
        if (e.key === 'Escape') select(null)
      }}
    >
      <div className="signalStage">
        <canvas ref={art} aria-hidden="true" />
        <canvas ref={motion} aria-hidden="true" />
        {layers.map((group, i) => {
          const label = descriptions[i][0]
          return (
            <button
              key={i}
              style={
                {
                  left: (100 * group[0].x) / width + '%',
                  '--tone': (dark ? violet : daylight)[i],
                } as CSSProperties
              }
              className="signalLayer"
              title={'Inspect ' + label}
              aria-label={'Inspect ' + label}
              aria-pressed={selection?.layer === i}
              onClick={(e) => {
                const box = e.currentTarget.getBoundingClientRect()
                const y = e.detail ? ((e.clientY - box.top) * height) / box.height : 230
                const node = group.reduce((a, b) => (Math.abs(a.y - y) < Math.abs(b.y - y) ? a : b))
                select(selection === node ? null : node)
              }}
            >
              {(i === 0 || i === 2 || i === 4) && (
                <span>{i === 0 ? 'Input' : i === 2 ? 'Hidden layers' : 'Output'}</span>
              )}
            </button>
          )
        })}
        {info && (
          <div className="signalInfo" role="status">
            <button className="icon" onClick={() => select(null)} aria-label="Close layer explanation">
              <X />
            </button>
            <strong>{info[0]}</strong>
            <p>{info[reverse ? 2 : 1]}</p>
            <a href={reverse ? '#backpropagation' : '#neural-networks'}>
              Try it with numbers <ArrowUpRight />
            </a>
          </div>
        )}
      </div>
      <div className="signalTransport">
        {!reduced && (
          <button
            className="signalPlay"
            onClick={() => play(!playing)}
            aria-label={playing ? 'Pause network' : 'Play network'}
          >
            {playing ? <Pause /> : <Play />}
          </button>
        )}
        <div>
          {[false, true].map((back) => (
            <button
              key={String(back)}
              aria-pressed={back === reverse}
              onClick={() => {
                // Start at the inputs for inference or the output for the loss gradient.
                time.current = back ? 1560 : 360
                turn(back)
              }}
            >
              {back ? <ArrowLeft /> : <ArrowRight />}
              {back ? 'Backpropagation' : 'Forward pass'}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
