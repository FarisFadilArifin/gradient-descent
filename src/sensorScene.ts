import { geometry } from './orbit'
import {
  caption,
  halo,
  oval,
  shape,
  thread,
  TAU,
  type Context,
  type Point,
  type View,
} from './SpatialStage'
const blue = ['#082482', '#1d55fb', '#48acff', '#b5faff']
const mint = ['#005269', '#009e9c', '#34dbc1', '#c1fff5']
const white = ['#57749c', '#a2c5ec', '#e1efff', '#ffffff']
const navy = ['#0b1e44', '#254881', '#4569b2', '#93bfff']
const show = (n: number) => String(+n.toFixed(3))

// A cylinder under orthographic projection has elliptical caps. Each ring
// represents one unit, with a fractionally filled ring for non-integer readings.
function cylinder(
  c: Context,
  x: number,
  y: number,
  r: number,
  depth: number,
  h: number,
  palette: string[],
  light = false,
) {
  const o = geometry.get(c)
  if (o) return o.cylinder(x, y, r, h, palette[1], false)
  const [d, m, b, w] = palette
  const grad = c.createLinearGradient(x - r, 0, x + r, 0)
  for (const [t, s] of [
    [0, d],
    [0.05, b],
    [0.16, m],
    [0.49, d],
    [0.82, m],
    [0.94, b],
    [1, d],
  ] as const)
    grad.addColorStop(t, s)
  const ry = r * depth
  c.beginPath()
  c.ellipse(x, y, r, ry, 0, 0, Math.PI)
  c.lineTo(x - r, y - h)
  c.ellipse(x, y - h, r, ry, 0, Math.PI, TAU)
  c.closePath()
  c.fillStyle = grad
  c.fill()
  const cap = c.createLinearGradient(x - r, y - h - ry, x + r, y - h + ry)
  cap.addColorStop(0, light ? w : b)
  cap.addColorStop(0.6, light ? b : m)
  cap.addColorStop(1, light ? m : d)
  oval(c, [x, y - h], r, ry, cap, w, 1.2)
}

export function sensorScene(
  { ctx: c, tilt, time, dark, compact }: View,
  step: number,
  value: number,
  level: number,
) {
  const depth = 0.46 - tilt * 0.29
  const unit = 11 * Math.sqrt(1 - depth * depth)
  const shift = (tilt - 0.42) * 21
  const mid = (4 + level) / 2,
    mean = (4 + value) / 2
  const inputs: Point[] = [
    [148 - shift, 199],
    [179 + shift, 386],
  ]
  const outputs: Point[] = [
    [721 - shift, 199],
    [740 + shift, 386],
  ]
  const center: Point = [450, 284]
  const ink = dark ? '#eff7ff' : '#142850',
    sub = dark ? '#aec9fa' : '#4a6385'
  const base = (
    point: Point,
    n: number,
    reading: number,
    color: string[],
    mode: number,
    old?: number,
  ) => {
    const [x, y] = point,
      r = mode === 1 ? 66 : 50
    const hot = step === mode || (step === 3 && mode !== 1)
    const palette = hot ? color : navy
    const phase = (time * 0.64) % 1
    halo(c, [x, y + 13], r * 1.8, 45, dark ? '#000c20ff' : '#27468255')
    if (hot) {
      halo(c, [x, y], r * 2.1, 54, color[2] + '5a')
      const glow = r + 14 + phase * 32
      oval(
        c,
        [x, y],
        glow,
        glow * depth,
        '',
        color[1] +
          Math.round(175 * (1 - phase))
            .toString(16)
            .padStart(2, '0'),
        2,
      )
    }
    cylinder(c, x, y + 8, r + 13, depth, 11, navy)
    cylinder(c, x, y - 3, r + 14, depth, 5, palette, true)
    cylinder(c, x, y - 8, r + 14, depth, 8, white, true)
    cylinder(c, x, y - 16, r + 4, depth, 4, navy)
    const bottom = y - 20
    const top = bottom - 10 * unit
    // The clear shell and graduation scale share the same physical height for every tank.
    c.save()
    c.globalAlpha = 0.15
    cylinder(c, x, bottom, r, depth, 10 * unit, white, true)
    c.restore()
    for (let i = 0; i < Math.ceil(n); i++) {
      const h = Math.min(1, n - i) * unit
      cylinder(
        c,
        x,
        bottom - i * unit,
        r - 3,
        depth,
        Math.max(0.1, h - 1.1),
        color,
        i === Math.ceil(n) - 1,
      )
    }
    const shine = c.createLinearGradient(x - r, 0, x + r, 0)
    for (const [p, opacity] of [
      [0, 0.48],
      [0.08, 0.04],
      [0.16, 0.35],
      [0.19, 0.1],
      [0.55, 0],
      [0.87, 0.08],
      [0.92, 0.45],
      [1, 0.14],
    ])
      shine.addColorStop(p, 'rgba(215,245,255,' + opacity + ')')
    c.fillStyle = shine
    c.fillRect(x - r, top, 2 * r, bottom - top)
    oval(c, [x, top], r, r * depth, '#9dc5fc16', dark ? '#8ec7fcac' : '#92afddc9', 1.6)
    for (const side of [-1, 1]) {
      shape(
        c,
        [
          [x + side * r, bottom],
          [x + side * r, top],
        ],
        '',
        '#8cacd9',
        1.5,
      )
    }
    for (let i = 0; i <= 10; i++)
      shape(
        c,
        [
          [x + r, bottom - i * unit],
          [x + r + (i % 5 ? 4 : 9), bottom - i * unit],
        ],
        '',
        '#6080ae',
        1.6,
      )
    if (old !== undefined) {
      const marker = bottom - old * unit
      c.save()
      c.setLineDash([5, 4])
      oval(c, [x, marker], r + 3, (r + 3) * depth, '', '#ffffff', 4)
      oval(c, [x, marker], r + 3, (r + 3) * depth, '', '#102454', 2)
      c.restore()
    }
    const dx = mode === 2 ? 1 : -1
    const tx = mode === 1 ? x : x + dx * 100,
      ty = mode === 1 ? top - r * depth - 31 : bottom - 5 * unit
    caption(
      c,
      [tx, ty],
      show(reading),
      show(reading).length > 3 ? 30 : compact ? 39 : 33,
      hot ? (dark ? color[2] : color[1]) : ink,
      680,
    )
    if (old !== undefined) {
      const diff = reading - old
      caption(
        c,
        [tx, ty + 34],
        diff === 0 ? 'Exact' : (diff > 0 ? '+' : '') + show(diff),
        compact ? 26 : 20,
        sub,
      )
    }
  }
  // Each stream runs from the top of its source stack to the receiving stack.
  for (let j = 0; j < 2; j++) {
    const [x, y] = inputs[j],
      [u, v] = outputs[j]
    for (let i = -4; i <= 4; i++) {
      const phase = (time * 0.44 + (i + 4) / 9) % 1
      const bend = i * 5 + Math.sin(i + time * 1.5) * 4
      const signal = j ? mint : blue
      const dy = 7 * i
      thread(
        c,
        [x + 42, y - 20 - (j ? level : 4) * unit + dy * 0.42],
        [391, 254 - mid * unit + dy * 0.35],
        phase,
        signal[i % 2 ? 2 : 1],
        bend,
        i === 0 ? 3 : 1.25,
      )
      thread(
        c,
        [509, 254 - mid * unit + dy * 0.35],
        [u - 42, v - 20 - mid * unit + dy * 0.42],
        (phase + 0.5) % 1,
        blue[i % 2 ? 2 : 1],
        bend,
        i === 0 ? 3 : 1.25,
      )
    }
  }
  base(inputs[0], 4, 4, blue, 0)
  base(inputs[1], level, value, mint, 0)
  base(center, mid, mean, blue, 1)
  base(outputs[0], mid, mean, blue, 2, 4)
  base(outputs[1], mid, mean, blue, 2, value)
  const font = compact ? 30 : 21
  for (const [i, text] of ['Readings', 'Average', 'Rebuilt'].entries()) {
    caption(
      c,
      [[160, 450, 740][i], 28],
      text,
      font,
      step === i ? (dark ? '#91bbff' : '#1559f6') : sub,
      600,
    )
  }
  if (step === 3) {
    const loss = (4 - value) ** 2 / 4
    caption(c, [450, 411], 'Mean squared error ' + show(loss), compact ? 25 : 19, ink, 600)
  }
  caption(c, [450, 365], '(4 + ' + show(value) + ') ÷ 2', compact ? 29 : 21, ink)
}
