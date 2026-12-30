import {
  type World,
  type Vec,
  white,
  cyan,
  ice,
  teal,
  blue,
  orange,
  navy,
  tau,
  deck,
  move,
  mix,
  track,
  ring,
  arc,
  cylinder,
} from './modelSceneKit'
export {
  type World,
  type Vec,
  white,
  cyan,
  ice,
  teal,
  blue,
  orange,
  navy,
  tau,
  deck,
  move,
  mix,
  track,
  ring,
  arc,
  cylinder,
}
export const gray = '#7499cb'
export const num = (v: number) => String(+v.toFixed(3))
export const sign = (v: number) => (v > 0 ? '+' : '') + num(v)
export function note(g: World, x: number, text: string, top = false, w = 230) {
  g.label([x, top ? 106 : -106, top ? -57 : 57], text, g.ink, 22, w)
}
export function dot(g: World, p: Vec, c = orange, r = 8) {
  g.ball(p, r, c, 1, 51)
  g.ball(move(p, 0, r * 0.45, r * 0.5), r * 0.3, white, 1, 53)
}
// A thick curve with the screen depth spanning a band of constant value.
// Only the tracer moves. The response curve stays fixed as the input changes.
export function band(
  g: World,
  at: (t: number) => Vec,
  c: string,
  d = 35,
  count = 48,
  animate = true,
  opacity = 1,
) {
  const rim = (t: number, side: number) => move(at(t), 0, 0, (side * d) / 2)
  for (let j = 0; j < count; j++) {
    const t = j / count,
      s = (j + 1) / count,
      a = rim(t, -1),
      b = rim(s, -1),
      u = rim(s, 1),
      v = rim(t, 1)
    g.face([a, b, u, v], c, opacity, c, 1)
    g.face([v, u, move(u, 0, -6), move(v, 0, -6)], navy, opacity, navy, 1)
    if (j % 4 === 0) g.line(a, v, white, 1.3, 0.7, 1)
    g.line(v, u, ice, 1, 0.9, 2)
  }
  if (animate) dot(g, at(g.phase), c, 7)
}
// One turn represents a whole. The wedge angle, never its height, encodes share.
export function wheel(g: World, o: Vec, share: number, r = 87, c = blue, other = teal) {
  const at = (t: number, s: number, h: number) =>
    move(o, Math.sin(t * tau) * s, h, -Math.cos(t * tau) * s)
  for (const [l, u, color] of [
    [0, share, c],
    [share, 1, other],
  ] as const) {
    if (l === u) continue
    const count = Math.ceil(52 * (u - l))
    for (let i = 0; i < count; i++) {
      const p = l + ((u - l) * i) / count,
        q = l + ((u - l) * (i + 1)) / count
      const a = at(p, r, 16),
        b = at(q, r, 16)
      g.face([a, b, at(q, r, -16), at(p, r, -16)], color, 1, color, 0.7)
      g.face([a, b, at(q, r * 0.48, 16), at(p, r * 0.48, 16)], color, 1, color, 1, 8)
      g.line(a, b, white, 1.5, 0.85, 9)
    }
  }
  for (const t of [0, share]) g.line(at(t, r * 0.48, 17), at(t, r, 17), white, 3, 1, 20)
  dot(g, at(g.phase, r * 0.75, 18), g.phase < share ? c : other, 7)
}
// Horizontal intervals start and end at the exact numerical coordinates.
// A top edge marks the endpoint even for zero-width intervals.
export function span(g: World, from: Vec, to: number, c: string, d = 28, h = 15) {
  const width = Math.abs(to - from[0])
  if (width > 0.001) g.box(move(from, (to - from[0]) / 2), [width, h, d], c)
  const p: Vec = [to, from[1] + h / 2, from[2]]
  g.line(move(p, 0, 0, -d / 2), move(p, 0, 0, d / 2), white, 3, 1, 2)
  if (width > 12) g.ball(mix(move(from, 0, h / 2), p, g.phase), 4, white, 1, 3)
}
// One raised tile per unit. A fractional last tile keeps the totals exact.
export function tiles(
  g: World,
  p: Vec,
  cols: number,
  rows: number,
  size: number,
  qty: number,
  c: string,
  h = 11,
  rest = ice,
) {
  deck(g, p, cols * size, rows * size)
  for (let i = 0; i < rows * cols; i++) {
    const q = move(
      p,
      ((i % cols) - (cols - 1) / 2) * size,
      0,
      (Math.floor(i / cols) - (rows - 1) / 2) * size,
    )
    const fraction = Math.min(1, Math.max(0, qty - i))
    if (fraction < 1) g.box(move(q, 0, 1), [size * 0.94, 2, size * 0.94], rest)
    if (fraction > 0)
      g.box(
        move(q, (fraction - 1) * size * 0.47, h / 2 + 2),
        [size * fraction * 0.94, h, size * 0.94],
        c,
      )
  }
  if (qty > 0) {
    const i = Math.min(Math.ceil(qty) - 1, Math.floor(g.phase * qty))
    g.ball(
      move(
        p,
        ((i % cols) - (cols - 1) / 2) * size,
        h + 3,
        (Math.floor(i / cols) - (rows - 1) / 2) * size,
      ),
      3.8,
      white,
      1,
      10,
    )
  }
}
