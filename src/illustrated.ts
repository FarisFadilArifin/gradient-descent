import { illustratedData } from './illustrateData'
import { illustratedModels } from './illustrateModels'
import { illustratedNetworks } from './illustrateNetworks'
import { illustratedApplied } from './illustrateApplied'
import { normalization } from './visuals'
import { blue, teal, gold, num, type Studio, type Scenes } from './sceneKit'

function normalize(g: Studio) {
  const { n, s } = g
  const matrix = [
    [n, 3, 10, 12],
    [5, 8, 1, 3],
    [3, 4, 6, 2],
    [9, 1, 15, 7],
  ]
  const batch = s < 2
  const values = batch ? matrix.map((row) => row[0]) : matrix[3]
  const { mean, sd, z } = normalization(values),
    score = z[batch ? 3 : 0]
  const t = g.during()
  g.title(
    [
      'Keep your eye on 9',
      'Batch norm · down a column',
      'Layer norm · across a row',
      'Scale and shift the result',
    ][s],
    batch ? 'Compare one feature across four examples.' : 'Compare four features in the same example.',
  )
  const grid = g.board(258, 248, 4, 4, 82, 80)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const target = i === 3 && j === 0,
        active = batch ? j === 0 : i === 3
      const height = active ? 8 + 8 * t : 5
      const location = grid.tile(j, i, height, target ? blue : active ? teal : g.faint)
      g.text(...location, matrix[i][j], 24, active ? 'white' : g.sub, 60)
    }
  const idx = Math.min(3, Math.floor(g.progress * 4))
  const pt = batch ? grid.point(0.5, idx + 0.5, 8 + 8 * t) : grid.point(idx + 0.5, 3.5, 8 + 8 * t)
  g.link([pt[0] + 22, pt[1] - 9], [550 + idx * 62, 110], g.phase, teal, 33, 2)
  const heightAtEdge = 8 + 8 * t
  const tip = batch ? grid.point(0.5, 0, heightAtEdge) : grid.point(0, 3.5, heightAtEdge)
  g.pointer(batch ? [tip[0], tip[1] - 24] : [tip[0] - 29, tip[1]], tip, g.green)
  g.text(648, 131, values.join(' + '), 22, g.green, 357)
  g.line([521, 157], [775, 157], g.sub, 2)
  g.text(648, 182, '4', 23)
  g.text(648, 239, 'Mean = ' + num(mean), 26, g.accent)
  if (s > 0) {
    g.text(648, 302, '(9 − ' + num(mean) + ') ÷ ' + num(sd) + ' ≈ ' + num(score), 21, g.ink, 384)
    if (s === 3)
      g.text(648, 361, '2 × ' + num(score) + ' − 0.5 ≈ ' + num(2 * score - 0.5), 21, g.green, 380)
  }
}

function masks(g: Studio) {
  const { s } = g
  const t = g.during(),
    align = s < 2 ? 0 : s === 2 ? t : 1
  g.title(
    [
      'Target · 50 pixels',
      'Prediction · 40 pixels',
      'Line up the two masks',
      'Dice · 2 × 30 ÷ (50 + 40) ≈ 66.7%',
    ][s],
    s < 2 ? 'Each square is one pixel.' : '20 missed     30 shared     10 extra',
  )
  const gap = 201 * (1 - align)
  if (s < 2) g.text(450, 213, s ? '40' : '50', 30, s ? g.amber : g.accent, 71)
  const base = g.board(450 - gap, 218, 10, 10, 27, 29)
  const upper = g.board(450 + gap, 218, 10, 10, 27, 29)
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 100; i++) {
      const col = i % 10,
        row = Math.floor(i / 10)
      const target = col >= 1 && col < 6,
        marked = col >= 3 && col < 7
      if (align === 1 && layer === 0) continue
      if (align > 0 && align < 1 && layer === 1 && !marked) continue
      const fill =
        align === 1
          ? target
            ? marked
              ? teal
              : blue
            : marked
              ? gold
              : g.faint
          : (layer ? marked && s > 0 : target)
            ? layer
              ? gold
              : blue
            : g.faint
      const active = s === 3 ? target && marked : s === layer && fill !== g.faint
      const h = fill === g.faint ? 3 : active ? 7 + 13 * g.during(0.002 * i, 0.002 * i + 0.8) : 11
      const [x, y] = (layer ? upper : base).tile(col, row, h, fill)
      if (active && i < t * 100) g.line([x - 5, y], [x + 5, y], 'white', 3)
    }
  }
  if (s >= 2 && align === 1)
    for (const [k, center] of [2, 4.5, 6.5].entries()) {
      g.pointer([182 + k * 220, 361], base.point(center, 10, 1), [g.accent, g.green, g.amber][k])
    }
  if (s < 2) {
    g.text(247, 380, 'Target', 22, g.accent)
    g.text(653, 380, s ? 'Prediction' : 'Waiting for prediction', 22, s ? g.amber : g.sub)
  } else {
    for (const [j, label] of ['Missed', 'Shared', 'Extra'].entries()) {
      const x = 196 + j * 220
      g.rect(x - 24, 371, 21, 21, [blue, teal, gold][j], '', 4)
      g.text(x + 58, 382, label, 21, g.ink, 126)
    }
  }
}

// Each guided operation has a seekable timeline independent of viewing angle.
export const illustrated: Scenes = {
  ...illustratedData,
  ...illustratedModels,
  ...illustratedNetworks,
  ...illustratedApplied,
  normalization: normalize,
  'segmentation-training': masks,
}
