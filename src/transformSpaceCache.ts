import type { World } from './world'

// Each level is one generated token, ordered from back to front. Two stacked
// cards stand for one key and one value, for a single layer and KV head.
export function cacheScene(g: World, n: number) {
  const span = Math.min(68, 287 / n),
    depth = Math.min(52, 202 / n)
  const index = n - 1
  const lit = 0.5 - 0.5 * Math.cos(g.phase * 4 * Math.PI)
  for (const side of [0, 1]) {
    const cx = side ? 209 : -209
    for (let step = 0; step < n; step++) {
      const front = step - (n - 1) / 2
      const z = front * depth,
        y = -27 - front * depth * 0.38
      const width = span * (step + 1)
      const start = cx - (span * (n - 1)) / 2
      g.box([start + (step * span) / 2, y - 11, z], [width + 4, 13, depth * 0.96], '#243f6e')
      for (let k = 0; k <= step; k++) {
        const x = start + k * span
        const fresh = !side || k === step
        const top = Math.min(23, span * 0.32),
          lift = step === index && fresh ? lit * top : 0
        const color = fresh ? '#235ef7' : g.dark ? '#456184' : '#bed0e7'
        g.box([x, y + top * 0.5 + lift, z], [span * 0.91, top, depth * 0.86], color)
        g.box(
          [x, y + top * 1.25 + lift, z],
          [span * 0.91, top * 0.5, depth * 0.86],
          fresh ? '#4f9df7' : g.dark ? '#7089a9' : '#d1e3f4',
        )
      }
      if (step === index)
        g.line(
          [start - span * 0.56, y + 3, z + depth * 0.49],
          [start + step * span + span * 0.56, y + 3, z + depth * 0.49],
          '#009d94',
          4,
        )
    }
    g.label([cx, 104, -58], side ? 'Reuse saved pairs' : 'Start over', g.ink, 24, 280)
  }
  g.label(
    [0, -128, 108],
    n === 1 ? 'The first pair is new on both sides' : 'At step ' + n + '  ·  ' + n + ' new pairs vs 1',
    g.ink,
    22,
    542,
  )
}
