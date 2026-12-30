import { type Studio, type Scenes, blue, teal, slate, gold, num, mix } from './sceneKit'
import { opening, platform, disc, arc, type Vec, type World } from './openingKit'
function graph(g: Studio) {
  const { s, n } = g,
    mean = (n + 4) / 2,
    next = (2 + mean) / 2
  opening(
    g,
    [
      'A starts at 2',
      'The neighbors send two readings',
      'Average B and C',
      'Give A half the final weight',
    ][s],
    [
      'Only B and C are neighbors.',
      'The same pair arrives in either order.',
      '(' + n + ' + 4) ÷ 2 = ' + num(mean),
      '½ × 2 + ¼ × ' + n + ' + ¼ × 4 = ' + num(next, 3),
    ][s],
    (w) => graphUpdate(w, n, s, g.reveal),
    0.09,
    0.35,
  )
}

export function graphUpdate(w: World, n: number, s: number, progress: number) {
  const mean = (n + 4) / 2,
    next = (2 + mean) / 2
  // A pedestal of five units per passenger keeps the input, pooled value
  // and new reading on one scale. Edges follow the moving node centers.
  const a: Vec = [-309, -10, 0],
    b: Vec = [-60, 45 + 5 * n, -105],
    c: Vec = [-60, -55, 105],
    pool: Vec = [94, -25 + 5 * mean, 0],
    out: Vec = [303, -25 + 5 * next, 0]
  const node = (p: Vec, label: string, v: number, color: string) => {
    const [x, y, z] = p
    if (v > 0) disc(w, [x, y - 22 - 5 * v, z], 47, 5 * v, color)
    w.ball(p, 30, color)
    w.label([x, y + 55, z], label, w.ink, 20, 145)
    w.label([x, y - 54 - 5 * v, z], num(v, 3), w.ink, 22, 127)
  }
  for (const p of [b, c]) w.line(a, p, slate, 3, 0.62)
  node(a, 'A', 2, blue)
  node(b, 'B', n, teal)
  node(c, 'C', 4, teal)
  if (!s) w.ball(a, 39 + 5 * w.phase, blue, 0.45)
  if (s > 0) for (const p of [b, c]) arc(w, p, pool, progress, teal, 6)
  if (s >= 2) node(pool, 'Mean', mean, teal)
  if (s === 3) {
    // The self message bypasses neighbor averaging.
    arc(w, a, out, progress, blue, 148)
    arc(w, pool, out, progress, teal, 12)
    node(out, 'New A', next, blue)
  }
}
function embedding(g: Studio) {
  const { s, n } = g,
    p = 1 / (1 + Math.exp(1 - n))
  opening(
    g,
    [
      'Query · ocean',
      'Project the book onto the query',
      'Compare two book scores',
      'Penalize a low match probability',
    ][s],
    [
      'The unit arrow gives the direction of the search.',
      'Dot product with [1, 0] = ' + n,
      'Softmax gives the relevant book ' + num(100 * p, 1) + '%',
      'Loss = −ln(' + num(p, 4) + ') ≈ ' + num(Math.log1p(Math.exp(1 - n)), 3),
    ][s],
    (w) => {
      const x = (v: number) => -139 + 88 * v
      const origin: Vec = [x(0), -5, 0]
      platform(w, -7, -21, 0, 724, 290)
      for (let j = -2; j <= 5; j++) {
        w.line([x(j), -17, -140], [x(j), -17, 140], slate, 1)
        w.label([x(j), -49, 153], String(j), w.ink, 19, 70)
      }
      w.line([x(-2.5), -5, 0], [x(5.5), -5, 0], slate, 3)
      const doc = (score: number, z: number, color: string, title: string) => {
        const target: Vec = [x(score), -5, z]
        const foot: Vec = [x(score), -5, 0]
        w.arrow(origin, target, color, 4)
        w.line(target, foot, color, 3, 0.82)
        w.ball(foot, 9, color)
        w.box([target[0], 13, z], [67, 11, 68], color)
        w.box([target[0], 25, z], [59, 12, 65], '#cbd7ed')
        w.box([target[0], 35, z], [67, 6, 68], color)
        w.label([target[0], 67, z], title, w.ink, 20, 196)
      }
      if (s >= 1) doc(n, -88, blue, 'Relevant · ' + n)
      if (s >= 2) doc(1, 88, gold, 'Other · 1')
      w.arrow(origin, [x(1), -5, 0], teal, 6)
      w.ball([x(g.reveal * (s ? n : 1)), -1, 0], 9, s ? blue : teal, 1, 5)
      w.label([x(-0.5), 27, 47], 'Ocean →', g.green, 20, 126)
    },
    -0.12,
    0.63,
  )
}
function drawSample(g: Studio) {
  const { s, n } = g,
    z = 1 + 0.5 * n
  opening(
    g,
    [
      'One encoded sound · mean 1, spread 0.5',
      'Pick a standard normal draw',
      'Shift and scale that same draw',
      'Decode the sample',
    ][s],
    [
      'The two curves use the same horizontal scale.',
      'Noise ε = ' + n,
      'z = 1 + 0.5 × ' + n + ' = ' + num(z),
      'Signed amplitude = 0.5 × ' + num(z) + ' = ' + num(z / 2, 3),
    ][s],
    (w) => {
      const x = (v: number) => v * 87 - 47
      const v = (i: number, e: number): Vec => [
        x(i ? 1 + 0.5 * e : e),
        -80 + (i ? 160 : 80) * Math.exp(-0.5 * e * e),
        i ? 104 : -127,
      ]
      for (let i = 0; i < 2; i++) {
        const color = i ? blue : slate
        platform(w, -47, -82, i ? 104 : -127, 620, 43)
        for (let j = -42; j < 42; j++) {
          const a = v(i, j / 12),
            b = v(i, (j + 1) / 12)
          w.face([[a[0], -80, a[2]], a, b, [b[0], -80, b[2]]], color, 0.52, color, 0.55)
          w.line(a, b, color, 3)
        }
        w.label([290, -14, i ? 104 : -127], i ? 'Code z' : 'Noise ε', w.ink, 22)
        const mark = s === 0 ? 0 : s === 1 ? n * g.reveal : n
        if (s || i) {
          const p = v(i, mark)
          if (!i || s !== 1) {
            w.line([p[0], -80, p[2]], p, gold, 4)
            w.ball(p, 9, gold)
            w.label([p[0], p[1] + 28, p[2]], num(i ? 1 + 0.5 * mark : mark), w.ink, 21)
          }
        }
      }
      if (s >= 2) arc(w, v(0, n), v(1, n), g.reveal, gold, 46)
      if (s === 3) {
        const wave = (u: number): Vec => [150 + 235 * u, 78 + z * 20 * Math.sin(4 * Math.PI * u), -68]
        for (let j = 0; j < 64; j++) w.line(wave(j / 64), wave((j + 1) / 64), teal, 4)
        w.ball(wave(g.reveal), 7, teal)
      }
      if (!s) w.ball(v(1, 6 * g.reveal - 3), 7, teal)
    },
    -0.21,
    0.45,
  )
}
export const networkScenes: Scenes = {
  'graph-networks': graph,
  'word-vectors': embedding,
  variational: drawSample,
}
