import type { Studio } from './sceneKit'
import { worldScene, type World, type Vec } from './world'
import {
  arc,
  blue,
  teal,
  cyan,
  orange,
  navy,
  ice,
  white,
  tau,
  move,
  mix,
  cylinder,
  ring,
  deck,
} from './modelSceneKit'

const n = (x: number, places = 2) => String(+x.toFixed(places))
const signed = (x: number) => (x > 0 ? '+' : '') + n(x, 3)
const sweep = (g: World, at: (f: number) => Vec, color: string, w: number, delay = 0) => {
  const points = Array.from({ length: 25 }, (_, k) => at(k / 24))
  for (let i = 1; i < points.length; i++) g.line(points[i - 1], points[i], color, w, 0.92)
  const focus = at((g.phase + delay) % 1)
  g.ball(focus, 8, color, 0.32)
  g.ball(focus, 4.5, white)
}
const pi = Math.PI
function donut(g: World, center: Vec, share: number, r = 80, inner = 46, h = 26) {
  // A continuous seam at the exact share prevents rounding to an integral number of slices.
  for (const [left, right, color, shade] of [
    [0, share, blue, '#103cbd'],
    [share, 1, teal, '#027a79'],
  ] as const) {
    const steps = Math.ceil((right - left) * 64)
    const p = (j: number, radius: number, y: number): Vec => {
      const angle = tau * (left + ((right - left) * j) / steps) - pi / 2
      return move(center, radius * Math.cos(angle), y, radius * Math.sin(angle))
    }
    for (let j = 0; j < steps; j++) {
      for (const k of [r, inner])
        g.face([p(j, k, 0), p(j + 1, k, 0), p(j + 1, k, h), p(j, k, h)], shade, 1, shade, 0.8)
      g.face([p(j, r, h), p(j + 1, r, h), p(j + 1, inner, h), p(j, inner, h)], color, 1, color, 0.85)
      g.line(p(j, inner, h), p(j + 1, inner, h), white, 1)
      g.line(p(j, r, h), p(j + 1, r, h), ice, 1.5)
    }
    if (steps) g.line(p(0, inner, h), p(0, r, h), white, 2.6, 1, 2)
  }
  ring(g, move(center, 0, -3), r + 3, navy, 4)
}

export function weightedMessages(g: World, context: boolean, share: number, score: number, stage = 3) {
  // The output is a signed sum. The blue and teal percentages can both be
  // substantial even if the two messages cancel perfectly.
  const lead = stage < 2 ? 0.5 : share
  const left = -292,
    right = 292
  const color = g.dark ? '#99d4ff' : '#144ebc'
  if (context) {
    deck(g, [left, -39, 0], 146, 127)
    for (let i = 0; i < 3; i++) {
      const p: Vec = [
        left + (i === 0 ? -35 : i === 1 ? 30 : -7),
        -15 + (i === 2 ? 42 : 0),
        i === 2 ? -23 : 12,
      ]
      g.box(p, [51, 47, 51], '#6ad7fb', 0.82)
      g.box(move(p, -5, 9, 7), [29, 24, 29], '#e3faff', 0.48)
      g.line(move(p, -26, 23, 24), move(p, 26, 23, 24), white, 3)
    }
    // Cup rim, hollow body and handle carry depth when seen from above.
    cylinder(g, [right, -53, 0], 86, 9, navy)
    cylinder(g, [right, -44, 0], 82, 6, ice)
    cylinder(g, [right, -38, 0], 52, 83, teal)
    ring(g, [right, 45, 0], 52, white, 5)
    cylinder(g, [right, 45, 0], 45, 1, '#08685e')
    for (let j = 0; j < 18; j++) {
      const p = (f: number): Vec => [
        right + 45 + 36 * Math.sin((pi * f) / 18),
        5 + 28 * Math.cos((pi * f) / 18),
        0,
      ]
      g.line(p(j), p(j + 1), teal, 10)
    }
  } else {
    deck(g, [left, -41, 0], 154, 121)
    // Token value +1 is represented by the fire itself.
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5; i++) {
        const h =
          16 +
          Math.max(0, 67 - 20 * Math.abs(i - 2) - 23 * Math.abs(j - 1)) +
          7 * Math.sin(g.phase * tau * 3 + i * 7 + j)
        const c: Vec = [left + 23 * (i - 2), -38, 23 * (j - 1)]
        g.box(move(c, 0, h / 2), [21, h, 22], j === 2 ? '#ffbe32' : '#fa6020')
        g.box(move(c, 0, h + 6), [14, 12, 14], j === 2 ? '#fff697' : '#ffb536')
      }
    // Two linked loops represent the conjunction token.
    deck(g, [right, -41, 0], 160, 120)
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 48; i++) {
        const at = (k: number): Vec => [
          right + (j ? 33 : -33) + 52 * Math.cos((tau * k) / 48),
          7 + (j ? 29 : 38) * Math.sin((tau * k) / 48),
          (j ? 29 : -23) * Math.sin((tau * k) / 48),
        ]
        g.line(at(i), at(i + 1), j ? teal : navy, 16)
        g.line(move(at(i), 0, 4), move(at(i + 1), 0, 4), j ? '#76fae7' : '#5f99f5', 3)
      }
  }
  for (const i of [0, 1]) {
    const x = i ? right : left
    const frac = i ? 1 - lead : lead
    const sign = i ? 1 : -1
    const from: Vec = [x - sign * 92, 9, 0]
    const to: Vec = [sign * 82, 3, 0]
    const col = i ? teal : blue
    arc(g, stage < 2 ? to : from, stage < 2 ? from : to, 50, 0, col, 2 + 12 * frac, i * 0.17)
    g.label([x, 103, 0], context ? (i ? 'Cup' : 'Ice') : i ? '“And” · −1' : 'Fire · +1', g.ink, 23, 208)
    const caption =
      stage === 0
        ? 'Possible clue'
        : stage === 1
          ? 'Score ' + n(i ? (context ? 1 : 0) : score)
          : n(frac * 100, 1) + '%'
    g.label([x, -126, 0], caption, i ? (g.dark ? '#43dbc5' : '#007d73') : color, 22, 218)
  }
  if (stage < 2) {
    cylinder(g, [0, -21, 0], 87, 24, navy)
    ring(g, [0, 5, 0], 83, cyan, 6)
    ring(g, [0, 5, 0], 42 + 38 * g.phase, white, 3)
    g.ball([0, 11, 0], 19, blue)
  } else donut(g, [0, -13, 0], lead, 89, 45, 29)
  g.label([0, 103, 0], context ? '“It”' : '“Felt”', g.ink, 24, 185)
  const result =
    stage < 2
      ? 'Compare keys'
      : context
        ? 'Score gap ' + signed(score - 1)
        : stage === 2
          ? 'Sum = 1'
          : 'Mix ' + signed(2 * lead - 1)
  g.label([0, -126, 0], result, g.ink, 22, 252)
}

function contrast(g: World, x: number, share: number) {
  const px = (s: number) => -323 + s * 73
  // Distances on the back rail are logits after temperature scaling.
  for (const [j, name, score] of [
    [0, 'Go', 0.8],
    [1, 'Stop', 0.2],
  ] as const) {
    const c = j ? teal : blue,
      y = j ? -52 : 56
    const z = score / x
    deck(g, [-169, y - 20, 0], 345, 54)
    g.line([px(0), y, 0], [px(4), y, 0], ice, 4)
    for (let i = 0; i <= 4; i++) g.line([px(i), y - 7, 0], [px(i), y + 7, 0], navy, 2)
    g.box([(px(0) + px(z)) / 2, y, 0], [px(z) - px(0), 17, 29], c)
    g.ball([px(z), y, 0], 11, c)
    g.label([-185, y + 39, 0], name + ' · ' + score + ' ÷ ' + n(x) + ' = ' + n(z), g.ink, 21, 345)
    arc(g, [16, y, 0], [166, j ? -14 : 18, 0], j ? -13 : 21, 0, c, 3 + 10 * (j ? 1 - share : share))
  }
  donut(g, [265, -18, 0], share, 101, 52, 38)
  g.label([265, 84, 0], 'Chance of “go”', g.ink, 22, 245)
  g.label([265, -90, 0], n(share * 100, 1) + '%', g.ink, 25)
}

function station(g: World, x: number, a: number, b: number) {
  // Use the exact linear coefficients after the two nested means. The
  // vertical stack explains why a change of four units at B adds one at A.
  const c = [blue, teal, orange]
  const value = [x, 4, 2]
  const inputs: Vec[] = [
    [-317, -17, -73],
    [-317, -17, 83],
    [71, -19, -130],
  ]
  for (const [i, base] of inputs.entries()) {
    const v = value[i]
    deck(g, base, 99, 74)
    for (let k = 0; k < 3; k++) {
      const roof = move(base, 29 * (k - 1), 7, 0)
      g.box(roof, [17, 11, 59], c[i])
      for (const j of [-1, 1]) g.box(move(roof, 0, 7, 19 * j), [9, 4, 12], white)
    }
    g.label(
      move(base, i === 1 ? -102 : 0, i === 1 ? 16 : 50),
      ['B', 'C', 'A'][i] + ' · ' + v,
      g.ink,
      23,
      118,
    )
  }
  const mean: Vec = [-90, -15, 30],
    dest: Vec = [295, -51, 0]
  cylinder(g, mean, 45, 36, blue)
  ring(g, move(mean, 0, 36), 44, cyan, 4)
  for (let j = 0; j < 2; j++)
    arc(g, move(inputs[j], 53, 4), move(mean, -38, 16, j ? 16 : -16), 12, 0, c[j], 5, j * 0.05)
  arc(g, move(mean, 48, 10), move(dest, -55, 34), 27, 5, blue, 6, 0.56)
  arc(g, move(inputs[2], 51, 9), move(dest, -50, 64), 17, 5, orange, 6, 0.56)
  g.label(move(mean, 0, -57), 'Mean ' + n(a), g.ink, 22)
  g.label([53, -74, 30], '½ each', g.ink, 21, 115)
  cylinder(g, move(dest, 0, -12), 70, 12, navy)
  let offset = 0
  for (let i = 0; i < 3; i++) {
    const h = value[i] * (i === 2 ? 0.5 : 0.25) * 25
    if (h) cylinder(g, move(dest, 0, offset), 61, h, c[i])
    offset += h
  }
  g.label([295, 117, 0], 'A now ' + n(b), g.ink, 23, 215)
  g.label([295, -136, 0], 'B adds ' + n(x / 4), g.ink, 21, 216)
}

function book(g: World, x: number, a: number) {
  const u = (v: number) => -185 + v * 76
  const origin: Vec = [u(0), -8, 0]
  deck(g, [u(1.5), -18, 0], 622, 223)
  for (let j = -2; j <= 5; j++) {
    g.line([u(j), -16, -106], [u(j), -16, 106], '#729ede', 1.7)
    g.label([u(j), -47, 139], String(j), g.ink, 20, 55)
  }
  g.arrow(origin, [u(5.44), -8, 0], navy, 4)
  for (const [i, score] of [x, 1].entries()) {
    const col = i ? teal : blue
    const p: Vec = [u(score), -8, i ? 82 : -78]
    const foot: Vec = [u(score), -8, 0]
    g.arrow(origin, p, col, 5)
    sweep(g, (t) => mix(p, foot, t), col, 3)
    g.ball(foot, 8, col)
    g.box(move(p, 0, 6), [54, 7, 35], col)
    g.box(move(p, 0, 18), [51, 17, 34], white)
    g.box(move(p, 0, 28), [54, 6, 35], col)
    g.label(move(p, i ? 96 : 0, i ? 19 : 57), i ? 'Other · 1' : 'Waves · ' + n(x), g.ink, 20, 146)
  }
  g.label([252, 100, -70], 'Ocean →', g.ink, 22, 151)
  g.label([-327, -26, -140], n(a, 1) + '% waves', g.ink, 21, 164)
}

function ramp(g: World, value: number, apple: boolean) {
  const ox = apple ? 119 : 0,
    span = apple ? 1.5 : 3,
    w = apple ? 235 : 322
  const start = apple ? -1 / 3 : -1
  const at = (v: number, z: number, y = 0): Vec => [ox + v * w, -37 + Math.max(0, v) * 98 + y, z]
  deck(g, [ox + (w * (1 + start)) / 2, -42, 0], w * (1 - start) + 27, 134)
  for (let k = 0; k < 48; k++) {
    const a = start + ((1 - start) * k) / 48,
      b = start + ((1 - start) * (k + 1)) / 48,
      color = a < 0 ? '#7896be' : blue
    g.face([at(a, -53), at(b, -53), at(b, 53), at(a, 53)], color, 1, '#a7dfff', 0.9)
    for (const z of [53, -53]) {
      g.face(
        [at(a, z), at(b, z), [ox + b * w, -42, z], [ox + a * w, -42, z]],
        a < 0 ? navy : '#1746b4',
        0.76,
      )
    }
  }
  const t = value / span,
    ball = at(t, 0, 16),
    gate = at(0, 0)
  g.line(at(0, -55), at(0, 55), orange, 4)
  for (const z of [-55, 55]) g.line(at(0, z), at(0, z, 53), orange, 3)
  g.ball(ball, 14, value > 0 ? teal : orange)
  const active = value > 0
  g.label(at((start - 0.05) * 0.5, 0, 95), apple ? 'Off' : 'Slope 0', g.ink, 22, apple ? 71 : 153)
  g.label(at(0.54, 0, 74), apple ? 'On' : 'Slope 1', g.ink, 22, 145)
  g.label([gate[0], -126, 0], '0', g.ink, 21, 52)
  if (!apple)
    g.label(
      [262, -126, 0],
      value === 0 ? 'Bend at zero' : 'Gradient × ' + (active ? 1 : 0),
      g.ink,
      21,
      237,
    )
  if (active) g.line(at(t, 0), [ball[0], -39, 0], white, 3)
  // Trace the local incline at the current input. Do not cross the kink,
  // where the derivative is undefined.
  if (value !== 0) {
    const lo = Math.max(active ? 0 : start, t - 0.22)
    const hi = Math.min(active ? 1 : 0, t + 0.22)
    for (const z of [-35, 35]) {
      g.line(at(lo, z, 3), at(hi, z, 3), cyan, 5, 1, 22)
      g.ball(at(lo + g.phase * (hi - lo), z, 4), 5, white, 1, 24)
    }
  }
  if (!apple) return
  const red = (value + 0.5) / 2
  deck(g, [-292, -57, 0], 157, 114)
  const point = (i: number, j: number): Vec => {
    const p = (i * tau) / 24 + 0.16 * Math.sin(g.phase * tau)
    const theta = (j * pi) / 14
    const r = 63 * Math.sin(theta) ** 0.73 * (1 + 0.12 * Math.cos(theta)) * (1 + 0.05 * Math.cos(5 * p))
    return [
      -292 + r * Math.sin(p),
      10 + 66 * Math.cos(theta) - 19 * Math.exp((-j * j) / 4) + 12 * Math.exp(-((j - 14) ** 2) / 3),
      r * Math.cos(p),
    ]
  }
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 14; j++) {
      const bright =
        40 + 19 * Math.cos((i * tau) / 24 + 0.9) * Math.sin((j * pi) / 14) + 9 * Math.cos((j * pi) / 14)
      const c = 'hsl(' + (99 - 98 * red) + ' 85% ' + bright + '%)'
      g.face([point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)], c, 1, c, 0.9)
    }
  g.line([-292, 56, 0], [-285, 99, 3], '#5d3f20', 7)
  g.face(
    [
      [-289, 84, 1],
      [-310, 103, -9],
      [-338, 104, 7],
      [-320, 81, 12],
    ],
    '#13914c',
  )
  g.label([-290, -126, 0], 'Redness ' + n(red), g.ink, 22, 193)
  arc(g, [-211, 0, 0], [21, -25, 0], 38, 0, blue, 6)
  g.label([-100, 66, 0], '× 2 − 0.5', g.ink, 23, 150)
  g.label([-100, -69, 0], 'Input ' + signed(value), g.ink, 20, 165)
}

// The cross-section b = 0 is the one-weight exercise. Across the depth
// axis a bias would shift the whole zero-loss valley to 2w + b = 4.
function lossSection(g: World, rate: number, next: number) {
  const loss = (w: number, b: number) => 0.5 * (2 * w + b - 4) ** 2
  const at = (w: number, b: number): Vec => [350 * (w - 2), -40 + 34 * loss(w, b), b * 194]
  deck(g, [0, -43, 0], 708, 201)
  for (let j = 0; j < 20; j++) {
    for (let i = 0; i < 56; i++) {
      const weight = 1 + i / 28,
        bias = (j - 10) / 20
      const p = at(weight, bias),
        q = at(weight + 1 / 28, bias)
      const u = at(weight, bias + 0.05),
        v = at(weight + 1 / 28, bias + 0.05)
      const h = Math.min(1, loss(weight, bias) / 3)
      const color = 'hsl(' + (185 + 39 * h) + ' 89% ' + (57 - 25 * h) + '%)'
      g.face([p, q, v, u], color, 1, color, 1)
      if (i % 2 === 0) g.line(p, u, white, 0.9, 0.45, 2)
      if (j % 2 === 0) g.line(p, q, white, 0.9, 0.45, 2)
    }
  }
  // Trace the selected weight update only along the fixed-bias slice.
  for (let k = 0; k < 64; k++) g.line(at(1 + k / 32, 0), at(1 + (k + 1) / 32, 0), navy, 5, 1, 22)
  const step = (f: number) => at(3 + f * (next - 3), 0)
  for (let k = 0; k < 36; k++) g.line(step(k / 36), step((k + 1) / 36), white, 4, 1, 24)
  g.ball(step(0), 11, blue, 1, 28)
  g.ball(step(1), 13, orange, 1, 31)
  g.ball(step(g.phase), 6, white, 1, 33)
  g.label([0, 175, 0], 'Weight ' + n(next) + ' = 3 − 4 × ' + n(rate), g.ink, 23, 370)
  g.label([0, 119, 0], 'Loss ' + n(loss(next, 0), 3), g.ink, 22, 260)
  g.label([-296, -188, 0], 'Weight 1', g.ink, 21, 206)
  g.label([0, -188, 0], 'Target 2 · bias 0', g.ink, 21, 241)
  g.label([296, -188, 0], 'Start 3', g.ink, 21, 206)
}

function momentum(g: World, x: number, average: number) {
  // Unroll the moving average exactly. The newest slope starts where
  // the two decayed contributions end. Reversing requires crossing zero.
  const increments = [0.4 * 0.9 * 0.9, 0.4 * 0.9, 0.1 * x]
  const at = (v: number, i: number): Vec => [-113 + 419 * v, 49 - 43 * i, -76 + 76 * i]
  let v = 0
  const col = [blue, teal, x < 0 ? orange : blue]
  for (let i = 0; i < 3; i++) {
    const start = at(v, i),
      end = at(v + increments[i], i)
    const depth = move(at(0.37, i), 0, -15)
    deck(g, depth, 621, 55)
    g.line(at(-0.34, i), at(1.08, i), navy, 3)
    if (i) g.line(at(v, i - 1), start, col[i], 3)
    if (increments[i] !== 0) {
      g.box(mix(start, end, 0.5), [Math.abs(end[0] - start[0]), 18, 40], col[i])
      sweep(g, (f) => move(mix(start, end, f), 0, 10), white, 2, i * 0.11)
    }
    g.ball(end, 10, col[i])
    const formula = ['4 × 0.1 × 0.9²', '4 × 0.1 × 0.9', n(x) + ' × 0.1'][i]
    g.label([-342, start[1], start[2]], formula, g.ink, 20, 159)
    g.label([388, start[1], start[2]], signed(increments[i]), g.ink, 21, 96)
    v += increments[i]
  }
  g.line(at(0, 0), at(0, 2), navy, 4, 1, 160)
  g.label([-113, 116, 0], 'Zero', g.ink, 21, 110)
  g.label([174, 116, 0], 'Kept +0.684', g.ink, 22, 226)
  g.label(move(at(average, 2), 0, -65), 'Average ' + signed(average), g.ink, 23, 255)
}

export function signalTrial(studio: Studio, slug: string, x: number, a: number, b: number) {
  worldScene(
    studio.view,
    (g) => {
      switch (slug) {
        case 'backpropagation':
          return lossSection(g, x, b)
        case 'optimizers':
          return momentum(g, x, b)
        case 'neural-networks':
        case 'activations':
          return ramp(g, a, slug === 'neural-networks')
        case 'word-vectors':
          return book(g, x, a)
        case 'graph-networks':
          return station(g, x, a, b)
        case 'contrastive':
          return contrast(g, x, a / 100)
        case 'attention':
        case 'attention-in-context':
          return weightedMessages(g, slug === 'attention-in-context', a / (a + b), x)
      }
    },
    0.065,
    slug === 'word-vectors' ? 0.56 : slug === 'backpropagation' ? 0.72 : 0.4,
  )
}
