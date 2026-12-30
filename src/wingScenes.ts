import { useState, useEffect, useMemo } from 'react'
import { camera, type Plate } from './voxel'
import { W, H, scan } from './wing'
import { edgeImage, edgeFilter } from './pixelScan'
import { dilationFootprint, separable } from './visuals'
import { butterfly, slab, terrain } from './edgeTerrain'
import { wingOrbit, wire, kernel, pin3, frame, type Surface } from './wingOrbit'
import { shape, oval, thread, halo, type Context, type Point } from './SpatialStage'
import type { Studio, Scene } from './sceneKit'

const filter = edgeFilter('vertical')
const size = (side: number) => side + ' × ' + side
const count = (n: number) => n.toLocaleString('en-US')
export function wingCaption(topic: number, s: number, n: number) {
  if (topic === 0) {
    const area = dilationFootprint(n, s === 3 ? 3 : 1)
    const jump =
      n === 1
        ? 'Read adjacent pixels.'
        : 'Skip ' + (n - 1) + (n === 2 ? ' pixel' : ' pixels') + ' between samples.'
    return [
      jump + ' The nine blue squares span ' + size(area.width) + ' pixels.',
      'Move the rate slider. Each side spans 1 + 2 × ' + n + ' = ' + area.width + ' pixels.',
      'Only the nine blue pixels feed one peak. ' +
        (W - 2 * n) +
        ' × ' +
        (H - 2 * n) +
        ' positions fit without padding.',
      'After three layers, ' +
        area.samples +
        ' of ' +
        area.width ** 2 +
        ' pixels can reach the center. ' +
        (n === 1 ? 'Every spot is covered.' : 'The gaps stay lined up.'),
    ][s]
  }
  const { normal, split } = separable(n)
  return [
    'Each of the ' + n + ' outputs needs its own 3 × 3 filter for every input channel.',
    'Filter each channel once. All ' + n + ' outputs can reuse these edges.',
    'At one spot, mix 32 values into one. Repeat with different weights for each of the ' +
      n +
      ' outputs.',
    'For ' +
      n +
      ' outputs, splitting saves ' +
      count(normal - split) +
      ' weights. The same spatial filter now serves every output.',
  ][s]
}

function canvas(w: number, h: number) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  return el
}
function imageData(photo: HTMLImageElement) {
  const source = canvas(W, H)
  const c = source.getContext('2d')!
  c.imageSmoothingQuality = 'high'
  c.drawImage(photo, 0, 0, W, H)
  const pixels = c.getImageData(0, 0, W, H)
  const { gray } = scan(pixels.data)
  return { source, pixels, gray }
}
type Photo = ReturnType<typeof imageData>
function square(cam: Plate, x: number, y: number, w: number, h: number, z = 0) {
  const p = cam.project
  return [p(x, y, z), p(x + w, y, z), p(x + w, y + h, z), p(x, y + h, z)]
}
function mark(c: Context, cam: Plate, x: number, y: number, side: number) {
  const pts = square(cam, x - side / 2, y - side / 2, side, side, 3)
  shape(c, pts, '#1261ff42', '#fff', 6)
  shape(c, pts, '', '#1261ff', 3)
}
function pin(c: Context, point: Point, t: number) {
  halo(c, point, 23, 23, '#1edcffed')
  oval(c, point, 6 + 12 * t, 5 + 8 * t, '', 'rgba(116,227,255,' + (1 - t) + ')', 2)
  oval(c, point, 5, 5, '#185afd', 'white', 2)
}
function label(g: Studio, x: number, y: number, text: string, sub: string, width: number) {
  g.text(x, y, text, 22, g.ink, width, 640)
  g.text(x, y + 32, sub, 18, g.sub, width, 480)
}
function cache(draw: (ctx: Context, g: Studio) => void) {
  let key = ''
  const layer = canvas(1, 1)
  return (g: Studio) => {
    const { c, view } = g
    const next = [c.canvas.width, c.canvas.height, view.tilt, view.dark, g.s, g.n].join('/')
    if (key !== next) {
      layer.width = c.canvas.width
      layer.height = c.canvas.height
      const ctx = layer.getContext('2d')!
      ctx.setTransform(layer.width / 900, 0, 0, layer.height / 458, 0, 0)
      draw(ctx, g)
      key = next
    }
    if (!view.yaw && !view.pitch) c.drawImage(layer, 0, 0, 900, 458)
  }
}

export function dilation(photo: Photo): Scene {
  // Keep the center fixed as the spacing changes, so the sample grid and wing line up.
  const x = 41,
    y = 16
  let left: Plate,
    right: Plate,
    heights: number[] = []
  const orbit = wingOrbit()
  let crop: HTMLCanvasElement
  const surface = cache((c, g) => {
    const { tilt, dark } = g.view
    const span = g.s === 3 ? 25 : 11
    left = camera(W, H, 209, 213, 307, tilt)
    slab(c, left, dark)
    butterfly(c, left, photo.source)
    if (g.s === 2) {
      const map = edgeImage(photo.gray, filter, g.n)
      heights = map.values.map((v) => (Math.abs(v) * 94) / map.peak)
      right = camera(W - 2 * g.n, H - 2 * g.n, 688, 216, 304, tilt)
      slab(c, right, dark)
      terrain(c, right, heights)
    } else {
      crop = canvas(span, span)
      const b = crop.getContext('2d')!
      b.drawImage(photo.source, x - (span - 1) / 2, y - (span - 1) / 2, span, span, 0, 0, span, span)
      right = camera(span, span, 680, 214, 265, tilt)
      slab(c, right, dark, 0.93)
      butterfly(c, right, crop)
      shape(c, square(right, 0, 0, span, span), '#09245455')
    }
  })
  return (g) => {
    const { c, s, n, t } = g,
      phase = (t * 0.72) % 1
    const layers = s === 3 ? 3 : 1
    const { width, samples } = dilationFootprint(n, layers)
    const center = [x + 0.5, y + 0.5] as const
    surface(g)
    if (g.view.yaw || g.view.pitch) {
      const planes: Surface[] = [
        { plate: left, photo: photo.source },
        s === 2 ? { plate: right, heights } : { plate: right, photo: crop, dim: true },
      ]
      orbit.draw(g.view, planes, s + '/' + n, (w, [source, target], place) => {
        const selected = s === 2 ? source : target,
          px = s === 2 ? x + 0.5 : right.w / 2,
          py = s === 2 ? y + 0.5 : right.h / 2
        frame(w, source, ...center, width, width, 3)
        const from = source.at(...center, 13)
        const to =
          s === 2
            ? target.at(x + 0.5 - n, y + 0.5 - n, heights[(y - n) * right.w + x - n] + 5)
            : target.at(0.5, right.h / 2, 10)
        wire(w, from, to, phase)
        if (s === 2) pin3(w, to, phase)
        const step = (s === 2 ? left : right).unit
        for (let j = -layers; j <= layers; j++)
          for (let i = -layers; i <= layers; i++) {
            const pulse = 0.5 + 0.5 * Math.cos(2 * Math.PI * (phase - (j + layers) / (layers * 2 + 1)))
            const h = s === 2 ? 8 : s === 3 ? 6 + 5 * pulse : 16 + 12 * pulse
            const p = selected.at(px + i * n, py + j * n, h * 0.5)
            w.box(p, [step * 0.94, h, step * 0.94], pulse > 0.72 ? '#3aceff' : '#145aff')
          }
        if (s === 1) {
          const at = (i: number) => selected.at(px + i, py - n, 54)
          w.line(at(-n), at(n), '#2364ff', 3)
          for (let i = -n; i <= n; i++) {
            w.ball(at(i), i % n ? 3 : 6, i % n ? '#bedbff' : '#1952f5')
            if (i % n === 0) w.line(at(i), selected.at(px + i, py - n, 25), '#ffffff', 2)
          }
        }
        w.label(
          place(450, 38),
          s === 3
            ? 'Three layers · ' + size(width)
            : s === 2
              ? 'From patch to peak'
              : 'Rate ' + n + ' · ' + size(width) + ' window',
          w.ink,
          24,
          520,
        )
        w.label(place(left.cx, 398), 'Butterfly · 60 × 40', w.ink, 22, 311)
        w.label(
          place(right.cx, 398),
          s === 2
            ? 'Edge strength · ' + right.w + ' × ' + right.h
            : samples + ' of ' + width ** 2 + ' pixels read',
          w.ink,
          22,
          332,
        )
      })
      return
    }
    g.text(
      450,
      33,
      [
        'Nine samples, ' + size(width) + ' window',
        'Rate ' + n + ' · ' + (n === 1 ? 'adjacent pixels' : n - 1 + ' skipped between samples'),
        'One window gives one edge strength',
        'Same spacing, three layers',
      ][s],
      26,
      g.ink,
      826,
      650,
    )
    mark(c, left, ...center, width)
    const a = left.project(...center, 8)
    const b =
      s === 2
        ? right.project(x - n + 0.5, y - n + 0.5, heights[(y - n) * right.w + x - n])
        : right.project(0.4, right.h * 0.5, 10)
    for (const k of [-1, 1]) {
      thread(
        c,
        [a[0], a[1] + k * 6],
        [b[0], b[1] + k * 6],
        phase,
        k === 1 ? '#1f62ff' : '#39baff',
        42 + k * 9,
        2.6,
      )
    }
    if (s === 2) pin(c, b, phase)
    const board = s === 2 ? left : right
    const u = s === 2 ? x : (board.w - 1) / 2,
      v = s === 2 ? y : (board.h - 1) / 2
    const stride = layers * 2 + 1
    for (let j = -layers; j <= layers; j++)
      for (let i = layers; i >= -layers; i--) {
        const col = u + i * n,
          row = v + j * n
        const pulse = (1 + Math.cos(Math.PI * 2 * (phase - (j + layers) / stride))) / 2
        const h = s === 2 ? 8 : s === 3 ? 9 + 7 * pulse : 17 + 13 * pulse
        const base = square(board, col, row, 1, 1)
        const top = square(board, col + 0.025, row + 0.025, 0.95, 0.95, h)
        shape(c, [base[0], base[3], base[2], top[2], top[3], top[0]], '#0b349e', '#b0ddff', 1)
        shape(c, top, pulse > 0.72 ? '#39cffa' : '#1755fe', 'white', s === 2 ? 1 : 2)
        if (s !== 2 && layers === 1) oval(c, board.project(col + 0.5, row + 0.5, h), 3.3, 3.3, 'white')
      }
    if (s === 1) {
      // Count the pixel intervals between neighboring centers along the top row.
      const start = u - n + 0.5
      const at = (i: number) => board.project(start + i, v - n + 0.5, 55)
      for (let i = 0; i <= 2 * n; i++) {
        const [a, b] = at(i)
        const sample = i % n === 0
        if (i > 0) g.line(at(i - 1), at(i), '#fff', 5)
        if (sample) g.line([a, b], board.project(start + i, v - n + 0.5, 30), '#fff', 2)
      }
      g.line(at(0), at(2 * n), '#174ff9', 2)
      for (let i = 0; i <= 2 * n; i++)
        oval(
          c,
          at(i),
          i % n === 0 ? 6 : 3,
          i % n === 0 ? 6 : 3,
          i % n === 0 ? '#134af0' : '#203251',
          '#fff',
          2,
        )
    }
    label(g, 209, 389, 'Butterfly', s === 2 ? size(width) + ' window' : '60 × 40 pixels', 350)
    label(
      g,
      680,
      389,
      s === 2 ? 'Edge strength' : s === 3 ? 'Reachable pixels' : 'Wing close-up',
      s === 2 ? right.w + ' × ' + right.h : samples + ' of ' + width ** 2 + ' pixels',
      375,
    )
  }
}

export function depthwise(photo: Photo): Scene {
  const orbit = wingOrbit()
  // Show the contribution from three visible inputs. This is a numerical example,
  // not a prediction from a trained 32-channel model.
  const planes = [0, 1, 2].map((k) => {
    const layer = canvas(W, H)
    const c = layer.getContext('2d')!
    const pixels = c.createImageData(W, H)
    const channel = Array.from({ length: W * H }, (_, i) => {
      const value = photo.pixels.data[4 * i + k]
      for (let j = 0; j < 3; j++) pixels.data[4 * i + j] = 255 - (255 - value) * (j === k ? 0.23 : 1)
      pixels.data[4 * i + 3] = 255
      return value
    })
    c.putImageData(pixels, 0, 0)
    const map = edgeImage(channel, filter)
    return { layer, map, heights: map.values.map((v) => (Math.abs(v) * 52) / map.peak) }
  })
  const mix = planes[0].map.values.map((_, i) =>
    planes.reduce((sum, p, k) => sum + p.map.values[i] * [0.3, 0.6, 0.1][k], 0),
  )
  const peak = Math.max(...mix.map(Math.abs))
  const result = mix.map((v) => (Math.abs(v) * 94) / peak)
  const inputs: Plate[] = [],
    features: Plate[] = []
  let output: Plate
  const surface = cache((c, g) => {
    const { tilt, dark } = g.view
    const separated = g.s === 1
    for (let i = 0; i < 3; i++) {
      const cy = 118 + i * 96
      const a = (inputs[i] = camera(W, H, separated ? 232 : 135, cy, 127, tilt))
      slab(c, a, dark, 0.48)
      butterfly(c, a, planes[i].layer)
      const b = (features[i] = camera(W - 2, H - 2, separated ? 657 : 418, cy + 3, 123, tilt))
      if (g.s !== 0) {
        slab(c, b, dark, 0.47)
        terrain(c, b, planes[i].heights)
      }
    }
    if (!separated) {
      const sheets = g.n / 8
      output = camera(W - 2, H - 2, 719, 217 - sheets * 2.3, 235, tilt)
      for (let j = sheets - 1; j > 0; j--) {
        const pts = square(output, -1, -1, output.w + 2, output.h + 2, -22 - (j * 5) / output.up)
        shape(c, pts, '#1449ac', '#92d4ff', 1.6)
      }
      slab(c, output, dark, 0.77)
      terrain(c, output, result)
    }
  })
  return (g) => {
    const { s, n, t, c } = g
    const { normal, split } = separable(n)
    const phase = (t * 0.8) % 1
    const x = 34 + Math.floor((t * 6) % 17),
      y = 16
    const idx = (y - 1) * (W - 2) + x - 1
    const separate = s === 1
    surface(g)
    if (g.view.yaw || g.view.pitch) {
      const surfaces: Surface[] = inputs.map((p, k) => ({ plate: p, photo: planes[k].layer }))
      if (s !== 0) features.forEach((p, k) => surfaces.push({ plate: p, heights: planes[k].heights }))
      if (!separate) surfaces.push({ plate: output, heights: result, sheets: n / 8 })
      orbit.draw(g.view, surfaces, s + '/' + n, (w, boards, place) => {
        const end = separate
          ? undefined
          : boards[boards.length - 1].at(x - 0.5, y - 0.5, result[idx] + 4)
        for (let k = 0; k < 3; k++) {
          const source = boards[k],
            start = source.at(x + 0.5, y + 0.5, 9)
          frame(w, source, x + 0.5, y + 0.5, 3, 3, 3)
          const chip = place(separate ? 447 : features[k].cx, features[k].cy - 5)
          const target = s === 0 ? chip : boards[k + 3].at(x - 0.5, y - 0.5, planes[k].heights[idx] + 4)
          const color = ['#2863ff', '#0faeae', '#267ded'][k]
          if (s === 0 || separate) kernel(w, chip, filter, 21)
          wire(w, start, separate ? chip : target, phase, color, 29)
          if (separate) wire(w, chip, target, phase + 0.5, color, 29)
          if (end) wire(w, target, end, phase + 0.45, color, k === 2 ? -39 : 36)
          if (s !== 0) pin3(w, target, phase)
        }
        if (end) pin3(w, end, phase)
        w.label(
          place(450, 34),
          [
            'Standard · mix while filtering',
            'Depthwise · filter separately',
            'Pointwise · mix at one spot',
            count(normal) + ' → ' + count(split) + ' weights',
          ][s],
          w.ink,
          24,
          586,
        )
        w.label(place(inputs[1].cx, 401), '3 of 32 inputs', w.ink, 21, 209)
        w.label(
          place(separate ? 447 : 418, 401),
          s === 0 ? '3 × 3 filters' : separate ? '3 × 3' : 'Edge maps',
          w.ink,
          21,
          202,
        )
        w.label(
          place(separate ? 657 : 719, 401),
          separate ? 'Separate maps' : n + ' outputs',
          w.ink,
          21,
          228,
        )
      })
      return
    }
    g.text(
      450,
      29,
      [
        'Standard · mix while filtering',
        'Depthwise · keep the channels apart',
        'Pointwise · mix at one spot',
        count(normal) + ' → ' + count(split) + ' weights',
      ][s],
      25,
      g.ink,
      850,
      650,
    )
    const goal = separate ? undefined : output.project(x - 0.5, y - 0.5, result[idx] + 4)
    for (let i = 0; i < 3; i++) {
      const a = inputs[i],
        b = features[i]
      const entry = a.project(x + 0.5, y + 0.5, 9)
      const target =
        s === 0 ? ([b.cx, b.cy] as Point) : b.project(x - 0.5, y - 0.5, planes[i].heights[idx] + 4)
      const color = ['#2863ff', '#0faeae', '#267ded'][i]
      if (separate) {
        const chip: Point = [447, b.cy - 5]
        thread(c, entry, chip, phase, color, 18, 2.5)
        thread(c, chip, target, (phase + 0.5) % 1, color, 18, 2.5)
      } else thread(c, entry, target, phase, color, 22, 2.5)
      mark(c, a, x + 0.5, y + 0.5, 3)
      if (goal) thread(c, target, goal, (phase + 0.45) % 1, color, i === 2 ? -25 : 29, 2.6)
      if (s === 0 || separate) {
        const cx = separate ? 447 : b.cx,
          cy = b.cy - 5
        for (let r = 0; r < 3; r++)
          for (let j = 0; j < 3; j++) {
            const pos = g.p(cx + (j - 1) * 23, cy, 0, (r - 1) * 29)
            g.box(...pos, 22, 27, 9, j === 0 ? '#009d99' : j === 1 ? '#dceaff' : '#2367ff')
          }
      }
      if (s !== 0) pin(c, target, phase)
    }
    if (goal) pin(c, goal, phase)
    if (separate) {
      label(g, 232, 394, 'Input channels', '3 of 32 shown', 310)
      label(g, 450, 394, '3 × 3', 'One per channel', 193)
      label(g, 657, 394, 'Edge maps', '32 stay separate', 279)
    } else {
      label(g, 136, 394, 'Inputs', '3 of 32 shown', 238)
      label(
        g,
        418,
        394,
        s === 0 ? '3 × 3 filters' : 'Edge maps',
        s === 0 ? count(normal) + ' weights' : '288 weights',
        270,
      )
      label(
        g,
        719,
        394,
        n + ' outputs',
        s === 0 ? '8 outputs per layer' : count(n * 32) + ' mixing weights',
        320,
      )
    }
  }
}
export function useWingScene(topic: number): Scene | undefined {
  const [photo, setPhoto] = useState<Photo>()
  const [failed, fail] = useState(false)
  const enabled = topic === 0 || topic === 1
  useEffect(() => {
    if (!enabled) return
    const image = new Image()
    image.fetchPriority = 'high'
    image.onload = () => setPhoto(imageData(image))
    image.onerror = () => fail(true)
    image.src = '/monarch.png'
    return () => {
      image.onload = image.onerror = null
    }
  }, [enabled])
  return useMemo(() => {
    if (!enabled) return
    if (!photo)
      return (g: Studio) =>
        g.text(
          450,
          229,
          failed ? 'Image unavailable. Open View for the diagram.' : 'Loading butterfly…',
          24,
        )
    return topic === 0 ? dilation(photo) : depthwise(photo)
  }, [enabled, photo, failed, topic])
}
