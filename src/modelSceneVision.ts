import {
  type LessonScene,
  type Vec,
  type World,
  n,
  move,
  arc,
  track,
  labels,
  grid,
  deck,
  wing,
  outline,
  butterfly,
  chip,
  tank,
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

function filter(g: World, c: Vec, side: number, width: number, fill: string) {
  const cell = width / side
  for (let i = 0; i < side; i++)
    for (let j = 0; j < side; j++)
      g.box(
        move(c, (i - (side - 1) / 2) * cell, 0, (j - (side - 1) / 2) * cell),
        [cell * 0.94, 9, cell * 0.94],
        fill,
      )
}

const lenet: LessonScene = (g, x, a, b) => {
  // The 32 × 32 image keeps its size. Only its zero border expands.
  const digit = [11111, 1, 10, 10, 100, 100, 1000].map((v) => String(v).padStart(5, '0'))
  const stroke = (i: number, j: number) =>
    digit[Math.floor((j - 2) / 4)]?.[Math.floor((i - 6) / 4)] === '1'
  const side = 32 + x * 2,
    step = 6
  const px = [-255, -2, 240]
  const image: Vec = [px[0], -28, 0]
  deck(g, image, side * step, side * step)
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const ink = stroke(i - x, j - x),
        border = Math.min(i, j, side - 1 - i, side - 1 - j) < x
      const p = move(image, (i + 0.5 - side / 2) * step, 5, (j + 0.5 - side / 2) * step)
      g.face(
        [move(p, -3, 0, -3), move(p, -3, 0, 3), move(p, 3, 0, 3), move(p, 3, 0, -3)],
        ink ? navy : border ? gold : ice,
      )
    }
  const i = Math.floor(g.phase * a),
    j = Math.floor(a * 0.55)
  const patch = move(image, (i + 0.5 - a / 2) * step, 21, (j + 0.5 - a / 2) * step)
  filter(g, patch, 5, 33, orange)
  const channel: Vec = [px[1], -28, 0]
  deck(g, channel, a * step, a * step)
  const pool: Vec = [px[2], -28, 0]
  deck(g, pool, b * step, b * step)
  // Show a sample feature map with a vertical edge detector and exact 2 × 2 averages.
  const edge = (u: number, v: number) =>
    Array.from(
      { length: 5 },
      (_, k) => Number(stroke(u + 4 - x, v + k - x)) - Number(stroke(u - x, v + k - x)),
    ).reduce((s, y) => s + y, 0) / 5
  for (let row = 0; row < b; row++)
    for (let col = 0; col < b; col++) {
      let sum = 0
      for (let k = 0; k < 4; k++) {
        const u = 2 * col + (k % 2),
          v = 2 * row + Math.floor(k / 2)
        const act = Math.max(0, edge(u, v))
        sum += act
        if (act)
          g.box(
            move(channel, (u + 0.5 - a / 2) * step, act * 22, (v + 0.5 - a / 2) * step),
            [5.9, act * 44, 5.9],
            blue,
          )
      }
      if (sum)
        g.box(
          move(pool, (col + 0.5 - b / 2) * step, sum * 5.5, (row + 0.5 - b / 2) * step),
          [5.9, sum * 11, 5.9],
          teal,
        )
    }
  const feature = move(
    channel,
    (i + 0.5 - a / 2) * step,
    4 + 44 * Math.max(0, edge(i, j)),
    (j + 0.5 - a / 2) * step,
  )
  const startX = 2 * Math.floor(i / 2),
    startY = 2 * Math.floor(j / 2)
  const pooled =
    Array.from({ length: 4 }, (_, s) =>
      Math.max(0, edge(startX + (s % 2), startY + Math.floor(s / 2))),
    ).reduce((sum, v) => sum + v, 0) / 4
  const destination = move(
    pool,
    (Math.floor(i / 2) + 0.5 - b / 2) * step,
    4 + 44 * pooled,
    (Math.floor(j / 2) + 0.5 - b / 2) * step,
  )
  outline(
    g,
    move(channel, (startX + 1 - a / 2) * step, 48, (startY + 1 - a / 2) * step),
    step * 2,
    step * 2,
    orange,
    3,
  )
  g.ball(feature, 5, orange, 1, 98)
  g.ball(destination, 5, orange, 1, 98)
  arc(g, patch, feature, 80)
  arc(g, feature, destination, 60, 0, teal, 4, 0.5)
  labels(g, x ? 'Gold padding' : '32 × 32 input', a + ' × ' + a + ' edges', b + ' × ' + b + ' pooled')
}
const alexnet: LessonScene = (g, x, a) => {
  // A magnified one-dimensional slice makes an 11-pixel filter legible.
  const start = 243,
    step = 21
  for (const sign of [-1, 1]) {
    const c: Vec = [0, sign * 57, -sign * 28]
    deck(g, c, 702, 66)
    for (let i = 0; i < 32; i++) {
      const u = i * step - 326,
        read = sign < 0 ? i >= 5 + x && i < 16 + x : i >= 5 && i < 16
      const overlap = i >= 5 + x && i < 16
      const intensity = 8 + 19 * (Math.sin(0.3 * i) + 1)
      g.box(move(c, u, intensity / 2), [19, intensity, 58], !read ? ice : overlap ? blue : orange)
    }
    outline(g, move(c, -326 + (10 + (sign < 0 ? x : 0)) * step, 53), step * 11, 76, teal, 4)
  }
  const p: Vec = [-326 + 10 * step, 116, -28],
    q: Vec = [p[0] + x * step, 2, 28]
  track(g, [p, q], orange, 5)
  g.label([start, 114, -30], '11 pixels', g.ink, 21, 163)
  g.label([start, -3, 30], 'Shift ' + x, g.ink, 21, 165)
  labels(g, 11 - x + ' overlap', a + ' positions across')
}
const vgg: LessonScene = (g, x, a, b) => {
  // Same spatial footprint, different sets of trainable weights. Trace a
  // single cell backward through the selected stack, then count its filters.
  const px = 211 / a,
    depth = 178 / x
  for (let j = x; j >= 0; j--) {
    const side = 2 * j + 1,
      c: Vec = [-232, 117 - j * depth, -10]
    const unit = Math.min(px, 31)
    const size = unit * side
    const focus = x - Math.floor(g.phase * (x + 1)) === j
    filter(g, c, side, size, focus ? orange : j === x ? teal : blue)
    if (j === x) deck(g, move(c, 0, -7), size + 8, size + 8)
    if (j > 0)
      for (const u of [-1, 1])
        for (const v of [-1, 1]) {
          const p = move(c, (u * size) / 2, 0, (v * size) / 2)
          const q = move(c, (u * (size - 2 * unit)) / 2, depth, (v * (size - 2 * unit)) / 2)
          g.line(p, q, focus ? orange : blue, focus ? 4 : 1.9, 0.76)
        }
  }
  const w = Math.min(189, a * 26)
  const center: Vec = [225, -57, 0]
  deck(g, move(center, 0, -7), w + 8, w + 8)
  filter(g, center, a, w, teal)
  const dx = Math.min(69, 341 / x)
  for (let k = 0; k < x; k++) {
    const p: Vec = [210 + (k - (x - 1) * 0.5) * dx, 87, -18]
    filter(g, p, 3, dx * 0.81, Math.floor(g.phase * x) === k ? orange : blue)
  }
  g.label([-221, 161, -10], '1 output', g.ink, 22, 162)
  g.label([-232, -142, 0], a + ' × ' + a + ' input region', g.ink, 22, 241)
  g.label(
    [210, 146, -18],
    x + ' small ' + (x === 1 ? 'filter' : 'filters') + ' · ' + b + ' weights',
    g.ink,
    21,
    325,
  )
  g.label([225, -145, 0], '1 wide filter · ' + a * a + ' weights', g.ink, 21, 311)
}
const inception: LessonScene = (g, x, a, b) => {
  // A single cuboid groups four input and four output channels. Height
  // is kernel area, so volume stays proportional to the weight count.
  const bank = (p: Vec, width: number, height: number, taps: number, color: string) => {
    deck(g, p, width * 26, height * 23)
    const focus = Math.floor(g.phase * height)
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++) {
        const h = taps * 3.5
        const c = move(p, (i + 0.5 - width / 2) * 26, h / 2, (j + 0.5 - height / 2) * 23)
        g.box(c, [24, h, 21], j === focus ? orange : color)
        if (j === focus && taps === 25) {
          for (let u = -2; u <= 2; u++)
            for (let v = -2; v <= 2; v++) {
              g.box(move(c, u * 4.7, h / 2 + 0.6, v * 4.1), [4, 1, 3.6], gold)
            }
        }
      }
  }
  bank([-244, -51, 0], 8, 8, 25, blue)
  bank([20, -51, 0], 8, x / 4, 1, violet)
  bank([268, -51, 0], x / 4, 8, 25, teal)
  const gate: Vec = [125, -41, -x * 2]
  track(g, [gate, move(gate, 23, 43), [268 - (x / 4) * 13, 0, 0]], orange, 4)
  for (const [x0, y, text] of [
    [-244, 121, '32 → 32'],
    [20, 65, '32 → ' + x],
    [268, 121, x + ' → 32'],
  ] as const)
    g.label([x0, y, 0], text, g.ink, 23, 171)
  g.label([-244, -141, 0], '5 × 5 · ' + a.toLocaleString('en-US'), g.ink, 22, 212)
  g.label([20, -141, 0], '1 × 1 · ' + (32 * x).toLocaleString('en-US'), g.ink, 22, 205)
  g.label([268, -141, 0], '5 × 5 · ' + (b - 32 * x).toLocaleString('en-US'), g.ink, 22, 213)
  g.heading('Direct filter  vs  two stages · ' + b.toLocaleString('en-US') + ' weights', g.ink, 21, true)
}
const resnet: LessonScene = (g, x, a, b) => {
  tank(g, -282, [[0.8, blue]])
  tank(g, 282, [
    [0.8, blue],
    [a, teal],
  ])
  const left: Vec = [-222, 33, 0],
    sum: Vec = [124, 3, 5]
  arc(g, left, sum, 119, -83, blue, 9)
  // Show exactly which piece of the sum disappears on ablation. The
  // ghost sleeve always outlines the full correction of 0.2.
  const valve: Vec = [-65, -56, 48]
  chip(g, valve, 131, 73, x ? teal : ice)
  g.box(move(valve, 0, 36), [117, 31.6, 59], teal, 0.13)
  if (x > 0) {
    g.box(move(valve, 0, 20 + a * 79), [117, 158 * a, 59], teal)
    track(g, [left, move(valve, -66, 15)], teal, 4)
    track(g, [move(valve, 66, 20 + a * 79), sum], teal, 2 + 9 * x, 0.5)
  } else {
    for (let i = 0; i < 7; i++) {
      g.line([-203 + i * 11, 0, 16], [-198 + i * 11, 0, 16], ice, 3)
      g.line([15 + i * 10, -35, 32], [20 + i * 10, -35, 32], ice, 3)
    }
  }
  g.ball(sum, 27, navy)
  g.label(sum, '+', g.ink, 23, 28)
  track(g, [sum, [214, 30, 0]], blue, 7, 0.21)
  g.label([-49, 153, -57], 'Shortcut · 0.8', g.ink, 23, 235)
  g.label(move(valve, 0, -77), x ? 'Add ' + n(a) : 'Branch removed', g.ink, 22, 208)
  g.label([-282, -149, 0], 'Input · 0.8', g.ink, 22, 179)
  g.label([282, -149, 0], 'Output · ' + n(b), g.ink, 22, 182)
}
const densenet: LessonScene = (g, x, a, b) => {
  // Every retained map has its own wire. Two fresh ones join at this layer.
  const gap = 179 / b
  for (let i = 0; i < b; i++) {
    const y = 87 - i * gap
    const col = i >= a ? orange : i < 4 ? blue : Math.floor(i / 2) % 2 ? teal : violet
    g.box([243, y, 0], [104, gap * 0.65, 117], col)
    if (i >= a) {
      for (let k = 0; k < 5; k++) g.box([243 + (k - 2) * 19, y + gap * 0.33, 0], [14, 2, 109], gold)
    }
    if (i < a) {
      g.box([-243, y, 0], [104, gap * 0.65, 117], col)
      arc(g, [-191, y, 0], [191, y, 0], 17, -52, col, 2.4, i / a)
      g.line([-190, y, 0], [-39, -38, 45], col, 1.4, 0.6)
    } else
      track(
        g,
        [
          [39, -38, 45],
          [191, y, 0],
        ],
        orange,
        4,
        i / 2,
      )
  }
  chip(g, [0, -38, 45], 78, 61, orange)
  g.label([0, 139, -48], 'Keep all ' + a + ' maps', g.ink, 22, 266)
  labels(g, a + ' existing', 'Layer ' + x + ' adds 2', b + ' together')
}
const mobilenet: LessonScene = (g, x) => {
  // Each row is one output and each column is an input channel.
  // A raised cell contains a 3×3 filter. A low cell contains a scalar.
  for (const side of [-1, 1]) {
    const p: Vec = [side * 209, -55, 20]
    const step = 30,
      dz = Math.min(34, 235 / x)
    deck(g, p, step * 8, dz * x)
    const active = Math.floor(g.phase * x)
    for (let j = 0; j < x; j++)
      for (let i = 0; i < 8; i++) {
        const h = side < 0 ? 54 : 6
        const c = move(p, (i - 3.5) * step, h / 2, (j + 0.5 - x / 2) * dz)
        g.box(c, [27, h, dz * 0.86], j === active ? orange : side < 0 ? blue : teal)
      }
    if (side > 0) {
      for (let i = 0; i < 8; i++) {
        const c = move(p, (i - 3.5) * step, 134, -30)
        filter(g, c, 3, 26, blue)
        track(g, [c, move(p, (i - 3.5) * step, 9, (active + 0.5 - x / 2) * dz)], teal, 2, i / 8)
      }
      g.label(move(p, 0, 190, -32), '8 shared 3 × 3 filters', g.ink, 21, 275)
    } else g.label(move(p, 0, 175), 8 * x + ' separate 3 × 3 filters', g.ink, 21, 293)
  }
  g.label([-211, -159, 33], x + ' × 72 weights', g.ink, 22, 296)
  g.label([211, -159, 33], '72 + ' + x + ' × 8 weights', g.ink, 22, 296)
}
const efficientnet: LessonScene = (g, x, a, b) => {
  // Equal cell pitch. Outlines split new work into two strips and the
  // corner counted only once by r². Scan corresponding columns together.
  for (const side of [-1, 1]) {
    const npx = side < 0 ? 16 : a
    const w = 9 * npx,
      c: Vec = [side * 203, -18, 0]
    butterfly(g, c, w, npx)
    const cx = (Math.floor(g.phase * npx) + 0.5 - npx / 2) * 9
    outline(g, move(c, cx, 12), 9, w, teal, 4)
    outline(g, move(c, (144 - w) / 2, 19, (144 - w) / 2), 144, 144, blue, 4)
    if (side > 0 && npx > 16) {
      outline(g, move(c, 72, 19, (144 - w) / 2), w - 144, 144, orange, 3)
      outline(g, move(c, 0, 19, 72), w, w - 144, orange, 3)
    }
    const top = move(c, 0, 131)
    g.label(top, npx * npx + ' pixels', g.ink, 23, 224)
  }
  g.label([-203, -157, 0], '16 × 16', g.ink, 22, 229)
  g.label([203, -157, 0], a + ' × ' + a + '  ·  ' + n(b) + '× work', g.ink, 22, 345)
}
const unet: LessonScene = (g, x, a, b) => {
  // Hold the coarse contribution fixed. Detail raises one of two adjacent
  // output pixels. Stacking the two terms keeps both readable as x moves.
  const boundary = (i: number, j: number) => Math.abs(Math.hypot(i - 6, j - 6) - 4) < 0.57
  const detail: Vec = [-259, -40, 0],
    coarse: Vec = [-10, -40, 0],
    out: Vec = [247, -40, 0]
  const step = 14
  grid(g, detail, 13, 13 * step, (i, j) => (boundary(i, j) ? [72, orange] : [4, ice]))
  grid(g, coarse, 5, 105, () => [b * 120, blue])
  grid(g, out, 13, 13 * step, () => [b * 120, blue])
  if (x > 0)
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 13; j++) {
        if (boundary(i, j))
          g.box(move(out, (i - 6) * step, (a + b) * 60, (j - 6) * step), [13, (a - b) * 120, 13], orange)
      }
  const edge = move(out, 0, 120 * a, 4 * step)
  const inside = move(out, 0, 120 * b, 5 * step)
  if (x > 0) arc(g, move(detail, 0, 72, 4 * step), edge, 108, -62, orange, 2 + 6 * x)
  track(g, [move(detail, 95, 8), move(coarse, -54, 8)], blue)
  track(g, [move(coarse, 54, 8), move(out, -94, 8)], blue)
  for (const [p, s, dx] of [
    [edge, 'Edge ' + n(a), -42],
    [inside, 'Nearby ' + n(b), 91],
  ] as const) {
    g.ball(p, 7, white, 1, 75)
    const q = move(p, dx, dx > 0 ? 118 : 83)
    g.line(p, q, g.ink, 2, 0.75, 88)
    g.label(move(q, 0, 17), s, g.ink, 20, 127)
  }
  g.label([-62, 163, -37], x ? 'Skip × ' + n(x) : 'Skip off', g.ink, 22, 195)
  labels(g, 'Detail · 0.6', 'Coarse · 0.3', 'Decoder output')
}
const cbam: LessonScene = (g, x, a, b) => {
  // A whole-map gain is followed by a spatial mask. All nonselected
  // locations have a fixed spatial weight of one in this intervention.
  for (const [k, v] of [0.9, a, b].entries()) {
    const c: Vec = [(k - 1) * 254, -61, 0]
    grid(g, c, 9, 180, (i, j) => {
      const focus = i === 4 && j === 4
      const d = Math.abs(i - j)
      const value = focus ? v : (d === 0 ? 0.5 : d === 1 ? 0.33 : 0.085) * (k === 0 ? 1 : 0.8)
      return [2 + value * 140, focus ? orange : d <= 1 ? blue : ice]
    })
    if (k === 1) {
      const mask = move(c, 0, 141)
      outline(g, mask, 180, 180, teal, 4)
      for (let i = -3.5; i <= 3.5; i++) {
        g.line(move(mask, i * 20, 0, -90), move(mask, i * 20, 0, 90), teal, 1.8, 0.66)
        g.line(move(mask, -90, 0, i * 20), move(mask, 90, 0, i * 20), teal, 1.8, 0.66)
      }
      g.label(move(mask, 0, 60), 'Whole map × 0.8', g.ink, 21, 225)
    }
    if (k === 2) {
      const mask = move(c, 0, 141)
      outline(g, mask, 22, 22, orange, 4)
      const end = move(c, 0, v * 140 + 3)
      track(g, [mask, end], orange, 3)
      g.ball(end, 6, orange, 1, 95)
      g.label(move(mask, 0, 60), 'One pixel × ' + n(x), g.ink, 21, 222)
    }
  }
  const at = (k: number, v: number): Vec => [(k - 1) * 254, -58 + 140 * v, 0]
  arc(g, at(0, 0.9), at(1, a), 59, 0, blue, 4)
  arc(g, at(1, a), at(2, b), 54, 0, teal, 4, 0.5)
  for (const [i, text] of ['Input · 0.9', 'Channel · ' + n(a), 'Spatial · ' + +b.toFixed(3)].entries())
    g.label([(i - 1) * 254, -161, 15], text, g.ink, 22, 218)
}
export function patchScores(g: World, side: number, pixels: number) {
  const a = side * side
  butterfly(g, [-242, -18, 0], 186, 24, 24 / side)
  // Hold a patch long enough to follow the full route even at 144 tokens.
  const k = (Math.floor(g.time * 1.8) * (side + 1)) % a
  const spacing = 186 / side + Math.min(3, (186 / 24) * 0.23)
  const patch: Vec = [
    -242 + ((k % side) + 0.5 - side / 2) * spacing,
    -4,
    (Math.floor(k / side) + 0.5 - side / 2) * spacing,
  ]
  outline(g, patch, 186 / side, 186 / side, teal, 5)
  grid(g, [0, -28, 0], side, 152, (i, j) => (i + j * side === k ? [73, orange] : [16, blue]))
  const token: Vec = [
    ((k % side) + 0.5 - side / 2) * (152 / side),
    45,
    (Math.floor(k / side) + 0.5 - side / 2) * (152 / side),
  ]
  arc(g, patch, token, 82, 0, orange)
  // Each lifted strip is one query compared with all keys.
  const w = 186 / a
  deck(g, [250, -28, 0], 186, 186)
  for (let j = 0; j < a; j++) {
    const v = j === k ? 46 : 12
    g.box([250, v / 2 - 28, (j + 0.5 - a / 2) * w], [186, v, w * 0.88], j === k ? orange : teal)
  }
  const scoreRow: Vec = [250, 20, (k + 0.5 - a / 2) * w]
  for (let i = 0; i < a; i++)
    g.box(move(scoreRow, (i + 0.5 - a / 2) * w, 0), [w * 0.91, 5, w * 0.89], i === k ? blue : gold)
  g.label([249, 129, 0], '1 query × ' + a + ' keys', g.ink, 21, 228)
  arc(g, token, scoreRow, 65, 0, teal)
  labels(g, pixels + ' × ' + pixels + ' patches', a + ' tokens', a + ' × ' + a + ' scores')
}
const vit: LessonScene = (g, x) => patchScores(g, 48 / x, x)
const yolo: LessonScene = (g, x, a, b) => {
  // Split each unit square at the moving boundary. Orange is counted
  // once in the denominator and once in the numerator, even mid-cell.
  const p: Vec = [0, -58, 0],
    step = 71
  deck(g, p, step * 8, step * 4)
  for (let j = 0; j < 4; j++)
    for (let col = 0; col < 32; col++) {
      const t = col / 4
      const target = t < 4,
        pred = t >= x && t < x + 4
      const h = target && pred ? 53 : target || pred ? 18 : 3
      const center = move(p, (t + 0.125 - 4) * step, h / 2, (j - 1.5) * step)
      g.box(
        center,
        [step / 4 - 0.42, h, step - 2],
        target && pred ? orange : target ? blue : pred ? teal : ice,
      )
    }
  outline(g, move(p, -2 * step, 61), step * 4, step * 4, blue, 4)
  outline(g, move(p, (x - 2) * step, 69), step * 4, step * 4, teal, 4)
  const z = step * 4 * (g.phase - 0.5)
  g.line(move(p, -step * 4, 73, z), move(p, x * step, 73, z), white, 4, 1, 100)
  g.label([-146, 102, 0], 'Overlap · ' + n(a), g.ink, 23, 228)
  g.label([141, 102, 0], 'Union · ' + n(32 - a), g.ink, 23, 228)
  g.heading('IoU = ' + n(a) + ' ÷ ' + n(32 - a) + ' = ' + n(b), g.ink, 25, true)
}
const swin: LessonScene = (g, x, a, b) => {
  // Hold a query in each window for several frames. Both panels visit
  // the very same location and use the same token colors.
  const step = 20,
    k = (Math.floor(g.time * 2) * 17) % 144
  const qx = k % 12,
    qy = Math.floor(k / 12)
  for (const side of [-1, 1]) {
    const c: Vec = [side * 210, -59, 0]
    const width = side < 0 ? 12 : x
    const left = Math.floor(qx / width) * width,
      top = Math.floor(qy / width) * width
    const point = (i: number, j: number, h: number) => move(c, (i - 5.5) * step, h, (j - 5.5) * step)
    const p = point(qx, qy, 148)
    grid(g, c, 12, step * 12, (i, j) => {
      const used = i >= left && i < left + width && j >= top && j < top + width
      if (used)
        g.line(p, point(i, j, 33), side < 0 ? blue : teal, side < 0 ? 1.4 : 2.5, side < 0 ? 0.28 : 0.68)
      const pixel = wing((i - 5.5) / 6, (j - 5.5) / 6)
      if (i === qx && j === qy) return [43, orange]
      if (!used) return [4, pixel === white ? ice : '#aac7ed']
      return [30, pixel === white ? (side < 0 ? blue : teal) : pixel]
    })
    for (let j = 0; j <= 12; j += width) {
      g.line(point(j - 0.5, -0.5, 6), point(j - 0.5, 11.5, 6), navy, 1.8, 0.69)
      g.line(point(-0.5, j - 0.5, 6), point(11.5, j - 0.5, 6), navy, 1.8, 0.69)
    }
    outline(
      g,
      point(left + (width - 1) / 2, top + (width - 1) / 2, 35),
      width * step,
      width * step,
      orange,
      4,
    )
    g.ball(p, 11, orange)
    g.label(
      move(c, 0, 222),
      width === 1 ? '1 key per query' : width ** 2 + ' keys per query',
      g.ink,
      22,
      273,
    )
    g.label(
      move(c, 0, -110),
      (side < 0 ? 'Global' : x + ' × ' + x) +
        ' · ' +
        (side < 0 ? a : b).toLocaleString('en-US') +
        ' scores',
      g.ink,
      22,
      339,
    )
  }
}
const sam: LessonScene = (g, x) => {
  const active = Math.floor(g.phase * x)
  for (const side of [-1, 1]) {
    const p: Vec = [side * 213, 9, 0]
    const step = Math.min(104, 339 / x)
    const edge = step * 0.85
    for (let j = 0; j < x; j++) {
      const dx = step * (j + 0.5 - x / 2)
      const start = move(p, side < 0 ? dx : 0, 64, -50)
      const end = move(p, dx, -82, 41)
      if (side < 0 || j === 0) butterfly(g, start, side < 0 ? edge : 137, side < 0 ? 10 : 14)
      const chosen = j === active
      const pin = move(start, (j % 2 ? 0.23 : -0.23) * (side < 0 ? edge : 137), 19, 0)
      if (chosen) g.ball(pin, 8, orange)
      track(g, [pin, move(end, 0, 18)], chosen ? orange : blue, chosen ? 4 : 1.5, j / x)
      grid(g, end, 6, edge, (i, k) => {
        const keep = Math.hypot(i - (j % 2 ? 4 : 1), k - 2.5) < 1.89
        return keep ? [14, chosen ? orange : teal] : [3, ice]
      })
    }
    g.label(
      move(p, 0, 129, -56),
      side < 0 ? x + ' image ' + (x === 1 ? 'pass' : 'passes') : '1 saved encoding',
      g.ink,
      22,
      224,
    )
  }
  g.heading('Both decode ' + x + (x === 1 ? ' mask' : ' masks'), g.ink, 22, true)
}
const convnext: LessonScene = (g, x, a, b) => {
  for (const side of [-1, 1]) {
    const k = 2 * x + 1
    const c: Vec = [side * 213, 65, 0]
    const active = Math.floor(8 * g.phase)
    deck(g, move(c, 0, -133), 242, 101)
    g.label(move(c, 0, 87), (side < 0 ? a : b).toLocaleString('en-US') + ' weights', g.ink, 22, 239)
    filter(g, c, k, 17 * k, side < 0 ? blue : teal)
    for (let j = 0; j < 8; j++) {
      const base = move(c, (j - 3.5) * 28, -122, 0)
      g.box(base, [25, 16, 94], side > 0 && j !== active ? ice : side < 0 ? blue : teal)
      if (side < 0 || j === active) track(g, [base, c], side < 0 ? blue : teal, 3, j / 8)
    }
  }
  labels(g, '8 channels per filter', '1 channel per filter')
}

export const visionScenes: Record<string, LessonScene> = {
  lenet,
  alexnet,
  vgg,
  inception,
  resnet,
  densenet,
  mobilenet,
  efficientnet,
  unet,
  cbam,
  vit,
  yolo,
  swin,
  sam,
  convnext,
}
