import type { Guide } from './guideSpec'
import {
  type Vec,
  type World,
  track,
  blue,
  navy,
  ice,
  teal,
  orange,
  white,
  move,
  mix,
  deck,
  ring,
} from './modelSceneKit'
export * from './modelSceneKit'
export type { Guide }
export function tag(g: World, x: number, y: number, text: string, width = 216, z = 0) {
  g.label([x, y, z], text, g.ink, 24, width)
}
export function send(g: World, a: Vec, b: Vec, color = blue, width = 5, offset = 0) {
  track(g, [a, b], color, width, offset)
  g.arrow(mix(a, b, 0.8), b, color, Math.min(5, width))
}
export function tile(g: World, p: Vec, text: string, color = blue, w = 134) {
  g.box(move(p, 0, -8), [w, 25, 85], navy)
  g.box(move(p, 0, 11), [w - 3, 15, 81], color)
  g.label(move(p, 0, 21), text, g.ink, 24, w + 4)
}
export function volume(g: World, x: number, fraction: number, color = blue, width = 194, y = 0) {
  deck(g, [x, y - 20, 0], width, 82)
  const w = width * fraction
  if (w > 0) g.box([x - (width - w) / 2, y, 0], [w, 38, 70], color)
  const end: Vec = [x - width / 2 + w, y + 23, 0]
  g.line(move(end, 0, 0, -41), move(end, 0, 0, 41), white, 5)
  g.ball(move(end, 0, 0, 75 * (g.phase - 0.5)), 6, orange)
}
export function dial(g: World, x: number, v: number, c = blue) {
  const p: Vec = [x, 0, 0]
  deck(g, move(p, 0, -30), 164, 154)
  const at = (r: number, u: number): Vec =>
    move(p, -r * Math.cos(Math.PI * u), 0, -r * Math.sin(Math.PI * u))
  for (let i = 0; i <= 10; i++) g.line(at(62, i / 10), at(75, i / 10), i % 5 ? navy : teal, 5)
  ring(g, p, 53, ice, 4)
  g.ball(p, 13, c)
  send(g, p, at(61, v), c, 6)
}
