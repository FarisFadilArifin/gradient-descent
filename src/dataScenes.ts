import { type Scenes, type Studio, type Point, blue, teal, slate, gold } from './sceneKit'
import { opening, platform, type Vec } from './openingKit'

function crowd(
  g: Studio,
  x: number,
  y: number,
  n: number,
  colors: (i: number) => string,
  cols = 10,
  spacing = 24,
  highlight = blue,
) {
  const rows = Math.ceil(n / cols)
  const sweep = Math.floor(g.phase * rows)
  const depth = spacing * 1.6
  g.base(x, y, cols * spacing + 8, rows * depth)
  for (let i = 0; i < n; i++) {
    const d = (Math.floor(i / cols) - (rows - 1) / 2) * depth
    const p = g.p(x + ((i % cols) - (cols - 1) / 2) * spacing, y, 0, d)
    const color = colors(i)
    const lifted = Math.floor(i / cols) === sweep && color !== slate
    const pos: Point = [p[0], p[1] - spacing * 0.4 - (lifted ? 12 : 0)]
    if (n <= 100) {
      g.cylinder(pos[0], pos[1] + spacing * 0.35, spacing * 0.39, color === slate ? 4 : 13, color)
      if (color === highlight) g.line([pos[0] - 3, pos[1] - 5], [pos[0] + 3, pos[1] - 5], 'white', 2)
    } else g.ball(pos, spacing * 0.395, color, lifted && i % 6 === 0)
  }
}
function bell(g: Studio, sampling: boolean) {
  const { s } = g
  const samples = [25, 100, 400, 1600],
    sd = (i: number) => 50 / Math.sqrt(samples[i])
  const title = sampling
    ? samples[s].toLocaleString('en-US') + ' people · typical spread ' + sd(s) + ' points'
    : [
        'Observed saving · 2 minutes',
        'Standard error · 0.8 minutes',
        '2 ÷ 0.8 = 2.5',
        'Two shaded tails · about 1.24%',
      ][s]
  opening(
    g,
    title,
    sampling
      ? 'Distance from 50% in points. Each curve is a normal approximation.'
      : [
          'Under no difference, savings center on zero.',
          'One standard error on either side of zero.',
          'Two minutes is 2.5 standard errors from zero.',
          'Count outcomes at least this far from zero in either direction.',
        ][s],
    (w) => {
      const count = sampling ? 4 : 1
      const spread = sampling ? 32 : 3.2
      const place = (v: number, i: number): Vec => {
        const width = sampling ? sd(i) : 0.8
        // Same density and horizontal scales across sample sizes. The peak
        // rises in inverse proportion to standard error as the area narrows.
        const amplitude = sampling ? (215 * 1.25) / width : 211
        return [
          (v * 329) / spread,
          -72 + amplitude * Math.exp(-0.5 * (v / width) ** 2),
          sampling ? 126 - i * 87 : 0,
        ]
      }
      platform(w, 0, -77, 0, 688, sampling ? 315 : 130)
      for (let i = 0; i < count; i++) {
        const active = i === s || !sampling
        const z = place(0, i)[2]
        const body = (v: number): Vec => [(v * 329) / spread, -72, z]
        const tone = active ? blue : slate
        for (let j = -64; j < 64; j++) {
          const a = (spread * j) / 64,
            b = (spread * (j + 1)) / 64,
            u = place(a, i),
            v = place(b, i)
          const tail = !sampling && s === 3 && Math.abs((a + b) / 2) >= 2
          const col = tail ? gold : tone
          w.face([body(a), u, v, body(b)], col, tail ? 0.88 : active ? 0.41 : 0.14)
          w.line(u, v, col, active ? 4 : 2, active ? 1 : 0.68)
          if (tail) w.line(body(a), body(b), gold, 6)
        }
        if (sampling) w.label([380, -69, z], 'n ' + samples[i], active ? g.accent : g.sub, 19, 99)
        if (active) {
          const amount = sampling ? sd(s) : s === 1 ? 0.8 : 2
          const v = amount * g.reveal
          for (const k of !sampling && !s ? [1] : [-1, 1]) {
            const a = body(k * v),
              b = place(k * v, i)
            w.line(a, b, gold, 3, 1, 20)
            w.ball(b, 8, gold, 1, 22)
            const label = (k > 0 ? '+' : '−') + amount
            w.label([a[0] + k * 44, Math.max(b[1] + 32, -19), z], label, w.ink, 20, 104)
          }
        }
      }
      for (let j = -3; j <= 3; j++)
        w.label(
          [(j * 329) / 3.2, -113, sampling ? 156 : 70],
          String(j * (sampling ? 10 : 1)),
          g.sub,
          19,
          70,
        )
    },
    sampling ? -0.19 : 0.04,
    sampling ? 0.49 : 0.27,
  )
}

function risk(g: Studio) {
  const { s } = g
  g.title(
    [
      '100 faulty parts out of 10,000',
      '95 of 100 faults found',
      '495 good parts also flagged',
      'How many flags point to faults?',
    ][s],
    [
      'Each disc represents 100 parts',
      'Blue shows true alerts',
      '5% of 9,900 good parts',
      '95 ÷ 590 = 16.1%',
    ][s],
  )
  if (s === 0) {
    crowd(g, 326, 235, 100, (i) => (i === 0 ? blue : slate), 10, 26)
    g.link(g.p(209, 235, 14, -187), [636, 184], g.phase, blue, 66)
    g.text(681, 209, '1 in 100', 32, g.accent)
    g.text(681, 253, 'is faulty')
    return
  }
  const total = s === 1 ? 100 : 590
  // A single cell now represents one individual alert.
  crowd(
    g,
    349,
    233,
    total,
    (i) => (i < 95 ? blue : s === 1 ? slate : gold),
    s === 1 ? 10 : 30,
    s === 1 ? 25 : 14,
  )
  g.text(726, 169, '95 true', 26, g.accent)
  g.text(726, 227, s === 1 ? '5 missed' : '495 false', 23, g.ink, 218)
  if (s === 3) g.text(726, 298, '16.1%', 36, g.accent)
  g.flow([562, 219], [618, 175], blue, 15)
}
export const dataScenes: Scenes = {
  bayes: risk,
  sampling: (g) => bell(g, true),
  hypotheses: (g) => bell(g, false),
  experiments: (g) => {
    const { s } = g
    g.title(
      [
        '200 of 2,000 bought',
        '240 of 2,000 bought',
        'Lift · 2 percentage points',
        'Can we rule out a gain below 1 point?',
      ][s],
      s < 2 ? 'Each disc represents 20 visitors' : '95% interval · 0.06 to 3.94 points',
    )
    for (const i of [0, 1]) {
      crowd(
        g,
        219 + i * 462,
        202,
        100,
        (j) => (j < 10 ? blue : i && j < 12 ? teal : slate),
        10,
        20,
        i ? teal : blue,
      )
      g.text(219 + i * 462, 318, i ? 'New · 12%' : 'Old · 10%', 22, i === s ? g.accent : g.ink)
    }
    g.text(450, 148, '+40 buyers', 19, g.green, 154)
    g.link([358, 190], [542, 190], g.phase, teal, 17)
    g.text(450, 233, '+2 points', 20, g.green, 158)
    if (s >= 2) {
      g.line([112, 377], [788, 377], blue, 6)
      g.ball([450, 377], 12, blue, true)
      g.line([276, 352], [276, 393], gold, 4)
      g.text(222, 365, '1 pt', 18)
    }
  },
}
