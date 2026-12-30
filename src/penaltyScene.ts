import { num, mix, shape, type Studio, type Point } from './sceneKit'

// Both tiles share a world scale. L1 changes along one axis, L2 along both.
export function penalties(g: Studio) {
  const s = g.s,
    t = g.during(0.03, 0.92)
  const w = s === 3 ? mix(3, 1.5, t) : 3
  const a = 0.2 + g.view.tilt * 0.57
  const cos = Math.cos(a),
    sin = Math.sin(a),
    pitch = 0.71 - g.view.tilt * 0.23
  const measure = (A: Point, B: Point, color: string) => {
    const dx = B[0] - A[0],
      dy = B[1] - A[1],
      d = Math.hypot(dx, dy),
      u = dx / d,
      v = dy / d
    g.line(A, B, color, 2)
    for (const [p, k] of [
      [A, 1],
      [B, -1],
    ] as const) {
      const [x, y] = p
      g.line([x - 6 * v, y + 6 * u], [x + 6 * v, y - 6 * u], color, 2)
      shape(
        g.c,
        [
          p,
          [x + k * 12 * u - 4 * v, y + k * 12 * v + 4 * u],
          [x + k * 12 * u + 4 * v, y + k * 12 * v - 4 * u],
        ],
        color,
      )
    }
    const x = (A[0] + B[0]) / 2,
      y = (A[1] + B[1]) / 2
    g.rect(x - 29, y - 16, 58, 32, g.panel, color, 9, 1.5)
    g.text(x, y, num(w, 1), 19, color, 52)
  }
  g.text(
    450,
    36,
    ['Start with a weight of 3', 'L1 measures length', 'L2 measures area', 'Cut the weight in half'][s],
    26,
    g.ink,
    820,
    650,
  )
  for (const j of [0, 1]) {
    const cx = j ? 657 : 226,
      cy = j ? 222 : 235,
      d = j ? 3 : 0.55,
      color = j ? g.green : g.accent
    const p = (x: number, y: number, z = 0): Point => [
      cx + 88 * ((x - 1.5) * cos - (y - d / 2) * sin),
      cy + 88 * pitch * ((x - 1.5) * sin + (y - d / 2) * cos) - z,
    ]
    const block = (
      x: number,
      y: number,
      width: number,
      height: number,
      z: number,
      top: string,
      front: string,
      left: string,
    ) => {
      const A = p(x, y, z),
        B = p(x + width, y, z),
        C = p(x + width, y + height, z),
        D = p(x, y + height, z)
      shape(g.c, [B, C, p(x + width, y + height), p(x + width, y)], left, '#ffffff88')
      shape(g.c, [C, D, p(x, y + height), p(x + width, y + height)], front, '#ffffff88')
      shape(g.c, [A, B, C, D], top, '#ffffffd9', 1.7)
      g.line(D, C, '#ffffff99', 2)
    }
    for (let k = 0; k < 10; k++) {
      const r = 0.014 * k
      shape(g.c, [p(-r, -r, -9), p(3 + r, -r, -9), p(3 + r, d + r, -9), p(-r, d + r, -9)], '#0b376f06')
    }
    block(-0.035, -0.035, 3.07, d + 0.07, 6, g.faint, '#7391bb', '#5275ac')
    for (let i = 1; i < 3; i++) {
      g.line(p(i, 0, 7), p(i, d, 7), g.panel, 2)
      if (j) g.line(p(0, i, 7), p(3, i, 7), g.panel, 2)
    }
    for (let row = 0; row < (j ? 3 : 1); row++)
      for (let col = 0; col < 3; col++) {
        const dx = Math.min(1, w - col),
          dy = j ? Math.min(1, w - row) : d
        if (dx < 0.02 || dy < 0.02) continue
        const index = j ? row : col
        const focus = g.during(index * 0.24, 0.5 + index * 0.24)
        const z = 24 + (s === 0 ? 16 * (1 - t) : s === j + 1 ? 17 * Math.sin(focus * Math.PI) : 0)
        const bright = s === 0 || s === 3 || (s === j + 1 && focus > 0.12)
        block(
          col + 0.009,
          row + 0.009,
          dx - 0.018,
          dy - 0.018,
          z,
          bright
            ? j
              ? ['#19cbb6', '#10b5aa', '#04a39f'][row]
              : ['#528cff', '#3374ff', '#1657fb'][col]
            : '#a6bfe5',
          bright ? (j ? '#008880' : '#154adc') : '#7696cf',
          bright ? (j ? '#00655e' : '#10359b') : '#4f73aa',
        )
        if (s === j + 1 && focus > 0.45)
          g.text(...p(col + dx / 2, row + dy / 2, z), j ? row * 3 + col + 1 : col + 1, 18, 'white', 44)
      }
    measure(p(0, -0.24, 24), p(w, -0.24, 24), color)
    if (j && s >= 2) measure(p(w + 0.34, 0, 24), p(w + 0.34, w, 24), color)
    g.text(cx, 374, j ? 'L2 · Ridge' : 'L1 · Lasso', 22, color, 352)
    g.text(
      cx,
      418,
      !s
        ? j
          ? 'Count squares'
          : 'Measure length'
        : j
          ? s >= 2
            ? 'L2 = ' + num(w * w)
            : '3 × 3'
          : 'L1 = ' + num(w),
      24,
      color,
      352,
    )
  }
}
