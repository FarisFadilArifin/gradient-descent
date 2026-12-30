import { plate, pickColumn, type Plate } from './voxel'
import { wingOrbit, kernel, frame, wire, pin3 } from './wingOrbit'
import {
  platform,
  caption,
  halo,
  oval,
  shape,
  thread,
  type Point,
  type View,
  type Context,
} from './SpatialStage'
import type { edgeImage } from './pixelScan'

export function slab(c: Context, cam: Plate, dark: boolean, scale = 1) {
  const { w, h, cx, cy, project: p } = cam
  halo(c, [cx, cy + 48 * scale], 218 * scale, 135 * scale, dark ? '#010519ee' : '#2b538d60')
  const outline = (z: number, r: number) => [
    p(-r, -r, z),
    p(w + r, -r, z),
    p(w + r, h + r, z),
    p(-r, h + r, z),
  ]
  platform(c, outline(0, (5 * scale) / cam.unit), 32 * scale * cam.up)
}
export function butterfly(c: Context, cam: Plate, photo: HTMLCanvasElement) {
  const { project: p, w, h } = cam
  const [x, y] = p(0, 0),
    [a, b] = p(1, 0),
    [d, e] = p(0, 1)
  c.save()
  c.transform(a - x, b - y, d - x, e - y, x, y)
  c.imageSmoothingEnabled = false
  c.drawImage(photo, 0, 0, w, h)
  c.beginPath()
  for (let i = 0; i <= w; i++) {
    c.moveTo(i, 0)
    c.lineTo(i, h)
  }
  for (let i = 0; i <= h; i++) {
    c.moveTo(0, i)
    c.lineTo(w, i)
  }
  c.strokeStyle = '#25376d27'
  c.lineWidth = 0.095
  c.stroke()
  c.restore()
}
export function terrain(c: Context, cam: Plate, heights: number[]) {
  const { w, h, project: p } = cam
  shape(c, [p(0, 0), p(w, 0), p(w, h), p(0, h)], '#112958')
  for (let j = 0; j < h; j++)
    for (let i = w - 1; i >= 0; i--) {
      const index = j * w + i,
        z = heights[index],
        f = z / 94
      const a = p(i, j, z),
        b = p(i + 1, j, z),
        d = p(i, j + 1, z),
        e = p(i + 1, j + 1, z)
      const l = i ? heights[index - 1] : 0,
        front = j + 1 < h ? heights[index + w] : 0
      if (z > l)
        shape(
          c,
          [a, d, p(i, j + 1, l), p(i, j, l)],
          'hsl(224 85% ' + (12 + f * 31) + '%)',
          '#132769a0',
          0.7,
        )
      if (z > front)
        shape(
          c,
          [d, e, p(i + 1, j + 1, front), p(i, j + 1, front)],
          'hsl(214 95% ' + (17 + f * 42) + '%)',
          '#10419790',
          0.7,
        )
      const color =
        'hsl(' + (222 - 34 * Math.min(1, f * 1.6)) + ' 96% ' + (14 + Math.pow(f, 0.68) * 80) + '%)'
      shape(c, [a, b, e, d], color, f > 0.26 ? '#abedffb0' : '#608ee43b', 0.64)
    }
}
function chip(c: Context, filter: number[], tilt: number, z: number) {
  const xy = (x: number, y: number, h: number): Point => [
    450 + 24 * x + 8 * y,
    z - 5 * x + (22 - 6 * tilt) * y - h,
  ]
  halo(c, [450, z + 38], 72, 33, '#2059ed48')
  filter.forEach((_, k) => {
    const i = k % 3,
      j = Math.floor(k / 3)
    const x = 1 - i,
      y = j - 1
    const value = filter[3 * j + 2 - i]
    const r = 0.46
    const face = (h: number) => [
      xy(x - r, y - r, h),
      xy(x + r, y - r, h),
      xy(x + r, y + r, h),
      xy(x - r, y + r, h),
    ]
    const base = face(-13),
      top = face(0)
    shape(
      c,
      [base[0], base[3], base[2], top[2], top[3], top[0]],
      value > 0 ? '#0e35bb' : value < 0 ? '#056965' : '#91a8c9',
      '#f5ffff',
      1,
    )
    shape(c, top, value > 0 ? '#225eff' : value < 0 ? '#009a8d' : '#e9f3ff', '#fff', 1)
    caption(
      c,
      xy(x, y, 0),
      value === 1 ? '+1' : value === -1 ? '−1' : '0',
      13,
      value ? 'white' : '#4d6084',
      660,
    )
  })
}

export function prepareScan(
  photo: HTMLCanvasElement,
  map: ReturnType<typeof edgeImage>,
  filter: number[],
) {
  const heights = map.values.map((v) => (94 * Math.abs(v)) / map.peak)
  let left = plate(false, 0.42),
    right = plate(true, 0.42)
  // Static geometry can be shared across thousands of animation frames.
  const layer = document.createElement('canvas')
  const orbit = wingOrbit()
  let turned = false
  let key = ''
  function draw(view: View, x: number, y: number) {
    const { ctx: c, dark, tilt, time, compact } = view
    turned = !!(view.yaw || view.pitch)
    if (turned) {
      orbit.draw(
        view,
        [
          { plate: left, photo },
          { plate: right, heights },
        ],
        'scan',
        (g, [source, output], place) => {
          const phase = (time * 0.76) % 1
          const center = place(450, 139 + Math.sin(time * 1.9) * 4)
          const start = source.at(x + 0.5, y + 0.5, 19)
          const finish = output.at(x - 0.5, y - 0.5, heights[(y - 1) * right.w + x - 1] + 5)
          frame(g, source, x + 0.5, y + 0.5, 3, 3, 2)
          frame(g, source, x + 0.5, y + 0.5, 3, 3, 19)
          for (const i of [-1, 1])
            for (const j of [-1, 1])
              g.line(
                source.at(x + 0.5 + i * 1.5, y + 0.5 + j * 1.5, 2),
                source.at(x + 0.5 + i * 1.5, y + 0.5 + j * 1.5, 19),
                '#145af9',
                2,
              )
          wire(g, start, center, phase)
          wire(g, center, finish, phase + 0.5)
          kernel(g, center, filter, 25)
          pin3(g, finish, phase)
          g.label(place(left.cx, 361), 'Butterfly · 60 × 40', g.ink, 22, 274)
          g.label(place(450, 215), '3 × 3', g.ink, 19, 105)
          g.label(place(right.cx, 361), 'Edge strength · 58 × 38', g.ink, 22, 306)
        },
      )
      return
    }
    const next = [tilt, dark, c.canvas.width, c.canvas.height].join('/')
    if (key !== next) {
      left = plate(false, tilt)
      right = plate(true, tilt)
      layer.width = c.canvas.width
      layer.height = c.canvas.height
      const g = layer.getContext('2d')!
      g.setTransform(layer.width / 900, 0, 0, layer.height / 402, 0, 0)
      slab(g, left, dark)
      slab(g, right, dark)
      butterfly(g, left, photo)
      terrain(g, right, heights)
      key = next
    }
    c.drawImage(layer, 0, 0, 900, 402)
    const p = left.project
    const highlight = (z: number, r: number) => [
      p(x - r, y - r, z),
      p(x + 1 + r, y - r, z),
      p(x + 1 + r, y + 1 + r, z),
      p(x - r, y + 1 + r, z),
    ]
    const from = p(x + 0.5, y + 0.5, 19)
    const z = heights[(y - 1) * right.w + x - 1]
    const to = right.project(x - 0.5, y - 0.5, z)
    const center = 139 + Math.sin(time * 1.9) * 4
    const t = time * 0.76
    const goal: Point = [to[0], to[1] - 16]
    for (const offset of [-1, 0, 1]) {
      const source = p(x + 0.5, y + 0.5 + offset, 19)
      const color = offset === 0 ? '#2862ff' : '#5bcfff'
      thread(c, source, [450, center + offset * 19], t % 1, color, 39, offset === 0 ? 2.8 : 1.3)
      thread(c, [450, center + offset * 19], goal, (t + 0.5) % 1, color, 38, offset === 0 ? 2.8 : 1.3)
    }
    shape(c, highlight(0, 1), '#007aff42', '#fff', 2)
    highlight(0, 1).forEach((point, i) => shape(c, [point, highlight(19, 1)[i]], '', '#1560ff', 1.8))
    shape(c, highlight(19, 1), '#3789ff87', '#1150f9', 5)
    shape(c, highlight(19, 1), '', '#fff', 2)
    oval(c, from, 3, 3, 'white')
    halo(c, to, 28, 22, '#35dfffce')
    shape(c, [goal, to], '', '#fff', 2.5)
    oval(c, goal, 6, 6, '#225dff', '#fff', 2.8)
    const pulse = (time * 0.85) % 1
    oval(
      c,
      to,
      7 + pulse * 15,
      (7 + pulse * 15) * right.depth,
      '',
      'rgba(126,239,255,' + (1 - pulse) + ')',
      2,
    )
    chip(c, filter, tilt, center)
    const ink = dark ? '#dceaff' : '#122c56',
      muted = dark ? '#aec4eb' : '#52698e'
    for (const [cx, name, dims] of [
      [left.cx, 'Butterfly', '60 × 40'],
      [right.cx, 'Edge strength', '58 × 38'],
    ] as const) {
      caption(c, [cx, 352], name, compact ? 32 : 21, ink, 630)
      caption(c, [cx, 381], dims, compact ? 25 : 17, muted, 460)
    }
    caption(c, [450, 212], '3 × 3', compact ? 26 : 18, muted)
  }
  function pick(point: Point) {
    if (turned) return orbit.pick(point)
    const out = point[0] > 450
    if (Math.abs(point[0] - 450) < 45) return
    const [x, y] = pickColumn(out ? right : left, point, out ? heights : undefined)
    return out
      ? { x: x + 1, y: y + 1 }
      : { x: Math.max(1, Math.min(right.w, x)), y: Math.max(1, Math.min(right.h, y)) }
  }
  return { draw, pick }
}
