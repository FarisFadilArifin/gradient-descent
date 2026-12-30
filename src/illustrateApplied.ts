import {
  fit,
  type Studio,
  type Scenes,
  type Point,
  blue,
  gold,
  teal,
  slate,
  TAU,
  shape,
  seq,
  num,
} from './sceneKit'
import { opening, platform, disc, bridge, type Vec, type World } from './openingKit'

function star(g: Studio, x: number, y: number, r: number, color: string) {
  const outline = seq(10, (i): Point => {
    const a = (TAU * i) / 10 - Math.PI / 2,
      k = i % 2 ? 0.47 * r : r
    return [x + Math.cos(a) * k, y + Math.sin(a) * k]
  })
  const edge = outline.map(([u, v]): Point => [u + r * (g.view.tilt - 0.5) * 0.28, v + r * 0.17])
  for (let i = 0; i < 10; i++) {
    const j = (i + 1) % 10
    const side = [outline[i], edge[i], edge[j], outline[j]]
    shape(g.c, side, color)
    shape(g.c, side, i % 2 ? '#05236350' : '#05236383')
  }
  shape(g.c, outline, color, g.panel, 1)
  outline.forEach((p, i) =>
    shape(
      g.c,
      [p, outline[(i + 1) % 10], [x + r * 0.05, y - r * 0.05]],
      i % 2 ? '#092a691a' : '#ffffff39',
    ),
  )
}
// Equal-area star facets keep fractional ratings meaningful at any angle.
// Each triangular slice is one tenth of a star, even for a tilted camera.
function ratingStar(
  w: World,
  x: number,
  y: number,
  z: number,
  r: number,
  fraction: number,
  tint: string,
) {
  const pos = (k: number, d: number): Vec => {
    const a = (TAU * k) / 10 - Math.PI / 2,
      scale = k % 2 ? 0.47 : 1
    return [x + r * Math.cos(a) * scale, y - r * Math.sin(a) * scale, z + d]
  }
  const center: Vec = [x, y, z + 7]
  for (let i = 0; i < 10; i++) {
    const a = pos(i, 7),
      b = pos(i + 1, 7),
      u = fit(fraction * 10 - i)
    const mid = bridge(a, b, u)
    if (u > 0) w.face([center, a, mid], tint, 1, '#c4dcf9', 0.8)
    if (u < 1) w.face([center, mid, b], w.dark ? '#2a4675' : '#bfcee8', 1, '#dbe9ff', 0.8)
    w.face([a, b, pos(i + 1, -9), pos(i, -9)], u > 0.5 ? tint : slate)
    w.face([[x, y, z - 9], pos(i, -9), pos(i + 1, -9)], u > 0.5 ? tint : slate)
  }
}
function friends(g: Studio) {
  const { s } = g,
    t = g.during()
  const rating = s === 0 ? 3 * t : s === 1 ? 3 + t * 0.8 : s === 2 ? 3.8 - 0.2 * t : 3 + 0.6 * t
  opening(
    g,
    [
      'Start with your usual rating',
      'A likes it more than usual',
      'B likes it less than usual',
      'Combine both adjustments',
    ][s],
    ['Start at 3 stars', 'Add 0.8 × 1 star', 'Subtract 0.2 × 1 star', '3 + 0.8 − 0.2 = 3.6 stars'][s],
    (w) => {
      platform(w, 0, -43, 0, 717, 105)
      for (let i = 0; i < 5; i++)
        ratingStar(w, (i - 2) * 138, 22, 0, 63, fit(rating - i), i < 3 ? blue : teal)
      w.label([0, -100, 36], num(rating, 1) + ' stars', g.accent, 29)
      if (s > 0) w.label([-237, 129, 0], 'A · +0.8', g.green, 24)
      if (s > 1) w.label([237, 129, 0], 'B · −0.2', g.amber, 24)
    },
    0.22,
    0.31,
  )
}
function ratings(g: Studio) {
  const { s } = g,
    t = g.during()
  opening(
    g,
    [
      'A usually gives 4 stars',
      'B usually gives 3 stars',
      'Remove each viewer’s average',
      'Compare the same two films',
    ][s],
    [
      'Film 1 gets 5 stars. Film 2 gets 3.',
      'Film 1 gets 4 stars. Film 2 gets 2.',
      'Both now give +1 and −1. Their dot product is 2.',
      'The centered vectors point the same way. Cosine = 1.',
    ][s],
    (w) => {
      for (let i = 0; i < 2; i++) {
        const m = 4 - i,
          z = i ? 83 : -83,
          y = i ? -74 : 43
        const shift = s < 2 ? 0 : s === 2 ? t : 1
        const zero = 100 + (m - 3) * 77 * (1 - shift)
        w.label([-331, y, z], i ? 'B' : 'A', w.ink, 25)
        for (let j = 0; j < 2; j++) {
          const score = m + (j ? -1 : 1)
          const x = zero - 77 * (m - 0.5)
          for (let k = 0; k < score; k++) {
            const fraction = s === i ? fit(t * score - k) : 1
            ratingStar(
              w,
              x + k * 77,
              y + 35 - j * 66,
              z,
              32,
              fraction,
              k < m && s > 1 ? slate : j ? teal : blue,
            )
          }
          w.label(
            [323, y + 35 - j * 66, z],
            s < 2 ? 'Film ' + (j + 1) + ' · ' + score : j ? '−1' : '+1',
            w.ink,
            20,
            144,
          )
        }
        w.line([zero, y - 63, z], [zero, y + 67, z], gold, 4)
        if (s === 3)
          for (const sign of [-1, 1])
            w.line(
              [zero, y + sign * 34, z + 12],
              [zero + sign * 77 * t, y + sign * 34, z + 12],
              sign === 1 ? blue : teal,
              4,
            )
      }
    },
    0.07,
    0.26,
  )
}
function movies(g: Studio) {
  const { s } = g,
    t = g.during()
  g.title(
    [
      'Hold out a film the viewer loved',
      'Try one recommendation',
      'Try two recommendations',
      'Give earlier hits more credit',
    ][s],
    [
      'Can we find Film C again?',
      'Film B misses',
      'Film C is the first hit',
      'Reciprocal rank = 1 ÷ 2 = 0.5',
    ][s],
  )
  for (let i = 0; i < 3; i++) {
    const x = 194 + i * 256,
      name = ['B', 'C', 'A'][i],
      shown = i < Math.min(s, 2)
    const lift = s === 0 && i === 1 ? t * 26 : 0
    g.track(x, 334, 211, 77)
    g.box(x, 332 - lift, 175, 56, 177, i === 1 && s >= 2 ? teal : slate)
    g.text(x, 88, '#' + (i + 1), 22, g.sub)
    g.rect(x - 95, 141 - lift, 190, 194, g.panel, i === 1 && s !== 1 ? teal : g.faint, 13, 3)
    for (const a of [-1, 1])
      for (let k = 0; k < 7; k++) g.rect(x + a * 80 - 6, 155 + k * 24 - lift, 12, 14, g.faint, '', 3)
    const face = shown || (i === 1 && s === 0)
    if (face) {
      g.rect(x - 64, 154 - lift, 128, 167, i === 1 ? teal : blue)
      g.text(x, 215 - lift, name, 45, 'white')
      if (i === 1) star(g, x, 273 - lift, 23, '#ffdb78')
      else
        shape(
          g.c,
          [
            [x - 12, 252],
            [x + 17, 268],
            [x - 12, 284],
          ],
          'white',
        )
    } else g.text(x, 235, '?', 32, g.sub)
    if (s === i + 1 && s < 3) g.rect(x - 64, 154, 128, 167 * (1 - t), g.faint, '', 4)
    if (s > i && i < 2) g.text(x, 376, i ? 'Hit' : 'Miss', 20, i ? g.green : g.amber)
  }
  if (s === 3) g.line([104, 121], [104 + t * 438, 121], teal, 5)
}
function retrieval(g: Studio) {
  const { s } = g,
    t = g.during()
  g.title(
    'Can I return an opened book?',
    [
      'Find the rule and any exceptions.',
      'One useful result out of one',
      'Two results, but only one is useful',
      'Both useful passages are now visible',
    ][s],
  )
  const titles = ['Return policy', 'Store promotion', 'Exceptions']
  const lines = ['Books · 30 days', 'Return for deals!', 'Sealed items only']
  for (let i = 0; i < 3; i++) {
    const y = 122 + i * 103,
      shown = i < s,
      good = i !== 1
    const tint = shown ? (good ? teal : gold) : slate
    g.track(450, y + 28, 711, 41)
    const offset = shown ? 22 * (i === s - 1 ? t : 1) : 0
    g.box(312 + offset, y + 29, 329, 65, 43, tint)
    g.rect(148 + offset, y - 36, 330, 56, g.panel, tint, 7)
    for (let k = 0; k < 3; k++)
      g.line([169 + offset, y - 19 + 10 * k], [209 + offset - 10 * k, y - 19 + 10 * k], tint, 3)
    if (shown) g.link([476, y + 6], [537, y], g.phase, tint, 20)
    else g.line([522, y - 4], [522 + 235 * (i === 0 ? t : 0.5), y - 4], slate, 2, true)
    g.text(107, y, i + 1, 21, g.sub)
    g.text(336 + offset, y - 8, titles[i], 22, shown ? g.ink : g.sub, 252)
    if (shown) {
      const w = s === i + 1 ? t : 1
      g.rect(541, y - 21, 251 * w, 43, (good ? teal : gold) + '28', '', 6)
      g.text(667, y, lines[i], 19, good ? g.green : g.amber, 259)
    }
  }
  if (s > 0) g.pointer([39, 122 + (s - 1) * 103], [81, 122 + (s - 1) * 103])
  if (s === 0) g.line([99, 67], [99 + t * 692, 67], blue, 3)
}
function mistakes(g: Studio) {
  const { s } = g,
    t = g.during()
  g.title(
    [
      '24 flagged · room to review 25',
      'A false alarm costs $5',
      'A miss costs $30',
      'Which errors cost more?',
    ][s],
    ['16 caught + 8 false alarms', '8 × $5 = $40', '3 × $30 = $90', '$40 + $90 = $130'][s],
  )
  for (const [i, v] of [16, 8, 3, 73].entries()) {
    const x = i % 2 ? 552 : 285,
      y = i < 2 ? 180 : 316
    const active = s === 0 ? i < 2 : s === 3 ? i === 1 || i === 2 : s === i
    const col = [blue, teal, gold, slate][i]
    if (i < 2) g.text(x, 96, i ? 'No issue' : 'Real issue', 22, g.ink, 248)
    if (i % 2 === 0) g.text(82, y, i ? 'Passed' : 'Flagged', 18, g.sub, 147)
    // Four trays contain exactly one marker per case.
    const tray = g.board(x, y - 6, 10, 8, 19, 10)
    for (let j = 0; j < 80; j++) {
      const filled = j < v
      const visible = filled && (!active || j < v * t)
      const [a, b] = tray.tile(j % 10, Math.floor(j / 10), visible ? 10 : 2, visible ? col : g.faint)
      if (visible && active) g.line([a - 3, b], [a + 3, b], 'white', 1.65)
    }
    g.text(
      x,
      y + 57,
      v + ' ' + ['caught', 'false alarms', 'missed', 'correct'][i],
      19,
      active ? g.ink : g.sub,
    )
  }
  for (let i = 0; i < 2; i++)
    if (s === i + 1 || s === 3) g.text(777, 180 + 136 * i, i ? '$90' : '$40', 26, i ? g.amber : g.green)
}
function cutoff(g: Studio) {
  const { s } = g,
    t = g.during()
  const rows = [
    [12, 1],
    [4, 2],
    [0, 4],
    [3, 3],
  ]
  const [alarms, missed] = rows[s]
  opening(
    g,
    ['Low cutoff', 'Medium cutoff', 'High cutoff', 'Medium cutoff on test data'][s],
    alarms + ' × $5 + ' + missed + ' × $30 = $' + (alarms * 5 + missed * 30),
    (w) => {
      for (const [j, [a, m]] of rows.entries()) {
        const x = (j - 1.5) * 190
        platform(w, x, -100, 0, 154, 100)
        const scale = j === s ? t : 1
        for (let i = 0; i < a; i++) {
          const height = 8 * fit(a * scale - i)
          if (height) disc(w, [x - 36, -100 + i * 8, 0], 25, height, j === s ? teal : slate)
        }
        for (let i = 0; i < m; i++) {
          const height = 48 * fit(m * scale - i)
          if (height)
            w.box([x + 36, -100 + i * 48 + height / 2, 0], [48, height, 48], j === s ? gold : slate)
        }
        w.label([x, 138, 0], ['Low', 'Medium', 'High', 'Test'][j], s === j ? g.accent : g.sub, 22, 160)
        w.label([x, -145, 25], '$' + (5 * a + 30 * m), s === j ? g.accent : w.ink, 24, 146)
      }
      w.label([-145, 52, 0], '$5 / false alarm', g.green, 20, 184)
      w.label([190, 101, 0], '$30 / miss', g.amber, 20, 169)
    },
    0.12,
    0.28,
  )
}

export const illustratedApplied: Scenes = {
  'neighbor-scores': friends,
  recommender: ratings,
  ranking: movies,
  retrieval,
  evaluation: mistakes,
  'alert-policy': cutoff,
}
