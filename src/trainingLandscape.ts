import type { View, Point } from './SpatialStage'

// A teaching loss surface. The mesh, trail and readout all use the same objective.
const peaks = [
  [-0.56, -0.39, 0.16, 0.25, 1.3],
  [0.52, -0.52, 0.115, 0.2, 0.83],
  [0.71, 0.68, 0.15, 0.16, 0.58],
  [-0.95, 0.85, 0.2, 0.16, 0.39],
]
export function sample(x: number, y: number) {
  let value = 0.095 * (x * x + y * y),
    dx = 0.19 * x,
    dy = 0.19 * y
  for (const [a, b, c, d, h] of peaks) {
    const n = h * Math.exp(-((x - a) ** 2 / c + (y - b) ** 2 / d))
    value += n
    dx -= ((2 * (x - a)) / c) * n
    dy -= ((2 * (y - b)) / d) * n
  }
  return { value, dx, dy }
}

export const descent = (() => {
  let x = -0.54,
    y = -0.35
  return Array.from({ length: 23 }, () => {
    const { value, dx, dy } = sample(x, y)
    const point = { x, y, value }
    x -= 0.054 * dx
    y -= 0.054 * dy
    return point
  })
})()

const cols = 64,
  rows = 50
const grid = Array.from({ length: rows + 1 }, (_, j) =>
  Array.from({ length: cols + 1 }, (_, i) => {
    const x = (2 * i) / cols - 1,
      y = (2 * j) / rows - 1
    return { x, y, ...sample(x, y) }
  }),
)

function landscape({ ctx, dark, yaw = 0, pitch = 0, compact }: View) {
  // Cache only the stationary grid. Reproject the underlying samples on every camera turn.
  const layer = document.createElement('canvas')
  layer.width = ctx.canvas.width
  layer.height = ctx.canvas.height
  const c = layer.getContext('2d')!
  c.scale(layer.width / 900, layer.height / 540)
  const angle = 0.39 + yaw,
    tilt = Math.max(0.08, Math.min(1.3, 0.42 + pitch))
  const cos = Math.cos(angle),
    sin = Math.sin(angle)
  const size = Math.min(
    325,
    428 / (Math.abs(sin) + Math.abs(cos)),
    188 / (Math.sin(tilt) * (Math.abs(sin) + Math.abs(cos))),
  )
  const project = (x: number, y: number, v: number): Point => [
    450 + size * (cos * x + sin * y),
    345 + size * Math.sin(tilt) * (cos * y - sin * x) - 218 * Math.cos(tilt) * v,
  ]
  const bottom = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, y]) => project(x, y, 0))
  // Ground grid and vertical projections of the four corners.
  c.lineWidth = 1
  c.strokeStyle = dark ? '#d2d6ca54' : '#383a344d'
  function line([x, y]: Point, [a, b]: Point) {
    c.moveTo(x, y)
    c.lineTo(a, b)
  }
  c.beginPath()
  for (let i = 0; i <= 18; i++) {
    const p = i / 9 - 1
    line(project(p, -1, 0), project(p, 1, 0))
    line(project(-1, p, 0), project(1, p, 0))
  }
  c.stroke()
  c.setLineDash([4, 5])
  c.beginPath()
  for (const x of [-1, 1])
    for (const y of [-1, 1]) line(project(x, y, 0), project(x, y, sample(x, y).value))
  c.stroke()
  c.setLineDash([])
  c.fillStyle = dark ? '#cbcfc5' : '#64665f'
  for (const p of bottom) {
    c.beginPath()
    c.arc(...p, 2.6, 0, Math.PI * 2)
    c.fill()
  }
  const mesh = grid.map((row) => row.map(({ x, y, value }) => project(x, y, value)))
  c.lineJoin = 'round'
  for (let j = 0; j < rows; j++) {
    const b = cos > 0 ? j : rows - j - 1
    for (let i = 0; i < cols; i++) {
      const a = sin > 0 ? cols - 1 - i : i
      const point = grid[b][a]
      const v = point.value
      const light = (point.dx * 1.1 - point.dy * 0.65) / Math.hypot(1.5, point.dx, point.dy)
      const ink = dark ? 18 + v * 14 + light * 9 : 85 + v * 2 + light * 13
      c.beginPath()
      c.moveTo(...mesh[b][a])
      c.lineTo(...mesh[b][a + 1])
      c.lineTo(...mesh[b + 1][a + 1])
      c.lineTo(...mesh[b + 1][a])
      c.closePath()
      c.fillStyle = 'hsl(70 5% ' + ink + '%)'
      c.fill()
      c.lineWidth = compact ? 1.3 : 1
      c.strokeStyle = dark ? '#f4f4eeb0' : '#181916ca'
      c.stroke()
    }
  }
  const points = descent.map(({ x, y, value }) => project(x, y, value))
  const trace = (p: number) => {
    const i = Math.floor(p),
      t = p - i
    const start = descent[i],
      end = descent[Math.min(i + 1, descent.length - 1)]
    const x = start.x + (end.x - start.x) * t,
      y = start.y + (end.y - start.y) * t
    return project(x, y, sample(x, y).value)
  }
  c.lineCap = 'round'
  c.beginPath()
  for (let step = 0; step <= (points.length - 1) * 5; step++) c.lineTo(...trace(step / 5))
  c.lineWidth = compact ? 10 : 8
  c.strokeStyle = dark ? '#161714' : '#fffffb'
  c.stroke()
  c.lineWidth = compact ? 6 : 4.5
  c.strokeStyle = dark ? '#ff845a' : '#e93c0a'
  c.stroke()
  for (const i of [0, 2, 3, 4, 5, 6, 8, 11, 22]) {
    c.beginPath()
    c.arc(...points[i], i === 0 || i === 22 ? 8 : 5, 0, 2 * Math.PI)
    c.fillStyle = dark ? '#ff845a' : '#e93c0a'
    c.fill()
    c.strokeStyle = '#fff'
    c.lineWidth = 2.8
    c.stroke()
  }
  if (!yaw && !pitch) {
    function tag(p: Point, text: string, direction: number) {
      const x = p[0] + direction * 58,
        y = p[1] - 42
      c.beginPath()
      c.strokeStyle = dark ? '#efefe7' : '#262722'
      c.lineWidth = 2
      c.moveTo(p[0] + direction * 11, p[1] - 10)
      c.lineTo(x, y)
      c.lineTo(x + direction * 28, y)
      if (direction === 1) {
        c.strokeStyle = dark ? '#171816' : '#fff'
        c.lineWidth = 5
        c.stroke()
        c.strokeStyle = dark ? '#efefe7' : '#262722'
        c.lineWidth = 2
      }
      c.stroke()
      c.font = '560 ' + (compact ? 29 : 20) + 'px "Geist Variable", sans-serif'
      c.textBaseline = 'middle'
      c.textAlign = direction === 1 ? 'left' : 'right'
      const width = c.measureText(text).width,
        h = compact ? 48 : 36
      c.fillStyle = dark ? '#20211f' : '#fffffd'
      c.strokeStyle = dark ? '#696a61' : '#babbaf'
      c.lineWidth = 1.5
      c.beginPath()
      c.roundRect(direction === 1 ? x + 28 : x - 52 - width, y - h / 2, width + 24, h, 4)
      c.fill()
      c.stroke()
      c.fillStyle = dark ? '#f5f5ee' : '#191a18'
      c.fillText(text, x + direction * 40, y)
    }
    tag(points[0], 'Start', -1)
    tag(points[points.length - 1], 'Lower loss', 1)
  }
  return { layer, trace }
}

const layers = new WeakMap<HTMLCanvasElement, { key: string; plot: ReturnType<typeof landscape> }>()
export function trainingLandscape(view: View) {
  const { ctx: c, time, compact, dark, pitch, yaw } = view
  const key = [c.canvas.width, compact, dark, pitch, yaw].join('/')
  let base = layers.get(c.canvas)
  if (base?.key !== key) {
    base = { key, plot: landscape(view) }
    layers.set(c.canvas, base)
  }
  c.drawImage(base.plot.layer, 0, 0, 900, 540)
  const t = Math.min(1, (time % 7) / 5.7)
  const step = t < 0.65 ? t * 10 : 6.5 + ((t - 0.65) / 0.35) ** 2 * (descent.length - 7.5)
  const [x, y] = base.plot.trace(step)
  const r = compact ? 16 : 12
  c.save()
  c.fillStyle = '#1b1c1970'
  c.beginPath()
  c.ellipse(x, y + 3, r * 1.25, r * 0.52, 0, 0, Math.PI * 2)
  c.fill()
  const sphere = c.createRadialGradient(x - r * 0.33, y - r * 1.3, 1, x, y - r * 0.84, r * 1.2)
  sphere.addColorStop(0, '#fff4e7')
  sphere.addColorStop(0.23, '#ff9661')
  sphere.addColorStop(0.64, '#fc4710')
  sphere.addColorStop(1, '#ba2c08')
  c.beginPath()
  c.arc(x, y - r * 0.84, r, 0, Math.PI * 2)
  c.fillStyle = sphere
  c.fill()
  c.strokeStyle = '#fff4df'
  c.lineWidth = 2.2
  c.stroke()
  c.restore()
}
