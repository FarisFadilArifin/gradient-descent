import type { Guide } from './guideSpec'
import type { Vec, World } from './world'

const blue = '#195bff',
  cyan = '#35bdfa',
  teal = '#00aa94',
  amber = '#fa8736'
const fmt = (n: number) => Number(n.toPrecision(4)).toString()
const center = (x: number, r: number, a: number): Vec => [x, r * Math.cos(a), r * Math.sin(a)]
// A band around the axis of the backward pass. Only the coloured core carries
// magnitude. The metal rims stay the same size at each recurrent step.
function band(g: World, x: number, end: number, r: number, color: string, alpha: number) {
  const arc = Math.PI / 12
  for (let j = 0; j < 24; j++) {
    const a = j * arc,
      b = a + arc
    g.face(
      [center(x, r, a), center(end, r, a), center(end, r, b), center(x, r, b)],
      color,
      alpha * (0.67 + 0.3 * Math.cos(a)),
      color,
      0.35,
    )
  }
}
function chain(g: World, n: number, gain: number, words = false) {
  const peak = Math.max(1, gain ** n)
  const x = (i: number) => 354 - (708 * i) / n
  const radius = (i: number) => (73 * gain ** i) / peak
  const color = gain > 1 ? amber : blue
  const light = g.phase * n
  for (let i = 0; i <= n; i++) {
    const cx = x(i)
    const active = Math.abs(light - i) < 0.52
    const ring = active ? teal : g.dark ? '#708bba' : '#4874b7'
    if (i < n) {
      const r = radius(i)
      band(g, cx, x(i + 1), r, color, 0.84)
      if (i <= light && light < i + 1) {
        const p = x(light)
        band(g, p, p - 6, r + 1, '#83ebff', 1)
        g.ball([p, 0, 0], Math.min(12, 2 + r / 3), cyan)
      }
    }
    band(g, cx - 5, cx + 5, 82, ring, 0.53)
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6
      g.line(center(cx, 82, a), center(cx, 82, a + Math.PI / 6), ring, 3)
    }
    if (i === n) band(g, cx, cx - 35, radius(n), color, 1)
    if (words || i === 0 || i === n || i === Math.floor(n / 2)) {
      const name = words
        ? ['movie', 'this', 'liked', 'never'][i]
        : i === n
          ? 'Early'
          : i === 0
            ? 'Last'
            : i + ' back'
      g.label([cx, -127, 0], name, g.ink, 24, 158)
      g.label([cx, 125, 0], fmt(gain ** i), g.ink, 25, 163)
    }
  }
  g.heading('←   Gradient moving backward', g.ink, 23, false)
  g.heading('Each step  × ' + gain, g.ink, 22, true)
}
function saturation(g: World, x: number) {
  const pos = (v: number): Vec => [v * 77, Math.tanh(v) * 116, 0]
  g.box([0, -151, 0], [730, 8, 140], '#a0beee', 0.4)
  g.arrow([-365, 0, 0], [365, 0, 0], '#8299bb', 2)
  g.arrow([0, -142, 0], [0, 155, 0], '#8299bb', 2)
  for (let j = -45; j < 45; j++) {
    const p = pos(j / 10),
      q = pos((j + 1) / 10)
    g.face([p, q, [q[0], q[1], -37], [p[0], p[1], -37]], cyan, 0.75)
    g.line(p, q, blue, 6)
  }
  const [cx, y] = pos(x),
    slope = 1 - Math.tanh(x) ** 2
  const tangent = (u: number): Vec => [cx + u * 77, y + slope * u * 116, 5]
  g.line(tangent(-0.85), tangent(0.85), amber, 6)
  g.line([cx, -145, 0], [cx, y, 0], teal, 2)
  g.ball(tangent(0.8 * Math.sin(Math.PI * 2 * g.phase)), 7, amber)
  g.ball([cx, y, 8], 12, teal)
  g.label([-249, 103, 0], 'tanh', g.ink, 24)
  g.label([268, -87, 0], 'Input ' + x, g.ink, 24)
  g.heading('Local slope  × ' + fmt(slope), g.ink, 25, false)
  g.heading('Orange line = slope at this input', g.ink, 21, true)
}
function residual(g: World, s: number) {
  const join: Vec = [-225, 0, 0],
    split: Vec = [225, 0, 0]
  for (const dir of [1, -1]) {
    const value = dir === 1 ? 1 : s,
      c = dir === 1 ? blue : amber
    const path = (t: number): Vec => [
      225 - 450 * t,
      dir * 110 * Math.sin(Math.PI * t),
      dir * 50 * Math.sin(Math.PI * t),
    ]
    for (let i = 0; i < 32; i++)
      g.line(path(i / 32), path((i + 1) / 32), c, 4 + Math.abs(value) * 9, 0.82)
    if (value !== 0) g.ball(path(g.phase), 7 + Math.abs(value) * 8, c)
  }
  g.arrow([365, 0, 0], split, blue, 7)
  // When the two contributions cancel, no gradient leaves the junction.
  if (s === -1) {
    g.line([-250, -14, 0], [-250, 14, 0], amber, 6)
  } else {
    g.arrow(join, [-365, 0, 0], teal, 3 + 9 * (1 + s))
    g.ball([-225 - 140 * g.phase, 0, 0], 8 * (1 + s), teal)
  }
  for (const p of [join, split]) g.ball(p, 17, teal)
  g.label([0, 165, 35], 'Shortcut   +1', g.ink, 25, 310)
  g.label([0, -165, -35], 'Branch   ' + (s > 0 ? '+' : '') + s, g.ink, 25, 310)
  g.label([313, 64, 0], 'Start  1', g.ink, 24, 185)
  g.label([-312, 64, 0], 'Sum  ' + fmt(1 + s), g.ink, 24, 185)
}
const view: [number, number] = [0.31, 0.2]
export const gradientWalk: Guide = {
  intro:
    'A review says “I never liked this movie.” Your model calls it positive. Can the mistake at the end teach it to pay attention to “never”?',
  steps: [
    {
      tab: 'Situation',
      title: 'Follow the mistake back to “never”',
      view,
      note: 'Start at “movie” with a gradient of 1. This measures how sensitive the loss is to the last hidden state. Each ring is one step back in time. Here each step passes half the signal to the previous word.',
      draw: (g) => chain(g, 3, 0.5, true),
    },
    {
      tab: 'Shrink',
      title: 'What reaches a word farther back?',
      view,
      control: ['Steps back', 1, 12, 1, 8],
      note: (n) =>
        'Each step halves the gradient. After ' +
        (n === 1 ? 'one step' : n + ' steps') +
        ' it falls from 1 to ' +
        fmt(0.5 ** n) +
        '. ' +
        (n < 5
          ? 'Try eight steps.'
          : 'This is a vanishing gradient. The early clue has little influence on this loss along this path.'),
      draw: (g, n) => chain(g, n, 0.5),
    },
    {
      tab: 'Grow',
      title: 'What if each step doubles the signal?',
      view,
      control: ['Steps back', 1, 12, 1, 8],
      note: (n) =>
        'The same trip now gives 2 raised to ' +
        n +
        ' = ' +
        2 ** n +
        '. The view rescales to fit the largest value. An exploding gradient can make a single update far too large. Clipping limits that risk.',
      draw: (g, n) => chain(g, n, 2),
    },
    {
      tab: 'Slope',
      title: 'Where does the multiplier come from?',
      view: [0.12, 0.2],
      control: ['Input to tanh', -4, 4, 0.25, 3],
      note: (x) =>
        'A neuron uses tanh to squeeze a number between −1 and 1. At ' +
        x +
        ' its slope is ' +
        fmt(1 - Math.tanh(x) ** 2) +
        '. ' +
        (Math.abs(x) < 1
          ? 'Near zero the curve is steep. Try moving out to 3.'
          : 'On a flat end the output barely changes. This is saturation. Move toward zero to recover sensitivity.'),
      draw: saturation,
    },
    {
      tab: 'Shortcut',
      title: 'Can a gradient take a shorter route?',
      view: [0.2, 0.32],
      control: ['Branch slope', -1, 1, 0.1, 0.2],
      note: (s) =>
        'In a residual block the input travels through a shortcut and a learned branch. Backward, their contributions add. ' +
        (s === -1
          ? 'The two cancel exactly. A shortcut cannot guarantee a strong gradient.'
          : s === 0
            ? 'The branch contributes nothing, yet the full signal gets through.'
            : 'Here the sum is ' + fmt(1 + s) + '. Try 0, then −1.'),
      draw: residual,
    },
  ],
  recall: [
    [
      'Each step keeps half the gradient. What reaches a state four steps back from 1?',
      '1/16',
      '1/8',
      'Multiply four factors of ½. Even a small reduction repeats at every step.',
    ],
    [
      'A residual branch has slope −1. What is the combined slope before any further activation?',
      '0',
      '1',
      'The identity path contributes +1. The branch contributes −1. They cancel.',
    ],
    [
      'A gradient shrank from 1 to 0.0001. Will clipping its norm at 1 bring it back?',
      'No, it is already below the limit',
      'Yes, it grows to 1',
      'Clipping scales down oversized gradients. It leaves small gradients alone.',
    ],
  ],
}
