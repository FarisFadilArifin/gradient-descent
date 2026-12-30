import { signalTrial } from './practiceGeometry'
import type { Studio } from './sceneKit'
import { worldScene } from './world'
import {
  type World,
  type Vec,
  blue,
  teal,
  orange,
  white,
  cyan,
  navy,
  gray,
  ice,
  deck,
  track,
  arc,
  dot,
  note,
  num,
  sign,
  mix,
  move,
  tau,
  band,
  ring,
  wheel,
  span,
  cylinder,
} from './practiceKit'
import { tank } from './modelSceneKit'

function patch(g: World, x: number, a: number, b: number) {
  const scan = Math.floor(3 * g.phase)
  for (let k = 0; k < 2; k++) {
    const cx = k === 0 ? -302 : -42
    deck(g, [cx, -30, 0], 180, 180)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++) {
        const value = k === 1 ? i - 1 : i === 0 ? Math.max(-x, 0) : i === 2 ? Math.max(x, 0) : 0
        const c =
          k === 1 ? [teal, ice, blue][i] : ['#183350', '#4e7196', '#87a3c0', '#bfd7e7', white][value]
        const h = 8 + (k ? 0 : value * 4) + (scan === j ? 12 : 0)
        const p: Vec = [cx + (i - 1) * 60, -30 + h, (j - 1) * 60]
        g.box(move(p, 0, -h / 2), [57, h, 57], c)
        g.label(p, k ? sign(value) : num(value), g.ink, 20, 45)
      }
    note(g, cx, k ? 'Weights' : 'Brightness', true, 224)
    note(g, cx, k ? 'Right − left' : '3 equal rows', false, 224)
  }
  for (let i = 0; i < 3; i++) {
    const p: Vec = [150, 57 - i * 55, 0]
    g.label(p, sign(x), g.ink, 22, 80)
    g.line([52, -13, (i - 1) * 60], move(p, -26), i === scan ? orange : gray, i === scan ? 4 : 2)
    arc(g, move(p, 25), [298, 0, 0], 18, 0, i === scan ? orange : gray, i === scan ? 5 : 2)
  }
  note(g, 312, 'Sum ' + sign(a), true, 200)
  deck(g, [337, -60, 0], 100, 100)
  if (b) g.box([337, -60 + 5 * b, 0], [65, b * 10, 65], a > 0 ? blue : teal)
  note(g, 318, 'Strength ' + num(b), false, 210)
}

function memory(g: World, x: number, a: number, b: number, lstm: boolean) {
  const v = lstm ? Math.tanh(a) : a * x
  tank(
    g,
    -305,
    lstm
      ? [
          [0.68, blue],
          [0.1, teal],
        ]
      : [[a, blue]],
    132,
  )
  tank(g, 315, [[b, teal]], 132)
  // In an LSTM tanh comes before the output gate. This RNN example puts
  // the recurrent multiplier before tanh. Carry the intermediate explicitly.
  const left = lstm ? -99 : 90,
    right = lstm ? 90 : -99
  const bend = (t: number): Vec => [left + 131 * (t - 0.5), -43 + 108 * Math.tanh(t), 0]
  deck(g, [left, -46, 0], 148, 70)
  band(g, bend, blue, 46, 32, false)
  dot(g, bend(lstm ? a : v), orange)
  const gate = right
  deck(g, [gate, -48, 0], 120, 80)
  for (const q of [-1, 1]) {
    const shift = (1 + x) * 24
    g.box([gate, q * shift, 0], [20, 48, 75], x ? teal : orange)
  }
  const pts: Vec[] = [
    [-239, -64 + a * 132, 0],
    [-168, -4, 0],
    [-25, 0, 0],
    [23, 0, 0],
    [165, 0, 0],
    [248, -64 + b * 132, 0],
  ]
  const before = pts.slice(0, lstm ? 4 : 2),
    after = pts.slice(lstm ? 3 : 1)
  track(g, before, blue, 5)
  if (x > 0) track(g, after, teal, 2 + x * 6)
  note(g, -305, lstm ? 'Stored' : 'Rush', false, 175)
  note(g, 315, lstm ? 'Visible' : 'Quiet hour', false, 182)
  note(g, left, 'tanh', true, 142)
  note(g, right, '× ' + num(x), true, 162)
  note(g, 0, 'After step 1 · ' + num(v), false, 290)
  note(g, -305, num(a), true, 156)
  note(g, 315, num(b), true, 156)
}
function waveform(g: World, x: number, a: number, b: number) {
  const samples = [0, 0.1, 0.2, 0.6, 0.3, 0]
  const base = (i: number): Vec => [i * 128 - 320, -56, 0]
  const at = (i: number) => move(base(i), 0, 201 * samples[i])
  deck(g, [0, -58, 0], 758, 110)
  for (let i = 0; i < 6; i++) {
    const c = i === x - 1 ? blue : i === x + 1 ? teal : gray
    if (i) g.line(at(i - 1), at(i), navy, 4)
    if (i >= x - 1 && i <= x + 1) {
      g.box(move(base(i), 0, 4), [118, 7, 106], i === x ? ice : c)
      note(g, base(i)[0], sign(i - x), false, 92)
    }
    g.line(base(i), at(i), c, 7)
    dot(g, at(i), c, 10)
    g.label(move(at(i), 0, 28), num(samples[i]), g.ink, 19, 62)
  }
  const start = move(at(x - 1), 0, 0, -19),
    end = move(at(x + 1), 0, 0, -19)
  const elbow: Vec = [end[0], start[1], start[2]]
  g.line(start, elbow, blue, 3)
  g.arrow(elbow, end, b > a ? teal : orange, 5)
  dot(g, mix(elbow, end, g.phase), b > a ? teal : orange)
  note(g, -265, 'Last − first = ' + sign(b - a), true, 317)
  note(g, 260, 'Weights below', true, 235)
}
function copy(g: World, x: number, a: number, b: number) {
  for (const [i, v] of [4, x].entries()) {
    const c = i ? teal : blue
    const p = -345 + i * 154,
      q = 191 + i * 154
    tank(g, p, [[v / 10, c]], 129)
    tank(g, q, [[a / 10, c]], 129)
    ring(g, [q, -64 + 12.9 * v, 0], 65, orange, 4)
    arc(g, [p + 50, 0, 0], [-54, 0, 0], i ? -33 : 48, i ? 64 : -75, c, 5)
    arc(g, [54, 0, 0], [q - 50, 0, 0], i ? 48 : -33, i ? -75 : 64, c, 5)
    note(g, p, num(v), true, 100)
    note(g, q, num(a), true, 100)
  }
  cylinder(g, [0, -36, 0], 58, 72, navy)
  g.label([0, 0, 61], num(a), g.ink, 24, 109)
  note(g, 0, 'Average', true, 164)
  note(g, -268, 'Sensors', false, 214)
  note(g, 268, 'Orange = original', false, 238)
  note(g, 0, 'MSE ' + num(b), false, 190)
}
function density(g: World, x: number, a: number, b: number) {
  const curve = (t: number): Vec => [
    -392 + 404 * t,
    -57 + 122 * Math.exp(-0.5 * ((t - 0.5) * 4.6) ** 2),
    0,
  ]
  const at = curve(0.5 + x / 4.6)
  deck(g, [-190, -58, 0], 415, 100)
  band(g, curve, blue, 64)
  g.line(at, [at[0], -57, 0], orange, 4)
  dot(g, at)
  arc(g, [20, -17, 0], [119, -17, 0], 24, 5, teal, 5)
  const wave = (t: number): Vec => [
    125 + 278 * t,
    68 * b * Math.sin(t * tau * 3) * Math.sin(t * Math.PI),
    0,
  ]
  g.line(wave(0), wave(1), gray, 2)
  band(g, wave, teal, 30, 80)
  note(g, -193, 'Center 1 · spread 0.5', true, 325)
  note(g, -193, 'Draw ' + sign(x) + ' → ' + num(a), false, 305)
  note(g, 259, 'Decode × 0.5', true)
  note(g, 259, 'Loudness ' + num(b), false)
}
function restore(g: World, x: number, b: number) {
  // The selected window is the only noisy pixel. Grey levels have a
  // constant scale across the three images.
  for (const [i, val] of [0.8, 0.94, b].entries()) {
    const u = (i - 1) * 295
    deck(g, [u, -27, 0], 170, 170)
    for (let j = 0; j < 10; j++)
      for (let k = 0; k < 10; k++) {
        const target = k === 5 && j === 4
        const c = target
          ? 'hsl(211 22% ' + val * 100 + '%)'
          : j > 7
            ? navy
            : j < 4 - Math.abs(k - 5) * 0.72
              ? ice
              : j < 5
                ? blue
                : j === 4 || j === 6
                  ? navy
                  : gray
        const h = target ? val * 83 : 7
        g.box([u + (k - 4.5) * 17, -27 + h / 2, (j - 4.5) * 17], [16.8, h, 16.8], c)
        if (target) ring(g, [u + 8.5, h - 26, -8.5], 11, orange, 3)
      }
    note(g, u, ['Original', 'Noisy pixel', 'Restored'][i] + ' ' + num(val), true, 262)
  }
  arc(g, [-201, -13, 0], [-95, -13, 0], 26, 0, blue)
  arc(g, [95, -13, 0], [201, -13, 0], 26, 0, teal)
  note(g, 0, 'Subtract ' + num(0.6 * x) + ' then divide by 0.8', false, 576)
}
function fork(g: World, x: number, a: number, b: number) {
  const p: Vec = [0, -32, 44]
  for (const [i, value] of [a, b].entries()) {
    const u = i ? 287 : -287,
      c = i ? teal : blue
    const q: Vec = [u, 0, -38]
    const w = value * 1.05
    g.face(
      [move(p, 0, 0, -w / 2), move(p, 0, 0, w / 2), move(q, 0, 0, w / 2), move(q, 0, 0, -w / 2)],
      c,
      0.95,
      ice,
      1,
    )
    for (let j = 0; j < 5; j++) g.ball(move(mix(p, q, (g.phase + j / 5) % 1), 0, 5), 5, white, 1, 14)
    wheel(g, [u, 5, -18], value / 100, 68, c, ice)
    note(g, u, (i ? 'Right ' : 'Left ') + num(value) + '%', false, 215)
  }
  g.box(move(p, 0, 16), [62, 54, 52], navy)
  for (const i of [-1, 1]) g.ball(move(p, i * 13, 22, 27), 6, cyan)
  note(g, 0, 'Reward − 1 = ' + sign(x - 1), true, 335)
}
function skip(g: World, x: number, a: number, b: number) {
  const p: Vec = [-289, 0, 0],
    q: Vec = [228, 0, 0]
  tank(g, -341, [[a / 1.6, blue]], 133)
  tank(
    g,
    287,
    [
      [a / 1.6, blue],
      [(b - a) / 1.6, teal],
    ],
    133,
  )
  arc(g, p, q, 57, -94, blue, 9)
  const u: Vec = [-41, -37, 41]
  if (x) {
    arc(g, p, u, -8, 23, teal, 4 + 6 * x)
    arc(g, u, q, -8, 23, teal, 4 + 6 * x)
  } else g.line(p, q, gray, 2)
  g.box(u, [100, 52, 71], x ? teal : gray)
  g.label(move(u, 0, 0, 40), '× ' + num(x), g.ink, 22, 103)
  note(g, -35, 'Shortcut ' + num(a), true, 262)
  note(g, -35, 'Message ' + sign(b - a), false, 300)
  note(g, -334, 'Felt', false, 124)
  note(g, 292, 'Sum ' + num(b), false, 191)
}
function results(g: World, x: number) {
  for (const [i, name] of ['30 days', 'Promotion', 'Sealed only'].entries()) {
    const cx = (i - 1) * 273,
      on = i < x,
      c = on ? (i === 1 ? orange : teal) : gray
    const p: Vec = [cx, on ? 6 : -34, 0]
    for (let j = 0; j < 4; j++) {
      const q = move(p, -j * 6, -j * 8, -j * 5)
      g.box(q, [168, 8, 149], j === 0 ? ice : navy)
    }
    for (let j = 0; j < 5; j++) g.box(move(p, -9, 7, -41 + j * 16), [128 - j * 11, 4, 7], c)
    g.box(move(p, -72, 8, -24), [15, 7, 106], c)
    if (i === x - 1)
      g.line(move(p, -80, 12, 126 * g.phase - 64), move(p, 80, 12, 126 * g.phase - 64), teal, 6)
    note(g, cx, on ? name : 'Unread', true)
    note(
      g,
      cx,
      on ? (i === 1 ? 'No rule' : i === 0 ? 'Deadline' : 'Condition') : 'Result ' + (i + 1),
      false,
    )
  }
}
export function drawNetwork(studio: Studio, slug: string, x: number, a: number, b: number) {
  const scenes: Record<string, (g: World) => void> = {
    convolution: (g) => patch(g, x, a, b),
    recurrent: (g) => memory(g, x, a, b, false),
    lstm: (g) => memory(g, x, a, b, true),
    'audio-convolution': (g) => waveform(g, x, a, b),
    autoencoders: (g) => copy(g, x, a, b),
    variational: (g) => density(g, x, a, b),
    diffusion: (g) => restore(g, x, b),
    'policy-gradient': (g) => fork(g, x, a, b),
    transformers: (g) => skip(g, x, a, b),
    retrieval: (g) => results(g, x),
  }
  const draw = scenes[slug]
  if (!draw) return signalTrial(studio, slug, x, a, b)
  worldScene(
    studio.view,
    draw,
    0.045,
    slug === 'convolution'
      ? 0.8
      : slug === 'retrieval' || slug === 'diffusion' || slug === 'policy-gradient'
        ? 0.74
        : 0.36,
  )
}
