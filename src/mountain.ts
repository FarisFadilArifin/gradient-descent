import { worldScene, type Vec } from './world'
import type { View } from './SpatialStage'
import { path, loss, milestones, type Setting } from './ravine'

const ramp = [
  [14, 51, 169],
  [31, 103, 230],
  [34, 188, 230],
  [99, 222, 204],
  [230, 247, 185],
  [255, 195, 99],
]
function paint(z: number, slope: number) {
  const f = Math.min(4.999, Math.sqrt(z) * 5.3),
    i = Math.floor(f)
  return (
    'rgb(' +
    ramp[i].map((c, j) => Math.round((c + (ramp[i + 1][j] - c) * (f - i)) * slope)).join(',') +
    ')'
  )
}
export function mountain(view: View, step: number, rate?: number, updates?: Setting[]) {
  const slice = rate !== undefined
  const bound = slice ? Math.max(2.4, Math.abs(2 - 4 * rate) + 0.15) : 2.4
  const trail: Setting[] = slice
    ? [
        [2, 0],
        [2 - 4 * rate, 0],
      ]
    : (updates ?? path)
  // A large learning rate can take weight two past −4. Keep the full
  // route on the surface without changing the scale between slider values.
  const span = updates ? 7.5 : 6
  const center = updates ? -0.5 : 0
  const max = (bound + 0.86) ** 2 + 1.53,
    h = slice ? 129 : 218
  const point = (x: number, y: number, up = 0): Vec => [
    (y - center) * (696 / span),
    h * (loss(x, y) / max - 0.33) + up,
    (-x * (slice ? 206 : 204)) / bound,
  ]
  const cols = 56,
    rows = 34
  const mesh = Array.from({ length: rows + 1 }, (_, j) =>
    Array.from({ length: cols + 1 }, (_, i) =>
      point(bound * ((2 * j) / rows - 1), center + span * (i / cols - 0.5)),
    ),
  )
  worldScene(
    view,
    (g) => {
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const a = mesh[j][i],
            b = mesh[j][i + 1],
            c = mesh[j + 1][i + 1],
            d = mesh[j + 1][i]
          const level = (a[1] + b[1] + c[1] + d[1]) / (4 * h) + 0.33
          const light = Math.min(
            1.08,
            Math.max(0.67, 0.96 + (b[1] - a[1]) * 0.009 + (d[1] - a[1]) * 0.012),
          )
          const tint = paint(level, light)
          g.face([a, b, c, d], tint, 1, tint, 1)
          if (i % 2 === 0) g.line(a, d, '#d1fbff', 0.92, 0.52, 5)
          if (j % 2 === 0) g.line(a, b, '#d1fbff', 0.92, 0.5, 5)
          for (const [e, f] of [
            ...(j === 0 ? [[a, b]] : []),
            ...(j === rows - 1 ? [[c, d]] : []),
            ...(i === 0 ? [[a, d]] : []),
            ...(i === cols - 1 ? [[b, c]] : []),
          ]) {
            const floor = ([x, , z]: Vec): Vec => [x, -h * 0.33 - 9, z]
            g.face([e, f, floor(f), floor(e)], '#1745a6', 0.45, '#78d5ff', 0.55)
            g.line(e, f, '#efffff', 1.5)
          }
        }
      if (slice)
        for (let i = 0; i < 60; i++)
          g.line(
            point(bound * (i / 30 - 1), 0, 2),
            point(bound * ((i + 1) / 30 - 1), 0, 2),
            '#d8fcff',
            3,
            1,
            1100,
          )
      const last = updates ? updates.length - 1 : slice ? 1 : milestones[step] || 65
      const start = updates || slice || step === 0 ? 0 : milestones[step - 1]
      const progress = view.dt === 0 && view.time === 2 ? 1 : Math.min(1, g.phase * 1.29)
      const active = start + (last - start) * (step === 0 && !slice ? progress ** 1.8 : progress)
      const pos = (t: number): Vec => {
        const i = Math.floor(t),
          a = trail[i],
          b = trail[Math.min(i + 1, last)]
        return point(a[0] + (t - i) * (b[0] - a[0]), a[1] + (t - i) * (b[1] - a[1]), 6)
      }
      // Follow the objective between discrete updates, so the trail stays on the surface.
      const count = Math.max(56, last * 6)
      for (let i = 0; i < count; i++) {
        const t = (i * last) / count,
          a = pos(t),
          b = pos(((i + 1) * last) / count)
        g.line(a, b, '#082352', 6, 0.8, 1102)
        g.line(a, b, t <= active ? '#ffce4b' : '#ffffff', 3.3, 1, 1103)
      }
      const home = pos(0),
        end = pos(last),
        moving = pos(active)
      for (const p of [home, end, moving]) {
        g.ball(p, p === moving ? 13 : 8, p === moving ? '#ff7b16' : '#ffc83c', 1, 1200)
        g.line(p, [p[0], p[1] + 14, p[2]], '#fff', 1.2)
      }
      g.label([home[0], home[1] + 31, home[2]], slice ? 'Start · 4' : 'Start · 6.732', g.ink, 21)
      if (!slice || rate !== 0)
        g.label(
          [end[0], end[1] + 32, end[2]],
          slice
            ? 'Loss · ' + loss(...trail[1]).toFixed(2)
            : 'Step ' + last + ' · ' + loss(...trail[last]).toFixed(3),
          g.ink,
          21,
        )
    },
    slice ? -0.79 : -0.24,
    slice ? 0.5 : 0.72,
  )
}
