import type { View, Point } from './SpatialStage'

export type Vec = [number, number, number]
type Item = { z: number; paint: () => void }
type Label = { fixed?: number; p: Vec; text: string; color: string; size: number; width: number }
const shade = (c: string, f: number) => {
  if (!/^#[0-9a-f]{6}$/i.test(c)) return c
  const n = parseInt(c.slice(1), 16)
  const part = (v: number) => Math.min(255, Math.round((v & 255) * f + Math.max(0, f - 1) * 50))
  return 'rgb(' + part(n >> 16) + ',' + part(n >> 8) + ',' + part(n) + ')'
}
const avg = (ps: Vec[]) => ps.reduce((s, p) => s + p[2], 0) / ps.length
export class World {
  c: CanvasRenderingContext2D
  time: number
  dark: boolean
  compact: boolean
  phase: number
  ink: string
  private frame = 21
  private list: Item[] = []
  private labels: Label[] = []
  private cx: number
  private sx: number
  private cy: number
  private sy: number
  private w = 0
  private h = 0
  private height: number
  private scale = 1
  constructor(
    public view: View,
    yaw = 0.27,
    pitch = 0.38,
  ) {
    this.c = view.ctx
    this.height = view.height ?? 458
    this.time = view.time
    this.phase = (view.time % 2.8) / 2.8
    this.dark = view.dark
    this.compact = view.compact
    this.ink = view.dark ? '#eaf4ff' : '#0c2c55'
    const a = (view.yaw ?? 0) + yaw,
      b = (view.pitch ?? 0) + pitch
    this.cx = Math.cos(a)
    this.sx = Math.sin(a)
    this.cy = Math.cos(b)
    this.sy = Math.sin(b)
  }
  // Orthographic coordinates keep equal values the same size at different depths.
  project([x, y, z]: Vec): Vec {
    const d = z * this.cx + x * this.sx
    const p: Vec = [x * this.cx - z * this.sx, d * this.sy - y * this.cy, d * this.cy + y * this.sy]
    this.w = Math.max(this.w, Math.abs(p[0]))
    this.h = Math.max(this.h, Math.abs(p[1]))
    return p
  }
  screen(p: Vec): Point {
    const q = this.project(p)
    return [450 + this.scale * q[0], this.height / 2 + this.scale * q[1]]
  }
  private poly(ps: Vec[], color: string, opacity: number, edge: string, width: number) {
    const c = this.c
    c.globalAlpha = opacity
    c.beginPath()
    for (let i = 0; i < ps.length; i++) i ? c.lineTo(ps[i][0], ps[i][1]) : c.moveTo(ps[i][0], ps[i][1])
    if (color) {
      c.closePath()
      c.fillStyle = color
      c.fill()
    }
    if (edge) {
      c.strokeStyle = edge
      c.lineWidth = width
      c.stroke()
    }
  }
  face(points: Vec[], color: string, opacity = 1, edge = '', width = 1, bias = 0) {
    const p = points.map((a) => this.project(a))
    this.list.push({ z: avg(p) + bias, paint: () => this.poly(p, color, opacity, edge, width) })
  }
  line(a: Vec, b: Vec, color: string, width = 3, opacity = 1, bias = 0) {
    this.face([a, b], '', opacity, color, width, bias)
  }
  arrow(a: Vec, b: Vec, color: string, width = 3) {
    const p = this.project(a),
      q = this.project(b)
    const theta = Math.atan2(q[1] - p[1], q[0] - p[0])
    const wing = (sign: number): Vec => [
      q[0] - 13 * Math.cos(theta + sign * 0.46),
      q[1] - 13 * Math.sin(theta + sign * 0.46),
      q[2],
    ]
    this.line(a, b, color, width)
    this.list.push({ z: q[2] + 0.1, paint: () => this.poly([q, wing(1), wing(-1)], color, 1, color, 1) })
  }
  box(center: Vec, size: Vec, color: string, opacity = 1) {
    const ps: Vec[] = []
    for (let i = 0; i < 8; i++)
      ps.push(this.project(center.map((n, j) => n + ((i >> j) & 1 ? 0.5 : -0.5) * size[j]) as Vec))
    // All six faces are retained for translucent objects. Opaque cuboids cull
    // their hidden faces using the actual camera direction, including from below.
    const dirs = [this.sx * this.cy, this.sy, this.cx * this.cy]
    const planes = [
      [0, 2, 6, 4],
      [0, 1, 5, 4],
      [0, 1, 3, 2],
    ]
    const edge = Math.min(...size) < 7 ? '#afe7ff56' : '#e0f8ffb0'
    for (let j = 0; j < 3; j++)
      for (const sign of [-1, 1]) {
        if (dirs[j] * sign < 0 && opacity >= 0.99) continue
        const p = planes[j].map((i) => ps[i + (sign > 0 ? 1 << j : 0)])
        const f = [0.74 - sign * 0.11, 0.87 + sign * 0.26, 0.8 + sign * 0.1][j]
        const fill = shade(color, f)
        this.list.push({ z: avg(p), paint: () => this.poly(p, fill, opacity, edge, 0.95) })
      }
  }
  ball(point: Vec, r: number, color: string, opacity = 1, bias = 0) {
    const [x, y, z] = this.project(point),
      c = this.c
    if (r <= 0) return
    this.list.push({
      z: z + r * 0.62 + bias,
      paint: () => {
        c.globalAlpha = opacity
        const light = c.createRadialGradient(x - r * 0.32, y - r * 0.44, 0, x, y, r * 1.1)
        light.addColorStop(0, '#ffffff')
        light.addColorStop(0.36, color)
        light.addColorStop(0.74, color)
        light.addColorStop(1, '#092954')
        c.beginPath()
        c.arc(x, y, r, 0, Math.PI * 2)
        c.fillStyle = light
        c.fill()
        c.lineWidth = Math.min(1.65, r * 0.25)
        c.strokeStyle = '#e6fcff'
        c.stroke()
      },
    })
  }
  label(p: Vec, text: string, color = this.ink, size = 21, maxWidth = 230) {
    this.labels.push({ p: this.project(p), text: String(text), color, size, width: maxWidth })
  }
  heading(text: string, color: string, size: number, bottom: boolean) {
    this.frame = 59
    this.labels.push({
      fixed: bottom ? this.height - 28 : 30,
      p: [0, 0, 100000],
      text,
      color,
      size,
      width: 840,
    })
  }
  flush() {
    const c = this.c
    const scale = (this.scale = Math.min(
      1,
      422 / Math.max(1, this.w),
      (this.height * 0.5 - this.frame) / Math.max(1, this.h),
    ))
    c.save()
    c.translate(450, this.height / 2)
    c.scale(scale, scale)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    this.list.sort((a, b) => a.z - b.z)
    for (const item of this.list) item.paint()
    c.restore()
    c.save()
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    const occupied: number[][] = []
    for (const { p, text, size, color, width, fixed } of this.labels.sort((a, b) => b.p[2] - a.p[2])) {
      const px = size * (this.compact ? 1.25 : 1)
      c.font = '630 ' + px + 'px "Geist Variable",Arial,sans-serif'
      const w = Math.min(c.measureText(text).width, width)
      const anchor = 450 + p[0] * scale,
        level = fixed ?? this.height / 2 + p[1] * scale
      const x = Math.max(w / 2 + 8, Math.min(892 - w / 2, anchor))
      let y = Math.max(14, Math.min(this.height - 14, level))
      for (const offset of [0, -1, 1, -2, 2, -3, 3]) {
        const t = level + offset * (px + 6)
        if (t < px * 0.55 || t > this.height - px * 0.55) continue
        if (
          occupied.every(
            ([u, v, l, h]) => Math.abs(x - u) > (w + l) / 2 + 4 || Math.abs(t - v) > (px + h) / 2 + 2,
          )
        ) {
          y = t
          break
        }
      }
      occupied.push([x, y, w, px])
      if (Math.abs(y - level) > px) {
        c.strokeStyle = '#7e9dbf'
        c.lineWidth = 1.5
        c.beginPath()
        c.moveTo(anchor, level)
        c.lineTo(x, y)
        c.stroke()
      }
      c.lineWidth = 5
      c.strokeStyle = this.dark ? '#0b203aee' : '#f6faffec'
      c.strokeText(text, x, y, width)
      c.fillStyle = color
      c.fillText(text, x, y, width)
    }
    c.restore()
  }
}
export function worldScene(view: View, draw: (g: World) => void, yaw?: number, pitch?: number) {
  const g = new World(view, yaw, pitch)
  draw(g)
  g.flush()
  return g
}
