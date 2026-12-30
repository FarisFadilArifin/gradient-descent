import { type Scenes, type Point, type Studio, num, blue, teal, shape, halo } from './sceneKit'
import { platform } from './SpatialStage'
import { checkpoint, infer, measure, decoderExample } from './vision'
import { excitation } from './visuals'
import { geometry } from './orbit'
import { relief } from './visionRelief'

function computeEvidence(column?: number) {
  const { image, mask } = checkpoint.scenes[0],
    out = infer(image)
  const hits = mask.reduce((sum, v) => sum + v, 0)
  const x = column ?? mask.reduce((sum, v, i) => sum + v * (i % 32), 0) / hits
  const y = mask.reduce((sum, v, i) => sum + v * Math.floor(i / 32), 0) / hits
  const mean = image.reduce((a, b) => a + b, 0) / image.length
  const hidden = image.map((v, i) =>
    Math.abs((i % 32) - x) <= 4 && Math.abs(Math.floor(i / 32) - y) <= 4 ? mean : v,
  )
  const rerun = infer(hidden)
  return { image, mask, out, hidden, rerun }
}
let cached: ReturnType<typeof computeEvidence> | undefined
let coveredRun: { column: number; result: ReturnType<typeof computeEvidence> } | undefined
export function evidence(column?: number) {
  if (column !== undefined) {
    if (coveredRun?.column !== column) coveredRun = { column, result: computeEvidence(column) }
    return coveredRun.result
  }
  return (cached ??= computeEvidence())
}

// Rasterize a field once per camera or data change. Cells are drawn from the
// far edge forward. No subsampling of a learned map or of the reference mask.
type Field = { data: number[]; name: string; max?: number; mint?: boolean; rise?: number }
const layers = new WeakMap<HTMLCanvasElement, { key: string; canvas: HTMLCanvasElement }>()
function fields(g: Studio, id: string, maps: Field[], setting = 0) {
  const { c, view, s, n } = g
  const key = [id, s, n, setting, view.dark, view.tilt, c.canvas.width, c.canvas.height].join(':')
  const w = 864 / maps.length,
    size = Math.min(325, w * 0.64)
  const center = (i: number) => 18 + w * (i + 0.5)
  const d = 0.64 - view.tilt * 0.28,
    a = 0.17 + view.tilt * 0.32
  const orbit = geometry.get(c)
  const terrain: ReturnType<typeof relief>[] = []
  if (orbit) {
    orbit.used = true
    maps.forEach(({ data, name, max = Math.max(...data, 0.0001), mint, rise = 83 }, i) => {
      const hue = mint ? 172 : 216
      terrain.push(
        relief(orbit.g, {
          cx: center(i),
          cy: 255,
          width: size,
          depth: size,
          skew: a,
          slope: d,
          size: Math.sqrt(data.length),
          rim: 14 + view.tilt * 8,
          edge: '#a7ddff57',
          cells: data.map((value) => {
            const v = value / max
            return {
              top:
                name === 'Image' || name === 'Covered'
                  ? 'hsl(214 24% ' + (5 + 90 * v) + '%)'
                  : 'hsl(' + (hue - 26 * v) + ' 92% ' + (15 + 65 * Math.sqrt(v)) + '%)',
              height: rise * v,
              front: 'hsl(' + hue + ' 85% ' + (21 + v * 22) + '%)',
              side: 'hsl(' + hue + ' 85% 27%)',
            }
          }),
        }),
      )
    })
  }
  const at = (i: number, x: number, y: number, z: number): Point => {
    const p: Point = [center(i) + size * (x - 0.5 - a * (y - 0.5)), 255 + size * (y - 0.5) * d - z]
    if (!orbit) return p
    const side = Math.sqrt(maps[i].data.length)
    return orbit.anchor(p, terrain[i].point(x * side, y * side, z))
  }
  if (!orbit) {
    let layer = layers.get(c.canvas)
    if (!layer || key !== layer.key) {
      const canvas = document.createElement('canvas')
      canvas.width = c.canvas.width
      canvas.height = c.canvas.height
      const b = canvas.getContext('2d')!
      b.setTransform(canvas.width / 900, 0, 0, canvas.height / 458, 0, 0)
      maps.forEach(({ data, max = Math.max(...data, 0.0001), mint, rise = 83 }, i) => {
        const side = Math.sqrt(data.length)
        const source = maps[i].name === 'Image' || maps[i].name === 'Covered'
        halo(b, [center(i), 285], w * 0.53, 121, '#19396a60')
        const p = (x: number, y: number, z: number) => at(i, x / side, y / side, z)
        const height = (j: number) => (rise * data[j]) / max
        const hue = mint ? 172 : 216
        const edge = (5 * side) / size
        platform(
          b,
          [
            p(-edge, -edge, 0),
            p(side + edge, -edge, 0),
            p(side + edge, side + edge, 0),
            p(-edge, side + edge, 0),
          ],
          14 + view.tilt * 8,
        )
        for (let y = 0; y < side; y++)
          for (let x = 0; x < side; x++) {
            const j = y * side + x,
              v = data[j] / max,
              h = height(j)
            const z = [p(x, y, h), p(x + 1, y, h), p(x + 1, y + 1, h), p(x, y + 1, h)]
            const right = x + 1 < side ? height(j + 1) : 0,
              front = y + 1 < side ? height(j + side) : 0
            if (right < h)
              shape(
                b,
                [z[1], z[2], p(x + 1, y + 1, right), p(x + 1, y, right)],
                'hsl(' + hue + ' 85% 27%)',
                '#173d79',
                0.6,
              )
            if (front < h)
              shape(
                b,
                [z[3], z[2], p(x + 1, y + 1, front), p(x, y + 1, front)],
                'hsl(' + hue + ' 85% ' + (21 + v * 22) + '%)',
                '#143a73',
                0.55,
              )
            shape(
              b,
              z,
              source
                ? 'hsl(214 24% ' + (5 + 90 * v) + '%)'
                : 'hsl(' + (hue - 26 * v) + ' 92% ' + (15 + 65 * Math.sqrt(v)) + '%)',
              '#a7ddff57',
              side > 20 ? 0.45 : 1,
            )
          }
      })
      layer = { key, canvas }
      layers.set(c.canvas, layer)
    }
    c.drawImage(layer.canvas, 0, 0, 900, 458)
  }
  maps.forEach(({ name, data, rise = 83, max = Math.max(0.0001, ...data) }, i) => {
    const side = Math.sqrt(data.length)
    const y = Math.floor(g.phase * side)
    for (let x = 0; x < side; x++) {
      const z = (rise * data[y * side + x]) / max
      g.line(at(i, x / side, g.phase, z), at(i, (x + 1) / side, g.phase, z), '#bcffffbc', 2.2)
    }
    // Trace corresponding spatial coordinates through the actual learned maps.
    // A scalar channel gate has just one cell. Pooling is not a pixel match.
    const pointAt = (j: number): Point => {
      const m = maps[j],
        size = Math.sqrt(m.data.length)
      const col = Math.floor(size * (0.22 + 0.56 * g.phase)),
        row = Math.floor(size * 0.46)
      const height = ((m.rise ?? 83) * m.data[row * size + col]) / (m.max ?? Math.max(0.0001, ...m.data))
      return at(j, (col + 0.5) / size, (row + 0.5) / size, height + 6)
    }
    if (side > 1) {
      const loc = pointAt(i)
      g.ball(loc, 6, maps[i].mint ? teal : blue, true)
      if (i === 0 && maps.length === 2 && !(id === 'maps' && s === 0)) {
        g.link(loc, pointAt(1), g.phase, blue, 65, 2.3)
      }
    }
    g.text(center(i), 380, name, 21, g.ink, w - 18)
    if (i === maps.length - 1) return
    const start: Point = [center(i) + size * 0.42, 157]
    const end: Point = [center(i + 1) - size * 0.42, 157]
    // Only draw an arrow where one map actually feeds the next.
    if (id === 'unet' && s === 2) {
      g.flow(start, [center(2), 157], i === 0 ? blue : teal, i === 0 ? 100 : 43, 4, -0.2 * i)
    } else if ((id === 'unet' && s === 3) || (id === 'spatial' && s === 3)) {
      g.text(
        (center(i) + center(i + 1)) / 2,
        120,
        i === 0 ? (id === 'spatial' ? '×' : '∩') : '=',
        31,
        g.accent,
      )
    } else if (id === 'spatial' && s === 1) {
      g.flow([center(0), 162], [center(i + 1), 162], blue, 48 + i * 52, 3)
    } else if (
      maps.length > 2 &&
      id !== 'squeeze' &&
      !(id === 'maps' && (s === 0 || (s === 3 && i === 0)))
    ) {
      g.flow(start, end, blue, 46, 3, -i * 0.4)
    }
  })
}
// One inference per change, even while the labels and camera are animating.
let skipRun: { scale: number; out: ReturnType<typeof infer> } | undefined
export function withDetail(scale: number) {
  if (scale === 1) return evidence().out
  if (skipRun?.scale !== scale) skipRun = { scale, out: infer(evidence().image, 'cbam', scale) }
  return skipRun.out
}

export function network(
  g: Studio,
  mode: 'maps' | 'unet' | 'spatial',
  strength = 1,
  encoderIndex?: number,
  column?: number,
) {
  const { s, n } = g
  const { image, mask, hidden, rerun, out: baseline } = evidence(column)
  const out = mode === 'unet' ? withDetail(strength) : baseline
  const k = mode === 'unet' ? 2 : n - 1
  const bridge = out.low[k],
    max = Math.max(...bridge, 0.00001)
  const input = { name: 'Image', data: image, max: 255, rise: 15 }
  const low = { name: 'Bridge ' + (k + 1), data: bridge, max }
  // Hold the spatial mask fixed during an intervention on one channel.
  const scale = out.channels[k] * (mode === 'spatial' ? strength : 1)
  const scaled = mode === 'spatial' && strength !== 1
  const weighted = { name: 'Channel', data: scaled ? bridge.map((v) => v * scale) : out.refined[k], max }
  const both = {
    name: 'Both gates',
    data: scaled ? out.gated[k].map((v) => v * strength) : out.gated[k],
    max,
    mint: true,
  }
  const score = measure(out.prob, mask, mode === 'unet' ? n / 100 : 0.5)
  const pred = { name: 'Prediction', data: score.mask, max: 1, rise: 54 }
  const target = { name: 'Target', data: mask, max: 1, rise: 54 }
  if (mode === 'maps') {
    const index = encoderIndex ?? k % 4
    const encoder = { name: 'Encoder ' + (index + 1), data: out.skip[index] }
    const covered = measure(rerun.prob, mask, 0.5)
    g.title(
      [
        'One image · 32 × 32',
        'A filter responds to a pattern',
        'Bridge · 16 × 16',
        column === undefined
          ? 'Cover the part and run the same model'
          : 'Cover a patch and run the same model',
      ][s],
      s === 3
        ? 'Dice · ' + num(score.dice) + ' → ' + num(covered.dice)
        : 'Each map uses its own height scale',
    )
    fields(
      g,
      mode,
      s === 3
        ? [
            pred,
            { ...input, name: 'Covered', data: hidden },
            { ...pred, name: 'New mask', data: covered.mask },
          ]
        : s === 0
          ? [input, target]
          : s === 1
            ? [input, encoder]
            : [encoder, low],
      column ?? index,
    )
  } else if (mode === 'unet') {
    const prob = { name: 'Probability', data: out.prob, max: 1, rise: 68 }
    const skip = {
      name: 'Saved detail',
      data: strength === 1 ? out.skip[k] : out.skip[k].map((v) => v * strength),
      max: Math.max(...out.skip[k], 0.0001),
    }
    g.title(
      [
        'One probability per pixel',
        'A smaller grid carries context',
        'Restore the grid and add saved detail',
        'Overlap · Dice ' + num(score.dice, 3),
      ][s],
      [
        '32 × 32 input and output',
        '32 × 32 → 16 × 16',
        '8 upsampled maps + 4 saved maps',
        'Extra ' + score.fp + '     Missed ' + score.fn + '     Shared ' + score.tp,
      ][s],
    )
    fields(
      g,
      mode,
      [
        [input, prob],
        [skip, low],
        [
          { ...both, name: 'Coarse map' },
          skip,
          {
            name: 'Decoder ' + (decoderExample + 1),
            data: out.decoded[decoderExample],
            max: Math.max(...baseline.decoded[decoderExample]),
          },
        ],
        [
          pred,
          target,
          { name: 'Shared', data: score.mask.map((v, i) => v * mask[i]), mint: true, rise: 54, max: 1 },
        ],
      ][s],
      strength,
    )
  } else {
    g.title(
      [
        'Bridge channel ' + n + ' of 8',
        'Summarize all 256 cells',
        'One multiplier for channel ' + n,
        'One multiplier per location',
      ][s],
      [
        'Taller peaks mean a stronger response',
        'Mean ' + num(out.avg[k]) + '     Max ' + num(out.max[k]),
        'Multiply every cell by ' + num(scale),
        'The same spatial gate applies to all channels',
      ][s],
    )
    fields(
      g,
      mode,
      [
        [input, low],
        [low, { name: 'Mean', data: [out.avg[k]], max }, { name: 'Max', data: [out.max[k]], max }],
        [low, weighted],
        [weighted, { name: 'Spatial gate', data: out.gates, max: 1 }, both],
      ][s],
      strength,
    )
  }
}
function channel(g: Studio) {
  const { s } = g
  const gate = 1 / (1 + Math.exp(-1))
  const data = [0, 0, 2, 6]
  g.title(
    ['Peak · 6', 'Average · 2     Maximum · 6', 'One weight · 0.731', 'New peak · 4.39'][s],
    'Each height is multiplied by the same number',
  )
  g.cylinder(450, 180, 51, 39, teal)
  g.text(450, 141, '× 0.731', 19, 'white', 90)
  fields(g, 'channel', [
    { name: 'Before', data, max: 6, rise: 91 },
    { name: 'After × 0.731', data: data.map((x) => x * gate), max: 6, rise: 91, mint: true },
  ])
}
export const visionScenes: Scenes = {
  maps: (g) => network(g, 'maps'),
  'unet-path': (g) => network(g, 'unet'),
  'attention-maps': (g) => network(g, 'spatial'),
  'channel-attention': channel,

  squeeze: (g) => {
    const { maps, means, gates } = excitation(g.n)
    g.title(
      ['Four input maps', 'Average each map', 'One weight per map', 'Scale every location together'][
        g.s
      ],
      g.s === 3 ? 'First peak · ' + num((g.n / 100) * gates[0]) : 'Each map has 8 × 8 cells',
    )
    fields(
      g,
      'squeeze',
      maps.map((v, i) => ({
        name: ['Map ' + (i + 1), 'Mean ' + num(means[i]), '× ' + num(gates[i]), 'Map ' + (i + 1)][g.s],
        data: g.s === 3 ? v.map((x) => x * gates[i]) : v,
        max: 1,
        mint: g.s >= 2,
      })),
    )
  },
}
