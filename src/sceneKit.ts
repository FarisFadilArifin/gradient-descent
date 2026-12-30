import { geometry } from './orbit'
import {
  platform,
  caption,
  shape,
  oval,
  halo,
  thread,
  mix,
  fit,
  TAU,
  type Point,
  type View,
} from './SpatialStage'
export { mix, fit, TAU, halo, shape, oval, type Point }
export const blue = '#245fff',
  teal = '#009f97',
  slate = '#7796c5',
  gold = '#d77b25'
export const seq = <T>(n: number, fn: (i: number) => T) => Array.from({ length: n }, (_, i) => fn(i))
export const num = (x: number, d = 2) => String(+x.toFixed(d))
export type Scene = (g: Studio) => void
export type Scenes = Record<string, Scene>

// Coordinates are in a 900 × 458 viewport. The sloping axis is distance
// toward the viewer. All layers in a diagram share one projection.
export class Studio {
  c
  ink
  sub
  accent
  paper
  scale
  depth
  skew
  t
  phase
  constructor(
    public view: View,
    public s: number,
    public n: number,
    public values: string[],
    public elapsed: number,
  ) {
    this.c = view.ctx
    this.ink = view.dark ? '#e1edff' : '#102c54'
    this.sub = view.dark ? '#b8cef2' : '#455f86'
    this.accent = view.dark ? '#80bcff' : '#1252ed'
    this.paper = view.dark ? '#132846' : '#f3f8ff'
    this.scale = view.compact ? 1.33 : 1
    this.depth = 0.56 - 0.29 * view.tilt
    this.skew = 0.18 + 0.39 * view.tilt
    this.t = view.time
    this.phase = (view.time * 0.47) % 1
    this.c.lineJoin = 'round'
    this.c.lineCap = 'round'
  }
  // Each operation starts at the previous state and ends with a legible result.
  // Seeking and reduced motion use the same calculation as the live animation.
  get progress() {
    // Leave the finished calculation on screen before replaying this step.
    return this.view.progress === undefined ? this.phase : fit(this.view.progress / 0.8)
  }
  during(start = 0, end = 1) {
    const u = fit((this.progress - start) / (end - start))
    return u * u * (3 - 2 * u)
  }
  rect(x: number, y: number, w: number, h: number, fill: string, stroke = '', r = 12, line = 2) {
    const c = this.c
    const o = geometry.get(c)
    if (o) {
      const p = o.at([x + w / 2, y + h / 2])
      const depth = Math.max(4, Math.min(36, Math.min(Math.abs(w), Math.abs(h)) * 0.46))
      if (fill) o.g.box(p, [w, h, depth], fill)
      if (stroke)
        o.path(
          [
            [x, y],
            [x + w, y],
            [x + w, y + h],
            [x, y + h],
            [x, y],
          ],
          '',
          stroke,
          line,
        )
      return
    }
    // Raised cards preserve the coordinate system of the equations. Draw
    // the visible side faces behind the original, readable front plane.
    if (
      w >= 12 &&
      h >= 12 &&
      fill &&
      (fill === this.panel || fill === this.faint || /^#[0-9a-f]{6}$/i.test(fill))
    ) {
      const depth = Math.min(w * 0.18, h * 0.2, fill === this.faint ? 3 : 9)
      const dx = depth * (this.view.tilt * 1.6 - 0.2)
      const dy = depth * (1.15 - 0.55 * this.view.tilt)
      c.save()
      c.shadowColor = this.view.dark ? '#030b1a80' : '#1d478329'
      c.shadowBlur = w * h > 1600 ? depth * 1.45 : 0
      c.shadowOffsetY = dy * 0.66
      for (let i = 4; i > 0; i -= w * h > 1600 ? 1 : 2) {
        c.beginPath()
        c.roundRect(x + (dx * i) / 4, y + (dy * i) / 4, w, h, r)
        c.fillStyle = i > 2 && w * h > 1600 ? '#234981' : fill
        c.fill()
        c.shadowColor = 'transparent'
        c.fillStyle = this.view.dark ? '#00081765' : '#062c7439'
        c.fill()
      }
      c.restore()
    }
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.lineWidth = line
      c.strokeStyle = stroke
      c.stroke()
    }
  }
  // Project cells and labels with the same coordinates. Height marks selected cells.
  board(cx: number, cy: number, nx: number, ny: number, dx: number, dy: number) {
    const skew = 0.09 + 0.3 * this.view.tilt
    const pitch = 0.94 - 0.28 * this.view.tilt
    const o = geometry.get(this.c)
    const point = (i: number, j: number, h = 0): Point => {
      const d = (j - ny / 2) * dy,
        x = cx + (i - nx / 2) * dx
      const p: Point = [x - d * skew, cy + d * pitch - h]
      return o
        ? o.anchor(p, [
            x - 450 - skew * d,
            o.mid - cy - d * pitch + h * 0.9,
            (cy - o.mid) * 0.37 + d * 0.61 + h * 0.43,
          ])
        : p
    }
    // A narrow rim keeps the scale legible even at a grazing angle.
    const marginX = 3 / dx,
      marginY = 3 / dy
    platform(
      this.c,
      [
        point(-marginX, -marginY),
        point(nx + marginX, -marginY),
        point(nx + marginX, ny + marginY),
        point(-marginX, ny + marginY),
      ],
      6 + 6 * this.view.tilt,
    )
    const tile = (i: number, j: number, h: number, fill: string, width = 1) => {
      if (width <= 0) return point(i, j, h)
      const r = i + width - 0.025,
        b = j + 0.975,
        l = i + 0.025,
        a = j + 0.025
      const top = [point(l, a, h), point(r, a, h), point(r, b, h), point(l, b, h)]
      if (o) {
        const bottom = [point(l, a), point(r, a), point(r, b), point(l, b)]
        for (let k = 0; k < 4; k++) {
          const next = (k + 1) % 4
          const face = [top[k], top[next], bottom[next], bottom[k]]
          o.path(face, fill)
          o.path(face, k % 2 ? '#05184267' : '#05184237')
        }
        o.path(top, fill, '#bde6ff', 1)
        return point(i + width / 2, j + 0.5, h)
      }
      for (const [one, two, layer] of [
        [1, 2, '#071e5466'],
        [2, 3, '#071e543b'],
      ] as const) {
        const side = [
          top[one],
          top[two],
          [top[two][0], top[two][1] + h],
          [top[one][0], top[one][1] + h],
        ] as Point[]
        shape(this.c, side, fill)
        shape(this.c, side, layer)
      }
      shape(this.c, top, fill, this.view.dark ? '#93baff58' : '#ffffffee', 1.2)
      return point(i + width / 2, j + 0.5, h)
    }
    return { point, tile }
  }
  pointer(from: Point, to: Point, color = this.accent) {
    const theta = Math.atan2(to[1] - from[1], to[0] - from[0])
    const cap = (side: number): Point => [
      to[0] - 11 * Math.cos(theta + side * 0.48),
      to[1] - 11 * Math.sin(theta + side * 0.48),
    ]
    this.line(from, to, color, 2.6)
    shape(this.c, [cap(-1), to, cap(1)], color, color, 1)
  }
  get panel() {
    return this.view.dark ? '#192c49' : '#ffffff'
  }
  get faint() {
    return this.view.dark ? '#263e5d' : '#dfeafa'
  }
  get green() {
    return this.view.dark ? '#58e8ce' : '#00786e'
  }
  get amber() {
    return this.view.dark ? '#ffc283' : '#ae5109'
  }
  get reveal() {
    return 0.5 - 0.5 * Math.cos(Math.PI * fit(this.elapsed / 0.92))
  }
  p(x: number, y: number, z = 0, d = 0): Point {
    const p: Point = [x - d * this.skew, y + d * this.depth - z]
    const o = geometry.get(this.c)
    return o ? o.anchor(p, o.spatial(x, y, z, d)) : p
  }
  text(
    x: number,
    y: number,
    v: string | number,
    size = 21,
    color = this.ink,
    width = 830,
    weight = 590,
  ) {
    const c = this.c
    const o = geometry.get(c)
    if (o) return o.text([x, y], String(v), color, size, width)
    const px = Math.round(size * this.scale)
    c.font = weight + ' ' + px + 'px "Geist Variable",Arial,sans-serif'
    const actual = Math.min(px, (px * width) / Math.max(1, c.measureText(String(v)).width))
    if (
      this.view.progress === undefined &&
      (color === this.ink || color === this.sub || color === this.accent)
    ) {
      c.font = weight + ' ' + actual + 'px "Geist Variable",Arial,sans-serif'
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.strokeStyle = this.paper + 'df'
      c.lineWidth = 4
      c.strokeText(String(v), x, y)
    }
    caption(c, [x, y], String(v), actual, color, weight)
  }
  title(text: string, detail?: string) {
    this.text(450, 37, text, 26, this.ink, 836, 655)
    if (detail) this.text(450, 423, detail, 21, this.sub, 834, 530)
  }
  line(a: Point, b: Point, col = slate, w = 2, dash = false) {
    if (dash) this.c.setLineDash([6, 7])
    shape(this.c, [a, b], '', col, w)
    if (dash) this.c.setLineDash([])
  }
  flow(a: Point, b: Point, color = blue, lift = 30, width = 3, delay = 0) {
    thread(this.c, a, b, (this.phase + delay + 2) % 1, color, lift, width)
  }
  arrow(a: Point, b: Point, color = blue, width = 5) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
    const wing = (sign: number): Point => [
      b[0] - 18 * Math.cos(angle + sign * 0.47),
      b[1] - 18 * Math.sin(angle + sign * 0.47),
    ]
    this.line(a, b, color, width)
    shape(this.c, [b, wing(1), wing(-1)], color, color, 2)
    this.ball([mix(a[0], b[0], this.phase), mix(a[1], b[1], this.phase)], 5, color)
  }
  ball(p: Point, r: number, color = blue, focus = false) {
    const [x, y] = p,
      c = this.c
    const o = geometry.get(c)
    if (o) {
      o.g.ball(o.at(p), r, color)
      return
    }
    if (focus) {
      halo(c, p, r * 2.7, r * 2.7, color + '61')
      const radius = r + 4 + this.phase * 13
      oval(
        c,
        p,
        radius,
        radius,
        '',
        color +
          Math.round(180 * (1 - this.phase))
            .toString(16)
            .padStart(2, '0'),
        2,
      )
    }
    const shine = c.createRadialGradient(x - 0.38 * r, y - 0.47 * r, r * 0.02, x, y, r * 1.09)
    shine.addColorStop(0, '#ffffff')
    shine.addColorStop(0.3, color)
    shine.addColorStop(0.78, color)
    shine.addColorStop(1, '#082463')
    oval(c, p, r, r, shine, '#d9f6ff', Math.min(1.65, r * 0.14))
  }
  // A cylinder has a fixed footprint. The vertical distance between its
  // two ellipses measures the quantity even when the camera changes.
  cylinder(x: number, bottom: number, r: number, height: number, color: string, glass = false) {
    const orbit = geometry.get(this.c)
    if (orbit) return orbit.cylinder(x, bottom, r, height, color, glass)
    const c = this.c,
      ry = r * (0.22 + 0.24 * (1 - this.view.tilt)),
      y = bottom - height
    const wall = c.createLinearGradient(x - r, 0, x + r, 0)
    wall.addColorStop(0, glass ? '#2b6bc535' : '#0b2a65')
    wall.addColorStop(0.12, glass ? '#b9dcff60' : color)
    wall.addColorStop(0.21, glass ? '#f4fcffc2' : '#ffffff98')
    wall.addColorStop(0.28, glass ? '#ffffffa0' : color)
    wall.addColorStop(0.6, glass ? '#9bc8ff18' : color)
    wall.addColorStop(0.87, glass ? '#3081da46' : color)
    wall.addColorStop(0.94, glass ? '#b6eaff99' : '#1252b8')
    wall.addColorStop(1, glass ? '#427bd052' : '#0b316c')
    const edge = glass ? '#5689beaa' : '#c2eeff'
    oval(c, [x, bottom], r, ry, wall, edge, 1.1)
    c.beginPath()
    c.moveTo(x - r, y)
    c.lineTo(x - r, bottom)
    c.ellipse(x, bottom, r, ry, 0, Math.PI, 0, true)
    c.lineTo(x + r, y)
    c.ellipse(x, y, r, ry, 0, 0, Math.PI, true)
    c.closePath()
    c.fillStyle = wall
    c.fill()
    c.strokeStyle = edge
    c.lineWidth = 1.3
    c.stroke()
    oval(c, [x, y], r, ry, glass ? '#b8dcff22' : color, edge, 1.8)
    if (!glass) {
      const cap = c.createLinearGradient(x - r, y - ry, x + r, y + ry)
      cap.addColorStop(0, '#ffffff8a')
      cap.addColorStop(0.45, '#ffffff0a')
      cap.addColorStop(1, '#001d513d')
      oval(c, [x, y], r * 0.96, ry * 0.92, cap, '#c8f7ffb0', 1)
    }
    if (height > 8)
      this.line([x - r * 0.76, y + ry * 0.7], [x - r * 0.76, bottom + ry * 0.6], '#ffffff68', 2)
  }
  reservoir(x: number, y: number, r: number, h: number, segments: [number, string][]) {
    halo(this.c, [x, y + 18], r * 1.75, r * 0.62, '#12387360')
    this.cylinder(x, y + 15, r + 6, 12, '#2453a4')
    this.cylinder(x, y + 4, r + 4, 5, '#9fcfff')
    let offset = 0
    for (const [amount, color] of segments) {
      if (amount > 0) this.cylinder(x, y - offset, r - 4, h * amount, color)
      offset += h * amount
    }
    this.cylinder(x, y, r, h, '', true)
    for (let i = 0; i <= 10; i++)
      this.line(
        [x + r - 9, y - (h * i) / 10],
        [x + r + (i % 5 ? 0 : 7), y - (h * i) / 10],
        this.sub,
        1.6,
      )
  }
  // Solid tracks separate the permitted path from the signal traveling along it.
  track(x: number, y: number, width: number, d = 56) {
    this.base(x, y, width, d, this.view.dark ? '#23416b' : '#dfebff')
    for (const side of [-1, 1]) {
      this.line(
        this.p(x - width / 2, y, 0, side * d * 0.4),
        this.p(x + width / 2, y, 0, side * d * 0.4),
        '#77ace8',
        1.5,
      )
    }
  }
  link(from: Point, to: Point, t: number, color = blue, lift = 34, weight = 3) {
    thread(this.c, from, to, fit(t), color, lift, weight)
    const f = 0.12
    const x = to[0] + (from[0] - to[0]) * f
    const theta = Math.atan2(to[1] - (from[1] * 0.08 + to[1] * 0.92 - lift * 0.27), to[0] - x)
    const tip = (k: number): Point => [
      to[0] - 14 * Math.cos(theta + k * 0.44),
      to[1] - 14 * Math.sin(theta + k * 0.44),
    ]
    shape(this.c, [tip(1), to, tip(-1)], color)
  }
  // Extrusion is kept in world units. Changes in the camera never change a reading.
  box(x: number, y: number, w: number, d: number, h: number, color = blue, lit = false) {
    const c = this.c
    const face = (z: number) => [
      this.p(x - w / 2, y, z, -d / 2),
      this.p(x + w / 2, y, z, -d / 2),
      this.p(x + w / 2, y, z, d / 2),
      this.p(x - w / 2, y, z, d / 2),
    ]
    const o = geometry.get(c)
    if (o) {
      const top = face(h),
        base = face(0)
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4,
          pts = [base[k], base[j], top[j], top[k]]
        o.path(pts, color)
        o.path(pts, k % 2 ? '#00134866' : '#00134831', '#c0f3ff', 1)
      }
      o.path(top, color, '#dafaff', 1.4)
      return
    }
    const base = face(0),
      top = face(h)
    const front = c.createLinearGradient(x - w / 2, y - h, x + w / 2, y)
    front.addColorStop(0, color)
    front.addColorStop(0.36, color)
    front.addColorStop(1, '#123169')
    shape(c, [base[1], base[2], top[2], top[1]], color)
    shape(c, [base[1], base[2], top[2], top[1]], '#001b5780', '#d8edff80', 1)
    shape(c, [base[2], base[3], top[3], top[2]], front, '#c2e2ffb0', 1)
    shape(c, top, color, '#f4ffff', 1.4)
    const sheen = c.createLinearGradient(...top[0], ...top[2])
    sheen.addColorStop(0, '#ffffff99')
    sheen.addColorStop(0.65, '#ffffff18')
    sheen.addColorStop(1, '#8bebff77')
    shape(c, top, sheen)
    shape(c, [top[3], top[2]], '', '#ccf7ffbe', 1.25)
    if (lit) {
      this.line(top[3], top[2], '#9cffff', 2)
      halo(c, [x, y - h], w * 0.85, d * this.depth + 8, color + '55')
    }
  }
  base(x: number, y: number, w: number, d: number, color = '#bbd5f9') {
    halo(this.c, [x, y + 19], w * 0.72, d * this.depth + 32, this.view.dark ? '#020d26ed' : '#234e8c55')
    const at = (i: number, j: number) => this.p(x + (i * w) / 2, y, 0, (j * d) / 2)
    platform(this.c, [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], 12 + this.view.tilt * 7, color)
  }
  // A sampled function extruded along the depth axis. Ribs share one x scale.
  ribbon(path: (t: number) => Point, color = blue, width = 96) {
    const offset = (v: number, t: number) => {
      const [x, y] = path(t)
      return this.p(x, y, 0, v)
    }
    const row = (v: number) => seq(73, (i) => offset(v, i / 72))
    const c = this.c
    const o = geometry.get(c)
    if (o) {
      for (let i = 0; i < 72; i++)
        o.path(
          [
            offset(-width / 2, i / 72),
            offset(width / 2, i / 72),
            offset(width / 2, (i + 1) / 72),
            offset(-width / 2, (i + 1) / 72),
          ],
          color,
          '#bdedff',
          0.9,
        )
      return
    }
    const grad = c.createLinearGradient(0, 82, 0, 350)
    grad.addColorStop(0, color)
    grad.addColorStop(0.55, color + 'bb')
    grad.addColorStop(1, color + '4a')
    shape(c, [...row(-width / 2), ...row(width / 2).reverse()], grad)
    for (let j = 0; j <= 8; j++)
      shape(c, row(width * (j / 8 - 0.5)), '', j === 4 ? color : '#def5ffd6', j === 4 ? 4 : 1.4)
    for (let j = 0; j <= 36; j++)
      this.line(offset(-width / 2, j / 36), offset(width / 2, j / 36), '#effcff80', 1.2)

    shape(c, row(width / 2), '', color, 2)
  }
}
