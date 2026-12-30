import type { Studio } from './sceneKit'
import { worldScene, type World, type Vec } from './world'
import { arc, blue, teal, cyan, orange, ice, white, tau, move, deck, n } from './modelSceneKit'

// A plane is one feature map. Slipping the layers sideways in this
// exploded view lets the same pixel show through every channel.
function plane(g: World, o: Vec, c: string, w = 135, thickness = 6) {
  g.box(move(o, 0, -thickness / 2), [w, thickness, w], c)
  const h = w * 0.5
  for (let i = -3; i <= 3; i++) {
    const u = (w * i) / 8
    g.line(move(o, u, 1, -h), move(o, u, 1, h), ice, 1, 0.55)
    g.line(move(o, -h, 1, u), move(o, h, 1, u), ice, 1, 0.55)
  }
}
function stack(g: World, x: number, layers: number, skip: number) {
  if (!layers) return
  const at = (j: number): Vec => [x + 6 * (j - (layers - 1) / 2), -43 + j * 10, 0]
  for (let i = 0; i < layers; i++) {
    const p = at(i)
    plane(g, p, i < layers - skip ? blue : teal, 125)
    g.line(move(p, -61, 2, 61), move(p, 61, 2, 61), white, 2)
  }
  // The orange sample picks out one fixed (row, column) in each map.
  for (let j = 0; j < layers; j++) {
    const p = move(at(j), -15, 1, 16)
    if (j) g.line(move(at(j - 1), -15, 1, 16), p, orange, 5, 1, 180)
    g.ball(p, 4, orange, 1, 181)
  }
  const p = move(at(layers - 1), -15, 1, 16)
  g.box(move(p, 0, 3), [14, 6, 14], orange)
  g.ball(move(p, 0, 5), 5, white, 1, 182)
}
function concatenate(g: World, x: number) {
  stack(g, -311, 8, 0)
  stack(g, -54, x, x)
  stack(g, 289, 8 + x, x)
  arc(g, [-220, 27, -22], [197, 27, -22], 30, -37, blue, 6)
  if (x) arc(g, [28, -38, 18], [196, -19, 20], 13, 0, teal, 6)
  else g.line([-128, -44, 0], [20, -44, 0], ice, 4)
  g.label([-311, 90, 0], '8 enlarged', g.ink, 22, 212)
  g.label([-52, 126, 0], x + ' saved', g.ink, 22, 227)
  g.label([289, 123, 0], 8 + x + ' per pixel', g.ink, 22, 219)
  g.label([-300, -107, 0], '32 × 32', g.ink, 21)
  g.label([-60, -107, 0], x ? '32 × 32' : 'Skip off', g.ink, 21)
  g.label([285, -107, 0], 8 + x + ' × 32 × 32', g.ink, 21)
}

function pool(g: World, x: number, a: number) {
  const at = (i: number): Vec => [-350 + i * 51, -36 + i * 6, 0]
  for (let i = 0; i < 8; i++) {
    const p = at(i),
      c = i === 7 ? teal : blue
    plane(g, p, c, 96, 7)
    const v = i === 7 ? x : 2
    g.box(move(p, 0, v * 5, 0), [24, v * 10, 24], orange)
    g.label(move(p, 0, -68), String(v), g.ink, 21, 52)
  }
  g.label([-216, 97, 0], 'Same pixel in 8 maps', g.ink, 21, 340)
  for (const j of [0, 1]) {
    const p: Vec = [j ? 328 : 122, -41, 0],
      v = j ? x : a
    plane(g, p, j ? teal : blue, 142, 12)
    g.box(move(p, 0, v * 5, 0), [32, v * 10, 32], orange)
    g.label(move(p, 0, 171), (j ? 'Peak ' : 'Mean ') + n(v), g.ink, 23, 190)
    g.label(move(p, 0, -86), j ? 'max(2, ' + x + ')' : '(14 + ' + x + ') ÷ 8', g.ink, 20, 196)
    if (j) arc(g, move(at(7), 0, 10 * x), move(p, 0, 10 * v), 22, -11, teal, 5)
    else
      for (let i = 0; i < 8; i++) {
        const s = move(at(i), 0, i === 7 ? x * 10 : 20)
        arc(g, s, move(p, 0, 10 * v), 39, 46, blue, 2, i / 8)
      }
  }
}

// Pixel scores are a small synthetic segmentation example. Each vertex
// corresponds to one 32×32 grid cell, with a smooth boundary at the rim.
function batches(g: World, x: number) {
  const selected = Math.floor(g.phase * x)
  for (let i = 0; i < x; i++) {
    const p: Vec = [-305 + 21 * i, -41 + 22 * i, 4]
    plane(g, p, blue, 148)
    const center = move(p, 10 * (i - 1), 4, 8 - 7 * i)
    const disk = Array.from({ length: 40 }, (_, k) =>
      move(center, 42 * Math.cos((tau * k) / 40), 0, 42 * Math.sin((tau * k) / 40)),
    )
    g.face(disk, white, 1, cyan, 2, 8)
    arc(
      g,
      move(p, 81),
      [105, 21 * i - 41, 0],
      11,
      -15,
      i === selected ? blue : '#7ca6e9',
      i === selected ? 6 : 2,
      i / x,
    )
  }
  g.label([-273, 106, 0], x + (x === 1 ? ' picture' : ' pictures'), g.ink, 22)
  g.label([-273, -105, 0], '32 × 32 each', g.ink, 21)
  g.label([-50, 83, 0], '1 score per pixel', g.ink, 21)
  g.label([-54, -98, 0], '1024 × ' + x + ' = ' + x * 1024, g.ink, 23)
  for (let i = 0; i < x; i++) plane(g, [245, -45 + 13 * i, 0], teal, 222, 10)
  const y = -45 + 13 * (x - 1)
  const z = (i: number, j: number) =>
    1 /
    (1 +
      Math.exp((Math.hypot(i - 15.5 - (selected - 1) * 2, j - 15.5 + selected * 1.5 - 1.7) - 9) * 0.95))
  const p = (i: number, j: number): Vec => [245 + 7 * (i - 15.5), y + 66 * z(i, j) + 1, 7 * (j - 15.5)]
  for (let j = 0; j < 32; j++)
    for (let i = 0; i < 32; i++) {
      const m = p(i, j)
      const c = 'hsl(' + (218 - 42 * z(i, j)) + ' 90% ' + (32 + 38 * z(i, j)) + '%)'
      g.face(
        [move(m, -3.5, 0, -3.5), move(m, 3.5, 0, -3.5), move(m, 3.5, 0, 3.5), move(m, -3.5, 0, 3.5)],
        c,
        1,
        cyan,
        0.45,
      )
      if (j < 31)
        g.face(
          [
            move(m, -3.5, 0, 3.5),
            move(m, 3.5, 0, 3.5),
            move(p(i, j + 1), 3.5, 0, -3.5),
            move(p(i, j + 1), -3.5, 0, -3.5),
          ],
          '#0f679b',
        )
      if (i < 31)
        g.face(
          [
            move(m, 3.5, 0, -3.5),
            move(m, 3.5, 0, 3.5),
            move(p(i + 1, j), -3.5, 0, 3.5),
            move(p(i + 1, j), -3.5, 0, -3.5),
          ],
          '#0b558c',
        )
    }
  g.label([250, 111, 0], 'Scores · picture ' + (selected + 1), g.ink, 22, 274)
  g.label([250, -149, 0], 'Higher = more likely', g.ink, 21, 276)
}

function healthy(g: World, x: number, a: number, b: number, paired: boolean) {
  // Generate both surfaces directly from the two-sensor covariance.
  // Their peak height is 1, so their widths can be compared even when
  // the normalizing constants for the two Gaussian densities differ.
  for (const j of [0, 1]) {
    const r = paired ? x : j ? 0.9 : 0,
      u = j ? 220 : -220
    const diff = paired ? (j ? -1 : 1) : x
    const d = (t: number, v: number) =>
      Math.hypot((t + v) / Math.sqrt(2 + 2 * r), (t - v) / Math.sqrt(2 - 2 * r))
    const height = (t: number, v: number) => Math.exp(-0.5 * d(t, v) ** 2)
    const surface = (t: number, v: number): Vec => [u + 67 * t, -42 + 104 * height(t, v), -58 * v]
    deck(g, [u, -43, 0], 279, 239)
    const count = 32
    const grid = Array.from({ length: count + 1 }, (_, i) =>
      Array.from({ length: count + 1 }, (_, k) => surface(i / 8 - 2, k / 8 - 2)),
    )
    for (let i = 0; i < count; i++)
      for (let k = 0; k < count; k++) {
        const p = grid[i][k]
        const h = (p[1] + 42) / 104
        const c = 'hsl(' + (221 - 47 * h) + ' 90% ' + (29 + 42 * h) + '%)'
        g.face([p, grid[i + 1][k], grid[i + 1][k + 1], grid[i][k + 1]], c, 0.98, c, 1)
        if (k % 2 === 0) g.line(p, grid[i + 1][k], ice, 0.85, 0.4, 1)
        if (i % 2 === 0) g.line(p, grid[i][k + 1], ice, 0.85, 0.4, 1)
      }
    // Every point on this contour has distance exactly one.
    const rim = (f: number) => {
      const along = Math.sqrt((1 + r) / 2) * Math.sin(tau * f),
        across = Math.sqrt((1 - r) / 2) * Math.cos(tau * f)
      return surface(along + across, along - across)
    }
    for (let i = 0; i < 64; i++) g.line(rim(i / 64), rim((i + 1) / 64), white, 2, 0.98, 4)
    g.ball(rim(g.phase), 5, cyan, 1, 7)
    const obs = surface(1, diff)
    const top = move(obs, 0, 71 - obs[1])
    g.line(obs, top, orange, 3, 1, 180)
    g.ball(obs, 9, orange, 1, 183)
    g.ball(move(obs, 0, 2), 4, white, 1, 185)
    g.label(
      [u, 144, 0],
      paired ? (j ? 'Opposite signs' : 'Both high') : j ? 'Linked · ρ = 0.9' : 'Independent · ρ = 0',
      g.ink,
      22,
      361,
    )
    g.label([u, -155, 0], 'Distance ' + n(j ? b : a), g.ink, 22, 289)
  }
  g.label([0, 26, 0], 'White ring', g.ink, 20, 120)
  g.label([0, -11, 0], 'Distance 1', g.ink, 20, 123)
}
export function spatialTrial(studio: Studio, slug: string, x: number, a: number, b: number) {
  worldScene(
    studio.view,
    (g) => {
      switch (slug) {
        case 'unet':
          return concatenate(g, x)
        case 'spatial-attention':
          return pool(g, x, a)
        case 'cbam':
          return batches(g, x)
        default:
          return healthy(g, x, a, b, slug === 'mahalanobis')
      }
    },
    0.06,
    slug === 'unet' ? 0.36 : 0.47,
  )
}
