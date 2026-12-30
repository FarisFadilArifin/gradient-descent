import type { Studio } from './sceneKit'
import { worldScene } from './world'
import {
  type World,
  type Vec,
  blue,
  teal,
  orange,
  navy,
  white,
  ice,
  gray,
  deck,
  arc,
  dot,
  note,
  num,
  sign,
  mix,
  move,
  tau,
  band,
  wheel,
  span,
  tiles,
} from './practiceKit'

export function confidence(g: World, x: number, b: number) {
  // Follow the probability assigned to the correct class to its cross entropy.
  wheel(g, [-280, 0, 0], x / 100, 110, teal, blue)
  note(g, -280, 'True color · blue', true, 268)
  note(g, -280, 100 - x + '% blue', false, 237)
  const at = (t: number): Vec => [-52 + t * 430, -54 - 30 * Math.log(0.01 + 0.99 * t), 0]
  deck(g, [163, -56, 0], 452, 71)
  band(g, at, blue, 44, 100, false)
  const p = at((99 - x) / 99)
  g.line([p[0], -55, 0], p, orange, 4)
  arc(g, [-177, 0, 0], p, 22, -10, orange, 4)
  dot(g, p)
  note(g, 165, 'Penalty ' + num(b), true, 283)
  note(g, 162, 'More chance of blue →', false, 386)
}

function receipts(g: World, x: number, sql: boolean) {
  const count = sql ? x : x + 3
  const width = sql ? 530 : 778,
    step = width / count,
    left = sql ? 145 : 0,
    w = Math.min(step - 11, 122)
  function slip(u: number, y: number, name: string, price: string, c: string, copy = false) {
    const p: Vec = [u, y, 0]
    g.box(move(p, 0, -8), [w, 14, 133], navy)
    g.box(p, [w, 5, 133], white)
    g.box(move(p, 0, 5, -54), [w, 9, 24], c)
    for (let j = 0; j < 16; j++)
      g.box(move(p, ((j - 7.5) * w) / 22, 4, 44), [j % 3 ? 1.6 : 3, 4, 23], navy)
    if (copy) g.line(move(p, -w * 0.42, 10, 36), move(p, w * 0.42, 10, -36), orange, 5)
    g.label(move(p, 0, 7, -49), name, g.ink, 19, w - 5)
    g.label(move(p, 0, 9), price, g.ink, 21, w - 7)
  }
  if (sql) slip(-297, 0, 'Order 1', '$30', blue)
  for (let i = 0; i < count; i++) {
    const u = left + (i - (count - 1) / 2) * step,
      y = 6 + 5 * Math.cos(tau * (g.phase - i / count))
    if (sql) {
      arc(g, [-235, 9, 0], [u, y, -63], 61, -64, teal, 3, i / count)
      slip(u, y, 'Item ' + 'ABCDEF'[i], '$30', teal)
    } else {
      const copy = i > 0 && i <= x
      slip(
        u,
        y,
        copy ? 'A again' : i === 0 ? 'A' : i === x + 1 ? 'B' : 'C',
        i <= x ? '$12' : i === x + 1 ? '800¢' : '?',
        copy ? orange : i === x + 2 ? gray : blue,
        copy,
      )
    }
  }
  if (sql) {
    note(g, -297, 'Paid once', false)
    note(g, 141, x + ' matching rows · $' + x * 30 + ' if added', false, 520)
  } else {
    note(g, -247, 'Keep A once', false)
    note(g, 21, '800¢ = $8', false)
    note(g, 300, 'C unknown', false)
  }
}
function spread(g: World, x: number, a: number, b: number) {
  const vals = [10, 12, 14, x].sort((p, q) => p - q)
  const map = (v: number) => v * 6.85 - 342
  deck(g, [0, -14, 0], 698, 205)
  vals.forEach((v, i) => {
    const z = (i - 1.5) * 49
    span(g, [-342, 0, z], map(v), i === 1 || i === 2 ? teal : blue, 37, 18)
    g.label([map(v) + 36, 6, z], num(v), g.ink, 19, 67)
  })
  // The median indicator touches only the middle two rows.
  for (const [v, r, c] of [
    [a, 101, orange],
    [b, 50, navy],
  ] as const)
    g.line([map(v), 12, -r], [map(v), 12, r], c, 5, 1, 170)
  note(g, -191, 'Orange · mean ' + num(a), true, 322)
  note(g, 170, 'Middle pair · median ' + num(b), false, 382)
}
function checkout(g: World, x: number) {
  tiles(g, [-239, -23, 0], 10, 10, 19, x, blue)
  tiles(g, [237, -23, 0], 10, 10, 19, x * 0.6, teal)
  arc(g, [-131, 0, 0], [130, 0, 0], 30, -21, teal, 6)
  note(g, 0, '× 60%', true, 164)
  note(g, -236, 'Checkout ' + x + '%', false, 292)
  note(g, 235, 'Purchase ' + num(x * 0.6) + '%', false, 311)
}
function vectors(g: World, x: number, a: number, b: number) {
  const loc = (v: number) => v * 48 - 142
  deck(g, [0, -18, 0], 730, 207)
  for (let i = -4; i <= 10; i++) {
    const q: Vec = [loc(i), -14, 0]
    g.line(move(q, 0, 0, -98), move(q, 0, 0, 98), i === 0 ? navy : gray, i === 0 ? 5 : 1)
  }
  for (const [i, v1, v2, c] of [
    [-1, 0, a, blue],
    [0, a, b, orange],
    [1, 0, b, teal],
  ] as const) {
    const p: Vec = [loc(v1), 0, i * 66]
    span(g, p, loc(v2), c, 39, 16)
    if (v1 !== v2) g.arrow(move(p, 0, 12), [loc(v2), 12, p[2]], c, 4)
    else dot(g, p, c)
  }
  g.line([loc(a), 9, -66], [loc(a), 9, 0], navy, 2)
  g.line([loc(b), 9, 0], [loc(b), 9, 66], navy, 2)
  note(g, -210, 'Quality · 2 × ' + x + ' = ' + a, true, 333)
  note(g, 190, 'Cost · −4', true)
  note(g, -192, 'Net score ' + sign(b), false, 274)
}
function prices(g: World, x: number, a: number, b: number) {
  for (const [i, price] of [x, x + 1].entries()) {
    const u = i ? 206 : -206,
      qty = 10 - price,
      size = 24
    deck(g, [u, -38, 0], 245, 245)
    for (let k = 0; k < 10; k++)
      for (let j = 0; j < 10; j++) {
        const on = k < price && j < qty,
          h = on ? 30 : 3
        const p: Vec = [u + size * (k - 4.5), -38 + h * 0.5, size * (j - 4.5)]
        g.box(p, [size - 1, h, size - 1], on ? (i ? teal : blue) : ice)
        if (on && k === Math.floor(price * g.phase))
          g.line(move(p, 0, h / 2, -9), move(p, 0, h / 2, 9), white, 3, 1, 4)
      }
    note(g, u, '$' + price + ' × ' + qty + ' tickets', true, 342)
    note(g, u, 'Revenue $' + (i ? b : a), false, 315)
  }
}
function projection(g: World, x: number, a: number, b: number) {
  const point = (s: number, t: number): Vec => [(s - 2) * 83, -17, (2 - t) * 83]
  deck(g, [0, -21, 0], 365, 365)
  for (let i = 0; i <= 4; i++) {
    g.line(point(0, i), point(4, i), gray, 1)
    g.line(point(i, 0), point(i, 4), gray, 1)
  }
  const origin = point(0, 0),
    actual = point(x - 3, 2),
    rebuilt = point(b - 3, b - 3)
  g.arrow(origin, point(4, 4), blue, 7)
  g.arrow(origin, actual, teal, 5)
  g.line(actual, rebuilt, orange, 5)
  dot(g, mix(actual, rebuilt, g.phase), orange)
  dot(g, actual, teal, 10)
  dot(g, rebuilt, blue, 8)
  g.label([-308, 44, 0], 'Actual', g.ink, 22)
  g.label([-308, 3, 0], '(' + a + ', 4)', g.ink, 24)
  g.label([297, 44, 0], 'Projected', g.ink, 22)
  g.label([297, 3, 0], '(' + b + ', ' + (b - 1) + ')', g.ink, 24)
  g.line(actual, [-233, 4, 0], teal, 2)
  g.line(rebuilt, [222, 4, 0], blue, 2)
}
function bayes(g: World, x: number, a: number, b: number) {
  const total = a + b
  for (const [i, count, hits] of [
    [-1, x, a],
    [1, 10000 - x, b],
  ]) {
    const u = i * 297
    wheel(g, [u, 0, 0], hits / (count || 1), 85, i < 0 ? orange : blue, ice)
    note(g, u, count + (i < 0 ? ' faulty' : ' good'), true, 225)
    note(g, u, hits + ' alarms', false, 220)
    arc(g, [u - i * 98, 0, 0], [i * 93, 0, 0], 23, -12, i < 0 ? orange : blue, 5)
  }
  wheel(g, [0, 0, 0], a / total, 89, orange, blue)
  note(g, 0, 'All alarms', true)
  note(g, 0, num((100 * a) / total) + '% faulty', false, 269)
}
function sampling(g: World, x: number, a: number, b: number) {
  for (const [i, width] of [a, b].entries()) {
    const u = i ? 212 : -212
    deck(g, [u, -53, 0], 362, 100)
    const at = (t: number): Vec => [
      u + (t - 0.5) * 35 * width,
      -49 + 123 * Math.exp(-0.5 * ((t - 0.5) * 6) ** 2),
      0,
    ]
    band(g, at, i ? teal : blue, 65, 55)
    const dx = (35 * width) / 6
    g.arrow([u, -46, 38], [u + dx, -46, 38], orange, 4)
    note(g, u, (i ? x : 25) + ' replies', true)
    note(g, u, 'Spread ' + num(width) + ' points', false, 366)
  }
}
function hypothesis(g: World, x: number, a: number, b: number) {
  const curve = (t: number): Vec => [
    390 * x * (t - 0.5),
    -54 + 123 * Math.exp(-0.5 * ((t - 0.5) * 6) ** 2),
    0,
  ]
  deck(g, [0, -59, 0], 804, 86)
  const cut = 1.96 / 6
  for (const [l, r, c] of [
    [0, 0.5 - cut, orange],
    [0.5 - cut, 0.5 + cut, blue],
    [0.5 + cut, 1, orange],
  ] as const)
    band(g, (t) => curve(l + t * (r - l)), c, 61, 34, false)
  const p: Vec = [65 * a, -52, 0]
  g.line(p, move(p, 0, 126), teal, 6, 1, 98)
  dot(g, curve(0.5 + a / (6 * x)), teal)
  dot(g, curve(g.phase), blue, 6)
  note(g, -220, 'Orange beyond ±' + num(b), true, 347)
  note(g, 243, 'Observed +2 min', true, 303)
  note(g, 0, 'Equal time', false)
}
function interval(g: World, a: number) {
  const map = (v: number) => (v - 2) * 119
  deck(g, [0, -22, 0], 723, 119)
  for (let j = -1; j <= 5; j++) {
    const u = map(j)
    g.line([u, -17, -51], [u, -17, 60], gray, 3)
    g.label([u, -48, 72], num(j), g.ink, 22, 54)
  }
  span(g, [map(a), 0, 0], map(4 - a), blue, 57, 26)
  g.box([map(1), 20, 0], [6, 122, 114], orange, 0.75)
  dot(g, [0, 18, 0], teal, 13)
  note(g, -197, 'Break even at +1', true, 274)
  note(g, 151, 'Observed gain +2', true, 286)
  note(g, 0, 'Plausible gains · percentage points', false, 540)
}
function coupons(g: World, x: number, a: number, b: number) {
  for (const i of [0, 1]) {
    const loyal = i ? 100 - x : x,
      u = i ? 215 : -215
    // Widths represent group sizes. Heights encode conversion
    // rates. Coloured sections keep the same heights as their widths change.
    deck(g, [u, -50, 0], 304, 127)
    for (const [start, count, h, c] of [
      [0, loyal, 90, blue],
      [loyal, 100 - loyal, 30, teal],
    ] as const) {
      const w = count * 3,
        q: Vec = [u - 150 + start * 3 + w / 2, -50 + h / 2, 0]
      g.box(q, [w, h, 110], c)
    }
    const pos = 3 * (i ? b : a) - 50
    g.line([u - 150, pos, 58], [u + 150, pos, 58], orange, 4, 1, 5)
    dot(g, [u - 150 + 300 * g.phase, pos, 58])
    note(g, u, (i ? 'No coupon' : 'Coupon') + ' · ' + (i ? b : a) + ' buyers', true, 356)
    note(g, u, loyal + ' loyal · ' + (100 - loyal) + ' new', false, 320)
  }
}

function rent(g: World, x: number, a: number, b: number) {
  const axis = (value: number) => (value - 1500) / 10
  const line = (v: number): Vec => [(v - 0.5) * 678, axis(300 + 22 * (30 + 50 * v)), 0]
  const p = line((x - 30) / 50),
    q: Vec = [p[0], axis(b), 0]
  deck(g, [0, -66, 0], 710, 96)
  band(g, line, blue, 44, 40, false)
  g.line([-355, 0, 0], [355, 0, 0], teal, 4)
  g.line(p, q, orange, 6, 1, 120)
  dot(g, p, blue)
  dot(g, q, teal)
  dot(g, mix(p, q, g.phase), orange, 6)
  note(g, -214, 'Estimate $' + a, true, 297)
  note(g, 201, 'Listed $' + b, true, 291)
  note(g, 0, x + ' m² · gap $' + Math.abs(b - a), false, 350)
}
function fruit(g: World, x: number) {
  const center: Vec = [-289, 0, 0],
    apple = 62 >= x
  g.ball(center, 62, apple ? '#e25743' : orange)
  g.box(move(center, 0, 63), [9, 30, 10], navy)
  g.ball(move(center, 13, 57), 10, teal)
  const map = (v: number) => -130 + v * 5.3
  deck(g, [135, -30, 0], 551, 114)
  span(g, [map(0), -5, 0], map(62), blue, 87, 38)
  span(g, [map(62), -5, 0], map(100), ice, 87, 38)
  g.box([map(x), 6, 0], [6, 121, 130], orange, 0.84)
  dot(g, [map(62), 22, 0], blue)
  note(g, -285, apple ? 'Apple' : 'Orange', false, 193)
  note(g, map(x), 'Cutoff ' + x + '%', true, 201)
  note(g, map(62), 'Score stays 62%', false, 258)
}
function split(g: World, x: number) {
  const draw = (u: number, n: number, cancel: number) => {
    deck(g, [u, -28, 0], n * 33, 67)
    for (let i = 0; i < n; i++) {
      const p: Vec = [u + 33 * (i - (n - 1) / 2), -8, 0]
      g.ball(move(p, 0, i < cancel ? 12 : 0), 16, i < cancel ? orange : blue)
    }
  }
  draw(-220, 10, 4)
  for (const i of [0, 1]) {
    const at: Vec = [167, i ? -37 : 50, i ? 36 : -36]
    arc(g, [-46, -8, 0], at, 16, 0, i ? teal : blue)
    const n = i ? 6 : 4,
      c = i ? 4 - x : x
    for (let j = 0; j < n; j++) g.ball(move(at, 37 * j, j < c ? 11 : 0), 17, j < c ? orange : blue)
    note(g, 241, (i ? 'Active' : 'Inactive') + ' · ' + c + ' of ' + n, !i, 286)
  }
  note(g, -224, '4 of 10 cancel', false, 268)
  note(g, -224, 'Orange · canceled', true, 289)
}
function boost(g: World, x: number, a: number) {
  const forecast = [30, 38, 43, 46]
  const pos = (v: number) => -382 + 15 * v
  for (const [j, val] of forecast.entries()) {
    const start = pos(j ? forecast[j - 1] : 0)
    const p: Vec = [start, 27 - j * 14, 48 * j - 65]
    const c = j === 0 ? blue : j > x ? ice : teal
    span(g, p, pos(val), c, 39, 19)
    if (j) g.line(move(p, 0, 10), move(p, 0, 14, -48), gray, 3)
    if (j) g.label(move(p, -80), j <= x ? '+' + (val - forecast[j - 1]) : 'Tree ' + j, g.ink, 19, 105)
  }
  g.box([pos(50), -7, 0], [5, 83, 215], orange, 0.85)
  g.line([pos(a), -26, 102], [pos(50), -26, 102], orange, 4)
  note(g, -253, 'Start 30', true, 237)
  note(g, 263, 'Target 50', true, 222)
  note(g, 174, 'Still short ' + (50 - a), false, 260)
}
function curves(g: World, x: number) {
  for (const [j, n] of [1, 2, 5, 9].entries()) {
    const u = (j - 1.5) * 208,
      active = j === x - 1
    deck(g, [u, -62, 0], 179, 88)
    // Schematic fits illustrate complexity. Errors come from the four given
    // models, not from the line sampled for display.
    const curve = (t: number): Vec => [
      u + 166 * (t - 0.5),
      j === 0
        ? 0
        : -26 +
          63 * Math.sin(Math.PI * t) +
          (j > 1 ? (j === 2 ? 14 : 29) * Math.cos(n * Math.acos(t * 2 - 1)) : 0),
      0,
    ]
    band(g, curve, active ? blue : gray, 46, 58, active, active ? 1 : 0.68)
    note(g, u, 'Degree ' + n, true, 177)
    note(g, u, 'Error ' + [18, 6, 9, 20][j], false, 178)
  }
}
function square(g: World, x: number, b: number) {
  for (const i of [0, 1]) {
    const u = i ? 214 : -214
    deck(g, [u, -24, 0], 235, 235)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++) {
        const p: Vec = [u + 72 * (k - 1), -21, 72 * (j - 1)]
        g.box(p, [71, 4, 71], ice)
        const w = Math.min(1, Math.max(0, x - k)),
          d = i ? Math.min(1, Math.max(0, x - j)) : j === 0 ? 0.14 : 0
        if (w && d) g.box(move(p, 36 * (w - 1), 11, 36 * (d - 1)), [72 * w, 16, d * 72], i ? teal : blue)
      }
    dot(g, [u - 108 + 72 * x * g.phase, -1, -104], orange, 6)
    note(g, u, i ? 'L2 · area' : 'L1 · length', true, 229)
    note(g, u, i ? x + ' × ' + x + ' = ' + num(b) : 'One side · ' + x, false, 247)
  }
}
function trials(g: World, x: number) {
  for (let i = 0; i < 2; i++) {
    const u = i ? 195 : -195,
      c = i ? teal : blue
    const max = 2 ** x
    for (let layer = 0; layer <= x; layer++) {
      const count = 2 ** layer
      const node = (j: number, n: number): Vec => [
        u + 316 * ((j + 0.5) / n - 0.5),
        82 - (145 * Math.log2(n)) / x,
        -31 + (65 * Math.log2(n)) / x,
      ]
      for (let j = 0; j < count; j++) {
        const p = node(j, count)
        if (layer) g.line(node(Math.floor(j / 2), count / 2), p, c, 2.8)
        g.ball(p, layer === x ? 7 : 9, layer === x && j === Math.floor(g.phase * max) ? orange : c)
      }
    }
    note(g, u, 'Rate ' + (i ? '0.01' : '0.001'), true, 243)
    note(g, u, 'Error ' + (i ? (x === 2 ? 0.28 : 0.24) : x === 2 ? 0.36 : 0.31), false, 260)
  }
}
export function costs(g: World, x: number, a: number, b: number, service: boolean) {
  // One marked tile per reviewed case. The orange cost component comes
  // from unreviewed misses, independent of the queue.
  for (const i of [0, 1]) {
    const u = i ? 205 : -205,
      falseCount = service ? (i ? 18 : 8) : i ? 4 : 12,
      count = service ? (i ? 36 : 24) : falseCount,
      cols = service ? 9 : 6
    const rows = service ? 4 : 2
    const unit = service ? 28 : 34
    deck(g, [u, -19, -26], cols * unit, rows * unit)
    for (let k = 0; k < cols * rows; k++) {
      const p: Vec = [
        u + unit * ((k % cols) - (cols - 1) / 2),
        -13,
        -26 + unit * (Math.floor(k / cols) - (rows - 1) / 2),
      ]
      g.box(
        p,
        [unit * 0.93, k < count ? 17 : 4, unit * 0.93],
        k >= count ? ice : k < falseCount ? blue : teal,
      )
      if (service && k === 24) dot(g, move(p, 0, 14), orange, 6)
    }
    const total = i ? b : a,
      w = service ? 1.14 : 2.1,
      start = u - 139
    span(g, [start, 8, 112], start + falseCount * 5 * w, blue)
    span(g, [start + falseCount * 5 * w, 8, 112], start + total * w, orange)
    note(g, u, service ? count + ' of 25 slots' : falseCount + ' false alarms', true, 293)
    note(g, u, 'False $' + falseCount * 5 + ' · Miss $' + (total - falseCount * 5), false, 318)
  }
}
export function drawFoundation(studio: Studio, slug: string, x: number, a: number, b: number) {
  const scenes: Record<string, (g: World) => void> = {
    'first-lab': (g) => confidence(g, x, b),
    framing: (g) => checkout(g, x),
    python: (g) => receipts(g, x, false),
    sql: (g) => receipts(g, x, true),
    exploration: (g) => spread(g, x, a, b),
    vectors: (g) => vectors(g, x, a, b),
    calculus: (g) => prices(g, x, a, b),
    pca: (g) => projection(g, x, a, b),
    bayes: (g) => bayes(g, x, a, b),
    sampling: (g) => sampling(g, x, a, b),
    hypotheses: (g) => hypothesis(g, x, a, b),
    experiments: (g) => interval(g, a),
    causality: (g) => coupons(g, x, a, b),
    'linear-regression': (g) => rent(g, x, a, b),
    'logistic-regression': (g) => fruit(g, x),
    trees: (g) => split(g, x),
    'gradient-boosting': (g) => boost(g, x, a),
    overfitting: (g) => curves(g, x),
    regularization: (g) => square(g, x, b),
    'hyperparameter-search': (g) => trials(g, x),
    evaluation: (g) => costs(g, x, a, b, true),
  }
  const pitch: Record<string, number> = {
    framing: 0.75,
    sql: 0.78,
    python: 0.78,
    exploration: 0.73,
    calculus: 0.65,
    pca: 0.53,
    bayes: 0.76,
    vectors: 0.71,
    regularization: 0.73,
    evaluation: 0.61,
    'first-lab': 0.64,
  }
  worldScene(studio.view, scenes[slug], 0.035, pitch[slug] ?? 0.37)
}
