import type { Stage, Question, Guide } from './guideSpec'
import {
  type Vec,
  type World,
  blue,
  cyan,
  deck,
  gold,
  ice,
  mix,
  move,
  navy,
  orange,
  teal,
  track,
  white,
  tau,
} from './modelSceneKit'
export {
  type Vec,
  type World,
  arc,
  blue,
  cyan,
  deck,
  gold,
  ice,
  mix,
  move,
  navy,
  orange,
  teal,
  track,
  white,
  tau,
  n,
  cylinder,
  ring,
} from './modelSceneKit'
export type { Guide }
export function step(
  tab: string,
  title: string,
  note: Stage['note'],
  draw: NonNullable<Stage['draw']>,
  control?: Stage['control'],
  view: [number, number] = [0.12, 0.35],
): Stage {
  return { tab, title, note, draw, control, view }
}
export function lesson(
  intro: string,
  steps: [Stage, Stage, Stage, Stage],
  a: Question,
  b: Question,
): Guide {
  return { intro, steps, recall: [a, b] }
}
export function say(g: World, x: number, y: number, text: string, w = 216, z = 0) {
  g.label([x, y, z], text, g.ink, 23, w)
}
export const wave = (g: World, k = 0) => 0.5 + 0.5 * Math.sin(tau * (g.phase + k))
export function person(g: World, p: Vec, color: string, s = 1) {
  const q = (x: number, y: number, z = 0) => move(p, x * s, y * s, z * s)
  for (const k of [-1, 1]) {
    g.box(q(k * 7, 10), [9 * s, 20 * s, 10 * s], navy)
    g.box(q(k * 15, 31), [6 * s, 21 * s, 10 * s], color)
  }
  g.box(q(0, 32), [25 * s, 25 * s, 16 * s], color)
  g.ball(q(0, 58), 11 * s, gold)
}
export function platform(g: World, x: number, w = 215, d = 150, y = -52) {
  deck(g, [x, y, 0], w, d)
}
export function store(g: World, x: number, color = blue) {
  platform(g, x, 226, 161)
  g.box([x, 14, -11], [174, 128, 91], white)
  g.box([x, 14, 37], [155, 113, 8], navy)
  g.box([x + 41, 0, 45], [49, 104, 10], cyan)
  g.box([x - 31, 14, 45], [70, 64, 10], ice)
  for (let i = -4; i <= 4; i++) {
    g.box([x + 21 * i, 79, 39], [21, 11, 74], i % 2 ? white : color)
    g.box([x + 21 * i, 64, 74], [21, 24, 8], i % 2 ? white : color)
  }
  g.box([x - 30, 7, 52], [58, 6, 11], color)
  for (let i = -1; i <= 1; i++) g.box([x - 30 + i * 18, 18, 54], [13, 17, 10], i ? orange : teal)
  person(g, [x + 40, -52, 83 - 35 * g.phase], color)
}
export function slip(g: World, x: number, y: number, id: string, value: string, color = blue) {
  const p: Vec = [x, y, 0]
  g.box(p, [135, 147, 12], white)
  g.box(move(p, 0, 55, 7), [135, 26, 6], color)
  for (let j = 0; j < 11; j++) g.box(move(p, (j - 5) * 7, -49, 7), [j % 3 ? 4 : 2, 21, 4], navy)
  say(g, x, y + 22, id, 120, 12)
  say(g, x, y - 12, value, 120, 12)
}
export function coins(g: World, x: number, qty: number, caption: string, color = gold) {
  platform(g, x, 140, 113, -70)
  for (let i = 0; i < qty; i++) {
    const p: Vec = [x, -63 + 10 * i + (i === qty - 1 ? 10 * wave(g) : 0), 0]
    const rim: Vec[] = []
    for (let k = 0; k < 16; k++) {
      const a = (tau * k) / 16
      rim.push(move(p, 47 * Math.cos(a), 3, 47 * Math.sin(a)))
    }
    for (let k = 0; k < 16; k++) {
      const a = rim[k],
        b = rim[(k + 1) % 16]
      g.face([a, b, move(b, 0, -8), move(a, 0, -8)], k % 2 ? orange : color)
    }
    g.face(rim, color, 1, white, 1)
  }
  say(g, x, -139, caption, 198)
}
export function line(g: World, a: Vec, b: Vec, c = blue) {
  track(g, [a, b], c, 4)
  g.arrow(mix(a, b, 0.88), b, c, 4)
}
export function tileBoard(
  g: World,
  x: number,
  cols: number,
  rows: number,
  size: number,
  color: (i: number) => string,
  y = -27,
) {
  deck(g, [x, y, 0], cols * size, rows * size)
  for (let i = 0; i < cols * rows; i++) {
    const c = color(i),
      h = c === ice ? 5 : 13 + 5 * wave(g, i / cols)
    g.box(
      [
        x + ((i % cols) - (cols - 1) / 2) * size,
        y + h / 2,
        (Math.floor(i / cols) - (rows - 1) / 2) * size,
      ],
      [size * 0.89, h, size * 0.89],
      c,
    )
  }
}
export function meter(g: World, x: number, y: number, width: number, share: number, color = blue) {
  const p: Vec = [x, y, 0]
  g.box(p, [width, 24, 46], ice)
  if (share > 0) g.box(move(p, (-width * (1 - share)) / 2, 3, 4), [width * share, 31, 50], color)
  g.ball(move(p, width * (share - 0.5), 23 + wave(g) * 7, 3), 8, color)
}
export function series(g: World, points: Vec[], color = blue) {
  for (let i = 1; i < points.length; i++) g.line(points[i - 1], points[i], color, 5, 0.94)
  const pos = g.phase * (points.length - 1),
    i = Math.floor(pos)
  g.ball(mix(points[i], points[i + 1], pos - i), 10, color)
}
export function samples(n: number, fn: (i: number) => Vec): Vec[] {
  return Array.from({ length: n }, (_, i) => fn(i))
}
