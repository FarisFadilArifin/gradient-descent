import { dilationFootprint, excitation, normalization, separable, visuals } from './visuals'
import { checkpoint, infer, measure } from './vision'
import { fmt } from './experiments'
import { blue, teal, gold } from './sceneKit'
import { arc, dot, move, orange, white, num, type Vec } from './practiceKit'
import type { Draw } from './SpatialStage'
import { worldScene } from './world'
import { relief } from './visionRelief'

function tiles(values: number[], max: number) {
  return values.map((v) => (max ? v / max : 0))
}
type Pair = [string, string]
type Trial = {
  title: string
  prompt: string
  presets: [number, number]
  labels: Pair
  values: Pair
  pictures?: [number[], number[]]
  finding: string
  reason: string
  math: string
}
let saved: ReturnType<typeof infer> | undefined

function matrixValue(pictures: [number[], number[]], i: number, j: number) {
  return i === 0
    ? pictures[0][j]
    : j === 3
      ? pictures[1][i]
      : [
          [3, 10, 12],
          [8, 1, 3],
          [4, 6, 2],
        ][j][i - 1]
}

function cellColor(id: string, pictures: [number[], number[]], k: number, index: number) {
  const v = pictures[k][index]
  const mismatch = id === 'unet-path' && k && pictures[0][index] !== v
  return mismatch ? (v ? gold : '#ffb977') : 'hsl(' + (222 - 29 * v) + ' 86% ' + (18 + 55 * v) + '%)'
}

// Keep the same world, data and sample indices at rest and in orbit.
// The two comparison boards orbit in place to stay above their own readouts.
export function comparisonScene(id: string, x: number, pictures: Trial['pictures']): Draw {
  return (view) => {
    const phase = (view.time * 0.43) % 1
    worldScene(
      view,
      (g) => {
        const center = (y: number, text: string, size = 21) => g.label([0, y, 0], text, g.ink, size, 140)
        const faint = g.dark ? '#263e5d' : '#dfeafa'
        const link: Vec[] = []
        const share = id === 'squeeze' ? excitation(x).gates : undefined
        for (const k of [0, 1]) {
          const common = { cx: k ? 687 : 213, skew: 0.17, slope: 0.74, separate: true }
          if (id === 'normalization' && pictures) {
            const cells = Array.from({ length: 16 }, (_, index) => {
              const i = index % 4,
                j = Math.floor(index / 4),
                active = k ? j === 3 : i === 0,
                target = !i && j === 3
              return {
                height: target ? 24 : index === 0 ? 3 + x : active ? 13 : 3,
                top: target ? gold : active ? (k ? teal : blue) : faint,
                value: matrixValue(pictures, i, j),
                active,
              }
            })
            const grid = relief(g, { ...common, cy: 145, width: 275, depth: 224, size: 4, cells })
            const target = grid.point(0.5, 3.5, 26)
            if (grid.above) {
              cells.forEach(({ height, value, active }, j) => {
                const i = j % 4,
                  v = Math.floor(j / 4)
                if (active || Math.abs(Math.sin((view.pitch ?? 0) + Math.asin(common.slope))) > 0.45)
                  g.label(grid.point(i + 0.5, v + 0.5, height + 1), num(value), g.ink, 21, 44)
              })
              const i = Math.floor(phase * 4)
              const source = grid.point(
                k ? i + 0.5 : 0.5,
                k ? 3.5 : i + 0.5,
                cells[k ? 12 + i : i * 4].height + 3,
              )
              const color = k ? teal : blue
              if (i !== (k ? 0 : 3)) arc(g, source, target, 32, -26, color, 3)
              else dot(g, move(target, 0, -13, 0), orange, 5)
            }
          } else if (id === 'depthwise') {
            // A blue tile represents eight outputs. Give the standard tile
            // nine times the height, the exact ratio of the repeated work.
            const gcount = x / 8
            const cells = Array.from({ length: 16 }, (_, i) => ({
              height: i < gcount ? (k ? 7 : 63) : 2,
              top: i < gcount ? blue : faint,
            }))
            const grid = relief(g, { ...common, cy: 163, width: 265, depth: 171, size: 4, cells })
            const n = Math.floor(phase * gcount),
              i = n % 4,
              j = Math.floor(n / 4)
            const active = grid.point(i + 0.5, j + 0.5, cells[n].height + 2)
            if (k) {
              const bank = relief(g, {
                ...common,
                cy: 41,
                width: 258,
                depth: 33,
                size: 9,
                rows: 1,
                cells: Array.from({ length: 9 }, () => ({ height: 10, top: teal, front: '#087e77' })),
              })
              if (grid.above) arc(g, bank.point(4.5, 0.5, 12), active, 21, 0, teal, 4)
            }
            if (grid.above) dot(g, active, white, 5)
          } else if (pictures) {
            const vals = pictures[k],
              size = Math.sqrt(vals.length),
              rise = id === 'dilation' ? 13 : 53
            const cells = vals.map((v, i) => ({
              height: 2 + rise * v,
              top: cellColor(id, pictures, k, i),
              front:
                id === 'unet-path' && k && pictures[0][i] !== v
                  ? '#ad5b19'
                  : 'hsl(217 85% ' + (25 + 28 * v) + '%)',
            }))
            const grid = relief(g, {
              ...common,
              cy: id === 'dilation' ? 136 : 153,
              width: 291,
              depth: 212,
              size,
              cells,
              edge: size > 13 ? '#7bdfff40' : '#b2e4ffb3',
            })
            if (!grid.above) continue
            // Trace one matching location across the boards. Dilation visits
            // exactly the nine real samples. Feature maps compare the same
            // normalized position even though the two grids can differ in size.
            if (id === 'dilation') {
              const n = Math.floor(9 * phase)
              const i = 4 + x * ((n % 3) - 1),
                j = 4 + x * (Math.floor(n / 3) - 1)
              link.push(grid.point(i + 0.5, j + 0.5, cells[j * 9 + i].height + 4))
              if (k)
                for (const [dx, dy] of [
                  [-1, -1],
                  [1, -1],
                  [1, 1],
                  [-1, 1],
                ]) {
                  const u = 4.5 + dx * (x + 0.5),
                    v = 4.5 + dy * (x + 0.5)
                  g.line(
                    grid.point(u, v, 17),
                    grid.point(dx === dy ? 9 - u : u, dx === dy ? v : 9 - v, 17),
                    white,
                    3,
                    1,
                    5,
                  )
                }
            } else {
              const row = Math.floor(phase * size)
              const a = grid.point(0, row + 0.5, rise + 5),
                b = grid.point(size, row + 0.5, rise + 5)
              g.line(a, b, '#84f7ff', 2, 0.9, 1)
              dot(g, a, teal, 5)
              dot(g, b, blue, 5)
              const i = Math.floor((id === 'maps' || id === 'attention-maps' ? 0.7 : 0.5) * size)
              const p = grid.point(i + 0.5, row + 0.5, cells[row * size + i].height + 1)
              const high = grid.point(i + 0.5, row + 0.5, rise + 5)
              g.line(p, high, white, 2)
              dot(g, p, orange, 6)
            }
          }
        }
        if (id === 'dilation') {
          if (link.length === 2) {
            arc(g, link[0], link[1], 31, -12, blue, 3)
            for (const p of link) dot(g, p, orange, 8)
          }
          center(85, '9 samples')
          center(-85, 2 * x + 1 + ' × ' + (2 * x + 1) + ' span')
        } else if (id === 'depthwise') {
          center(66, '9 × 32')
          center(38, 'shared')
          center(-42, x === 8 ? '1 tile' : num(x / 8) + ' tiles')
          center(-70, '8 per tile', 19)
        } else if (id === 'normalization') {
          center(35, 'Same 9')
          center(-5, '↓ column')
          center(-39, '→ row')
        } else if (id === 'squeeze' && share) {
          center(60, 'Gates')
          center(19, '← ' + (100 * share[0]).toFixed(1) + '%')
          center(-18, (100 * share[1]).toFixed(1) + '% →')
        } else if (id === 'unet-path' && pictures) {
          const missed = pictures[0].filter((p, i) => p > pictures[1][i]).length
          const extra = pictures[0].filter((p, i) => p < pictures[1][i]).length
          center(54, x + '% cutoff')
          center(5, missed + ' missed', 19)
          center(-28, extra + ' extra', 19)
        } else if (id === 'maps') {
          center(32, 'Filter ' + x)
          center(-8, '2 × 2 pool')
          center(-48, '→', 29)
        } else {
          center(32, 'Channel')
          center(0, '× spatial')
          center(-44, '→', 29)
        }
      },
      0,
      0,
    )
  }
}
export function trial(clip: number, x: number): Trial {
  const id = visuals[clip].id
  if (id === 'dilation') {
    const { includes, width } = dilationFootprint(x, 1)
    const map = Array.from({ length: 81 }, (_, i) =>
      Number(includes((i % 9) - 4, Math.floor(i / 9) - 4)),
    )
    return {
      title: 'Does a wider filter read more pixels?',
      prompt:
        'On the left, each bright square is a pixel the filter reads. The right shows the area it spans. Increase the spacing. Count the bright squares again.',
      presets: [1, 4],
      labels: ['Pixels read', 'Width covered'],
      values: ['9', width + ' pixels'],
      pictures: [
        tiles(map, 1),
        tiles(
          map.map((_, i) =>
            Number(Math.max(Math.abs((i % 9) - 4), Math.abs(Math.floor(i / 9) - 4)) <= x),
          ),
          1,
        ),
      ],
      finding:
        x === 1
          ? 'All nine pixels touch their neighbors.'
          : `The filter now skips ${x - 1} ${x === 2 ? 'pixel' : 'pixels'} between samples.`,
      reason: 'Increasing the gaps lets the filter reach farther with the same nine weights.',
      math: `Three samples have two gaps between their centers. The width in pixels is 1 + 2 × ${x} = ${width} pixels.`,
    }
  }
  if (id === 'depthwise') {
    const { normal, split, ratio } = separable(x)
    return {
      title: 'Why split filtering and mixing?',
      prompt:
        'Each blue tile stands for eight outputs. On the left, each output needs a fresh set of filters. On the right, all outputs share the green filters. Add more outputs.',
      presets: [8, 128],
      labels: ['Standard filter', 'Filter, then mix'],
      values: [normal.toLocaleString('en-US'), split.toLocaleString('en-US')],
      finding: `The standard version uses ${ratio.toFixed(1)} times as many weights.`,
      reason:
        'It filters every input again for each output. The split version filters each input once and reuses it.',
      math: `Standard uses 9 × 32 × ${x}. The split version uses 9 × 32 for filtering plus 32 × ${x} for mixing. Biases are excluded.`,
    }
  }
  if (id === 'normalization') {
    const a = [x, 5, 3, 9],
      b = [9, 1, 15, 7],
      batch = normalization(a),
      row = normalization(b)
    return {
      title: 'Can another row change the same 9?',
      prompt:
        'Both grids show the same numbers. Each method compares the orange 9 with the highlighted group. Change the top-left number. Which score moves?',
      presets: [1, 25],
      labels: ['Down the column', 'Across the row'],
      values: [fmt(batch.z[3]), fmt(row.z[0])],
      pictures: [a, b],
      finding: 'Only the column score responds.',
      reason:
        'Batch normalization uses other rows during training. Layer normalization uses only the numbers in the target row.',
      math: `Subtract the mean, then divide by the spread. In the column this gives (9 − ${fmt(batch.mean)}) ÷ ${fmt(batch.sd)}. In the row it gives (9 − 8) ÷ ${fmt(row.sd)}. These scores come before the learned scale and shift.`,
    }
  }
  if (id === 'squeeze') {
    const { maps, gates, means } = excitation(x)
    return {
      title: 'Can one stripe change another map?',
      prompt:
        'Brighten the vertical stripe. The horizontal input stays fixed. Watch how much of each map its gate lets through.',
      presets: [20, 100],
      labels: ['Vertical stripe', 'Horizontal stripe'],
      values: gates.slice(0, 2).map((g) => (100 * g).toFixed(1) + '%') as Pair,
      pictures: [0, 1].map((k) =>
        tiles(
          maps[k].map((v) => v * gates[k]),
          1,
        ),
      ) as [number[], number[]],
      finding: `The horizontal gate lets through ${(gates[1] * 100).toFixed(1)}%.`,
      reason:
        'Both gates read summaries of all the maps. Changing one stripe can change the other gate.',
      math: `The vertical average is ${fmt(means[0])}. The horizontal average stays at ${fmt(means[1])}. Each pixel shown equals its original value times its gate.`,
    }
  }
  const { image, mask } = checkpoint.scenes[0]
  const model = (saved ??= infer(image))
  if (id === 'unet-path') {
    const { fp, fn, mask: pred, tp } = measure(model.prob, mask, x / 100)
    return {
      title: 'What happens when you demand more certainty?',
      prompt:
        'The raised pixels form the part. Raise the cutoff. Orange marks pixels that the model added or missed.',
      presets: [5, 95],
      labels: ['Target', 'Prediction'],
      values: [tp + fn + ' pixels', tp + fp + ' pixels'],
      pictures: [tiles(mask, 1), tiles(pred, 1)],
      finding: `${fp} extra pixels and ${fn} missed pixels.`,
      reason:
        'A higher cutoff removes uncertain pixels. Some were false alarms and some belonged to the part.',
      math: `Keep a pixel when its probability is at least ${x}%. The two shapes share ${tp} pixels.`,
    }
  }
  const k = x - 1,
    peak = model.max[k],
    g = model.channels[k]
  if (id === 'maps')
    return {
      title: 'Do different filters notice the same places?',
      prompt:
        'Switch filters on the same image. The brighter a square on the right, the stronger that filter responded there.',
      presets: [1, 5],
      labels: ['Same input', 'Filter ' + x],
      values: ['32 × 32', '16 × 16'],
      pictures: [tiles(image, 255), tiles(model.low[k], Math.max(...model.max))],
      finding: `Filter ${x} has a peak response of ${fmt(peak)}.`,
      reason:
        'Every filter learned different weights. The same part of the picture can activate one filter more strongly than another.',
      math: 'Each 2 × 2 pooling region becomes one cell. All eight filters use the same brightness scale here so their responses are comparable.',
    }
  return {
    title: 'Which features pass through the gate?',
    prompt:
      'Pick a feature map. The left shows the original response and the right shows what survives both gates. Look for spots that fade.',
    presets: [1, 8],
    labels: ['Before attention', 'After attention'],
    values: [fmt(peak) + ' peak', fmt(Math.max(...model.gated[k])) + ' peak'],
    pictures: [tiles(model.low[k], peak), tiles(model.gated[k], peak)],
    finding: `The first gate keeps ${(g * 100).toFixed(1)}% of map ${x}.`,
    reason: 'The first gate scales the whole map. The second can dim some locations more than others.',
    math: 'Each output is the original response multiplied by one map weight and then one location weight. Both pictures use the original peak for this map.',
  }
}
