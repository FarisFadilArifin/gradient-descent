import { penalties } from './penaltyScene'
import { opening, platform, disc, arc } from './openingKit'
import {
  type Scenes,
  type Point,
  type Studio,
  blue,
  teal,
  slate,
  gold,
  mix,
  num,
  shape,
  oval,
} from './sceneKit'

function boost(g: Studio) {
  const { s } = g,
    prev = [30, 30, 38, 43][s],
    suggestion = [0, 16, 10, 6][s],
    next = prev + suggestion / 2
  const x = (v: number) => 78 + 34 * (v - 30)
  g.title(
    s ? 'Tree ' + s + ' tries to fix the remaining error' : 'How far off is our first guess?',
    s ? 'Apply half the correction. The next tree sees the new error.' : 'The bakery needed 50 orders.',
  )
  const t = g.during(0.03, 0.9)
  // Twenty empty orders remain after the original thirty. Each tree fills
  // exactly the number accepted, leaving the unfilled orders in amber.
  if (!s) g.text(421, 122, '20 missing orders', 24, g.amber)
  g.track(418, 285, 700, 82)
  for (let k = 0; k < 20; k++) {
    const px = x(30 + k) + 17
    const added = k < prev - 30 + (next - prev) * t
    const reached = s || k < 20 * t
    g.box(px, 279, 30, 68, added ? 39 : reached ? 17 : 5, added ? blue : reached ? gold : g.faint)
    if (added || reached)
      g.line([px - 6, added ? 238 : 261], [px + 5, added ? 232 : 255], '#ffefcc', 2.5)
  }
  for (let i = 0; i <= 20; i++) {
    const u = x(30 + i)
    g.line([u, 285], [u, i % 5 ? 297 : 310], slate, 2)
    if (!(i % 5)) g.text(u, 344, 30 + i, 19, g.sub)
  }
  g.line([78, 285], [758, 285], slate, 3)
  g.line([758, 90], [758, 297], teal, 4, true)
  g.text(757, 78, 'Actual · 50', 21, g.green, 230)
  const start = x(prev),
    end = x(next)
  if (s) {
    g.line([start, 192], [x(prev + suggestion), 192], slate, 9, true)
    g.text((start + x(prev + suggestion)) / 2, 149, 'Suggest +' + suggestion, 22)
    g.line([start, 192], [mix(start, end, t), 192], blue, 11)
    g.line([end, 192], [end, 278], blue, 2, true)
    g.text((start + end) / 2, 215, '+' + suggestion / 2, 20, g.accent)
  }
  const cursor = mix(start, end, t)
  g.line([cursor, 283], [mix(cursor, 758, s ? 1 : t), 283], gold, 7)
  shape(
    g.c,
    [
      [cursor - 14, 256],
      [cursor, 279],
      [cursor + 14, 256],
    ],
    blue,
  )
  g.text(451, 386, 'Forecast ' + next + '     Remaining error ' + (50 - next), 22, g.ink)
}
function momentum(g: Studio) {
  const { s } = g
  const slopes = [0, 4, 4, -1],
    memory = [0, 0.4, 0.76, 0.584]
  const old = memory[Math.max(0, s - 1)],
    kept = old * 0.9,
    delta = slopes[s] * 0.1
  const x = (v: number) => 218 + 660 * v
  const arrow = (a: number, b: number, y: number, color: string) => {
    const u = x(a),
      v = x(b),
      k = Math.sign(b - a)
    g.line([u, y], [v, y], color, 8)
    if (Math.abs(u - v) > 13)
      shape(
        g.c,
        [
          [v + 6 * k, y],
          [v - 12 * k, y - 14],
          [v - 12 * k, y + 14],
        ],
        color,
      )
  }
  g.title(
    [
      'Start with no momentum',
      'Keep a tenth of the slope',
      'The two pushes add up',
      'A negative slope meets positive memory',
    ][s],
    s
      ? num(kept, 3) + (delta < 0 ? ' − ' : ' + ') + num(Math.abs(delta)) + ' = ' + num(memory[s], 3)
      : 'The dashed line marks zero.',
  )
  g.line([x(0), 83], [x(0), 363], slate, 2, true)
  for (const [i, label] of ['Keep 90%', 'Add 10%', 'Result'].entries()) {
    const y = 133 + i * 92
    g.text(89, y, label, 20, g.sub, 144)
    g.track(464, y + 8, 570, 44)
    const item =
      i === 0
        ? mix(old, kept, g.during())
        : i === 1
          ? kept + delta * g.during(0.22, 0.77)
          : memory[s] * g.during(0.44, 0.99)
    const col = i === 1 ? (delta < 0 ? gold : teal) : blue
    // The second push starts at the tip of the first.
    if (!s) g.link([x(0) + 394, y], [x(0) + 19, y], g.phase, slate, 15, 3)
    g.cylinder(x(item), y + 5, 16, 17, col)
    const p = g.during(i * 0.22, 0.55 + 0.22 * i)
    if (s === 0) {
      g.rect(x(0) - 2 - 54 * (1 - p), y - 13, 4 + 108 * (1 - p), 26, g.faint, slate, 7)
    }
    if (i === 0) arrow(0, mix(old, kept, p), y, blue)
    if (i === 1) {
      g.line([x(kept), y - 41], [x(kept), y + 34], slate, 2, true)
      arrow(kept, kept + delta * p, y, delta < 0 ? gold : teal)
    }
    if (i === 2) arrow(0, memory[s] * p, y, blue)
    g.text(
      821,
      y,
      [num(kept, 3), num(delta), num(memory[s], 3)][i],
      21,
      i === 1 && delta < 0 ? g.amber : g.accent,
      135,
    )
  }
}
function parameters(g: Studio) {
  const { s } = g,
    values = [0.36, 0.28, 0.31, 0.24]
  g.title(
    [
      'Pick one rate and one depth',
      'Change only the learning rate',
      'Go back and change only depth',
      'Which pair gives the lowest error?',
    ][s],
    s === 3 ? 'Best pair · rate 0.01 and depth 4' : 'Use the same validation examples every time.',
  )
  for (let i = 0; i < 2; i++) {
    g.text(340 + i * 312, 101, 'Rate ' + ['0.001', '0.01'][i], 22, s % 2 === i ? g.accent : g.sub)
    g.text(
      105,
      183 + 124 * i,
      'Depth ' + (2 + i * 2),
      21,
      Math.floor(s / 2) === i ? g.accent : g.sub,
      149,
    )
  }
  for (let i = 0; i < 4; i++) {
    const x = 340 + (i % 2) * 312,
      y = 183 + Math.floor(i / 2) * 124
    g.track(x, y + 29, 258, 88)
    const score = i > s ? 0 : values[i] * (i === s ? g.during() : 1)
    g.cylinder(x + 109, y + 26, 17, Math.max(2, score * 195), i === s ? teal : slate)
    if (i > s) {
      g.text(x, y, '?', 26, g.sub)
      continue
    }
    for (let k = 0; k < (i < 2 ? 2 : 4); k++) {
      const scale = i < 2 ? 29 : 17
      for (let j = 0; j < 2 ** k; j++) {
        const px = x - 68 + 78 * ((j + 0.5) / 2 ** k - 0.5),
          py = y - (i < 2 ? 29 : 34) + k * scale
        for (const side of [-1, 1]) {
          g.line([px, py], [px + (side * 19.5) / 2 ** k, py + scale], i === s ? blue : slate, 2)
          g.ball([px, py], k < 2 ? 6 : 3, i === s ? blue : slate)
        }
      }
    }
    g.text(x + 52, y - 18, 'Trial ' + 'ABCD'[i], 17, g.sub)
    g.text(x + 52, y + 18, values[i], 25, i === s ? g.accent : g.ink)
    if (i === s) g.line([x - 110, y + 54], [x - 110 + 220 * g.during(), y + 54], teal, 3)
  }
}
function activation(g: Studio) {
  const v = [-3, -1, 1, 3][g.s],
    out = Math.max(0, v),
    t = g.during()
  g.title('ReLU keeps positive values', 'Input ' + v + '     →     Output ' + out)
  const x = (a: number) => 450 + a * 105
  const y = (a: number) => 290 - 59 * Math.max(0, a)
  g.track(450, 296, 710, 125)
  // The blue surface is max(0,x). Its left half has zero slope.
  g.ribbon((f) => [x(6 * f - 3), y(6 * f - 3)], blue, 105)
  for (let k = -3; k <= 3; k++) {
    g.text(x(k), 366, k, 20, k === v ? g.accent : g.sub)
    if (k > 0) g.line([x(k), 290], [x(k), y(k)], slate, 2, true)
  }
  g.text(221, 125, 'Negative → 0', 22, g.amber)
  g.text(598, 92, 'Positive → unchanged', 21, g.green)
  const px = x(v),
    py = mix(330, y(v) - 14, t)
  g.line([px, 331], [px, py], v < 0 ? gold : teal, 4)
  g.ball([px, py], 15, v < 0 ? gold : teal, true)
  g.text(px, py - 33, 'Out ' + out, 21, g.ink, 125)
  if (v < 0) g.link([px, 255], [450, 288], g.phase, gold, 42)
}
function vector(g: Studio) {
  const { s } = g
  g.title(
    [
      'Quality 3 · Cost 4',
      'Double each quality point',
      'Subtract one per cost point',
      'Cancel four gains against four costs',
    ][s],
    ['Weights tell each feature how to vote', '3 × 2 = +6', '4 × (−1) = −4', '6 − 4 = 2 points left'][s],
  )
  const t = g.during()
  for (let j = 0; j < 2; j++)
    g.text(113, j ? 290 : 150, j ? 'Cost' : 'Quality', 23, j ? g.amber : g.accent)
  g.track(495, 178, 632, 88)
  g.track(495, 318, 632, 88)
  const token = (x: number, y: number, v: string, c: string) => {
    g.cylinder(x, y + 14, 41, 14, c)
    oval(g.c, [x, y], 30, 15, '#ffffffed', c, 1)
    g.text(x, y, v, 23, c === blue ? g.accent : g.amber)
  }
  for (let i = 0; i < (s ? 6 : 3); i++) {
    const start = 308 + (s ? Math.floor(i / 2) : i) * 190
    const end = 255 + i * 100
    const x = s ? mix(start, end, s === 1 ? t : 1) : start
    g.c.globalAlpha = s === 3 && i < 4 ? 1 - g.during(0.52, 0.91) : 1
    token(x, s === 3 && i < 4 ? mix(150, 221, t) : 150, s ? '+1' : '1', blue)
  }
  g.c.globalAlpha = 1
  for (let i = 0; i < 4; i++) {
    g.c.globalAlpha = s === 3 ? 1 - g.during(0.52, 0.91) : 1
    token(255 + i * 100, s === 3 ? mix(290, 221, t) : 290, s >= 2 ? '−1' : '1', gold)
  }
  g.c.globalAlpha = 1
  if (s === 0 || s === 2) g.line([217, 347], [217 + 380 * t, 347], gold, 4)
  if (s === 3) g.rect(608, 95, 196, 110, '', teal)
}
export const illustratedModels: Scenes = {
  'linear-regression': rent,
  'logistic-regression': threshold,
  regularization: penalties,
  backpropagation: backward,
  'gradient-boosting': boost,
  optimizers: momentum,
  activations: activation,
  vectors: vector,
  'hyperparameter-search': parameters,
}

function rent(g: Studio) {
  const { s } = g,
    t = g.during()
  g.title(
    [
      'A 50 m² apartment',
      'How much does the floor area add?',
      'Add the same $300 to every rent',
      'Measure the gap to the listing',
    ][s],
    [
      'Each tile covers one square meter',
      '50 × $22 = $1,100',
      '$1,100 + $300 = $1,400',
      '$1,500 − $1,400 = $100',
    ][s],
  )
  const count = s === 0 || s === 1 ? Math.floor(50 * t) : 50
  const floor = g.board(211, 232, 10, 5, 30, 43)
  for (let j = 0; j < 50; j++) {
    floor.tile(j % 10, Math.floor(j / 10), j < count ? 16 : 4, j < count ? (s ? blue : teal) : g.faint)
  }
  g.pointer([144, 119], floor.point(1, 0, 16))
  g.text(211, 107, s ? '$22 per tile' : '10 m × 5 m', 21, g.sub)
  g.text(211, 357, s ? '$' + 22 * count : count + ' m²', 26, g.accent)
  const x = (v: number) => 464 + v * 4.3,
    y = (v: number) => 352 - 0.123 * v
  const base = s < 2 ? 0 : s === 2 ? 300 * t : 300
  g.line([464, 89], [464, 352], slate, 3)
  g.line([464, 352], [837, 352], slate, 3)
  for (const k of [0, 25, 50, 75]) g.text(x(k), 378, k + (k === 75 ? ' m²' : ''), 17, g.sub)
  if (s >= 2) {
    g.line([464, 352], [x(82), y(82 * 22)], slate, 2, true)
    g.line([464, 352], [464, y(base)], teal, 7)
    g.text(494, 254, '+$300', 17, g.green)
  }
  if (s) g.ribbon((f) => [x(82 * f), y(base + 82 * 22 * f)], blue, 48)
  else g.link(floor.point(9, 3, 16), [x(count), 345], g.phase, teal, 100)
  const v = s ? base + 22 * count : 0
  g.line([x(count), 352], [x(count), s ? y(v) : 127], teal, 3, true)
  oval(g.c, [x(count), y(v)], 9, 9, blue)
  if (s === 3) {
    g.line([x(50), y(1400)], [x(50), y(1400 + 100 * t)], gold, 6)
    oval(g.c, [x(50), y(1500)], 6, 6, gold)
    g.text(620, 116, '+$100', 22, g.amber)
  }
}

function threshold(g: Studio) {
  const { s } = g,
    t = g.during()
  const x = (v: number) => 98 + 70 * (v + 5),
    y = (v: number) => 352 - 249 * v
  const sigmoid = (v: number) => 1 / (1 + Math.exp(-v))
  const score = 0.49,
    p = sigmoid(score),
    cut = s === 3 ? 0.5 + 0.2 * t : 0.5
  g.title(
    [
      'The camera gives a score of 0.49',
      'Follow 0.49 up to the curve',
      'Require at least 50% for apple',
      'Raise the cutoff to 70%',
    ][s],
    s < 2
      ? 'Horizontal axis · score     Vertical axis · chance of apple'
      : 'The estimate stays at 62% as the decision changes.',
  )
  g.box(448, 358, 700, 34, 7, slate)
  for (const i of [0, 0.5, 1]) {
    g.text(58, y(i), 100 * i + '%', 19, g.sub)
    g.line([98, y(i)], [798, y(i)], g.faint, 3)
  }
  for (const i of [-4, -2, 0, 2, 4]) g.text(x(i), 379, i, 20, g.sub)
  g.ribbon((f) => [x(f * 10 - 5), y(sigmoid(f * 10 - 5))], blue, 78)
  const px = x(score)
  if (s >= 2) {
    const apple = p >= cut
    g.line([98, y(cut)], [798, y(cut)], gold, 4, true)
    g.text(185, y(cut) - 26, num(cut * 100, 0) + '% cutoff', 21, g.amber)
    const cx = 701,
      cy = 288
    g.ball([cx, cy], 32, apple ? '#de4651' : '#f48c22')
    if (apple) oval(g.c, [cx + 12, cy - 36], 16, 8, teal)
    g.text(cx, cy + 46, apple ? 'Apple' : 'Orange', 19, g.ink, 110)
  }
  g.line([px, 352], [px, y(p * (s === 0 ? 0 : s === 1 ? t : 1))], teal, 4, true)
  if (s === 0) g.line([98, 352], [mix(98, px, t), 352], blue, 6)
  else {
    const q = s === 1 ? t : 1
    if (s === 2) g.line([px, y(p)], [mix(px, 98, t), y(p)], teal, 3, true)
    oval(g.c, [px, y(p * q)], 9, 9, teal)
    g.text(px - 61, y(p) - 58, '62%', 22, g.green)
  }
  g.text(px + 45, 326, '0.49', 20, g.accent)
}

function backward(g: Studio) {
  const { s } = g,
    t = g.during()
  const weight = s === 3 ? 3 - 0.4 * t : 3
  const prediction = weight * 2,
    error = prediction - 4,
    loss = 0.5 * error * error
  opening(
    g,
    [
      'Double the weight to predict',
      'How costly is the miss?',
      'Trace the slope backward',
      'Subtract 0.1 times the old gradient',
    ][s],
    [
      '2 × 3 = 6. The target is 4.',
      'Loss = ½ × (6 − 4)² = 2',
      'The gradient at the weight is 1 × 2 × 2 = 4.',
      '3 − 0.4 = 2.6. Recompute the slopes at the new weight.',
    ][s],
    (w) => {
      const values = [weight, prediction, loss]
      const gradients = [2 * error, error, 1]
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 295
        const ready = s !== 0 || i < 2
        const color = i === 2 ? gold : blue
        const h = ready ? 12 * values[i] : 0
        platform(w, x, 8, -70, 137, 121)
        if (h) disc(w, [x, 8, -70], 48, h, color)
        w.label([x, 129, -70], ['Weight', 'Prediction', 'Loss'][i], w.ink, 22)
        w.label([x, 8 + h, -70], ready ? num(values[i]) : '?', w.ink, 26)
        if (i < 2) {
          const u = g.s === i ? t : s > i ? 1 : 0
          if (s >= i) {
            arc(w, [x + 53, 44, -70], [x + 237, 44, -70], u, blue, 18, 4)
            w.label([x + 145, 103, -70], i ? '½ error²' : '× 2', g.accent, 20)
          }
        }
        if (s < 2) continue
        const received = s === 3 || i === 2 ? 1 : i === 1 ? g.during(0, 0.5) : g.during(0.5, 1)
        platform(w, x, -107, 94, 137, 96)
        if (received > 0) disc(w, [x, -107, 94], 40, gradients[i] * received * 13, teal)
        w.label([x, -143, 94], received > 0 ? 'Slope ' + num(gradients[i], 3) : '?', g.green, 21)
        if (i > 0) {
          arc(
            w,
            [x - 47, -73, 94],
            [x - 246, -73, 94],
            s === 3 ? 1 : i === 2 ? g.during(0, 0.5) : g.during(0.5, 1),
            teal,
            24,
            4,
          )
          w.label([x - 148, -19, 94], '× ' + num(i === 2 ? error : 2), g.green, 21)
        }
      }
      if (s < 2)
        w.label([0, -109, 94], s === 0 ? 'Prediction − target = 2' : '½ × 2² = 2', w.ink, 24, 435)
    },
    0.12,
    0.36,
  )
}
