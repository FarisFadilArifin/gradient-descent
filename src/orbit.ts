import { World, type Vec } from './world'
import type { View, Point, Draw } from './SpatialStage'

// Earlier lessons describe objects in logical pixels. Keep their authored
// layout at rest, and rebuild solids from their dimensions for an orbit.
// No screenshots or composed canvas layers are used as rotating planes.
export const geometry = new WeakMap<CanvasRenderingContext2D, Orbit>()
export function captureOrbit(view: View, draw: Draw) {
  const scene = new Orbit(view)
  geometry.set(view.ctx, scene)
  try {
    draw(view)
  } finally {
    geometry.delete(view.ctx)
  }
  if (scene.used) {
    view.ctx.clearRect(0, 0, 900, view.height ?? 458)
    scene.g.flush()
  }
}
class Orbit {
  g: World
  used = false
  anchors = new WeakMap<Point, Vec>()
  mid: number
  constructor(view: View) {
    this.g = new World(view, 0, 0)
    this.mid = (view.height ?? 458) / 2
  }
  anchor(p: Point, xyz: Vec) {
    this.anchors.set(p, xyz)
    return p
  }
  at(p: Point, d = 0): Vec {
    this.used = true
    return this.anchors.get(p) ?? [p[0] - 450, this.mid - p[1], (p[1] - this.mid) * 0.37 + d]
  }
  spatial(x: number, y: number, h: number, d: number): Vec {
    // Local board axes are pitched and yawed relative to the page.
    return [
      x - 450 - d * 0.3,
      this.mid - y + h * 0.9 - d * 0.43,
      d * 0.85 + h * 0.43 + (y - this.mid) * 0.37,
    ]
  }
  path(points: Point[], fill: string | CanvasGradient, stroke?: string, width = 1) {
    if (!points.length) return
    const pts = points.map((p) => this.at(p))
    if (fill && pts.length > 2)
      this.g.face(pts, typeof fill === 'string' ? fill : '#629ef2', 1, stroke, width)
    else if (stroke) for (let i = 1; i < pts.length; i++) this.g.line(pts[i - 1], pts[i], stroke, width)
  }
  slab(points: Point[], depth: number, color: string) {
    const top = points.map((p) => this.at(p))
    const lower = top.map(([x, y, z]): Vec => [x, y - depth, z - 3])
    this.g.face(top, color, 1, '#beeaff', 1, -500)
    this.g.face(lower, '#164079', 1, '', 0, -510)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      this.g.face([top[i], top[j], lower[j], lower[i]], i % 2 ? '#113569' : '#305491', 1, '#92cfff', 1)
    }
  }
  ellipse(p: Point, rx: number, ry: number, fill: string | CanvasGradient, stroke?: string, width = 1) {
    const center = this.at(p)
    if (fill && Math.abs(rx - ry) < 1.5) {
      this.g.ball(center, rx, typeof fill === 'string' ? fill : '#2c76ff')
      return
    }
    const pts = Array.from({ length: 29 }, (_, i): Vec => {
      const t = (i * Math.PI) / 14
      return [
        center[0] + rx * Math.cos(t),
        center[1] - ry * Math.sin(t),
        center[2] + Math.max(0, rx - ry) * Math.sin(t),
      ]
    })
    if (fill) this.g.face(pts, typeof fill === 'string' ? fill : '#70aaf7', 1, stroke, width)
    else if (stroke) for (let i = 1; i < pts.length; i++) this.g.line(pts[i - 1], pts[i], stroke, width)
  }
  text(p: Point, t: string, color: string, size: number, width = 250) {
    if (!t) return
    const col = ['white', '#fff', '#ffffff'].includes(color) ? this.g.ink : color
    if (p[0] === 450 && this.mid >= 200 && (p[1] < 46 || p[1] > this.mid * 2 - 46)) {
      this.g.heading(t, col, size, p[1] > this.mid)
      return
    }
    this.g.label(this.at(p, 10), t, col, size, width)
  }
  thread(a: Point, b: Point, t: number, color: string, lift: number, width: number) {
    const u = this.at(a),
      v = this.at(b)
    const at = (f: number): Vec =>
      u.map((n, i) => n * (1 - f) + v[i] * f + 4 * f * (1 - f) * [0, lift * 0.8, 32][i]) as Vec
    for (let i = 0; i < 18; i++) this.g.line(at(i / 18), at((i + 1) / 18), color, width, 0.78)
    this.g.ball(at(t), 4 + width, color)
  }
  cylinder(x: number, y: number, r: number, h: number, color: string, glass: boolean) {
    const ring = (z: number) =>
      Array.from({ length: 24 }, (_, i) =>
        this.spatial(x + r * Math.cos((i * Math.PI) / 12), y, z, r * Math.sin((i * Math.PI) / 12)),
      )
    const a = ring(0),
      b = ring(h)
    this.used = true
    for (let i = 0; i < 24; i++) {
      const j = (i + 1) % 24
      this.g.face([a[i], a[j], b[j], b[i]], glass ? '#9bcafe' : color, glass ? 0.13 : 1)
      this.g.face(
        [a[i], a[j], b[j], b[i]],
        '#002458',
        glass ? 0.04 : 0.16 + 0.16 * Math.cos((i * Math.PI) / 12),
      )
    }
    for (const plane of [a, b])
      this.g.face(plane, glass ? '#91c6fa' : color, glass ? 0.32 : 1, '#d5fcff', 1.3)
  }
}
