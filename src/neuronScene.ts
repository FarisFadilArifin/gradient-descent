import { geometry } from './orbit'
import {
  caption,
  halo,
  oval,
  shape,
  thread,
  TAU,
  type View,
  type Context,
  type Point,
} from './SpatialStage'

// Rotate a lobed surface of revolution, then paint its faces back to front.
function apple(c: Context, angle: number, pitch: number, redness: number) {
  const sin = Math.sin(pitch),
    cos = Math.cos(pitch)
  const orbit = geometry.get(c)
  const project = (x: number, y: number, z: number) => {
    const p: Point = [121 + x, 186 + y * cos + z * sin]
    const depth = z * cos - y * sin
    if (orbit) orbit.anchor(p, [p[0] - 450, orbit.mid - p[1], depth])
    return { p, depth }
  }
  const vertex = (i: number, j: number) => {
    const a = (TAU * i) / 24,
      b = (Math.PI * j) / 16
    const r = 78 * Math.sin(b) ** 0.77 * (1 + 0.1 * Math.cos(b)) * (1 + 0.055 * Math.cos(5 * a))
    const y = -78 * Math.cos(b) + 22 * Math.exp((-j * j) / 4) - 12 * Math.exp(-((16 - j) ** 2) / 3)
    return project(r * Math.sin(a + angle), y, r * Math.cos(a + angle))
  }
  const faces = []
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 24; i++) {
      const verts = [vertex(i, j), vertex(i + 1, j), vertex(i + 1, j + 1), vertex(i, j + 1)]
      const depth = verts.reduce((s, v) => s + v.depth, 0) / 4
      const normal = (TAU * (i + 0.5)) / 24
      const brightness = Math.max(
        0,
        Math.cos(normal + angle + 0.74 + 0.22 * Math.sin(normal * 5)) *
          Math.sin((Math.PI * (j + 0.5)) / 16) +
          0.52 * Math.cos((Math.PI * (j + 0.5)) / 16),
      )
      faces.push({ depth, points: verts.map((v) => v.p), brightness })
    }
  for (const f of faces.sort((a, b) => a.depth - b.depth)) {
    const color =
      'hsl(' +
      (347 + 10 * f.brightness + Math.max(0, 0.8 - redness) * 146) +
      ' 89% ' +
      (32 + 23 * f.brightness + 18 * Math.pow(f.brightness, 6)) +
      '%)'
    shape(c, f.points, color, color, 0.9)
  }
  const stem = project(9, -110, 4).p
  shape(c, [project(0, -67, 0).p, stem], '', '#744234', 7)
  const a = project(4, -92, 0).p,
    b = project(59, -116, 6).p
  shape(c, [a, project(23, -116, -4).p, project(40, -121, -4).p, b], '#009578')
  shape(c, [a, project(36, -92, 8).p, b], '#00b798')
}
function gate(
  c: Context,
  x: number,
  z: number,
  r: number,
  angle: number,
  active: boolean,
  phase: number,
  teal = false,
) {
  const color = teal ? '#00ae9a' : '#256bff'
  const rx = r * (0.26 + 0.35 * angle)
  const y = 186
  const light = c.createLinearGradient(0, y - r, 0, y + r)
  light.addColorStop(0, '#bdeeff')
  light.addColorStop(0.24, color)
  light.addColorStop(0.65, teal ? '#03545c' : '#07266a')
  light.addColorStop(1, color)
  for (let i = -z; i < z; i += 1) oval(c, [x + i, y], rx, r, light)
  oval(c, [x + z, y], rx, r, active ? color : '#4967a1', '#bddcff', 2)
  oval(c, [x + z, y], rx * 0.8, r * 0.8, teal ? '#052f37' : '#0a1e56', '#7eeaff', 3)
  halo(c, [x + z, y], rx, r, color + 'ac')
  for (let i = 0; i < 30; i++) {
    const a = (TAU * i) / 30 + phase
    oval(
      c,
      [x + z + 0.9 * rx * Math.cos(a), y + 0.9 * r * Math.sin(a)],
      1.6,
      2,
      i % 3 ? '#a2dcff' : 'white',
    )
  }
}
export function appleSignal(redness: number) {
  const weighted = 2 * redness
  const active = Math.max(0, weighted - 0.5)
  const probability = 1 / (1 + Math.exp(-active))
  return { weighted, active, probability }
}

export function neuronScene({ ctx: c, dark, tilt, time, compact }: View, step: number, redness = 0.8) {
  const x = [120, 345, 555, 771]
  const ink = dark ? '#edf4ff' : '#12294e',
    blue = dark ? '#91c6ff' : '#185aff'
  const names = ['Redness', 'Weighted', 'ReLU', 'Sigmoid']
  const { weighted, active: passed, probability } = appleSignal(redness)
  const signals = [redness, weighted, passed]
  const values = [...signals.map((v) => String(+v.toFixed(2))), Math.round(100 * probability) + '%']
  x.forEach((u, i) => {
    const active = step === i
    halo(c, [u, 299], 108, 24, dark ? '#010615d4' : '#2c4e904c')
    if (active) {
      const progress = (time * 0.62) % 1
      const h = 55 + progress * 28
      shape(
        c,
        [
          [u - 9, h],
          [u + 9, h],
          [u, h + 11],
        ],
        blue,
      )
    }
    if (active) halo(c, [u, 186], 130, 130, '#358aff50')
    caption(c, [u, 33], names[i], compact ? 32 : 23, active ? blue : ink, active ? 670 : 540)
    caption(c, [u, 343], values[i], compact ? 42 : 35, active ? blue : ink, 680)
    if (i === 0) apple(c, time * 0.43, 0.08 + 0.39 * tilt, redness)
    if (i === 1 || i === 2) gate(c, u, 16, i === 1 ? 83 : 69, tilt, active, time * 0.39, i === 2)
    if (i === 3) {
      const r = 69
      const g = c.createRadialGradient(u - 20, 151, 0, u, 186, 70)
      g.addColorStop(0, '#94feff')
      g.addColorStop(0.28, '#349fff')
      g.addColorStop(0.8, '#134ff6')
      g.addColorStop(1, '#042a83')
      oval(c, [u, 186], r, r, g, '#b2d9ff', 2)
      oval(c, [u, 186], r + 11, r + 11, '', '#9cbff777', 8)
      c.beginPath()
      c.arc(u, 186, r + 11, -Math.PI / 2, TAU * probability - Math.PI / 2)
      c.strokeStyle = blue
      c.lineWidth = 8
      c.stroke()
      const line: Point[] = Array.from({ length: 60 }, (_, i) => [
        u - 44 + 1.5 * i,
        216 - 60 / (1 + Math.exp(-(i - 30) * 0.2)),
      ])
      shape(c, line, '', '#f2ffff', 5)
      oval(c, [u + 1 + 7.5 * passed, 216 - 60 * probability], 5.5, 5.5, '#ff9f27', '#fff', 1.6)
    }
  })
  // Left-to-right pulses travel through the openings of the gates.
  for (let j = 0; j < 3; j++) {
    const start = x[j] + (j ? 16 : 72),
      end = x[j + 1] - (j === 2 ? 68 : 18 + tilt * 21)
    // The width carries the activation. A closed ReLU stops its pulse entirely.
    const size = 18.75 * signals[j]
    if (!size)
      shape(
        c,
        [
          [start, 186],
          [end, 186],
        ],
        '',
        '#879cbd',
        1.5,
      )
    for (let n = -4; size > 0 && n <= 4; n++) {
      const wave = (n * size) / 4
      const offset = wave * Math.cos(time * 1.3 + j)
      thread(
        c,
        [start, 186 + wave],
        [end, 186 + wave],
        (time * 0.54 + j / 3 + n * 0.11 + 1) % 1,
        j === 2 ? '#06c8b5' : '#4c97ff',
        offset,
        n === 0 ? 3 : 1.35,
      )
    }
    caption(
      c,
      [(x[j] + x[j + 1]) / 2 + (j === 0 ? 24 : j === 2 ? -19 : 0), 111],
      ['× 2', '− 0.5', 'σ'][j],
      compact ? 29 : 22,
      ink,
      610,
    )
  }
}
