import { worldScene, type World, type Vec } from './world'
import { type Studio, mix, TAU } from './sceneKit'
export type { World, Vec }

// Keep the demonstration and the arithmetic attached to the same step.
// All positions below are in model space, including moving parts and labels.
export function opening(
  g: Studio,
  title: string,
  note: string,
  draw: (w: World) => void,
  yaw = 0.11,
  pitch = 0.38,
) {
  worldScene(
    g.view,
    (w) => {
      w.heading(title, w.ink, 28, false)
      w.heading(note, w.ink, 22, true)
      draw(w)
    },
    yaw,
    pitch,
  )
}
export function bridge(a: Vec, b: Vec, t: number, lift = 0): Vec {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t) + 4 * lift * t * (1 - t), mix(a[2], b[2], t)]
}
export function arc(w: World, a: Vec, b: Vec, t: number, color: string, lift = 30, width = 3) {
  const pt = (f: number) => bridge(a, b, f, lift)
  for (let i = 0; i < 18; i++) w.line(pt(i / 18), pt((i + 1) / 18), color, width, 0.72, 4)
  w.ball(pt(t), 6, color, 1, 10)
}
export function platform(w: World, x: number, y: number, z: number, width: number, depth: number) {
  // A large single top face would cover objects in the back half when
  // sorted by its center. Render the deck under the contents when the
  // viewer is above it, and over them when looking at its underside.
  const sign = Math.sign(w.project([0, 1, 0])[2]) || 1
  const layer = (dy: number, inset: number): Vec[] =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => [x + a * (width / 2 - inset), y + dy, z + b * (depth / 2 - inset)])
  const top = layer(0, 0),
    rim = layer(-5, -2),
    bottom = layer(-16, -2)
  const bias = -700 * sign
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    w.face([top[i], top[j], rim[j], rim[i]], '#759bce', 1, '#b7deff', 1, bias)
    w.face([rim[i], rim[j], bottom[j], bottom[i]], '#153d77', 1, '#14366a', 1, bias)
  }
  w.face(top, w.dark ? '#29508d' : '#baceec', 1, '#d4edff', 1, bias)
  w.face(bottom, '#153763', 1, '#29508d', 1, bias)
}
export function person(w: World, p: Vec, color: string, r = 10) {
  const [x, y, z] = p
  w.box([x, y + r * 0.82, z], [r * 1.68, r * 1.64, r * 1.43], color)
  w.ball([x, y + r * 2.48, z], r * 0.92, color)
}
export function disc(w: World, p: Vec, r: number, h: number, color: string) {
  const [x, y, z] = p
  const ring = Array.from({ length: 20 }, (_, i): Vec => [
    x + r * Math.cos((i * TAU) / 20),
    y,
    z + r * Math.sin((i * TAU) / 20),
  ])
  const top = ring.map(([u, v, d]): Vec => [u, v + h, d])
  for (let i = 0; i < 20; i++) {
    const j = (i + 1) % 20
    const side = [ring[i], ring[j], top[j], top[i]]
    w.face(side, color, 1, color, 1)
    w.face(side, '#052652', 0.2 + 0.16 * Math.cos((i * TAU) / 20))
  }
  for (const ringPoints of [ring, top]) w.face(ringPoints, color, 1, '#d2eeff', 1)
}
