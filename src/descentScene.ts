import { caption, halo, oval, shape, mix, fit, type Point, type View } from './SpatialStage'

// One parameter, so every cross-section has the same loss. The front ruler
// and the path down the middle are projections of the same four weights.
export const weights = [2, -1.2, 0.72, -0.432]
export function descentScene(
  { ctx: c, tilt, time, dark, compact }: View,
  step: number,
  elapsed: number,
) {
  const pitch = 0.29 + 0.35 * tilt
  const yaw = (tilt - 0.5) * 0.44
  const ink = dark ? '#e6efff' : '#142c54'
  const text = dark ? '#aecaef' : '#405a80'
  const accent = dark ? '#86eaff' : '#1559fa'
  const project = (w: number, d: number, h = w * w): Point => [
    450 + 145 * w * Math.cos(yaw) + d * Math.sin(yaw),
    325 + (d * Math.cos(yaw) - 145 * w * Math.sin(yaw)) * Math.sin(pitch) - 57 * h * Math.cos(pitch),
  ]
  const curve = (d: number, offset = 0) =>
    Array.from({ length: 81 }, (_, i) => project((i - 40) / 20, d, ((i - 40) / 20) ** 2 + offset))
  halo(c, [450, 375], 360, 49, dark ? '#030c1cce' : '#234e9645')
  // Glass ribbon. Lighting follows the slope, with lines every 0.1 weight.
  const front = curve(92)
  shape(c, [...front, ...curve(92, -0.22).reverse()], '#163d9e', '#2451b4', 1)
  for (let j = 0; j < 16; j++) {
    const d = -92 + 11.5 * j
    const gradient = c.createLinearGradient(156, 0, 744, 0)
    gradient.addColorStop(0, '#4774fc')
    gradient.addColorStop(0.25, '#69c9ff')
    gradient.addColorStop(0.5, '#13aeda')
    gradient.addColorStop(0.76, '#1365ed')
    gradient.addColorStop(1, '#162d93')
    c.globalAlpha = 0.63 + (0.35 * j) / 16
    shape(c, [...curve(d), ...curve(d + 11.5).reverse()], gradient, '#e1f8ff66', 1.15)
  }
  c.globalAlpha = 1
  for (let i = -20; i <= 20; i++) {
    const w = i / 10
    shape(
      c,
      [project(w, -92), project(w, 92)],
      '',
      i % 5 === 0 ? '#efffffaa' : '#ffffff60',
      i % 5 === 0 ? 2 : 1,
    )
  }
  shape(c, front, '', '#83f3ff', 2)
  shape(c, curve(0), '', '#122a7999', 8)
  shape(c, curve(0), '', '#efffff', 3)
  for (const n of [-2, -1, 0, 1, 2]) {
    const a = project(n, 92, 0)
    const b = project(n, 92)
    c.setLineDash([4, 6])
    shape(c, [a, b], '', '#6b91c9', 1.6)
    c.setLineDash([])
    caption(c, [a[0], a[1] + 28], String(n), compact ? 28 : 20, text)
  }
  const points = weights.map((w) => project(w, 0))
  c.lineCap = 'round'
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i]
    const current = i === step
    if (i > step) c.setLineDash([5, 8])
    const color = current ? accent : i > step ? '#7d9acc99' : '#387bff80'
    if (current) shape(c, [a, b], '', dark ? '#061b4699' : '#ffffffcc', 8)
    shape(c, [a, b], '', color, current ? 4 : 2)
    c.setLineDash([])
    if (current) {
      const progress = (time * 0.5) % 1
      for (let j = 0; j < 18; j++) {
        const k = progress - j * 0.009
        if (k < 0) continue
        const q: Point = [a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])]
        const r = 6 * (1 - j / 18)
        oval(c, q, r, r, j === 0 ? 'white' : accent)
      }
    }
  }
  points.forEach((point, i) => {
    if (i !== step) oval(c, point, 7, 7, i < step ? '#245fff' : '#91aedc', '#fff', 2)
  })
  const ease = step ? 0.5 - 0.5 * Math.cos(Math.PI * fit(elapsed / 1.12)) : 1
  const [ax, ay] = points[Math.max(0, step - 1)]
  const x = mix(ax, points[step][0], ease),
    y = mix(ay, points[step][1], ease)
  // Its shadow lands at the same weight on the zero-loss plane.
  const weight = mix(weights[Math.max(0, step - 1)], weights[step], ease)
  const foot = project(weight, 0, 0)
  shape(c, [[x, y], foot], '', accent, 2)
  oval(c, foot, 12, 5, accent, 'white', 2)
  const r = 17
  const shine = c.createRadialGradient(x - 6, y - 10, 0, x, y - 4, r + 5)
  for (const [t, color] of [
    [0, 'white'],
    [0.12, '#98faff'],
    [0.4, '#268aff'],
    [0.8, '#0526a2'],
    [1, '#417dff'],
  ] as const)
    shine.addColorStop(t, color)
  halo(c, [x, y], 42, 39, '#1bbafac0')
  const k = (time * 0.67) % 1
  oval(c, [x, y - 5], r + 21 * k, r + 21 * k, '', 'rgba(55,163,255,' + (1 - k) + ')', 3)
  oval(c, [x, y - 5], r, r, shine, '#e2ffff', 2)
  const w = weights[step]
  caption(
    c,
    [450, 37],
    'Weight  ' + w + '     ·     Loss  ' + Number((w * w).toFixed(3)),
    compact ? 34 : 25,
    ink,
    640,
  )
  caption(c, [450, 75], 'Loss = weight²', compact ? 26 : 19, text, 490)
}
