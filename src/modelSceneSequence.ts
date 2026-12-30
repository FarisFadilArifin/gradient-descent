import {
  type LessonScene,
  type Vec,
  n,
  move,
  arc,
  track,
  labels,
  grid,
  deck,
  chip,
  tank,
  mix,
  tau,
  ring,
  cylinder,
  blue,
  teal,
  orange,
  gold,
  navy,
  ice,
  violet,
  cyan,
  white,
} from './modelSceneKit'

const rnn: LessonScene = (g, x, a, b) => {
  // Every cross-section is perpendicular to the backward pass. Its area
  // measures the accumulated sensitivity, proportional to factor ** k.
  for (const m of [1.2, 0.7]) {
    const grows = m > 1
    const z = grows ? -88 : 88,
      y = grows ? 44 : -38,
      col = grows ? orange : blue
    const at = (step: number, t: number): Vec => {
      const radius = 19 * Math.sqrt(m ** step)
      return [-300 + (step * 600) / x, y + radius * Math.cos(t), z + radius * Math.sin(t)]
    }
    const current = g.phase * x
    for (let j = 0; j < x; j++) {
      const active = Math.floor(current) === j
      for (let k = 0; k < 20; k++) {
        const u = (k * tau) / 20,
          v = ((k + 1) * tau) / 20
        const wall = [at(j, u), at(j, v), at(j + 1, v), at(j + 1, u)]
        g.face(wall, col, active ? 0.99 : 0.7)
        g.face(wall, Math.cos(u) > 0 ? white : navy, 0.33 * Math.abs(Math.cos(u)))
      }
    }
    for (const t of [...Array.from({ length: x + 1 }, (_, i) => i), current]) {
      const moving = t === current
      const edge = Array.from({ length: 24 }, (_, k) => at(t, (k * tau) / 24))
      g.face(edge, moving ? white : col, moving ? 0.92 : 0.45, moving ? navy : white, moving ? 3 : 1.9)
    }
    // The marks stand at the same time coordinates on the two branches.
    const base: Vec = [0, y - 62, z]
    deck(g, base, 635, 61)
    for (let i = 0; i <= x; i++) {
      const p = move(base, -300 + (i * 600) / x, 1)
      g.line(move(p, 0, 0, -19), move(p, 0, 0, 19), i <= current ? col : navy, 4)
    }
    g.label([-247, y + 55, z], grows ? '× 1.2 per step' : '× 0.7 per step', g.ink, 21, 202)
    g.label([362, y + 34, z], String(+(grows ? b : a).toFixed(4)), g.ink, 22, 95)
  }
  g.heading('Area = gradient size after each step', g.ink, 22, true)
}
const lstm: LessonScene = (g, x, a, b) => {
  // All three states use the same height scale. The pale portion is the
  // part that will be dropped from the old cell, not new information.
  tank(g, -271, [
    [0.8 * x, blue],
    [0.8 * (1 - x), ice],
  ])
  tank(g, 0, [
    [0.8 * x, blue],
    [0.1, orange],
  ])
  tank(g, 271, [[b, teal]])
  const retention: Vec = [-133, -31, 0]
  if (x > 0) track(g, [[-213, -64 + 63 * x, 0], retention, [-56, -64 + 63 * x, 0]], blue, 2 + 9 * x)
  // A variable aperture shows which fraction can flow through.
  for (let i = 0; i < 20; i++) {
    const angle = (tau * i) / 20
    g.box(
      move(retention, 0, Math.cos(angle) * 37, Math.sin(angle) * 37),
      [19, 9, 9],
      i < Math.round(x * 20) ? blue : ice,
    )
  }
  const write: Vec = [-69, 114, -86]
  for (let i = 0; i < 4; i++) g.box(move(write, (i - 1.5) * 25), [22, 23, 34], i === 2 ? orange : ice)
  arc(g, move(write, 12), [0, -64 + a * 158, 0], 14, 0, orange, 5, 0.34)
  const raw = Math.tanh(a)
  const squeeze: Vec = [135, -27, 0]
  track(g, [[58, -42 + 54 * a, 0], move(squeeze, -27)], teal, 4)
  for (let i = 0; i < 4; i++) {
    const h = 69 * raw
    g.box(move(squeeze, 0, h * 0.5, (i - 1.5) * 15), [45, h, 13], i === 0 ? ice : teal)
  }
  track(g, [move(squeeze, 25, raw * 38), [211, -64 + b * 79, 0]], teal, 7, 0.5)
  g.label([-265, 133, 0], 'Keep ' + n(0.8 * x), g.ink, 22, 161)
  g.label(move(write, 0, 47), 'Write ¼ × 0.4', g.ink, 22, 201)
  g.label([-136, 50, 0], 'Forget × ' + n(x), g.ink, 20, 124)
  g.label([142, 91, 0], 'tanh → ' + n(raw), g.ink, 21, 155)
  g.label([143, 48, 0], 'Show × 0.75', g.ink, 20, 130)
  g.label([-271, -143, 0], 'Old · 0.8', g.ink, 22, 190)
  g.label([0, -143, 0], 'Stored · ' + n(a), g.ink, 22, 190)
  g.label([271, -143, 0], 'Shown · ' + n(b), g.ink, 22, 190)
}
const gru: LessonScene = (g, x, a, b) => {
  // Keep two signed terms visible. Trace each state to the same sum, then
  // show where it lands between the original state and the proposal.
  for (const side of [-1, 1]) {
    const kept = side > 0,
      gate = kept ? x : 1 - x
    const c: Vec = [side * 248, 4, -66]
    const col = kept ? blue : orange
    deck(g, c, 136, 108)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 5; i++) {
        const active = j * 5 + i < Math.round(20 * gate)
        const h = active ? 39 : 5
        g.box(move(c, (i - 2) * 24, h / 2, (j - 1.5) * 24), [22, h, 22], active ? col : ice)
      }
    const contribution = kept ? a : b - a
    g.label(move(c, 0, 103), (kept ? '0.8 × ' : '−0.4 × ') + n(gate), g.ink, 23, 207)
    if (gate > 0)
      arc(g, move(c, -side * 65, 39), [0, 22, 0], 27, -18, col, 3 + Math.abs(contribution) * 15)
    g.label([129 * side, 93, -50], (contribution > 0 ? '+' : '') + n(contribution), g.ink, 22, 91)
  }
  cylinder(g, [0, 1, 0], 37, 38, teal)
  ring(g, [0, 39, 0], 36, ice)
  g.line([-18, 41, 0], [18, 41, 0], white, 6, 1, 44)
  g.line([0, 41, -18], [0, 41, 18], white, 6, 1, 44)
  deck(g, [0, -71, 75], 645, 78)
  for (let i = 0; i <= 12; i++) {
    const pt: Vec = [(i - 6) * 50, -68, 75]
    g.line(
      move(pt, 0, 0, -18),
      move(pt, 0, 0, 18),
      i === 4 ? navy : i < 4 ? orange : blue,
      i % 4 === 0 ? 5 : 2,
    )
  }
  const result: Vec = [500 * b - 100, -57, 75]
  track(g, [[0, 1, 0], result], teal, 5)
  g.ball(result, 16, teal)
  g.label([-301, -122, 75], 'New −0.4', g.ink, 20, 124)
  g.label([301, -122, 75], 'Old 0.8', g.ink, 20, 124)
  g.label([-100, -115, 75], '0', g.ink, 21, 46)
  g.heading('Combined state  ' + n(b), g.ink, 24, true)
}
const wavenet: LessonScene = (g, x, a, b) => {
  for (const side of [-1, 1]) {
    const count = side < 0 ? a : b,
      color = side < 0 ? blue : teal
    const at = (j: number, i: number): Vec => [
      side * 205 + 303 * ((i + b - count) / (b - 1) - 0.5),
      114 - (126 * j) / x,
      110 * (j / x - 0.9),
    ]
    // Both stacks hear the same sampled waveform at the same scale. Grey
    // samples are too far back to influence this particular output.
    const audio: Vec = [side * 205, -72, 67]
    deck(g, audio, 333, 100)
    for (let j = 0; j < b; j++) {
      const t = j - b + 1
      const p = move(audio, 303 * (j / (b - 1) - 0.5), 1, 0)
      const sample = 32 + 17 * Math.sin(t * 1.7) + 12 * Math.sin(t * 0.8 + 0.5)
      const inside = j >= b - count
      g.box(move(p, 0, sample / 2), [Math.min(18, 274 / b), sample, 16], inside ? color : ice)
      if (inside) g.line(move(p, 0, sample), at(x, j - b + count), color, 1.8, 0.7)
    }
    for (let j = 0; j <= x; j++) {
      const width = side < 0 ? j + 1 : 2 ** j
      const gap = side < 0 ? 1 : 2 ** (x - j)
      for (let i = 0; i < width; i++) {
        const k = count - 1 - i * gap
        const c = at(j, k)
        if (j) {
          const prev = side < 0 ? Math.max(k, count - j) : count - 1 - 2 * Math.floor(i / 2) * gap
          g.line(c, at(j - 1, prev), color, 2)
          if (side < 0 && i > 0 && i < j) g.line(c, at(j - 1, k + 1), color, 2)
        }
        const active = j === x - Math.floor(g.phase * (x + 1))
        const size = Math.min(17, 281 / count)
        g.box(c, [size, active ? 17 : 10, 16], active ? orange : color)
      }
    }
  }
  g.label([-205, -151, 67], 'Adjacent · ' + a + ' samples', g.ink, 22, 326)
  g.label([205, -151, 67], 'Dilated · ' + b + ' samples', g.ink, 22, 326)
}
const transformer: LessonScene = (g, x, a, b) => {
  // Match scores become a unit-height softmax distribution. Each
  // branch has its own weighted value before the two are summed.
  const output: Vec = [251, 0, 0]
  for (const i of [0, 1]) {
    const w = i ? 1 - a : a,
      score = i ? 1 : x,
      v = i ? 6 : 2
    const col = i ? orange : blue
    const height = i ? -77 : -14
    const depth = i ? 94 : -94
    const key: Vec = [-296, height, depth]
    const split: Vec = [-95, height, depth]
    const value: Vec = [82, height, depth]
    for (const [p, h] of [
      [key, score * 35],
      [split, 140 * w],
      [value, (140 * w * v) / 6],
    ] as const) {
      cylinder(g, move(p, 0, -10), 41, 10, navy)
      cylinder(g, p, 36, Math.max(h, 1), col)
      ring(g, move(p, 0, h), 36, white, 2)
    }
    const start = move(key, 0, score * 35),
      mass = move(split, 0, 140 * w),
      component = move(value, 0, (140 * w * v) / 6)
    arc(g, start, mass, 26, 0, col, 4)
    arc(g, mass, component, 25, 0, col, 3 + 8 * w, 0.33)
    arc(g, component, move(output, 36, -64 + (158 * (i ? b : 2 * a)) / 6), 26, 0, col, 3 + 8 * w, 0.66)
    g.label(move(start, 0, 40), n(score), g.ink, 23, 113)
    g.label(move(mass, 0, 44), Math.round(100 * w) + '%', g.ink, 23, 113)
    g.label(move(component, 0, 42), '× ' + v + ' = ' + n(w * v), g.ink, 21, 142)
  }
  tank(g, 287, [
    [(2 * a) / 6, blue],
    [1 - a, orange],
  ])
  for (const [x, text] of [
    [-296, 'Match'],
    [-95, 'Softmax'],
    [82, '× Value'],
    [287, 'Sum · ' + n(b)],
  ] as const)
    g.label([x, -145, 94], text, g.ink, 22, 157)
}
const bert: LessonScene = (g, x, a, b) => {
  const words = 'the small bird landed on a green branch'.split(' ')
  const at = (i: number): Vec => [(i - 4.5) * 90, -43, 37]
  const target = move(at(x), 0, 159, -107)
  const focus = Math.floor(g.time * 2) % 7
  for (let i = 1; i <= 8; i++) {
    const p = at(i),
      before = i < x
    const idx = before ? i - 1 : i - 2
    const col = i === x ? orange : before ? blue : teal
    const active = i !== x && idx === focus
    chip(g, p, 74, 71, col)
    // Draw each possible message directly to the masked position. The
    // sweep is a reading aid, not a simulated attention distribution.
    if (i !== x)
      arc(g, move(p, 0, 22), target, 19 + Math.abs(i - x) * 3, (i - x) * 8, col, active ? 6 : 2.5, i / 8)
    else g.line(move(p, 0, 22), target, orange, 3, 0.8)
    g.label(move(p, 0, -75), i === x ? '[MASK]' : words[i - 1], g.ink, 21, 82)
  }
  g.ball(target, 18, orange)
  g.label(move(target, 0, 48), 'Target “' + words[x - 1] + '”', g.ink, 22, 191)
  g.heading(a + ' before the mask   ·   ' + b + ' after it', g.ink, 22, true)
}
const gpt: LessonScene = (g, x, a, b) => {
  const p: Vec = [-174, -35, 0]
  const step = 37,
    q = Math.floor(g.time * 2) % x
  grid(g, p, 8, 8 * step, (i, j) =>
    j >= x || i >= x
      ? [3, ice]
      : i > j
        ? [8, navy]
        : j === x - 1
          ? [58, i === q ? orange : teal]
          : [25, blue],
  )
  const src = move(p, (q - 3.5) * step, 60, (x - 4.5) * step)
  const bar: Vec = [244, 0, 0]
  for (let i = 0; i < x; i++) {
    const item = move(bar, 0, (i - (x - 1) / 2) * 28)
    g.box(item, [150, 22, 73], i === q ? orange : teal)
    // The selected key always points into the matching slot.
    if (i === q) {
      arc(g, src, move(item, -75), 53, -22, orange, 5)
      g.label(move(item, 131), 'K' + (q + 1), g.ink, 22, 51)
    }
  }
  g.label([-190, 132, -19], 'Row ' + x + ' reads K1' + (x > 1 ? ' to K' + x : ''), g.ink, 22, 251)
  g.label(move(bar, 0, 153), 'Available keys', g.ink, 22, 212)
  g.label([-186, -161, 0], b + ' allowed ' + (b === 1 ? 'pair' : 'pairs'), g.ink, 22, 244)
  g.label([241, -161, 0], a + ' readable ' + (a === 1 ? 'key' : 'keys'), g.ink, 22, 227)
}
const llama: LessonScene = (g, x, a, b) => {
  // Each paired strip holds one key and one value. Both panels use the
  // same slot width, so unused storage becomes explicit under sharing.
  for (const side of [-1, 1]) {
    const center: Vec = [side * 208, -55, 35]
    const stride = 145 / Math.max(x, 4)
    for (let group = 0; group < 2; group++) {
      const groupBase = move(center, group === 0 ? -83 : 83)
      const col = group === 0 ? blue : teal
      deck(g, groupBase, 145, 126)
      for (let j = 0; j < x; j++) {
        const focus = j === Math.floor(g.time * 2) % x
        const slot = move(groupBase, stride * (j + 0.5 - x * 0.5))
        const query = move(slot, 0, 147, -97)
        const pair = side < 0 ? slot : groupBase
        g.box(query, [stride * 0.79, 27, 53], focus ? orange : gold)
        if (side < 0 || j === 0) {
          g.box(move(pair, 0, 20, -29), [stride * 0.83, 40, 47], col)
          g.box(move(pair, 0, 20, 29), [stride * 0.83, 40, 47], violet)
        }
        const k = move(pair, 0, 41, -29)
        const v = move(pair, 0, 41, 29)
        if (focus) {
          track(g, [query, k], col, 4)
          track(g, [v, move(query, 0, 0, 24)], violet, 4, 0.36)
        } else g.line(query, k, col, 2, 0.72)
      }
    }
    g.label(move(center, 0, 224, -101), a + ' queries', g.ink, 22, 247)
    g.label(
      move(center, 0, -85),
      (side < 0 ? a + ' separate' : b + ' shared') + ' pairs',
      g.ink,
      22,
      261,
    )
  }
  g.heading('One key and one purple value per cache pair', g.ink, 21, true)
}
const moe: LessonScene = (g, x, a) => {
  const router: Vec = [-293, 8, 0],
    output: Vec = [296, 8, 0]
  chip(g, router, 80, 83, orange)
  chip(g, output, 80, 83, teal)
  // Eight separately stored expert banks. Only selected experts run,
  // and only their outputs enter the final weighted combination.
  for (let i = 0; i < 8; i++) {
    const row = i % 4,
      col = Math.floor(i / 4)
    const c: Vec = [col ? 68 : -68, 112 - row * 69, col ? -64 : 64]
    const rank = [1, 6, 2, 5, 0, 7, 3, 4].indexOf(i)
    const active = rank < x
    const highlight = Math.floor(g.phase * x) === rank
    const color = highlight ? orange : active ? blue : ice
    g.box(c, [78, 37, 65], color)
    for (let k = 0; k < 6; k++) {
      const p = move(c, (k - 2.5) * 11, 20)
      g.box(p, [8, 5, 48], active ? cyan : white)
    }
    if (active) {
      const input = move(c, -40),
        exit = move(c, 40)
      track(g, [move(router, 42), input], blue, 4, i / 8)
      track(g, [exit, move(output, -42)], teal, 4, i / 8 + 0.5)
    }
  }
  g.label(move(router, 0, 73), 'Router', g.ink, 22, 153)
  g.label(move(output, 0, 73), 'Combine', g.ink, 22, 165)
  g.label(move(router, 0, -72), x + ' of 8 active', g.ink, 21, 185)
  g.label(move(output, 0, -72), a.toLocaleString('en-US') + ' weights', g.ink, 21, 185)
}
const mamba: LessonScene = (g, x, a, b) => {
  // Each cross-section is a unit disc. The surviving *area* is exp(-t),
  // so its radius shrinks as exp(-t/2).
  const at = (t: number, k: number, r = Math.exp(-t * 0.5)): Vec => [
    -331 + 84 * t,
    1 + 105 * r * Math.cos((k * tau) / 32),
    105 * r * Math.sin((k * tau) / 32),
  ]
  for (let j = 0; j < 50; j++) {
    const t = j / 10
    for (let k = 0; k < 32; k += 2) {
      const face = [at(t, k), at(t, k + 2), at(t + 0.1, k + 2), at(t + 0.1, k)]
      g.face(face, t < x ? blue : ice, t < x ? 0.71 : 0.26, k % 4 === 0 ? ice : undefined, 0.58)
    }
  }
  for (let j = 0; j <= 5; j++) {
    const p = at(j, 16, 1)
    g.line(p, move(p, 0, -10), navy, 3)
    g.label(move(p, 0, -32), String(j), g.ink, 18, 40)
  }
  const now = g.phase * 5
  for (let k = 0; k < 32; k++) {
    g.line(at(now, k), at(now, k + 1), cyan, 2.5)
    g.line(at(x, k, 1), at(x, k + 1, 1), orange, 2.7)
    g.line(at(x, k), at(x, k + 1), blue, 4)
    if (k % 4 === 0) g.line(at(x, k), at(x, k, 1), orange, 1.7, 0.75)
  }
  const section = Array.from({ length: 32 }, (_, k) => at(x, k))
  g.face(section, blue, 0.85)
  tank(g, 271, [
    [a, blue],
    [b, orange],
  ])
  arc(g, at(x, 0), [215, -64 + a * 158, 0], 61, -19, blue, 4)
  g.label([-151, 169, 0], 'Step Δ = ' + n(x), g.ink, 23, 188)
  g.label([270, 141, 0], 'Mix weights', g.ink, 22, 203)
  g.label([270, -133, 0], 'Old ' + n(a) + ' · Input ' + n(b), g.ink, 22, 252)
  g.heading('Blue area = remaining weight on the old state', g.ink, 22, true)
}
export const sequenceScenes: Record<string, LessonScene> = {
  rnn,
  lstm,
  gru,
  wavenet,
  transformer,
  bert,
  gpt,
  llama,
  moe,
  mamba,
}
