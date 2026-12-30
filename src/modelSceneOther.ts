import {
  type LessonScene,
  type World,
  type Vec,
  n,
  move,
  mix,
  arc,
  track,
  labels,
  grid,
  deck,
  chip,
  ring,
  outline,
  cylinder,
  tau,
  butterfly,
  wing,
  blue,
  teal,
  orange,
  ice,
  white,
  navy,
  violet,
  cyan,
} from './modelSceneKit'
const vae: LessonScene = (g, x, a, b) => {
  // Back row = two fixed draws of standard noise. The front row is
  // the same axis after multiplying the offsets by sigma. Horizontal
  // displacement from the middle is in latent-coordinate units.
  const start: Vec = [0, 63, -103],
    end: Vec = [0, -39, 105]
  for (const pos of [start, end]) {
    deck(g, pos, 600, 69)
    for (let i = -10; i <= 10; i++) {
      const p = move(pos, 27 * i, 2)
      g.line(move(p, 0, 0, -18), move(p, 0, 0, 18), i % 5 === 0 ? navy : ice, i % 5 === 0 ? 4 : 2)
    }
  }
  for (let i = -10; i <= 10; i++) {
    const p = move(start, 27 * i, 13),
      q = move(end, 27 * i * x, 13)
    if (Math.abs(i) === 10) track(g, [p, q], i < 0 ? orange : teal, 5)
    else g.line(p, q, i ? blue : navy, i ? 1.6 : 4, 0.65)
    if (i < 10) g.face([p, q, move(q, 27 * x), move(p, 27)], i < 0 ? orange : teal, 0.15)
  }
  for (const sign of [-1, 1]) {
    const col = sign < 0 ? orange : teal
    const p = move(start, 270 * sign, 16),
      q = move(end, 270 * sign * x, 16)
    g.ball(p, 13, col)
    g.ball(q, 15, x ? col : blue)
    g.label(move(p, 0, 50), 'Noise ' + (sign < 0 ? '−1' : '+1'), g.ink, 22, 155)
    if (x) g.label(move(q, sign * 56, -64), n(sign < 0 ? a : b), g.ink, 24, 87)
  }
  g.label([0, 123, -103], 'Spread × ' + n(x), g.ink, 22, 228)
  g.label([0, -144, 104], x ? 'Center · 1' : 'Both samples = 1', g.ink, 22, 245)
}
const gan: LessonScene = (g, x, a, b) => {
  const sample: Vec = [0, 54, -46]
  butterfly(g, sample, 164, 16)
  adversarialLosses(g, x, a, b, sample)
}
export function adversarialLosses(g: World, x: number, a: number, b: number, sample: Vec) {
  for (const side of [-1, 1]) {
    const cost = side < 0 ? b : a,
      color = side < 0 ? blue : teal
    const origin: Vec = [241 * side, -80, 0]
    // Analytic log loss on one generated sample. Smoothly triangulate
    // a surface along the probability axis with the same scale on both sides.
    const at = (p: number, z: number): Vec =>
      move(origin, (p - 0.5) * 260, -64 * Math.log(side < 0 ? p : 1 - p), z)
    deck(g, origin, 266, 149)
    for (let k = 0; k < 45; k++) {
      const p = 0.05 + 0.02 * k,
        q = p + 0.02
      for (let j = -3; j < 3; j++)
        g.face(
          [at(p, j * 22), at(q, j * 22), at(q, (j + 1) * 22), at(p, (j + 1) * 22)],
          color,
          0.8,
          ice,
          0.65,
        )
    }
    const marker = at(x, 0)
    g.line(at(x, -66), at(x, 66), orange, 6)
    g.ball(marker, 13, orange)
    g.label(move(marker, 0, 35), n(cost), g.ink, 23, 101)
    const near = move(sample, side * 73, 14)
    if (side < 0) arc(g, marker, near, 45, -32, color, 4)
    else arc(g, near, marker, 45, -32, color, 4)
  }
  g.label([0, 153, -46], Math.round(x * 100) + '% real', g.ink, 24, 188)
  for (const side of [-1, 1]) {
    g.label(
      [side * 241, -155, 39],
      side < 0 ? 'Generator · −ln(p)' : 'Discriminator · −ln(1 − p)',
      g.ink,
      21,
      349,
    )
  }
}
const diffusion: LessonScene = (g, x, a, b) => {
  denoisingRelief(g, x, a, b, (i, j) => {
    const pigment = wing((i - 8) / 8.5, (j - 8) / 8.5)
    // The source image now carries continuous color. Use the red channel
    // of each wing pixel as a bounded feature, leaving the background low.
    return pigment === white ? 0.06 : 0.14 + 0.5 * (parseInt(pigment.slice(1, 3), 16) / 255)
  })
}
export function denoisingRelief(
  g: World,
  x: number,
  a: number,
  b: number,
  image: (i: number, j: number) => number,
) {
  // The visual context uses a fixed noise field whose central sample
  // equals 0.5. Scale that field so the estimate at the center is x.
  const side = 17,
    half = 8,
    cell = 11
  let negative = false
  for (let stage = 0; stage < 3; stage++) {
    const center: Vec = [(stage - 1) * 259, -49, 0]
    const width = cell * side
    // Leave the zero plane translucent. Oversubtracted pixels extend below it.
    outline(g, center, width, width, navy, 3)
    for (let j = 0; j < side; j++)
      for (let i = 0; i < side; i++) {
        const focus = i === half && j === half
        const clean = focus ? 0.5 : image(i, j)
        const noise = focus ? 0.5 : 0.5 + 0.5 * Math.sin(45 * i + 18 * j + 3 * i * j)
        const noisy = 0.8 * clean + 0.6 * noise
        const estimate = 1.2 * x * noise
        const value = stage === 0 ? noisy : stage === 1 ? estimate : (noisy - estimate) / 0.8
        if (value < 0) negative = true
        const h = value * 108
        const c = move(center, (i - half) * cell, 0, (j - half) * cell)
        const color = focus
          ? orange
          : value < 0
            ? violet
            : value < 0.12
              ? ice
              : stage === 0
                ? blue
                : stage === 1
                  ? '#667fb9'
                  : value < 0.36
                    ? teal
                    : '#067b6d'
        if (Math.abs(h) > 0.01) g.box(move(c, 0, h / 2), [cell * 0.94, Math.abs(h), cell * 0.94], color)
        if (focus) {
          const p = move(c, 0, h)
          g.ball(p, 6, orange, 1, 145)
          const top = move(center, 0, 171)
          g.line(p, top, orange, 2.7, 0.98, 150)
          g.label(
            move(top, 0, 28),
            stage === 0 ? '0.7' : stage === 1 ? n(a) : String(+b.toFixed(4)),
            g.ink,
            26,
            146,
          )
        }
      }
  }
  g.label([-259, -146, 0], 'Noisy sample', g.ink, 22, 226)
  g.label([0, -146, 0], 'Noise × 0.6', g.ink, 22, 216)
  g.label([259, negative ? -197 : -146, 0], 'Clean estimate', g.ink, 22, 216)
  const selected: Vec = [-259, -49 + 0.7 * 108, 0]
  arc(g, selected, [0, -49 + a * 108, 0], 55, -31, orange, 4)
  arc(g, [0, -49 + a * 108, 0], [259, -49 + b * 108, 0], 55, -31, teal, 4, 0.5)
  g.heading(
    '(0.7 − ' + n(a) + ') ÷ 0.8 = ' + +b.toFixed(4) + (negative ? '   ·   Purple is below zero' : ''),
    g.ink,
    22,
    true,
  )
}
const gcn: LessonScene = (g, x, a) => {
  const vals = [0.1, 0.3, x],
    colors = [blue, teal, orange]
  // Every destination receives one third from each station, including itself.
  const pos = (i: number, output: boolean): Vec => [(i - 1) * 246, output ? -78 : 48, output ? 115 : -92]
  const height = 109
  for (const [i, value] of vals.entries()) {
    const p = pos(i, false)
    cylinder(g, move(p, 0, -10), 47, 10, navy)
    if (value > 0) cylinder(g, p, 40, value * height, colors[i])
    ring(g, p, 43, ice)
    g.label(move(p, 0, value * height + 35), 'ABC'[i] + ' · ' + n(value), g.ink, 22, 134)
    const out = pos(i, true)
    cylinder(g, move(out, 0, -10), 47, 10, navy)
    let total = 0
    vals.forEach((v, k) => {
      const share = v / 3
      if (share > 0) {
        cylinder(g, move(out, 0, total * height), 40, share * height, colors[k])
        ring(g, move(out, 0, (total + share) * height), 40, white, 1.5)
      }
      total += share
    })
    g.label(move(out, 0, -53), n(a), g.ink, 23, 133)
    if (value > 0) {
      for (let j = 0; j < 3; j++) {
        const end = move(pos(j, true), 0, height * a + 5)
        const active = i === Math.floor(g.phase * 3)
        if (active) track(g, [move(p, 0, 8, 40), end], colors[i], 5, 2 * g.phase)
        else g.line(move(p, 0, 8, 40), end, colors[i], 2, 0.26)
      }
    }
  }
  g.heading('Each update uses ⅓ from every station', g.ink, 21, true)
}
const gat: LessonScene = (g, x, a, b) => {
  for (const side of [-1, 1]) {
    const center: Vec = [side * 208, -83, 67]
    const w = side < 0 ? 0.5 : x
    const weights = [w, 1 - w]
    let offset = 0
    cylinder(g, move(center, 0, -11), 69, 11, navy)
    for (const [j, weight] of weights.entries()) {
      const value = j ? 0.1 : 0.9
      const source = move(center, j ? 101 : -101, 125, -139)
      const color = j ? orange : blue
      cylinder(g, source, 32, 91 * value, color)
      g.label(move(source, 0, 91 * value + 38), n(value) + ' × ' + n(weight), g.ink, 21, 151)
      if (weight > 0) {
        const amount = weight * value * 91
        cylinder(g, move(center, 0, offset), 61, amount, color)
        offset += amount
        ring(g, move(center, 0, offset), 61, white, 2)
        track(g, [source, move(center, j ? 52 : -52, offset, 0)], color, 2 + weight * 15)
      }
    }
  }
  g.label([-208, -163, 67], 'Equal · ' + n(a), g.ink, 22, 243)
  g.label([208, -163, 67], 'Weighted · ' + n(b), g.ink, 22, 243)
}
const clip: LessonScene = (g, x, a, b) => {
  const start = clipDirections(g, x)
  g.label(move(start, 0, 147), n(100 * a) + '% butterfly', g.ink, 23, 214)
  g.label(move(start, 0, 110), n(100 * b) + '% leaf', g.ink, 21, 214)
}

export function clipDirections(g: World, x: number) {
  // Parallel scores are dot products of unit vectors. A translucent
  // coordinate sphere keeps negative alignment visible as the camera turns.
  const c: Vec = [111, 7, 0],
    r = 153
  const tip = (s: number, d: number) =>
    move(c, s * r, 0.8 * r * Math.sqrt(1 - s * s), d * 0.6 * r * Math.sqrt(1 - s * s))
  for (let i = -3; i <= 3; i++) {
    const lat = (tau * i) / 16
    ring(g, move(c, 0, r * Math.sin(lat)), r * Math.cos(lat), blue, 1.4, 0.32)
  }
  for (let i = 0; i < 12; i++) {
    const lon = (tau * i) / 12
    const at = (j: number): Vec => {
      const theta = (tau * j) / 48
      return move(
        c,
        r * Math.cos(lon) * Math.cos(theta),
        r * Math.sin(theta),
        r * Math.sin(lon) * Math.cos(theta),
      )
    }
    for (let j = -12; j < 12; j++) g.line(at(j), at(j + 1), blue, 1, 0.23)
  }
  const query = move(c, r),
    match = tip(x, -1),
    other = tip(0.3, 1)
  g.line(move(c, -r), c, navy, 2, 0.57)
  g.arrow(c, query, blue, 6)
  for (const [pos, col] of [
    [match, teal],
    [other, orange],
  ] as const) {
    g.arrow(c, pos, col, 7)
    g.line(pos, [pos[0], c[1], 0], col, 2, 0.9)
    g.ball(pos, 9, col)
  }
  g.ball(c, 8, navy)
  const start: Vec = [-231, -15, 0]
  butterfly(g, start, 183, 18)
  track(g, [move(start, 92, 9), c], blue, 3)
  g.label(move(match, 33, 46), 'Butterfly · ' + n(x), g.ink, 20, 162)
  g.label(move(other, -71, 23), 'Leaf · 0.3', g.ink, 20, 134)
  g.label(move(query, 44, -34), 'Image', g.ink, 20, 98)
  g.label(move(start, 0, -99), 'Input image', g.ink, 21, 180)
  return start
}
const word2vec: LessonScene = (g, x, a, b) => {
  // A column for every sampled positive. The five negative slots belong
  // to that pair and do not have to be distinct vocabulary entries.
  const center: Vec = [0, 107, -55]
  const words = 'we shared a hot coffee after the morning walk'.split(' ')
  const options = Array.from({ length: x * 2 }, (_, i) => (i < x ? i - x : i - x + 1))
  const current = options[Math.floor(g.time * 1.8) % options.length]
  for (let k = -4; k <= 4; k++) {
    const p: Vec = [k * 82, -15, 15]
    const active = k !== 0 && Math.abs(k) <= x
    if (k === 0) {
      chip(g, center, 82, 75, orange)
      continue
    }
    const selected = k === current
    chip(g, p, 66, 62, selected ? orange : active ? blue : ice)
    g.label(move(p, 0, 41), words[k + 4], g.ink, 19, 78)
    if (active) {
      if (selected) arc(g, center, p, 33, -80, orange, 6)
      else g.line(center, p, blue, 2, 0.66)
      for (let j = 0; j < 5; j++) {
        const corner = move(p, 0, -39 - 19 * j, 23)
        g.box(corner, [53, 13, 34], selected ? violet : teal)
      }
    }
  }
  g.label(move(center, 0, 56), 'coffee', g.ink, 22, 163)
  g.label([0, -61, 23], '5 per', g.ink, 19, 80)
  g.label([0, -94, 23], 'pair', g.ink, 19, 80)
  g.heading(a + ' context pairs × 5 = ' + b + ' negative draws', g.ink, 22, true)
}
// Swap red and blue for the second view. Retain the photograph's texture,
// shadows and bright background under the same color transform in both labs.
export function augmentedWing(u: number, v: number) {
  const pigment = wing(u, v)
  return pigment === white
    ? white
    : '#' + pigment.slice(5, 7) + pigment.slice(3, 5) + pigment.slice(1, 3)
}
const simclr: LessonScene = (g, x, a, b) => {
  // A candidate is a view, not an image identity. Matching colors keep
  // the two augmented views from every other source paired visually.
  const base: Vec = [-256, -27, 0],
    positive: Vec = [-17, -27, 0]
  butterfly(g, base, 173, 16)
  const size = 13
  grid(g, positive, size, 163, (i, j) => {
    const color = augmentedWing((i - 5.2) / 7.6, (j - 6.1) / 7.6)
    return [color === white ? 5 : 13, color]
  })
  arc(g, move(base, 40, 14), move(positive, -40, 14), 96, -33, teal, 7)
  const focus = Math.floor(g.time * 2) % b
  const pigments = [blue, violet, orange, teal, navy, cyan, '#ea5196']
  const spacing = Math.min(81, 236 / (x - 1))
  for (let i = 0; i < b; i++) {
    const row = Math.floor(i / 2)
    const p: Vec = [203 + (i % 2) * 87, (0.5 * (x - 2) - row) * spacing, -31 + (i % 2) * 19]
    const col = pigments[row]
    g.box(p, [67, 23, 70], col)
    // The raised motif is the source identity, shifted in the second view.
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 4; k++) {
        if ((j + k + row) % 3 !== 0) continue
        g.box(move(p, (k - 1.5) * 13 + (i % 2 ? 4 : -4), 15, (j - 1.5) * 13), [11, 6, 11], white)
      }
    if (i === focus) arc(g, move(base, 3, 13), move(p, 0, 14), 144, 41, orange, 3)
  }
  g.label([-256, -139, 0], 'Anchor', g.ink, 22, 162)
  g.label([-17, -139, 0], a + ' paired view', g.ink, 22, 188)
  g.label([245, -159, 0], b + ' other views', g.ink, 22, 203)
  g.heading(
    'Same original → one match   ·   ' +
      (x - 1) +
      ' other ' +
      (x === 2 ? 'image' : 'images') +
      ' × 2 views',
    g.ink,
    21,
    false,
  )
}
export const otherScenes: Record<string, LessonScene> = {
  vae,
  gan,
  diffusion,
  gcn,
  gat,
  clip,
  word2vec,
  simclr,
}
