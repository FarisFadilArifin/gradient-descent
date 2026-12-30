import type { Stage } from './guideSpec'
import {
  type World,
  type Vec,
  blue,
  teal,
  orange,
  gold,
  navy,
  ice,
  white,
  violet,
  cyan,
  tau,
  move,
  wing,
  track,
  arc,
  deck,
  outline,
} from './modelSceneKit.ts'

// A picture is sampled in normalized coordinates so that a coarser camera,
// a moved filter and a divided patch grid all see the very same subject.
export type Picture = (u: number, v: number) => string
export const red = '#ec3c4b',
  green = '#139761'
export const seven: Picture = (u, v) =>
  (Math.abs(u) < 0.61 && Math.abs(v + 0.63) < 0.1) ||
  (v > -0.61 && v < 0.79 && Math.abs(u + v * 0.58 - 0.19) < 0.112)
    ? navy
    : white
export const parking: Picture = (u, v) => {
  if (Math.max(Math.abs(u), Math.abs(v)) > 0.88) return white
  if (Math.abs(u + 0.35) < 0.115 && Math.abs(v) < 0.7) return white
  const r = Math.hypot((u + 0.015) * 0.91, v + 0.24)
  return u > -0.35 && r < 0.45 && r > 0.222 ? white : blue
}
export const hotel: Picture = (u, v) =>
  (Math.abs(Math.abs(u) - 0.44) < 0.135 && Math.abs(v) < 0.77) ||
  (Math.abs(v) < 0.145 && Math.abs(u) < 0.48)
    ? white
    : '#c72e4a'
export const flower: Picture = (u, v) => {
  const r = Math.hypot(u, v)
  if (r < 0.21) return '#ad4a1c'
  if (r < 0.69 + 0.21 * Math.cos(8 * Math.atan2(v, u))) return '#eea71c'
  return Math.abs(u) < 0.065 && v > 0 ? green : '#e6f4ff'
}
export const shirt: Picture = (u, v) => {
  if (v < -0.77 || v > 0.81 || Math.hypot(u, v + 0.8) < 0.216) return white
  if (
    Math.abs(u) > 0.525 &&
    (v > -0.14 || Math.abs(u) > 0.94 || v < -0.79 + (Math.abs(u) - 0.52) * 0.58)
  )
    return white
  return Math.cos(18 * v) > 0 ? navy : cyan
}
export const apple: Picture = (u, v) => {
  if (Math.abs(u - 0.22) < 0.25 && Math.abs(v + 0.73 + u * 0.25) < 0.11) return green
  if (Math.abs(u + 0.1) < 0.064 && v < -0.25 && v > -0.86) return navy
  const r = Math.hypot(Math.abs(u) - 0.225, (v - 0.136) * 0.74)
  if (r > 0.5) return white
  return Math.hypot(u + 0.344, v + 0.176) < 0.124 ? '#ffafa0' : r > 0.39 ? '#b32347' : red
}
export const bug: Picture = (u, v) => {
  const x = Math.abs(u)
  if (
    Math.hypot(u, v + 0.61) < 0.3 ||
    (x < 0.064 && Math.abs(v) < 0.78) ||
    (x < 0.84 && x > 0.42 && Math.abs(Math.sin(v * 7)) < 0.29)
  )
    return navy
  if (Math.hypot(u, (v - 0.048) * 0.79) > 0.6) return '#aee3b0'
  return Math.hypot(x - 0.29, v + 0.25) < 0.109 ||
    Math.hypot(x - 0.21, v - 0.415) < 0.094 ||
    Math.hypot(x - 0.42, v - 0.06) < 0.1
    ? navy
    : red
}
export const fabric: Picture = (u, v) => {
  const a = Math.cos(12 * u) > 0.32,
    b = Math.cos(12 * v) > 0.32
  return a && b ? navy : a ? blue : b ? teal : ice
}
export const cherries: Picture = (u, v) => {
  if (Math.hypot(u + 0.36, v - 0.32) < 0.348 || Math.hypot(u - 0.33, v - 0.4) < 0.316) return red
  if (v >= -0.7 && v < 0.24 && Math.abs(Math.abs(u) - 0.36 * (v + 0.74)) < 0.052) return green
  if (
    Math.hypot((u - 0.35) * 0.57, v + 0.55 - u * 0.16) < 0.17 ||
    Math.hypot((u + 0.44) * 0.6, v + 0.52 + u * 0.23) < 0.16
  )
    return green
  return '#e2f3ff'
}
export const picture = { seven, parking, hotel, flower, wing, shirt, apple, bug, fabric, cherries }
export const base = (x: number): Vec => [x, -25, 0]
export const topView: [number, number] = [-0.19, 0.805]
export function label(g: World, p: Vec, text: string, width = 245, size = 24) {
  g.label(p, text, g.ink, size, width)
}
export function below(g: World, x: number, text: string, w = 247) {
  label(g, [x, -139, 118], text, w)
}
export function tiles(
  g: World,
  p: Vec,
  w: number,
  side: number,
  value: (i: number, j: number) => [string, number],
  group = side,
  space = 0,
) {
  const s = (w - (side / group - 1) * space) / side
  const coord = (i: number) => -w / 2 + s * (i + 0.5) + Math.floor(i / group) * space
  deck(g, p, w, w)
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const [color, h] = value(i, j)
      g.box(move(p, coord(i), h / 2, coord(j)), [s * 0.968, h, s * 0.968], color)
    }
}
export function pixel(pic: Picture, n: number, i: number, j: number) {
  return pic((2 * (i + 0.5)) / n - 1, (2 * (j + 0.5)) / n - 1)
}
export function photo(g: World, p: Vec, w: number, pic: Picture, n = 24, group = n, space = 0) {
  tiles(
    g,
    p,
    w,
    n,
    (i, j) => {
      const col = pixel(pic, n, i, j)
      return [col, col === white || col === ice ? 5 : 10]
    },
    group,
    space,
  )
}
export function frame(g: World, p: Vec, w: number, c = orange) {
  outline(g, p, w, w, c, 5)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) g.ball(move(p, (i * w) / 2, 0, (j * w) / 2), 5, white)
}
export function scan(g: World, p: Vec, w: number) {
  const mid = move(p, 0, 18, w * (g.phase - 0.5))
  for (const s of [-1, 1]) {
    const tip = move(mid, (s * w) / 2)
    g.box(tip, [14, 24, 21], blue)
    g.ball(move(tip, 0, 13), 5, cyan)
  }
  g.line(move(mid, -w / 2), move(mid, w / 2), cyan, 8, 0.63)
  g.line(move(mid, -w / 2), move(mid, w / 2), white, 2)
}
export function edges(pic: Picture, n: number, i: number, j: number) {
  const c = pixel(pic, n, i, j)
  return +(i > 0 && c !== pixel(pic, n, i - 1, j)) + +(j > 0 && c !== pixel(pic, n, i, j - 1))
}
export function relief(g: World, p: Vec, w: number, pic: Picture, n = 20, factor = 1) {
  tiles(g, p, w, n, (i, j) => {
    const hit = edges(pic, n, i, j)
    return [hit === 2 ? cyan : hit ? blue : navy, 7 + hit * 37 * factor]
  })
}
export function situation(
  title: string,
  note: string,
  pic: Picture,
  left: string,
  right: string,
  detail: (g: World, p: Vec, w: number) => void,
): Stage {
  return {
    tab: 'Situation',
    title,
    note,
    view: topView,
    draw(g) {
      const a = base(-219),
        b = base(219)
      photo(g, a, 282, pic)
      scan(g, a, 282)
      detail(g, b, 282)
      arc(g, move(a, 147, 26), move(b, -147, 26), 38, 0, blue, 5)
      below(g, -219, left, 306)
      below(g, 219, right, 306)
    },
  }
}
export function maps(
  g: World,
  p: Vec,
  count: number,
  size: number,
  colors = [blue, teal, violet, orange],
  step = 16,
) {
  for (let k = 0; k < count; k++) {
    const q = move(p, 0, (k - (count - 1) * 0.5) * step)
    g.box(q, [size, Math.min(10, step * 0.77), size], colors[k % colors.length])
    outline(g, move(q, 0, Math.min(5, step * 0.38) + 0.5), size, size, white, 1.5)
  }
}

// A group is one stage at the same resolution. Groups with shortcuts or
// parallel paths get their own topology. Repeated units are counted in text.
export type Group = [
  name: string,
  count: number,
  kind?: 'skip' | 'fork' | 'dense' | 'pairs' | 'patch' | 'token' | 'class' | 'pool' | 'head' | 'plain',
  caption?: string,
]
export function architecture(title: string, note: string, groups: Group[]): Stage {
  return {
    tab: 'Full model',
    title,
    note,
    view: [-0.245, 0.41],
    draw(g) {
      const dx = 756 / (groups.length - 1)
      groups.forEach(([name, count, kind = 'plain', caption], i) => {
        const p: Vec = [-378 + dx * i, 0, 0]
        const w = Math.min(dx * 0.54, 86),
          h = 137 - (75 * i) / (groups.length - 1)
        const k = Math.min(count, 6)
        const start = move(p, -w / 2),
          end = move(p, w / 2)
        if (i) track(g, [move(start, w - dx), start], blue, 5, i * 0.117)
        if (kind === 'fork') {
          for (let j = 0; j < 4; j++) {
            const y = (1.5 - j) * 47,
              z = (j % 2 ? 1 : -1) * 22
            const mid = move(p, 0, y, z)
            const c = [blue, teal, orange, violet][j]
            track(g, [start, mid, end], c, 4, j * 0.165)
            g.box(mid, [w * 0.58, 21, 34], c)
          }
        } else if (kind === 'head') {
          for (let j = 0; j < k; j++) {
            const q = move(p, ((j - (k - 1) / 2) * w) / k)
            for (let y = -2; y <= 2; y++) {
              g.ball(move(q, 0, y * 17), 7, y === 1 ? orange : teal)
              if (j) g.line(move(q, 0, y * 17), move(q, -w / k, (y > 0 ? y - 1 : y + 1) * 17), ice, 3)
            }
          }
        } else if (kind === 'dense') {
          for (let j = 0; j < 4; j++) {
            const q = move(p, w * (j / 3 - 0.5))
            maps(g, q, 2 + j, w * 0.235, [blue, teal, violet, orange, cyan], 16)
            if (j < 3) track(g, [move(q, 0, 14 + j * 8), move(q, w / 3, 22 + j * 8)], teal, 3)
          }
        } else if (kind === 'pairs') {
          for (let j = 0; j < 3; j++) {
            const q = move(start, w * 0.29, (j - 1) * 45)
            g.box(q, [w * 0.39, 29, 30], [blue, teal, violet][j])
            track(g, [q, move(end, -10)], teal, 3, j * 0.18)
          }
          g.box(move(end, -8), [15, 108, 43], orange)
        } else {
          for (let j = 0; j < k; j++) {
            const q = move(p, ((j - (k - 1) / 2) * w) / k)
            const color = kind === 'pool' ? teal : j % 2 === 0 ? blue : violet
            if (kind === 'class') g.box(q, [w * 0.75, 17, 48], orange)
            else if (kind === 'token' || kind === 'patch') {
              for (let s = -2; s <= (kind === 'token' ? 2 : 1); s++)
                g.box(move(q, 0, s * 23), [(w / k) * 0.75, 17, 48], s === 2 ? orange : color)
            } else g.box(q, [(w / k) * 0.68, h, h * 0.69], color)
          }
          if (kind === 'skip') {
            arc(g, start, end, h * 0.5 + 44, -28, teal, 5)
            g.ball(end, 11, teal)
            label(g, end, '+', 30, 20)
          }
        }
        label(g, move(p, 0, -148, 0), name, dx * 0.91, 23)
        if (caption) label(g, move(p, 0, 148), caption, dx * 0.94, 20)
      })
    },
  }
}
export {
  blue,
  teal,
  orange,
  gold,
  navy,
  ice,
  white,
  violet,
  cyan,
  tau,
  move,
  wing,
  track,
  arc,
  deck,
  outline,
}
export type { World, Vec }
