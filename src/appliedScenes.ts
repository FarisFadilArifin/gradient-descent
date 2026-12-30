import {
  type Scenes,
  type Studio,
  type Point,
  blue,
  teal,
  slate,
  gold,
  shape,
  halo,
  oval,
} from './sceneKit'

import { platform } from './SpatialStage'
function chess(g: Studio, pin: boolean) {
  const { s, c } = g
  const yaw = 0.17 + 0.28 * g.view.tilt,
    depth = 0.64 - 0.19 * g.view.tilt
  const p = (file: number, rank: number): Point => [
    450 + (file - 3.5) * 59 + (rank - 4.5) * yaw * 59,
    224 - (rank - 4.5) * depth * 59,
  ]
  const exposed = pin && (s === 1 || s === 2)
  g.title(
    pin
      ? [
          'The rook on e2 blocks the attack',
          'Try e2 → f2',
          'The king is exposed',
          'Undo · e2 blocks the file again',
        ][s]
      : [
          'Queen 9 · Rook 5',
          'White gains a rook · +5',
          'Black takes the queen · −9',
          'Total swing · −4',
        ][s],
    pin
      ? exposed
        ? 'Illegal move · the black rook can reach e1'
        : 'Follow the e-file from e8 to e1'
      : 'Count the reply before valuing a capture',
  )
  halo(c, [450, 286], 387, 142, '#25488955')
  const board = [p(-0.5, 8.5), p(7.5, 8.5), p(7.5, 0.5), p(-0.5, 0.5)]
  platform(c, board, 16)
  for (let r = 8; r >= 1; r--)
    for (let f = 0; f < 8; f++) {
      const lit = pin ? f === 4 : f === 3 && r <= 5
      shape(
        c,
        [p(f - 0.5, r + 0.5), p(f + 0.5, r + 0.5), p(f + 0.5, r - 0.5), p(f - 0.5, r - 0.5)],
        lit ? (exposed ? '#ffcc98' : '#88ceff') : (r + f) % 2 ? '#557ab7' : '#daeaff',
        '#ccedff',
        1,
      )
    }
  for (let i = 0; i < 8; i++) {
    const [x, y] = p(i, 0.5)
    g.text(x, y + 34, 'abcdefgh'[i], 16, g.sub)
    const [u, v] = p(-0.5, i + 1)
    g.text(u - 26, v, i + 1, 16, g.sub)
  }
  const piece = (f: number, r: number, kind: string, black = false) => {
    const [x, y] = p(f, r)
    const color = black ? '#112954' : '#fff',
      edge = black ? '#4372cd' : '#1b52b8'
    halo(c, [x, y], 32, 16, '#0e295ecf')
    oval(c, [x, y], 21, 21 * depth, edge)
    oval(c, [x, y - 4], 20, 19 * depth, color, edge, 2)
    const grad = c.createLinearGradient(x - 15, y, x + 15, y)
    grad.addColorStop(0, edge)
    grad.addColorStop(0.4, color)
    grad.addColorStop(0.9, black ? '#10203e' : '#bcd5ff')
    shape(
      c,
      [
        [x - 16, y - 5],
        [x - 8, y - 24],
        [x - 12, y - 31],
        [x + 12, y - 31],
        [x + 8, y - 24],
        [x + 16, y - 5],
      ],
      grad,
      edge,
    )
    if (kind === 'pawn') g.ball([x, y - 28], 11, black ? '#12346e' : '#e8f6ff')
    if (kind === 'rook') {
      g.box(x + 3, y - 26, 31, 17, 11, black ? '#152750' : '#cadfff')
      for (const k of [-1, 0, 1]) g.box(x + 3 + 11 * k, y - 37, 8, 10, 6, black ? '#122652' : '#deefff')
    }
    if (kind === 'queen') {
      shape(
        c,
        [
          [-13, -29],
          [-21, -49],
          [-7, -41],
          [0, -54],
          [8, -41],
          [20, -49],
          [13, -29],
        ].map(([u, v]) => [x + u, y + v] as Point),
        grad,
        edge,
        2,
      )
      for (const i of [-1, 0, 1]) g.ball([x + 20 * i, y - 54 + Math.abs(i) * 5], 4, gold)
    }
    if (kind === 'king') {
      g.ball([x, y - 31], 13, black ? '#112652' : '#edfaff')
      g.line([x, y - 39], [x, y - 55], edge, 5)
      g.line([x - 7, y - 49], [x + 7, y - 49], edge, 5)
    }
  }
  piece(6, 8, 'king', true)
  if (pin) {
    g.arrow(p(4, 8), p(4, exposed ? 1 : 2), exposed ? gold : blue, 5)
    piece(4, 8, 'rook', true)
    piece(s === 1 ? 4 + g.reveal : s === 3 ? 5 - g.reveal : exposed ? 5 : 4, 2, 'rook')
    piece(4, 1, 'king')
  } else {
    if (s >= 2) {
      // The captured rook is worth five. Losing the queen costs nine.
      for (const side of [0, 1]) {
        const x = side ? 824 : 76
        const value = side ? 9 : 5
        g.track(x, 287, 89, 55)
        for (let k = 0; k < value; k++) {
          if (side && k >= value * g.reveal) break
          g.cylinder(x, 279 - k * 14, 32, 13, side ? gold : teal)
        }
        g.text(x, 325, side ? '−9' : '+5', 24, side ? g.amber : g.green)
      }
    }
    piece(6, 7, 'pawn', true)
    if (s === 0) g.arrow(p(3, 1), p(3, 5))
    if (s === 1) g.arrow(p(4, 6), p(3, 5), gold)
    if (s < 2) piece(4, 6, 'pawn', true)
    if (s === 0) piece(3, 5, 'rook', true)
    if (s < 2) piece(3, s === 1 ? 1 + 4 * g.reveal : 1, 'queen')
    else {
      const t = s === 2 ? g.reveal : 1
      piece(4 - t, 6 - t, 'pawn', true)
    }
    piece(6, 2, 'pawn')
    piece(6, 1, 'king')
  }
}
function search(g: Studio, cut: boolean) {
  const s = g.s
  g.title(
    cut
      ? [
          'White looks for a guarantee',
          'Black can hold the first move to 3',
          'A reply worth 2 is already enough',
          'Skip the last reply · keep 3',
        ][s]
      : [
          'White wants the larger score',
          'Black can punish the capture',
          'Quiet play guarantees +1',
          'White chooses the quiet move',
        ][s],
    cut
      ? 'The crossed branch cannot improve the choice'
      : 'Scores from White’s side · Black chooses the smaller',
  )
  const leaves = cut ? ['3', '5', '2', '?'] : ['+5', '−4', '+1', '+2']
  const node = (x: number, y: number, value: string, hot: boolean, color = blue) => {
    const lift = hot ? g.reveal * 12 : 0
    g.track(x, y + 28, 125, 66)
    g.box(x, y + 20, 100, 50, 48 + lift, hot ? color : slate, hot)
    g.text(x - 7, y + 3 - lift, value, 23, '#fff', 85, 660)
  }
  for (let i = 0; i < 4; i++) {
    const x = 141 + 206 * i,
      u = i < 2 ? 244 : 656,
      skip = cut && i === 3 && s >= 2
    const hot =
      (s === 1 && i === (cut ? 0 : 1)) || (s === 2 && i === 2) || (s === 3 && i === (cut ? 0 : 2))
    if (skip) {
      g.line([u, 222], [x, 315], slate, 3, true)
      g.line([x - 78, 243], [x - 34, 281], gold, 7)
      g.line([x - 78, 281], [x - 34, 243], gold, 7)
    } else g.link([x, 314], [u, 225], g.phase, hot ? blue : slate, 9, hot ? 5 : 2)
    node(x, 342, leaves[i], hot)
  }
  for (let i = 0; i < 2; i++) {
    const x = i ? 656 : 244,
      hot = (i === (cut ? 0 : 1) && s === 3) || s === i + 1
    g.link([x, 175], [450, 115], (g.phase + 0.5) % 1, hot ? teal : slate, 11, 4)
    node(x, 206, s <= i ? 'MIN' : (cut ? ['3', '≤2'] : ['−4', '+1'])[i], hot, teal)
    g.text(x, 143, (cut ? ['First', 'Second'] : ['Capture', 'Quiet'])[i])
  }
  node(450, 105, s === 3 ? (cut ? '3' : '+1') : 'MAX', true)
}
export const appliedScenes: Scenes = {
  'chess-engine': (g) => chess(g, true),
  'chess-evaluation': (g) => chess(g, false),
  minimax: (g) => search(g, false),
  'alpha-beta': (g) => search(g, true),
}
