import { type Scenes, Studio, blue, teal, slate, gold, shape, oval, seq, type Point } from './sceneKit'
import { illustrated } from './illustrated'
import { appliedScenes } from './appliedScenes'
import { modelScenes } from './modelScenes'
import { dataScenes } from './dataScenes'
import { networkScenes } from './networkScenes'
import { visionScenes } from './visionScenes'
import { estimate, validation, type Model } from './moonModel'
import type { View } from './SpatialStage'

// These examples have an ordered horizontal axis. Scrubbing it selects
// an exact worked step so the equation, caption and picture stay together.
export const stepPositions: Record<string, number[]> = {
  calculus: [2, 4, 5, 6].map((v) => 103 + (694 * v) / 10),
  activations: [141, 347, 553, 759],
  recurrent: [142, 347, 552, 757],
  lstm: [142, 347, 552, 757],
  'audio-convolution': [247, 382, 517, 652],
  'gradient-boosting': [165, 355, 545, 735],
  optimizers: [165, 355, 545, 735],
  pipelines: [165, 355, 545, 735],
  'alert-policy': [165, 355, 545, 735],
}
export const chapterScenes: Scenes = {
  ...appliedScenes,
  ...modelScenes,
  ...dataScenes,
  ...networkScenes,
  ...visionScenes,
  ...illustrated,
}

// Reuse the fitted models and validation labels. Elevation is the model's
// estimated probability of class B, so the 50% contour bisects the surface.
export function probabilitySheet(model: Model, mistakes: boolean[]) {
  const cols = 42,
    rows = 22
  const mesh = seq(rows + 1, (j) =>
    seq(cols + 1, (i) => estimate(model, 3.8 * (i / cols - 0.5), 2 * (0.5 - j / rows))),
  )
  const samples = validation.map((p) => estimate(model, p.x, p.y))
  const boundary: [number, number, number, number][] = []
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const crossings: [number, number][] = []
      for (const [x, y, u, v] of [
        [i, j, i + 1, j],
        [i + 1, j, i + 1, j + 1],
        [i + 1, j + 1, i, j + 1],
        [i, j + 1, i, j],
      ]) {
        const a = mesh[y][x],
          b = mesh[v][u]
        if (a > 0.5 === b > 0.5) continue
        const t = (0.5 - a) / (b - a)
        crossings.push([3.8 * ((x + (u - x) * t) / cols - 0.5), 2 * (0.5 - (y + (v - y) * t) / rows)])
      }
      if (crossings.length === 2) boundary.push([...crossings[0], ...crossings[1]])
    }
  return (view: View) => {
    const g = new Studio(view, 0, 0, [], 0)
    const p = (x: number, y: number, z: number) => g.p(450 + 166 * x, 278, 109 * z, -204 * y)
    g.title(
      'The white line separates the two guesses',
      'Higher means more likely teal     ·     Rings mark mistakes',
    )
    g.base(450, 283, 636, 415)
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const vertex = (u: number, v: number) =>
          p(3.8 * (u / cols - 0.5), 2 * (0.5 - v / rows), mesh[v][u])
        const mag = mesh[j][i]
        // The front and side sections meet the base at zero probability.
        // Shading follows the surface slope, keeping the 50% contour readable.
        if (j === rows - 1 || i === cols - 1) {
          const walls = (u: number, v: number, r: number, s: number) => {
            const foot = (x: number, y: number) => p(3.8 * (x / cols - 0.5), 2 * (0.5 - y / rows), 0)
            const a = vertex(u, v),
              b = vertex(r, s)
            const glass = g.c.createLinearGradient(a[0], a[1], ...foot(u, v))
            glass.addColorStop(0, mag > 0.5 ? '#20cbba99' : '#498cff92')
            glass.addColorStop(1, '#153b8c4a')
            shape(g.c, [a, b, foot(r, s), foot(u, v)], glass, '#5490d349', 0.65)
          }
          if (j === rows - 1) walls(i, j + 1, i + 1, j + 1)
          if (i === cols - 1) walls(i + 1, j, i + 1, j + 1)
        }
        const light = 54 + 10 * (mesh[j + 1][i] - mag) + 14 * (mesh[j][i + 1] - mag)
        const color =
          'hsl(' + (mag > 0.5 ? 171 : 220) + ' 87% ' + (light + (mag > 0.5 ? -11 : 0)) + '% / 0.75)'
        shape(
          g.c,
          [vertex(i, j), vertex(i + 1, j), vertex(i + 1, j + 1), vertex(i, j + 1)],
          color,
          '#e6fcff8f',
          0.8,
        )
        if (Math.floor(g.phase * cols) === i) g.line(vertex(i, j), vertex(i, j + 1), '#ffffff', 2.2)
      }
    for (const [x, y, u, v] of boundary) {
      g.line(p(x, y, 0.5), p(u, v, 0.5), g.ink, 5)
      g.line(p(x, y, 0.5), p(u, v, 0.5), '#ffffff', 2)
    }
    validation.forEach(({ x, y, label }, i) => {
      const point = p(x, y, samples[i])
      const color = label ? teal : blue
      oval(g.c, [point[0] + 1, point[1] + 4], 11, 6, '#002c6955')
      oval(g.c, point, 10.2, 10.2, '#ffffff')
      g.ball(point, 9, color)
      if (mistakes[i]) {
        const foot = p(x, y, 0.5)
        g.line(point, foot, gold, 3)
        oval(g.c, point, 15, 15, '', g.ink, 3)
        if (Math.abs(x / 3.8 + 0.5 - g.phase) < 0.085) g.ball(point, 11, color, true)
      }
    })
  }
}
// Test the projected front, side and cap in reverse paint order. A tall
// column can cover the row behind it, especially at a low viewing angle.
export function attentionMatrix(
  view: View,
  rows: { weights: number[] }[],
  words: string[],
  query: number,
) {
  const g = new Studio(view, query, 0, [], 0)
  const dx = 14 + g.skew * 26
  const xy = (j: number, i: number): Point => [258 + j * 103 + (2.5 - i) * dx, 128 + i * 42]
  const rowAt = ([px, py]: Point) => {
    for (let i = 5; i >= 0; i--) {
      const [left, y] = xy(0, i)
      if (px < left - 68 && Math.abs(py - y) <= 22) return i
      for (let j = 5; j >= 0; j--) {
        const [x] = xy(j, i)
        const h = Math.max(2, 100 * rows[i].weights[j])
        const low = Math.max(-29.5, (x - px - 43) / g.skew)
        const high = Math.min(29.5, (x - px + 43) / g.skew)
        if (low <= high && py >= y + low * g.depth - h && py <= y + high * g.depth) return i
      }
    }
    return query
  }
  const word = (i: number) => (words[i] === 'snowstorm' ? 'snow…' : words[i])
  for (let i = 0; i < 6; i++) {
    const [x, y] = xy(0, i)
    g.track(x + 257.5, y + 4, 620, 43)
    g.text(x - 140, y, word(i), 21, i === query ? g.accent : g.sub, 121)
    rows[i].weights.forEach((w, j) => {
      const [u, v] = xy(j, i)
      if (j > i) {
        g.box(u, v, 86, 59, 2, slate)
        g.line([u - 10, v + 9], [u + 10, v - 9], g.paper, 3)
        return
      }
      const h = 100 * w
      g.box(u, v, 86, 59, Math.max(h, 2), query === i ? blue : slate, query === i)
      if (query === i) {
        const sink = xy(query, i)
        if (j < query)
          g.link(
            [u, v - h],
            [sink[0], sink[1] - 100 * rows[i].weights[query]],
            (g.phase + j / 6) % 1,
            teal,
            27 + 7 * (query - j),
            1.4 + 6 * w,
          )
        g.ball([u, v - h], 4 + 9 * w, teal, true)
      }
    })
  }
  words.forEach((_, j) => {
    const x = xy(j, 5)[0]
    g.text(x, 388, word(j), 21, g.sub, 100)
    g.text(x, 428, (100 * rows[query].weights[j]).toFixed(1) + '%', 22, g.accent, 103)
  })
  return rowAt
}
