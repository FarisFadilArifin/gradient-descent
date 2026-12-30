import {
  type World,
  type Vec,
  blue,
  teal,
  cyan,
  ice,
  orange,
  navy,
  white,
  move,
  tiles,
  arc,
  base,
  below,
  scan,
  label,
  topView,
  frame,
} from './guideVisionKit'
import { stack, track, n } from './modelSceneKit'
import type { Stage } from './guideSpec'
export {
  blue,
  teal,
  cyan,
  ice,
  orange,
  navy,
  white,
  move,
  tiles,
  arc,
  base,
  below,
  scan,
  label,
  topView,
  frame,
  stack,
  track,
  n,
}
export type { Stage, World, Vec }
export const dist = (i: number, j: number) => Math.hypot(i - 6.5, j - 7.5)
export const part = (i: number, j: number) => dist(i, j) < 4.8
export const stripe = (i: number, j: number) => !part(i, j) && i % 4 === 2
export const rim = (i: number, j: number) => Math.abs(dist(i, j) - 4.55) < 0.62
export const bright = (i: number, j: number) => Math.hypot(i - 13, j - 4) < 1.7
export function surface(
  g: World,
  x: number,
  what: 'camera' | 'rim' | 'stripe' | 'light' | 'mask' | 'weight' | 'gated' | 'mixed',
  k = 1,
  w = 282,
  stripeGain = 0.35,
) {
  const p = base(x)
  tiles(g, p, w, 16, (i, j) => {
    const isPart = part(i, j),
      edge = rim(i, j),
      glint = bright(i, j)
    if (what === 'camera')
      return isPart
        ? [edge ? golden : orange, edge ? 23 : 17]
        : glint
          ? [white, 9]
          : [stripe(i, j) ? '#94b6da' : navy, 5]
    if (what === 'mask') return isPart ? [teal, 36] : [ice, 4]
    if (what === 'weight') return [isPart ? teal : ice, 5 + 60 * (isPart ? 1 : k)]
    const raw =
      what === 'rim'
        ? +edge
        : what === 'stripe'
          ? +stripe(i, j)
          : what === 'light'
            ? +glint
            : edge
              ? 1
              : glint
                ? 0.94
                : stripe(i, j)
                  ? stripeGain
                  : 0
    const v = raw * (what === 'gated' ? (isPart ? 1 : k) : k)
    return v ? [glint ? orange : stripe(i, j) ? cyan : blue, 5 + 77 * v] : [navy, 5]
  })
}
const golden = '#ffd063'
type Plate = (g: World, x: number, k: number, v: number[]) => void
export function pair(
  tab: string,
  title: string,
  note: Stage['note'],
  left: string,
  first: Plate,
  right: string,
  second: Plate,
  control?: Stage['control'],
): Stage {
  return {
    tab,
    title,
    note,
    view: topView,
    control,
    draw(g, x, v) {
      first(g, -218, x, v)
      second(g, 218, x, v)
      arc(g, [-67, 12, 0], [67, 12, 0], 56, 0, blue, 5)
      below(g, -218, left, 325)
      below(g, 218, right, 325)
    },
  }
}
export const camera: Plate = (g, x) => {
  surface(g, x, 'camera')
  scan(g, base(x), 282)
}
export const ringMap: Plate = (g, x) => surface(g, x, 'rim')
export const mask: Plate = (g, x) => surface(g, x, 'mask')
export function coarse(g: World, x: number, side: number, weight = 0, cutoff?: number) {
  const ratio = 16 / side
  tiles(
    g,
    base(x),
    278,
    16,
    (i, j) => {
      const a = Math.floor(i / ratio) * ratio,
        b = Math.floor(j / ratio) * ratio
      let n = 0
      for (let u = 0; u < ratio; u++) for (let v = 0; v < ratio; v++) n += +part(a + u, b + v)
      const h = (n / ratio ** 2) * (1 - weight) + weight * +part(i, j)
      if (cutoff !== undefined) return h >= cutoff ? [teal, 42] : [ice, 5]
      return [h > 0.8 ? blue : h > 0.05 ? cyan : ice, 4 + h * 62]
    },
    ratio,
    4,
  )
}
export function patch(g: World, x: number, k = 1) {
  for (let i = 0; i < 4; i++) {
    const v = [0, 0, 2, 6][i] * k
    const p = move(base(x), i % 2 ? 56 : -56, 0, i < 2 ? -84 : 65)
    g.box(move(p, 0, v * 8), [107, 10 + v * 16, 107], i === 3 ? blue : i === 2 ? teal : ice)
    label(g, move(p, 0, 24 + v * 16, i < 2 ? -20 : 10), n(v), 85)
  }
}
export function gates(g: World, x: number, vals: number[], tilt = false) {
  const centers = vals.map((_, i): Vec => [x + (i - (vals.length - 1) / 2) * 56, -58, 0])
  centers.forEach((p, i) => {
    const h = vals[i] * 19
    g.box(move(p, 0, h / 2), [46, h, 79], i === 7 ? orange : blue)
    label(g, move(p, 0, h + 37), n(vals[i]), 46, 22)
    if (tilt) track(g, [move(p, 0, -2), [x, -128, 35]], teal, 3, i * 0.11)
  })
}
export function blendPaths(g: World, x: number, extra: number, side: number) {
  const a: Vec = [-300, -37, 0],
    b: Vec = [-298, 111, 0],
    c: Vec = [-45, -37, 0],
    d: Vec = [246, -37, 0]
  stack(g, a, 8, 82, 99, 140, blue)
  if (x) stack(g, b, x, 88, 62, 95, teal)
  track(g, [move(a, 50), move(c, -65)], blue, 6)
  if (x) arc(g, move(b, 50), move(c, 0, 66), 57, -10, teal, 5)
  stack(g, c, 8, 115, 119, 125, blue)
  if (x) stack(g, move(c, 0, 0, 89), x, 115, 119, 12 * x, teal)
  arc(g, move(c, 84), move(d, -131), 66)
  coarse(g, 246, side, extra)
  label(g, move(b, 0, 52), x + ' saved')
  label(g, move(a, 0, -108), '8 enlarged')
  label(g, move(c, 0, -134), 8 + x + ' channels')
  below(g, 246, 'Refined outline')
}
