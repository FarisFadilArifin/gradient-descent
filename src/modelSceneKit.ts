import { monarch } from './monarch.ts'
import type { World, Vec } from './world'
import type { Architecture } from './architectureSpec'

export type LessonScene = (g: World, x: number, a: number, b: number) => void
export type Model = Architecture
export type { World, Vec }
export const blue = '#2065fb',
  teal = '#00b9ad',
  orange = '#ff8a36',
  gold = '#ffc76a',
  navy = '#153369',
  ice = '#c7e4ff',
  white = '#f6fbff',
  violet = '#786df6',
  cyan = '#49daff'
export const tau = Math.PI * 2
export const n = (v: number) => String(+v.toFixed(2))
export function mix(a: Vec, b: Vec, p: number): Vec {
  return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p]
}
export const move = (p: Vec, dx = 0, dy = 0, dz = 0): Vec => [p[0] + dx, p[1] + dy, p[2] + dz]
export function labels(g: World, ...texts: string[]) {
  const span = texts.length === 2 ? 435 : texts.length === 3 ? 253 : 188
  texts.forEach((text, i) =>
    g.label([(i - (texts.length - 1) / 2) * span, -132, 16], text, g.ink, 22, span - 18),
  )
}
export function track(g: World, pts: Vec[], color = blue, width = 4, offset = 0) {
  // Short segments sort against crossing paths and occluding objects at
  // their own depths. One long chord would float in front of both endpoints.
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i]
    const parts = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 27)
    for (let k = 0; k < parts; k++) {
      const u = mix(a, b, k / parts),
        v = mix(a, b, (k + 1) / parts)
      g.line(u, v, color, width, 0.92)
      if (width >= 5) g.line(move(u, 1, 1, 1), move(v, 1, 1, 1), white, width * 0.19, 0.48)
    }
  }
  const p = ((g.phase + offset) % 1) * (pts.length - 1)
  const i = Math.min(pts.length - 2, Math.floor(p)),
    pos = mix(pts[i], pts[i + 1], p - i)
  g.ball(pos, Math.max(7, width * 1.2), color, 0.32)
  g.ball(pos, Math.max(4, width * 0.72), white, 1, 1.5)
}
export function arc(g: World, a: Vec, b: Vec, h = 40, d = 0, color = blue, width = 4, offset = 0) {
  const path: Vec[] = []
  for (let i = 0; i <= 18; i++) {
    const t = i / 18,
      rise = 4 * t * (1 - t)
    path.push(move(mix(a, b, t), 0, rise * h, rise * d))
  }
  track(g, path, color, width, offset)
}
export function deck(g: World, p: Vec, w: number, d: number) {
  // A deck is always below its samples. Sort it as one backing layer rather
  // than letting its large front face hide the far half of the sample grid.
  const bias = g.project([0, 1, 0])[2] < 0 ? 500 : -500
  const level = (dy: number) => [
    move(p, -w / 2 - 4, dy, -d / 2 - 4),
    move(p, w / 2 + 4, dy, -d / 2 - 4),
    move(p, w / 2 + 4, dy, d / 2 + 4),
    move(p, -w / 2 - 4, dy, d / 2 + 4),
  ]
  const top = level(0),
    rim = level(-4),
    base = level(-19)
  g.face(top, ice, 1, white, 2, bias)
  g.face(base, navy, 1, ice, 1, bias)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    g.face([top[i], top[j], rim[j], rim[i]], white, 1, ice, 1, bias)
    g.face([rim[i], rim[j], base[j], base[i]], navy, 1, navy, 1, bias)
    const len = i % 2 ? d : w
    const marks = Math.floor(len / 14)
    for (let k = 1; k < marks; k++) {
      const pt = mix(rim[i], rim[j], k / marks)
      g.line(move(pt, 0, -2), move(pt, 0, k % 5 === 0 ? -10 : -6), cyan, 1.4, 0.56, bias + 1)
    }
  }
}
export function ring(g: World, c: Vec, r: number, color: string, w = 3, opacity = 1) {
  const at = (i: number) => move(c, r * Math.cos((tau * i) / 32), 0, r * Math.sin((tau * i) / 32))
  for (let i = 0; i < 32; i++) g.line(at(i), at(i + 1), color, w, opacity)
}
export function cylinder(g: World, base: Vec, r: number, h: number, color: string, opacity = 1) {
  const top: Vec[] = []
  const at = (i: number, z: number) =>
    move(base, r * Math.cos((tau * i) / 24), z, r * Math.sin((tau * i) / 24))
  for (let i = 0; i < 24; i++) {
    const wall = [at(i, 0), at(i + 1, 0), at(i + 1, h), at(i, h)]
    g.face(wall, color, opacity)
    const shine = Math.sin(((i + 0.5) * tau) / 24 - 0.7)
    g.face(
      wall,
      shine > 0 ? white : navy,
      (shine > 0 ? 0.5 * Math.pow(shine, 10) : -0.6 * shine) * opacity,
    )
    top.push(at(i, h))
  }
  g.face(top, color, opacity)
  g.face(top.map((p) => move(p, 0, -h)).reverse(), color, opacity)
}
export function tank(g: World, centerX: number, fills: [number, string][], scale = 158) {
  const c: Vec = [centerX, -64, 0],
    r = 61
  cylinder(g, move(c, 0, -16), r + 9, 14, navy)
  ring(g, c, r + 7, ice, 5)
  let y = 0
  for (const [v, color] of fills) {
    if (v > 0) {
      cylinder(g, move(c, 0, y), r - 4, v * scale, color)
      y += v * scale
      ring(g, move(c, 0, y), r - 4, white, 2)
    }
  }
  cylinder(g, c, r, scale, ice, 0.14)
  ring(g, move(c, 0, scale), r, ice, 4)
  for (let i = 0; i <= 10; i++) {
    const p = move(c, r * 0.75, (i * scale) / 10, r * 0.68)
    g.line(p, move(p, i % 5 ? 9 : 17), navy, 2)
  }
}
export function grid(
  g: World,
  center: Vec,
  side: number,
  width: number,
  tile: (i: number, j: number) => [number, string],
  gap = 0.94,
) {
  const step = width / side
  deck(g, center, width, width)
  for (let i = 0; i < side; i++)
    for (let j = 0; j < side; j++) {
      const [h, color] = tile(i, j)
      g.box(
        move(center, (i + 0.5 - side / 2) * step, h / 2, (j + 0.5 - side / 2) * step),
        [step * gap, h, step * gap],
        color,
      )
    }
}
export function outline(g: World, c: Vec, w: number, d: number, col: string, stroke = 3) {
  const at = (x: number, z: number) => move(c, (x * w) / 2, 0, (z * d) / 2)
  const corners = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)]
  corners.forEach((p, i) => g.line(p, corners[(i + 1) % 4], col, stroke))
}
export function stack(
  g: World,
  c: Vec,
  count: number,
  w: number,
  h: number,
  depth: number,
  color: string,
) {
  for (let i = 0; i < count; i++) {
    const step = depth / count
    const p = move(c, 0, 0, step * (i + 0.5 - count / 2))
    g.box(p, [w, h, Math.min(step * 0.76, 13)], i === count - 1 ? color : i % 2 === 0 ? ice : blue)
  }
}
export function chip(g: World, p: Vec, w: number, d: number, color: string) {
  g.box(p, [w, 25, d], navy)
  g.box(move(p, 0, 14), [w - 6, 9, d - 6], color)
  for (let i = 0; i < 5; i++)
    for (let k = -1; k <= 1; k += 2)
      g.box(move(p, (i - 2) * w * 0.17, 0, d * k * 0.5), [w * 0.09, 6, 13], ice)
}

// Sample the same photograph for whole images, patch crops and masks.
export function wing(u: number, v: number) {
  if (Math.abs(u) >= 1 || Math.abs(v) >= 1) return white
  const color = monarch[Math.floor((v + 1) * 20) * 60 + Math.floor((u + 1) * 30)]
  // Remove the neutral background of the specimen photo in the garden mask.
  return parseInt(color.slice(4), 16) > 177 ? white : '#' + color
}
export function butterfly(g: World, c: Vec, w: number, side: number, split = side) {
  const cell = w / side
  const gap = Math.min(3, cell * 0.23)
  deck(g, c, w + gap * (side / split - 1), w + gap * (side / split - 1))
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const px = (k: number) =>
        (k + 0.5 - side / 2) * cell + gap * (Math.floor(k / split) - (side / split - 1) / 2)
      const u = ((i + 0.5) * 2) / side - 1,
        v = ((j + 0.5) * 2) / side - 1
      g.box(move(c, px(i), 4, px(j)), [cell * 0.98, 8, cell * 0.98], wing(u, v))
    }
}
