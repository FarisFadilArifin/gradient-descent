import type { Studio } from './sceneKit'
import { worldScene } from './world'
import { spatialTrial } from './practiceSpatial'
import { costs } from './practiceFoundationScenes'
import {
  type World,
  type Vec,
  blue,
  teal,
  orange,
  gray,
  white,
  ice,
  navy,
  deck,
  move,
  mix,
  dot,
  num,
  sign,
  arc,
  wheel,
  span,
  tiles,
  note,
  cylinder,
  ring,
  tau,
} from './practiceKit'

function shoppers(g: World, x: number, a: number, b: number) {
  const at = (v: number) => 80 * (v - 4.5)
  deck(g, [0, -28, 0], 806, 159)
  for (let i = 0; i <= 9; i++) {
    const u = at(i)
    g.line([u, -25, -68], [u, -25, 68], gray, 1.5)
    g.label([u, -52, 95], String(i), g.ink, 19, 52)
  }
  for (const [i, v] of [2, 8].entries()) {
    const u = at(v),
      c = i ? teal : blue
    g.box([u, 17, -43], [5, 87, 5], navy)
    g.box([u + 25, 44, -43], [50, 36, 6], c)
    g.label([u + 25, 44, -39], i ? 'B' : 'A', g.ink, 21, 39)
    const row: Vec = [at(x), -11, i ? 39 : -7]
    span(g, row, u, c, 25, 15)
    g.label([i ? 277 : -277, 98, 0], (i ? 'B · ' : 'A · ') + num(i ? b : a) + ' steps', g.ink, 21)
  }
  for (const v of [2, 9]) g.ball([at(v), -9, 61], 12, gray)
  g.box([at(x), 0, 13], [5, 47, 91], orange, 0.7)
  dot(g, [at(x), 32, 11], orange, 15)
  note(g, 0, 'Shopper $' + 10 * x, true, 193)
}

function loaves(g: World, x: number, a: number, b: number) {
  const pos = (v: number) => (v - 65) * 22
  deck(g, [0, -27, 0], 775, 189)
  for (const [i, v] of [80, 50].entries()) {
    const c = i ? teal : blue,
      z = i ? 53 : -53
    span(g, [pos(v), -9, z], pos(x), c, 33, 20)
    cylinder(g, [pos(v), 0, z], 23, 21, c)
    g.label([pos(v), 36, z], String(v), g.ink, 21, 65)
  }
  g.box([pos(x), 8, 0], [6, 85, 192], orange, 0.75)
  for (const i of [-1, 0, 1]) {
    g.ball([pos(x) + 11 * i, 58, 0], 17, orange)
    g.line([pos(x) + 11 * i - 3, 72, -6], [pos(x) + 11 * i + 3, 72, 6], white, 3)
  }
  note(g, -241, 'Sunday · off by ' + b, false, 277)
  note(g, 201, 'Monday · off by ' + a, true, 280)
  note(g, 209, 'Sold ' + x, false, 201)
}
function phones(g: World, x: number) {
  for (const i of [0, 1]) {
    const u = i ? 221 : -221,
      v = i ? x : 20
    tiles(g, [u, -17, 0], 10, 10, 20, v, blue)
    for (let j = 0; j < v; j++) {
      const p: Vec = [u + ((j % 10) - 4.5) * 20, 7, (Math.floor(j / 10) - 4.5) * 20]
      g.box(p, [12, 19, 5], navy)
      g.box(move(p, 0, 1, 3), [9, 13, 1], j >= 20 ? teal : ice)
    }
    note(g, u, (i ? 'Now · ' : 'Training · ') + v + ' phones', false, 324)
  }
  arc(g, [-99, 0, 0], [101, 0, 0], 32, 0, teal)
  note(g, 0, sign(x - 20) + ' per 100', true, 222)
}
function calls(g: World, x: number, a: number) {
  tiles(g, [-267, -15, 0], 10, 10, 19, x, teal)
  for (let i = 0; i < 2; i++) {
    const count = i ? 6 : x
    const o: Vec = [167, i ? -20 : 18, i ? 55 : -55]
    deck(g, o, 459, 60)
    for (let j = 0; j < count; j++) {
      const p = move(o, (j - 5.5) * 36)
      cylinder(g, p, 15.7, 12, i ? orange : teal)
      ring(g, move(p, 0, 13), 12, white, 2)
    }
  }
  note(g, -267, '100 calls', false, 197)
  note(g, 159, x + ' extra × $50 = $' + a, true, 403)
  note(g, 159, '$300 · 6 coins of $50', false, 369)
}
function piece(g: World, p: Vec, type: 'king' | 'queen' | 'rook', dark = false) {
  const body = dark ? navy : white,
    edge = dark ? blue : gray
  cylinder(g, p, 27, 7, edge)
  cylinder(g, move(p, 0, 7), 23, 9, body)
  cylinder(g, move(p, 0, 16), 14, 27, body)
  cylinder(g, move(p, 0, 43), 20, 6, edge)
  if (type === 'king') {
    g.ball(move(p, 0, 57), 14, body)
    g.box(move(p, 0, 79), [6, 23, 5], blue)
    g.box(move(p, 0, 82), [19, 5, 5], blue)
  } else {
    const rook = type === 'rook'
    for (let i = 0; i < 6; i++) {
      const v = move(p, 17 * Math.cos((tau * i) / 6), 55, 17 * Math.sin((tau * i) / 6))
      g.box(v, [10, rook ? 15 : 22, 9], body)
      if (!rook) g.ball(move(v, 0, 14), 5, orange)
    }
  }
}
function pin(g: World, x: number) {
  const at = (file: number, rank: number): Vec => [(rank - 4.5) * 91, -30, (file - 0.5) * 93]
  deck(g, [0, -37, 0], 731, 182)
  for (let i = 0; i < 2; i++)
    for (let j = 1; j <= 8; j++) g.box(move(at(i, j), 0, -3), [90, 6, 90], (i + j) % 2 ? gray : ice)
  const king = at(0, 1),
    enemy = at(0, 8),
    guard = at(x === 1 ? 1 : 0, x === 2 ? 3 : 2),
    hit = x === 1 ? king : guard
  piece(g, king, 'king')
  piece(g, enemy, 'rook', true)
  piece(g, guard, 'rook')
  const p = move(enemy, -30, 17),
    q = move(hit, 28, 17)
  g.arrow(p, q, x === 1 ? orange : teal, 6)
  dot(g, mix(p, q, g.phase), x === 1 ? orange : teal, 7)
  note(g, -309, 'King · e1', true, 165)
  note(g, 309, 'Rook · e8', true, 178)
  note(g, 0, x === 1 ? 'King exposed' : 'Attack blocked', true, 246)
  note(g, -164, 'White rook · ' + ['e2', 'f2', 'e3'][x], false, 278)
}
function exchange(g: World, x: number, a: number) {
  for (const [j, n] of [5, 9].entries()) {
    const u = j ? 193 : -193,
      c = j ? orange : teal
    deck(g, [u, -52, 0], 292, 117)
    piece(g, [u - 71, -51, 0], j ? 'queen' : 'rook', !j)
    if (x > j) arc(g, [u - 43, -21, 0], [u + 32, -12, 0], 33, 0, c)
    for (let k = 0; k < n; k++) {
      const p: Vec = [u + 67, -50 + k * 12, 0]
      cylinder(g, p, 36, 10, x > j ? c : gray)
      ring(g, move(p, 0, 10), 34, ice, 1)
    }
    note(g, u, j ? 'Queen · 9' : 'Rook · 5', true, 173)
    note(g, u, x > j ? (j ? 'Black takes' : 'White takes') : 'Still on board', false, 215)
  }
  g.label([0, 26, 0], 'White', g.ink, 18, 90)
  g.label([0, -17, 0], sign(a), g.ink, 29, 84)
}
function search(g: World, x: number, prune: boolean) {
  const scores = prune
    ? [
        [3, 5],
        [x, null],
      ]
    : [
        [5, x],
        [1, 2],
      ]
  for (const [i, replies] of scores.entries()) {
    const u = i ? 201 : -201,
      c = i ? teal : blue,
      low = prune && i ? x : Math.min(...replies.map((v) => v ?? Infinity))
    const parent: Vec = [u, 28, -65]
    g.box(parent, [119, 36, 57], c)
    g.label(move(parent, 0, 0, 30), (prune && i ? '≤ ' : '') + low, g.ink, 23, 104)
    for (const [j, v] of replies.entries()) {
      const p: Vec = [u + (j - 0.5) * 194, -52, 56]
      const skip = v === null && x <= 3
      if (v === low) arc(g, move(p, 0, 18), parent, 7, 5, c, 6)
      else if (!skip) g.line(parent, p, gray, 3)
      cylinder(g, p, 42, 22, v === low ? c : v === null ? ice : gray)
      if (skip)
        for (const dir of [-1, 1])
          g.line(move(p, -34, 32, dir * 24), move(p, 34, 32, -dir * 24), orange, 6, 1, 75)
      else g.label(move(p, 0, 23), v === null ? '?' : String(v), g.ink, 22, 54)
      note(
        g,
        p[0],
        skip
          ? 'Skip'
          : v === null
            ? 'Check next'
            : v === low
              ? prune && i
                ? 'Revealed'
                : 'Lowest'
              : 'Reply',
        false,
        161,
      )
    }
    note(g, u, prune ? (i ? 'New move' : 'Known move') : i ? 'Quiet move' : 'Capture', true, 226)
  }
}
function channel(g: World, x: number) {
  for (const side of [-1, 1]) {
    const u = side * 275
    deck(g, [u, -44, 0], 177, 177)
    for (const [j, value] of [0, 0, 2, 6].entries()) {
      const v = side < 0 ? value : value * x,
        p: Vec = [u + ((j % 2) - 0.5) * 86, -42, (0.5 - Math.floor(j / 2)) * 86]
      g.box(move(p, 0, 4 + 6 * v), [81, 8 + v * 12, 81], v > 0 ? (side < 0 ? blue : teal) : ice)
      g.label(move(p, 0, 12 + 12 * v), num(v), g.ink, 21, 77)
    }
    note(g, u, side < 0 ? 'Input' : 'Scaled', true)
  }
  for (const [i, y] of [2, 6].entries()) {
    const p: Vec = [-185, 12 * y - 34, -43],
      q: Vec = [185, 12 * y * x - 34, -43]
    const middle: Vec = [0, 0, i ? -38 : 38]
    arc(g, p, middle, 14, -10, blue, 4)
    if (x) arc(g, middle, q, 14, -10, teal, 2 + x * 4)
  }
  g.box([0, 0, 0], [24, 122, 143], teal, 0.38)
  note(g, 0, 'One gate × ' + num(x), false, 257)
}
function mask(g: World, x: number) {
  const center: Vec = [-138, -25, 0]
  deck(g, center, 301, 271)
  for (let j = 0; j < 90; j++) {
    const p = move(center, ((j % 10) - 4.5) * 30, 0, (Math.floor(j / 10) - 4) * 30)
    const hit = j < x,
      miss = j < 50 && !hit,
      extra = j >= 50 && j < 90 - x
    const h = hit ? 26 : miss || extra ? 13 : 3
    g.box(move(p, 0, h / 2), [29, h, 29], hit ? teal : miss ? blue : extra ? orange : ice)
  }
  const v = 270 * (g.phase - 0.5)
  g.line(move(center, -156, 28, v), move(center, 156, 28, v), white, 4, 1, 125)
  for (const [j, label] of [x + ' shared', 50 - x + ' missed', 40 - x + ' extra'].entries()) {
    const p: Vec = [126, 75 - j * 74, 0]
    g.box(p, [47, 28, 47], [teal, blue, orange][j])
    g.label(move(p, 129), label, g.ink, 22)
  }
}

function votes(g: World, x: number, users: boolean, b: number) {
  if (users) {
    for (const i of [0, 1]) {
      const u = i ? 211 : -211,
        start = i ? 3 : 4,
        score = start + (x === 1 ? 1 : -1)
      deck(g, [u, -30, 0], 302, 99)
      for (let j = 0; j < 5; j++) {
        const p: Vec = [u + (j - 2) * 55, -6, 0]
        const at = (k: number, dy: number): Vec =>
          move(
            p,
            Math.sin((k * tau) / 10) * (k % 2 ? 12 : 23),
            dy,
            Math.cos((k * tau) / 10) * (k % 2 ? 12 : 23),
          )
        const c = j < score ? orange : ice
        for (let k = 0; k < 10; k++) {
          g.face([move(p, 0, 11), at(k, 11), at(k + 1, 11)], c, 1, c, 1)
          g.face([at(k, 11), at(k + 1, 11), at(k + 1, -6), at(k, -6)], j < score ? '#c06a0d' : gray)
        }
      }
      const mark = u - 137.5 + 55 * start
      g.box([mark, 0, 0], [5, 91, 74], teal, 0.82)
      span(g, [mark, -28, 70], mark + 55 * (score - start), teal, 14, 12)
      note(g, u, (i ? 'B' : 'A') + ' · ' + score + ' stars', true)
      note(g, u, score + ' − ' + start + ' = ' + sign(score - start), false)
    }
  } else {
    wheel(g, [-251, 0, 0], x / 100, 109, blue, orange)
    note(g, -251, 'A · ' + x + '%', true)
    note(g, -251, 'B · ' + (100 - x) + '%', false)
    const pos = (v: number) => 166 + 191 * (v - 3)
    deck(g, [166, -19, 0], 404, 151)
    span(g, [pos(3), 0, -36], pos(3 + x / 100), blue, 48)
    span(g, [pos(3 + x / 100), 0, 35], pos(b), orange, 48)
    g.line([pos(3 + x / 100), 8, -36], [pos(3 + x / 100), 8, 35], navy, 2)
    dot(g, [pos(b), 17, 35], teal, 10)
    note(g, 156, '3 + ' + num(x / 100) + ' − ' + num(1 - x / 100), true, 307)
    note(g, 160, 'Prediction ' + num(b), false, 282)
  }
}
function ranking(g: World, x: number) {
  const order = ['A', 'B']
  order.splice(x - 1, 0, 'C')
  for (const i of [0, 1]) {
    const u = i ? 216 : -216
    for (const [j, film] of order.entries()) {
      const visible = j < i + 2,
        selected = film === 'C'
      const p: Vec = [u + (j - 1) * 107, visible ? 0 : -39, 23 * j]
      const c = selected ? (visible ? teal : orange) : gray
      g.box(p, [92, 117, 15], c, visible ? 1 : 0.4)
      for (const side of [-1, 1])
        for (let k = -3; k <= 3; k++) g.box(move(p, side * 37, k * 14, 9), [6, 7, 2], white)
      g.label(move(p, 0, 0, 9), film, g.ink, 29, 56)
      if (visible && selected)
        g.line(move(p, -31, 45 - 90 * g.phase, 12), move(p, 31, 45 - 90 * g.phase, 12), white, 3)
    }
    note(g, u, 2 + i + ' visible slots', true)
    note(g, u, x > 2 + i ? 'C hidden · 0' : 'C earns 1 / ' + x, false)
  }
}
export function drawApplication(studio: Studio, slug: string, x: number, a: number, b: number) {
  const scenes: Record<string, (g: World) => void> = {
    clustering: (g) => shoppers(g, x, a, b),
    forecast: (g) => loaves(g, x, a, b),
    pipelines: (g) => phones(g, x),
    decisions: (g) => calls(g, x, a),
    'chess-engine': (g) => pin(g, x),
    'chess-evaluation': (g) => exchange(g, x, a),
    minimax: (g) => search(g, x, false),
    'alpha-beta': (g) => search(g, x, true),
    'channel-attention': (g) => channel(g, x),
    'segmentation-training': (g) => mask(g, x),
    recommender: (g) => votes(g, x, true, b),
    'neighbor-scores': (g) => votes(g, x, false, b),
    ranking: (g) => ranking(g, x),
    'alert-policy': (g) => costs(g, x, a, b, false),
  }
  const draw = scenes[slug]
  if (!draw) return spatialTrial(studio, slug, x, a, b)
  const pitch: Record<string, number> = {
    clustering: 0.53,
    forecast: 0.52,
    pipelines: 0.78,
    decisions: 0.73,
    'chess-engine': 0.63,
    'channel-attention': 0.62,
    'segmentation-training': 0.64,
    recommender: 0.77,
    'neighbor-scores': 0.65,
    'alert-policy': 0.56,
  }
  worldScene(studio.view, draw, 0.04, pitch[slug] ?? 0.39)
}
