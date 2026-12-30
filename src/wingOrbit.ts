import { World, worldScene, type Vec } from './world'
import type { Point, View } from './SpatialStage'
import type { Plate } from './voxel'

// The original diagrams yaw the boards locally. Preserve that exact pose as
// the zero angle, then orbit all objects in one common world coordinate system.
export type Surface = {
  plate: Plate
  photo?: HTMLCanvasElement
  heights?: number[]
  sheets?: number
  dim?: boolean
}
type Basis = { center: Vec; at: (x: number, y: number, z?: number) => Vec }
type DrawLayer = (world: World, boards: Basis[], place: (x: number, y: number) => Vec) => void
const plus = (a: Vec, x: number, y: number, z: number): Vec => [a[0] + x, a[1] + y, a[2] + z]
function polygon(c: CanvasRenderingContext2D, ps: Point[], fill: string, stroke = '', width = 1) {
  c.beginPath()
  c.moveTo(...ps[0])
  for (let i = 1; i < ps.length; i++) c.lineTo(...ps[i])
  c.closePath()
  c.fillStyle = fill
  c.fill()
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
}

// Assign the image to its plane in the common camera. Height samples use
// the full three-axis transform and only expose walls taller than a neighbor.
function project(g: World, s: Surface, b: Basis) {
  const {
    plate: { unit, w, h },
  } = s
  const origin = b.at(0, 0)
  const center = g.project(origin)
  const screen = g.screen(origin)
  const axes = [b.at(1, 0), b.at(0, 1), b.at(0, 0, 1)].map((p, k) => {
    const q = g.project(p),
      v = g.screen(p)
    return [v[0] - screen[0], v[1] - screen[1], q[2] - center[2]].map(
      (n) => n / (k === 2 ? 1 : unit),
    ) as Vec
  })
  const [u, v, z] = axes
  const scale2 = u[0] ** 2 + v[0] ** 2 + z[0] ** 2
  const point = (i: number, j: number, height = 0): Point => [
    screen[0] + unit * (u[0] * i + v[0] * j) + z[0] * height,
    screen[1] + unit * (u[1] * i + v[1] * j) + z[1] * height,
  ]
  const corners = (height: number, m = 0) => [
    point(-m, -m, height),
    point(w + m, -m, height),
    point(w + m, h + m, height),
    point(-m, h + m, height),
  ]
  const margin = Math.min(5, unit) / unit
  const thickness = Math.min(30, unit * 5)
  const base = -thickness - ((s.sheets ?? 1) - 1) * 5
  function paint(c: CanvasRenderingContext2D) {
    const front = z[2] >= 0
    const top = corners(0, margin),
      bottom = corners(base, margin)
    polygon(c, front ? bottom : top, '#15336a')
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      const side = [-v[2], u[2], v[2], -u[2]][i]
      if (side < 0) continue
      polygon(c, [top[i], top[j], bottom[j], bottom[i]], i % 2 ? '#14428a' : '#0e2d69', '#4584e4', 0.85)
      for (let k = 1; k < (s.sheets ?? 1); k++) {
        const edge = corners(-thickness - (k - 1) * 5, margin)
        c.beginPath()
        c.moveTo(...edge[i])
        c.lineTo(...edge[j])
        c.strokeStyle = '#7cd8ff'
        c.lineWidth = 1.4
        c.stroke()
      }
    }
    polygon(c, front ? top : bottom, front ? '#f1f8ff' : '#28509a', '#9dccff', 1.6)
    if (!front) return
    if (s.photo) {
      c.save()
      c.transform(u[0] * unit, u[1] * unit, v[0] * unit, v[1] * unit, ...screen)
      c.imageSmoothingEnabled = false
      c.drawImage(s.photo, 0, 0, w, h)
      if (s.dim) {
        c.fillStyle = '#09245455'
        c.fillRect(0, 0, w, h)
      }
      c.beginPath()
      for (let i = 0; i <= w; i++) {
        c.moveTo(i, 0)
        c.lineTo(i, h)
      }
      for (let j = 0; j <= h; j++) {
        c.moveTo(0, j)
        c.lineTo(w, j)
      }
      c.strokeStyle = '#25376d30'
      c.lineWidth = 0.09
      c.stroke()
      c.restore()
    }
    if (!s.heights) return
    const heights = s.heights
    polygon(c, corners(0), '#122858')
    const dx = u[2] > 0 ? 1 : -1,
      dy = v[2] > 0 ? 1 : -1
    for (let row = 0; row < h; row++)
      for (let col = 0; col < w; col++) {
        const i = dx > 0 ? col : w - col - 1,
          j = dy > 0 ? row : h - row - 1
        const index = j * w + i,
          level = heights[index]
        if (level < 0.8) continue
        const f = Math.min(1, level / 94)
        const xSide = i + (dx > 0 ? 1 : 0),
          ySide = j + (dy > 0 ? 1 : 0)
        const xLow = xSide === 0 || xSide === w ? 0 : heights[index + dx],
          yLow = ySide === 0 || ySide === h ? 0 : heights[index + dy * w]
        if (level > xLow)
          polygon(
            c,
            [
              point(xSide, j, level),
              point(xSide, j + 1, level),
              point(xSide, j + 1, xLow),
              point(xSide, j, xLow),
            ],
            'hsl(224 88% ' + (14 + f * 31) + '%)',
            '#12347999',
            0.55,
          )
        if (level > yLow)
          polygon(
            c,
            [
              point(i, ySide, level),
              point(i + 1, ySide, level),
              point(i + 1, ySide, yLow),
              point(i, ySide, yLow),
            ],
            'hsl(214 95% ' + (18 + f * 42) + '%)',
            '#18448f96',
            0.55,
          )
        polygon(
          c,
          [
            point(i, j, level),
            point(i + 1, j, level),
            point(i + 1, j + 1, level),
            point(i, j + 1, level),
          ],
          'hsl(' + (222 - 34 * Math.min(1, f * 1.6)) + ' 96% ' + (14 + Math.pow(f, 0.68) * 80) + '%)',
          f > 0.26 ? '#a6ebffd0' : '#608ee43b',
          0.62,
        )
      }
  }
  // Invert the orthographic basis. The largest intersecting ray parameter
  // selects the nearest visible voxel, including a peak's exposed side.
  function hit(p: Point) {
    const x = p[0] - screen[0],
      y = p[1] - screen[1]
    const origin = axes.map((a) => (x * a[0] + y * a[1]) / scale2)
    let depth = -Infinity,
      index = -1
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = j * w + i
        const lo = [i * unit, j * unit, base],
          hi = [lo[0] + unit, lo[1] + unit, s.heights?.[k] ?? 0]
        let enter = -Infinity,
          exit = Infinity
        for (let a = 0; a < 3; a++) {
          const d = axes[a][2]
          if (Math.abs(d) < 1e-8) {
            if (origin[a] < lo[a] || origin[a] > hi[a]) {
              exit = -Infinity
              break
            }
          } else {
            const from = (lo[a] - origin[a]) / d,
              to = (hi[a] - origin[a]) / d
            enter = Math.max(enter, Math.min(from, to))
            exit = Math.min(exit, Math.max(from, to))
          }
          if (enter > exit) break
        }
        if (exit >= enter && exit > depth) {
          depth = exit
          index = k
        }
      }
    return index < 0 ? undefined : { x: index % w, y: Math.floor(index / w), depth: depth + center[2] }
  }
  return { paint, hit, depth: g.project(b.center)[2] }
}
export function wingOrbit() {
  const raster = document.createElement('canvas')
  let key = '',
    projected: ReturnType<typeof project>[] = []
  function draw(view: View, surfaces: Surface[], variant: string, paint: DrawLayer) {
    const { tilt, ctx: c } = view,
      height = view.height ?? 458
    const yaw = 0.15 + 0.5 * tilt,
      pitch = 1.14 - 0.67 * tilt,
      co = Math.cos(yaw),
      si = Math.sin(yaw)
    const place = (x: number, y: number): Vec => [
      x - 450,
      (height / 2 - y) * Math.cos(pitch),
      (y - height / 2) * Math.sin(pitch),
    ]
    const boards = surfaces.map(({ plate: { w, h, cx, cy, unit } }) => {
      const center = place(cx, cy)
      const at = (x: number, y: number, z = 0): Vec =>
        plus(
          center,
          unit * ((x - w / 2) * co + (y - h / 2) * si),
          z,
          unit * ((y - h / 2) * co - (x - w / 2) * si),
        )
      return { center, at }
    })
    const g = worldScene(
      view,
      (world) => {
        for (const [k, s] of surfaces.entries()) {
          const { w, h } = s.plate
          for (const i of [0, w])
            for (const j of [0, h])
              for (const z of [-30 - 5 * ((s.sheets ?? 1) - 1), s.heights ? 94 : 18])
                world.project(boards[k].at(i, j, z))
        }
        paint(world, boards, place)
      },
      0,
      pitch,
    )
    // Only the scan path changes between camera gestures. Reuse the dense
    // surfaces until the camera, canvas, or underlying filter changes.
    const next = [
      view.yaw,
      view.pitch,
      c.canvas.width,
      c.canvas.height,
      variant,
      g.screen([1, 0, 0])[0],
      g.screen([0, 1, 0])[1],
    ].join('/')
    if (next !== key) {
      raster.width = c.canvas.width
      raster.height = c.canvas.height
      const rc = raster.getContext('2d')!
      rc.setTransform(raster.width / 900, 0, 0, raster.height / height, 0, 0)
      projected = surfaces.map((s, i) => project(g, s, boards[i]))
      for (const p of [...projected].sort((a, b) => a.depth - b.depth)) p.paint(rc)
      key = next
    }
    c.save()
    c.globalCompositeOperation = 'destination-over'
    c.drawImage(raster, 0, 0, 900, height)
    c.restore()
  }
  function pick(p: Point) {
    const photo = projected[0]?.hit(p),
      edge = projected[1]?.hit(p)
    if (edge && (!photo || edge.depth > photo.depth)) return { x: edge.x + 1, y: edge.y + 1 }
    if (photo) return { x: Math.max(1, Math.min(58, photo.x)), y: Math.max(1, Math.min(38, photo.y)) }
  }
  return { draw, pick }
}
export function wire(g: World, a: Vec, b: Vec, phase: number, color = '#2865ff', lift = 57) {
  const at = (v: number): Vec => [
    a[0] + v * (b[0] - a[0]),
    a[1] + v * (b[1] - a[1]) + 4 * v * (1 - v) * lift,
    a[2] + v * (b[2] - a[2]),
  ]
  for (let i = 0; i < 21; i++) g.line(at(i / 21), at((i + 1) / 21), color, 2.4, 0.86)
  const p = at(phase % 1)
  g.ball(p, 11, color, 0.24)
  g.ball(p, 5, color)
}
export function pin3(g: World, p: Vec, phase: number) {
  g.ball(p, 11 + phase * 15, '#03ccff', 0.27 * (1 - phase))
  g.ball(p, 5, '#1764f0')
}
export function frame(g: World, b: Basis, x: number, y: number, w: number, h: number, z: number) {
  const points = [
    b.at(x - w / 2, y - h / 2, z),
    b.at(x + w / 2, y - h / 2, z),
    b.at(x + w / 2, y + h / 2, z),
    b.at(x - w / 2, y + h / 2, z),
  ]
  g.face(points, '#246cf8', 0.27)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    g.line(points[i], points[j], '#ffffff', 5)
    g.line(points[i], points[j], '#1653e9', 2.5)
  }
}
export function kernel(g: World, p: Vec, filter: number[], unit = 23) {
  for (let k = 0; k < 9; k++) {
    const value = filter[k]
    const pt = plus(p, ((k % 3) - 1) * unit, 0, (Math.floor(k / 3) - 1) * unit)
    g.box(pt, [unit * 0.93, 13, unit * 0.93], value > 0 ? '#1b5cfd' : value < 0 ? '#00a29e' : '#deedff')
  }
}
