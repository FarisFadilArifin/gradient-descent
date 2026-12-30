import {
  blue,
  teal,
  orange,
  navy,
  gold,
  cyan,
  ice,
  white,
  track,
  deck,
  move,
  grid,
  wing,
  stack,
  type World,
  type Vec,
} from './modelSceneKit'

function link(g: World, from: Vec, to: Vec, i: number) {
  track(g, [from, to], blue, 4, 1 - i * 0.2)
  g.arrow(move(to, -15), to, blue, 4)
}

// A 16 × 16 crop makes all three 2 × 2 merges visible at classroom scale.
export function swinPyramid(g: World) {
  const centers = [-310, -82, 96, 236]
  const widths = [192, 142, 98, 66]
  const p = (i: number): Vec => [centers[i], -30, 0]
  for (let i = 0; i < 4; i++) {
    const side = 16 >> i
    const width = widths[i]
    const h = 10 + 13 * i
    grid(
      g,
      p(i),
      side,
      width,
      (x, z) => {
        const color = wing((2 * x + 1) / side - 1, (2 * z + 1) / side - 1)
        return [
          h,
          color === white
            ? ice
            : parseInt(color.slice(1, 3), 16) < 95
              ? navy
              : i === 0
                ? color
                : i === 1
                  ? teal
                  : blue,
        ]
      },
      0.88,
    )
    // Cyan marks an example group for the next merge.
    const cell = width / side
    if (i < 3)
      for (let x = 0; x < 2; x++)
        for (let z = 0; z < 2; z++) {
          const c = move(p(i), (x + 0.5) * cell - width / 2, h + 3, (z + 0.5) * cell - width / 2)
          g.box(c, [cell * 0.86, 5, cell * 0.86], cyan)
        }
    if (i) {
      link(g, move(p(i - 1), widths[i - 1] / 2 + 4, h - 10), move(p(i), -width / 2 - 5, h - 10), i)
    }
    g.label([centers[i], -105, 100], side + ' × ' + side, g.ink, 22, 111)
    g.label([centers[i], 96, -76], 'Stage ' + (i + 1), g.ink, 20, 105)
  }
  link(g, [276, 10, 0], [329, 10, 0], 4)
  for (let j = 0; j < 3; j++)
    g.box([353, 52 - 42 * j, 0], [j === 1 ? 85 : 29, 22, 38], j === 1 ? teal : ice)
  g.label([351, -105, 100], 'Butterfly', g.ink, 21, 112)
  g.label([351, 96, -76], 'Pool + score', g.ink, 19, 118)
}

function parcel(g: World, p: Vec, w: number, d: number) {
  g.box(move(p, 0, 9), [w, 18, d], orange)
  g.box(move(p, 0, 19), [w * 0.22, 3, d], gold)
  g.box(move(p, -w * 0.23, 20, -8), [w * 0.25, 3, d * 0.32], white)
}
export function detector(
  g: World,
  frame: (g: World, p: Vec, w: number, d: number, color: string) => void,
) {
  const left: Vec = [-329, -12, 0],
    right: Vec = [309, -12, 0]
  for (const p of [left, right]) {
    deck(g, p, 166, 166)
    // A long belt face otherwise sorts in front of the rear parcel.
    const bias = g.project([0, 1, 0])[2] < 0 ? 200 : -200
    for (let i = -4; i <= 4; i++) {
      const c = move(p, 18 * i, 2)
      g.face(
        [move(c, -8, 0, -80), move(c, 8, 0, -80), move(c, 8, 0, 80), move(c, -8, 0, 80)],
        navy,
        1,
        '',
        1,
        bias,
      )
    }
    for (const [x, z, w, d] of [
      [-32, -25, 63, 70],
      [36, 27, 51, 53],
    ]) {
      const c = move(p, x, 5, z)
      parcel(g, c, w, d)
      if (p === right) frame(g, move(c, 0, 25), w + 6, d + 6, teal)
    }
  }
  stack(g, [-156, 5, 0], 5, 75, 123, 91, blue)
  for (let i = 0; i < 2; i++)
    for (let j = -2; j <= 2; j++) {
      const c: Vec = [-77 + 28 * i, 5 + 28 * j, 0]
      g.ball(c, 10, i ? teal : blue)
      if (!i) for (let k = -2; k <= 2; k++) g.line(c, [-49, 5 + 28 * k, 0], blue, 1.2, 0.58)
    }
  const c: Vec = [94, -12, 0]
  grid(g, c, 7, 154, (i, j) => [8, (i === 2 && j === 2) || (i === 5 && j === 4) ? blue : ice])
  for (const [x, z, w, d] of [
    [-22, -22, 65, 72],
    [44, 22, 52, 54],
  ]) {
    const a = move(c, x, 18, z)
    frame(g, a, w, d, teal)
    frame(g, move(a, 7, 6 + 5 * Math.sin(g.time * 3), 7), w + 4, d - 5, orange)
  }
  link(g, [-241, 5, 0], [-201, 5, 0], 1)
  link(g, [-36, 5, 0], [10, 5, 0], 2)
  link(g, [176, 5, 0], [220, 5, 0], 3)
  for (const [x, name] of [
    [-329, 'Frame'],
    [-156, 'Conv'],
    [-62, 'Dense'],
    [94, '7 × 7 grid'],
    [309, 'Detections'],
  ] as const)
    g.label([x, -103, 92], name, g.ink, 21, x < 0 ? 93 : 145)
  g.label([94, 96, -85], 'Two guesses per cell', g.ink, 20, 196)
  g.label([309, 96, -85], 'Drop duplicates', g.ink, 20, 170)
}
