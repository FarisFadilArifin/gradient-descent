import {
  type Scenes,
  type Studio,
  type Point,
  blue,
  teal,
  slate,
  gold,
  seq,
  num,
  shape,
  mix,
  TAU,
} from './sceneKit'
import { opening, platform, type Vec, type World } from './openingKit'

function surface(
  g: Studio,
  fn: (n: number) => number,
  lo: number,
  hi: number,
  max: number,
  value: number,
  ticks: number[],
) {
  const x = (n: number) => 103 + (694 * (n - lo)) / (hi - lo),
    y = (n: number) => 325 - (n * 206) / max
  g.base(450, 327, 738, 99)
  for (const n of ticks) {
    g.line([x(n), y(0)], [x(n), y(fn(n))], slate, 1.6, true)
    g.text(x(n), 384, num(n), 19, g.sub)
  }

  g.ribbon((t) => [x(mix(lo, hi, t)), y(fn(mix(lo, hi, t)))], blue)
  const p: Point = [x(value), y(fn(value))]
  g.line([p[0], 325], p, blue, 3)
  g.ball(p, 15, blue, true)

  return { x, y, p }
}
function grid(g: Studio) {
  const p = (x: number, y: number, h = 0): Point => g.p(450 + 120 * x, 231, h, -86 * y)
  g.base(450, 231, 636, 484)
  for (let i = -5; i <= 5; i++) {
    const q = i / 2
    g.line(p(q, -2.5), p(q, 2.5), i ? '#eaf7ff' : '#5575ad', i ? 1 : 3)
    g.line(p(-2.5, q), p(2.5, q), i ? '#eaf7ff' : '#5575ad', i ? 1 : 3)
  }
  return p
}
function anomaly(g: Studio, axis: boolean) {
  const { s } = g
  // Whiten along eigenvectors (1,1) and (1,-1) of the covariance matrix.
  // Each ring has constant standardized radius. Height is relative density,
  // never a raw sensor value or a calibrated probability of a fault.
  const rho = axis ? 0.9 : s === 3 ? 0.9 * g.reveal : 0
  const vibration = axis || s > 0 ? -1 : 0
  opening(
    g,
    axis
      ? [
          'A change of (+1, −1)',
          'Along the shared direction · 0',
          'Across the band · √2',
          'Across is unusual · 4.47',
        ][s]
      : ['Heat · +1', 'Vibration · −1', 'Independent sensors · 1.41', 'Correlation 0.9 · distance 4.47'][
          s
        ],
    s === 3
      ? '√2 ÷ √(1 − 0.9) ≈ 4.47. Orange lies outside the narrow ridge.'
      : 'Height shows relative density. Orange marks the motor reading.',
    (w) => densityRidge(w, rho, vibration, axis, s, g.reveal),
    -0.29,
    0.45,
  )
}

export function motorDistance(rho: number, vibration: number) {
  return Math.hypot(
    (1 + vibration) / Math.sqrt(2 * (1 + rho)),
    (1 - vibration) / Math.sqrt(2 * (1 - rho)),
  )
}

export function densityRidge(
  w: World,
  rho: number,
  vibration: number,
  axis: boolean,
  s: number,
  progress: number,
) {
  const along = Math.sqrt(1 + rho),
    across = Math.sqrt(1 - rho)
  const dist = motorDistance(rho, vibration)
  const point = (x: number, y: number, h = 0): Vec => [102 * x, -71 + h, -102 * y]
  const phi = (r: number) => 160 * Math.exp(-0.5 * r * r)
  platform(w, 0, -74, 0, 628, 499)
  for (let i = -5; i <= 5; i++) {
    w.line(point(i / 2, -2.5), point(i / 2, 2.5), slate, i ? 1 : 2)
    w.line(point(-2.5, i / 2), point(2.5, i / 2), slate, i ? 1 : 2)
  }
  const at = (r: number, i: number) => {
    const a = (TAU * i) / 40,
      u = along * Math.cos(a) * r,
      v = across * Math.sin(a) * r
    return point((u + v) / Math.SQRT2, (u - v) / Math.SQRT2, phi(r))
  }
  for (let j = 0; j < 20; j++) {
    const a = j / 8,
      b = (j + 1) / 8
    for (let i = 0; i < 40; i++) {
      const color = 'hsl(' + (219 - 12 * a) + ' 89% ' + (40 + 14 * a) + '%)'
      w.face([at(a, i), at(a, i + 1), at(b, i + 1), at(b, i)], color, 0.82, '#b5f1ff65', 0.6)
      if (!(j % 8)) w.line(at(a, i), at(a, i + 1), '#9ff3ff', 2)
    }
  }
  const y = vibration
  const marker = point(1, y, phi(dist))
  w.ball(marker, 12, gold, 1, 440)
  w.ball(point(progress, y * progress, 2), 6, gold, 1, 440)
  w.line(point(0, 0, 2), point(1, y, 2), gold, 3, 1, 410)
  w.line(point(1, y, 2), marker, gold, 2, 1, 430)
  w.label(
    [marker[0] + 62, marker[1] + 33, marker[2]],
    axis && s === 1 ? 'Along 0' : s === 3 || (!axis && s === 2) ? 'd = ' + num(dist) : 'Motor',
    w.ink,
    21,
    130,
  )
  if (axis && s > 0) {
    const sign = s === 1 ? 1 : -1
    const v = progress * (s === 1 ? 1.64 : 1)
    w.line(point(-v, -sign * v, 2), point(v, sign * v, 2), s === 1 ? teal : gold, 4, 0.96, 411)
  }
  w.label([308, -100, 18], 'Heat →', w.ink, 20)
  w.label([-242, -30, -222], 'Vibration', w.ink, 20)
}

function pct(g: Studio) {
  const { s } = g
  g.title(
    [
      '(3, 2) → (5, 4)',
      'Both rose by 2',
      'Distance along the diagonal · 2.83',
      'Restore the pair · (5, 4)',
    ][s],
    'One direction captures both readings',
  )
  const p = grid(g),
    o = p(-1, -1),
    a = p(1, -1),
    b = p(1, 1)
  g.line(p(-2, -2), p(2, 2), blue, 4)
  g.line(o, a, teal, 3, true)
  g.line(a, b, teal, 3, true)
  g.arrow(o, b, blue, 6)
  for (const [point, label] of [
    [o, '(3, 2)'],
    [b, '(5, 4)'],
  ] as const) {
    g.line(point, [point[0], point[1] - 63], slate, 3)
    g.ball([point[0], point[1] - 63], 13, blue, true)
    g.text(point[0], point[1] - 99, label, 24, g.ink)
  }
  const tip: Point = [mix(o[0], b[0], g.reveal), mix(o[1], b[1], g.reveal)]
  g.line(o, tip, blue, 7)
  if (s === 2) g.text(450, 348, 'One coordinate · 2.83', 22, g.accent)
  if (s === 3) g.link(tip, [b[0], b[1] - 63], g.phase, teal, 19)
  if (s === 1) {
    g.text(a[0], a[1] + 30, '+2')
    g.text(b[0] + 66, b[1] + 31, '+2')
  }
}
function paths(g: Studio) {
  const s = g.s,
    x = (v: number) => 110 + 75 * v
  g.title(
    [
      'Start centers at 2 and 8',
      '4 is closer to 2 than to 8',
      'Average 2 and 4',
      '9 is alone in its group',
    ][s],
    'Spending in tens of dollars',
  )
  g.base(450, 255, 768, 155)
  const a = 2 + (s > 2 ? 1 : s === 2 ? g.reveal : 0),
    b = 8 + (s === 3 ? g.reveal : 0)
  for (let i = 0; i < 10; i++) {
    const p = g.p(x(i), 255, 0, 75)
    g.line([p[0], p[1] - 6], p, slate, 2)
    g.text(x(i), 358, i, 19, g.sub)
  }
  for (const i of [2, 4, 9]) {
    const col = i === 9 ? teal : blue
    const p: Point = [x(i), 240]
    const q: Point = [x(i === 9 ? b : a), 138]
    g.link(p, q, g.phase, col, 14, 3)
    g.cylinder(p[0], p[1] + 19, 25, 17, col)
    g.text(...p, i, 21, g.ink)
    if (i === 4 && s === 1) {
      g.line([x(2), 281], [x(4), 281], blue, 5)
      g.line([x(4), 281], [x(8), 281], slate, 4, true)
      g.text(x(3), 313, '2 away', 19, g.accent)
      g.text(x(6), 313, '4 away', 19, g.sub)
    }
  }
  for (const [n, color, k] of [
    [a, blue, 'A'],
    [b, teal, 'B'],
  ] as const) {
    g.box(x(n), 156, 57, 56, 41, color, true)
    g.text(x(n), 83, k + ' · ' + num(n, 1), 23, g.ink, 150)
  }
}
function band(g: Studio) {
  const { s } = g
  const degree = [1, 2, 5, 9][s]
  g.title(
    'Degree ' + degree + ' · validation error ' + [18, 6, 9, 20][s],
    'Illustration · blue fit against a new lunch rush',
  )
  const x = (t: number) => 100 + 700 * t
  const smooth = (t: number) => 296 - 165 * 4 * t * (1 - t)
  const fit = (t: number) =>
    s === 0
      ? 226 - 28 * t
      : s === 1
        ? smooth(t)
        : smooth(t) + (s === 2 ? 22 : 54) * Math.cos(degree * Math.acos(2 * t - 1))
  g.base(450, 330, 738, 94)
  g.ribbon((t) => [x(t), fit(t)], blue, 80)
  seq(13, (i) => {
    const t = i / 12,
      y = smooth(t) + Math.sin(i * 12.35) * 9
    const active = Math.floor(g.phase * 13) === i
    g.line([x(t), y], [x(t), fit(t)], gold, active ? 7 : 3, !active)
    if (active) {
      g.line([x(t), fit(t) - 6], [x(t), fit(t) + 6], gold, 9)
      g.cylinder(x(t), 338, 11, Math.abs(y - fit(t)), gold)
    }
    g.ball([x(t), y], 8, teal)
  })
  g.text(105, 385, '11 am')
  g.text(450, 385, 'Noon')
  g.text(789, 385, '1 pm')
}
function tree(g: Studio) {
  const { s } = g
  g.title(
    [
      '4 of 10 customers cancel',
      'Inactive · 3 of 4 cancel',
      'Active · 1 of 6 cancels',
      'Gini impurity falls by 0.163',
    ][s],
    'Orange = cancels     Blue = stays',
  )
  const group = (x: number, y: number, total: number, count: number, hot: boolean) => {
    g.base(x, y, total * 38 + 26, 90)
    for (let j = 0; j < total; j++) {
      const u = x + 38 * (j - (total - 1) / 2),
        color = j < count ? gold : blue
      const rise = hot && Math.floor(total * g.phase) === j ? 14 : 0
      g.cylinder(u, y - rise, 15, 17, color)
      g.ball([u, y - 30 - rise], 12, color)
    }
  }
  g.flow([369, 137], [215, 284], blue, 36, 4)
  g.flow([531, 137], [685, 284], teal, 36, 4)
  group(450, 132, 10, 4, s === 0)
  group(214, 300, 4, 3, s === 1 || s === 3)
  group(686, 300, 6, 1, s >= 2)
  g.text(214, 369, 'Inactive · 3 of 4')
  g.text(686, 369, 'Active · 1 of 6')
}
export const modelScenes: Scenes = {
  calculus: (g) => {
    const v = [2, 4, 5, 6][g.s]
    g.title(
      '$' + v + ' × ' + (10 - v) + ' tickets = $' + v * (10 - v),
      'Ticket price in dollars · height shows revenue',
    )
    const { p } = surface(g, (x) => x * (10 - x), 0, 10, 25, v, [0, 2, 4, 5, 6, 8, 10])
    const dx = 78,
      dy = (-(10 - 2 * v) * (206 / 25) * dx) / (694 / 10)
    g.line([p[0] - dx, p[1] - dy], [p[0] + dx, p[1] + dy], teal, 4)
    g.text(706, 94, 'Slope ' + (v < 5 ? '+' : '') + (10 - 2 * v), 22, g.green, 206)
    const u = 2 * g.phase - 1
    g.line([p[0] + dx * u, p[1]], [p[0] + dx * u, p[1] + dy * u], gold, 4)
    for (let i = 0; i < 10 - v; i++) {
      const x = 484 + i * 42
      g.rect(x - 19, 285, 38, 29, g.panel, teal, 4)
      g.text(x, 300, '$' + v, 15, g.green, 34)
    }
  },
  pca: pct,
  'anomaly-detection': (g) => anomaly(g, false),
  mahalanobis: (g) => anomaly(g, true),
  clustering: paths,
  trees: tree,
  overfitting: band,
}
