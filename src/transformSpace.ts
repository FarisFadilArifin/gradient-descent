import type { World, Vec } from './world'
import type { language } from './math'

type Decoder = ReturnType<typeof language>
const blue = '#225cf7',
  warm = '#ed7427',
  cold = '#149ebf',
  slate = '#7795c0',
  steel = '#214575'
const tau = Math.PI * 2
const pct = (p: number) => (p * 100).toFixed(1) + '%'
const ramp = (a: number, b: number, t: number) => a + (b - a) * t
function shade(hex: string, brightness: number) {
  const n = parseInt(hex.slice(1), 16)
  const scale = (v: number) =>
    Math.round(Math.min(255, (v & 255) * brightness))
      .toString(16)
      .padStart(2, '0')
  return '#' + scale(n >> 16) + scale(n >> 8) + scale(n)
}

// Circular cells built from annular sectors. Arc length represents probability
// in the prediction wheel, and height represents a feature in the two sums.
function layer(
  g: World,
  center: Vec,
  radius: number,
  height: number,
  color: string,
  inner = 0,
  from = 0,
  to = 1,
) {
  if (height <= 0 || from >= to) return
  const [x, y, z] = center
  const at = (angle: number, r: number, h: number): Vec => [
    x + r * Math.cos(tau * angle),
    y + h,
    z + r * Math.sin(tau * angle),
  ]
  const sides = Math.max(3, Math.ceil((to - from) * (radius >= 70 ? 48 : 24)))
  for (let i = 0; i < sides; i++) {
    const a = ramp(from, to, i / sides),
      b = ramp(from, to, (i + 1) / sides)
    const u = at(a, radius, height),
      v = at(b, radius, height)
    const j = at(a, inner, height),
      k = at(b, inner, height)
    const side = shade(color, 0.73 - 0.25 * Math.cos(a * tau))
    g.face([u, v, at(b, radius, 0), at(a, radius, 0)], side, 1, side, 0.6)
    g.face(inner ? [u, j, k, v] : [u, j, v], color, 1, color, 0.6)
    if (inner) g.face([j, at(a, inner, 0), at(b, inner, 0), k], shade(color, 0.65))
    g.line(u, v, '#e4f5ff', 1.4, 0.85, 2)
    if (i === 0 && to - from < 1) g.face([u, at(a, radius, 0), at(a, inner, 0), j], color)
    if (i === sides - 1 && to - from < 1) g.face([v, k, at(b, inner, 0), at(b, radius, 0)], color)
    g.face(
      inner
        ? [at(a, radius, 0), at(b, radius, 0), at(b, inner, 0), at(a, inner, 0)]
        : [at(a, radius, 0), at(b, radius, 0), at(b, 0, 0)],
      shade(color, 0.55),
    )
  }
}
function plinth(g: World, x: number, y: number, z: number, w: number, d: number) {
  // The platform supports every small cell above it, even cells at the
  // distant edge. Draw its top before that row, or its underside after it.
  const surface = (dy: number): Vec[] =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) => [x + (u * w) / 2, y + dy, z + (v * d) / 2])
  const top = surface(0),
    lip = surface(-5),
    bottom = surface(-22)
  const above = g.project([0, 1, 0])[2] >= 0
  if (above) g.face(top, g.dark ? '#49658b' : '#e2eeff', 1, '#95bfed', 1, -(w + d) / 2)
  else g.face(bottom, steel, 1, '#a1c6ed', 1, (w + d) / 2)
  const normals: Vec[] = [
    [0, 0, -1],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ]
  for (let i = 0; i < 4; i++) {
    if (g.project(normals[i])[2] < 0) continue
    const j = (i + 1) % 4
    g.face([top[i], top[j], lip[j], lip[i]], '#add6ff')
    g.face([lip[i], lip[j], bottom[j], bottom[i]], i % 2 ? '#182e59' : steel)
  }
}

// A warm or cool scene occupies the *same* token position. Only that
// embedding changes when the learner swaps the word.
function landscape(g: World, snow: boolean, cx: number, cy: number, cz: number) {
  plinth(g, cx, cy - 10, cz, 218, 168)
  const colors = snow
    ? ['#aedffc', '#f5fcff', '#eaf6ff', '#d6eeff']
    : ['#31674c', '#4c9362', '#8eb562', '#5a9c57']
  for (let i = -5; i <= 5; i++)
    for (let j = -4; j <= 4; j++) {
      const noise = (Math.cos(i * 16.8 + j * 3.6) + 1) / 2
      const h = 9 + Math.max(0, Math.abs(i) + Math.abs(j) - 3) * noise * 4
      const paint = !snow && i * i + j * j < 8 ? '#84502d' : colors[Math.floor(noise * 3.99)]
      g.box([cx + i * 19, cy - 10 + h / 2, cz + j * 18], [19, h, 18], paint)
    }
  function pine(dx: number, dz: number, size: number) {
    const x = cx + dx,
      z = cz + dz
    g.box([x, cy + size * 0.34, z], [11, size * 0.72, 11], '#925538')
    for (let i = 0; i < 4; i++) {
      const w = (0.58 - 0.105 * i) * size,
        y = cy + size * (0.4 + i * 0.18)
      g.box([x, y, z], [w, 0.19 * size, w], i > 1 ? '#15907c' : '#13695a')
      if (snow) g.box([x, y + size * 0.113, z], [w + 2, 0.048 * size, w + 2], '#f4fbff')
    }
  }
  pine(-70, -37, 110)
  pine(64, -53, 76)
  if (snow) {
    pine(10, -2, 149)
    pine(65, 26, 86)
    pine(-48, 38, 60)
    for (let i = 0; i < 40; i++) {
      const p = (g.time * 0.47 + i * 0.613) % 1
      g.ball(
        [
          cx + 92 * Math.sin(i * 33) + 8 * Math.cos(i + g.time * 2),
          cy + 169 * (1 - p),
          cz + 66 * Math.cos(i * 47),
        ],
        2 + (i % 3),
        i % 3 === 0 ? '#80b5e8' : '#faffff',
      )
    }
  } else {
    for (const sign of [-1, 1]) {
      g.box([cx + sign * 28, cy + 7, cz + 20], [17, 16, 82], '#653c24')
      g.box([cx, cy + 18, cz + 20 + 24 * sign], [83, 13, 16], '#9e5125')
    }
    for (let i = -2; i <= 2; i++)
      for (let j = -1; j <= 1; j++) {
        const h =
          (7 - Math.abs(i) * 1.6 - Math.abs(j) * 1.3) * (1 + 0.14 * Math.sin(7 * g.time + i * 4 + j))
        for (let k = 0; k < h; k++) {
          const color = Math.abs(i) > 1 || k > 4 ? '#f24519' : k < 3 ? '#ffe835' : '#ff9b16'
          g.box(
            [cx + i * 14 + Math.sin(g.time * 3 + k) * k, cy + 30 + k * 13, cz + 19 + j * 14],
            [14, 14, 14],
            color,
          )
        }
      }
    for (let i = 0; i < 9; i++) {
      const f = (g.time * 0.7 + i * 0.41) % 1
      g.box(
        [cx + 26 * Math.sin(1 + i * 149 + f), cy + 64 + f * 83, cz + 20 + 18 * Math.cos(i * 27)],
        [4, 7, 4],
        '#ffa025',
        1 - f * 0.8,
      )
    }
  }
}

function signal(
  g: World,
  a: Vec,
  b: Vec,
  color: string,
  lift: number,
  width: number,
  delay = 0,
  depth = 0,
) {
  const curve = (t: number): Vec => [
    ramp(a[0], b[0], t),
    ramp(a[1], b[1], t) + Math.sin(Math.PI * t) * lift,
    ramp(a[2], b[2], t) + Math.sin(Math.PI * t) * depth,
  ]
  for (let i = 0; i < 20; i++) g.line(curve(i / 20), curve((i + 1) / 20), color, width)
  const p = curve((g.phase * 2 + delay) % 1)
  g.ball(p, 4 + width * 0.5, color)
  g.ball(p, 9 + width * 0.6, color, 0.19)
}

function predict(g: World, m: Decoder, snow: boolean) {
  const accent = snow ? cold : warm
  landscape(g, snow, -250, -71, 0)
  g.label([-250, -154, 71], m.words[3], g.ink, 24, 200)
  const start: Vec = [-145, -5, 0],
    end: Vec = [-34, 2, 0]
  signal(g, start, end, accent, 42, 6)
  plinth(g, 0, -76, 0, 93, 106)
  for (let i = 0; i < 4; i++) {
    const y = -63 + 26 * i
    layer(g, [0, y, 0], 38, 18, i === (snow ? 3 : 2) ? accent : blue)
  }
  g.label([0, -131, 49], 'felt', g.ink, 24, 107)
  signal(g, [36, 2, 0], [143, -7, 0], blue, 45, 6, 0.5)
  const center: Vec = [246, -46, 0]
  layer(g, [246, -64, 0], 108, 17, steel, 42)
  let edge = -0.28
  for (const [i, v] of m.predictions.entries()) {
    layer(g, center, 106, 35, [warm, cold, slate][i], 52, edge, edge + v)
    edge += v
  }
  g.label([246, 99, 0], (snow ? 'cold' : 'warm') + ' · ' + pct(m.predictions[+snow]), g.ink, 25, 230)
  g.label([246, -115, 56], 'Next word', g.ink, 22, 200)
}

function attention(g: World, m: Decoder, q: number) {
  const { weights } = m.rows[q]
  const receiver: Vec = [0, -58, 118]
  const top = weights.indexOf(Math.max(...weights))
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 124,
      z = -114 + Math.abs(2.5 - i) * 18
    const allowed = i <= q,
      color = i === 3 ? (m.words[3] === 'fire' ? warm : cold) : blue
    plinth(g, x, 6, z, 100, 69)
    if (allowed) {
      g.box([x, 15, z], [90, 17, 61], i === top ? color : '#8ab6fb')
      signal(g, [x, 25, z], receiver, color, 56, 2 + weights[i] * 24, 0.07 * i)
    } else {
      g.box([x, 13, z], [92, 12, 64], slate)
      g.line([x - 22, 22, z - 17], [x + 22, 22, z + 17], steel, 4)
      g.line([x + 22, 22, z - 17], [x - 22, 22, z + 17], steel, 4)
    }
    g.label([x, 105, z], m.words[i], g.ink, 22, 111)
    g.label([x, 70, z], allowed ? pct(weights[i]) : 'hidden', g.dark ? '#d0e4fe' : steel, 19, 99)
  }
  plinth(g, 0, -82, 118, 125, 81)
  g.box(receiver, [112, 45, 66], blue)
  g.label([0, -146, 121], 'Reading at “' + m.words[q] + '”', g.ink, 23, 343)
}

function mix(g: World, m: Decoder, snow: boolean) {
  const row = m.rows[5],
    clue = row.weights[3] * 2,
    own = row.weights[5] * 0.75
  const orange = snow ? cold : warm
  const inputs = [
    [-205, 4, -70],
    [205, 4, -70],
  ] as Vec[]
  for (let i = 0; i < 2; i++) {
    const [x, y, z] = inputs[i],
      col = i ? blue : orange
    plinth(g, x, y, z, 118, 97)
    layer(g, [x, y, z], 42, 45, col)
    g.label([x, 106, z], m.words[i ? 5 : 3], g.ink, 25, 210)
    for (let d = 0; d < 2; d++) {
      if (!i && +snow !== d) continue
      const targetX = d ? 122 : -122
      signal(
        g,
        [x, 45, z],
        [targetX, -65 + (i ? own : clue + own) * 125, 92],
        col,
        42,
        i ? 4 : 11,
        i * 0.5,
        i ? 0 : 18,
      )
    }
  }
  for (let d = 0; d < 2; d++) {
    const x = d ? 122 : -122
    plinth(g, x, -66, 92, 142, 121)
    layer(g, [x, -66, 92], 53, own * 125, blue)
    if (+snow === d) layer(g, [x, -66 + own * 125, 92], 53, clue * 125, orange)
    g.label([x, -122, 122], (d ? 'Cold ' : 'Heat ') + row.context[d].toFixed(3), g.ink, 22, 200)
  }
}

// A decoder has two distinct sources of spatial connectivity.
// The first operation mixes *across* positions. The second operates on each
// position individually. Follow the same row through both residual additions.
export function decoderBlock(g: World, q: number, passes: Decoder[]) {
  const positions = Array.from({ length: 6 }, (_, i) => (i - 2.5) * 48)
  for (const [stage, x] of [-315, -88, 122, 320].entries()) {
    plinth(g, x, -21, 0, 69, 296)
    positions.forEach((z, i) => {
      const pass = passes[i]
      const row = [pass.vectors[i], pass.residual, pass.hidden.map((v) => v * 0.5), pass.output][stage]
      for (let k = 0; k < 4; k++) {
        const h = 4 + row[k] * 13
        g.box([x + 14 * (k - 1.5), -19 + h / 2, z], [12, h, 36], i === q ? blue : '#9bb8da')
      }
    })
  }
  positions.forEach((z, i) => {
    if (i <= q)
      signal(
        g,
        [-306, 15, z],
        [-92, 14, positions[q]],
        blue,
        32,
        2 + passes[q].rows[q].weights[i] * 11,
        0.08 * i,
      )
    const highlight = i === q
    g.line([-66, 5, z], [100, 5, z], highlight ? cold : slate, highlight ? 5 : 2, highlight ? 1 : 0.48)
    if (highlight) signal(g, [-66, 5, z], [100, 5, z], cold, 0, 5)
    for (let j = 0; j < 4; j++) g.box([11 + j * 13, 8, z], [12, 28, 31], highlight ? cold : '#a6c8dc')
    g.line([150, 5, z], [298, 5, z], highlight ? cold : slate, highlight ? 5 : 2, highlight ? 1 : 0.52)
  })
  signal(g, [-315, 18, positions[q]], [-85, 17, positions[q]], warm, 103, 4, 0.2)
  signal(g, [-85, 17, positions[q]], [320, 15, positions[q]], warm, 103, 4, 0.5)
  g.label([-195, -88, 140], 'Mix across words', g.ink, 22, 297)
  g.label([156, -88, 140], 'Edit each word', g.ink, 22, 285)
  g.label([0, 149, 0], 'Two shortcuts', g.ink, 23)
}

export function shortcut(g: World, a: number, b: number, snow = false, practice = false) {
  const scale = practice ? 82 : 119,
    color = snow ? cold : warm
  const y = practice ? -52 : -73,
    xs = [-263, 0, 263]
  const values = [a, Math.max(0, b - a), b]
  for (let i = 0; i < 3; i++) {
    const x = xs[i]
    plinth(g, x, y, 0, 141, 111)
    if (i !== 1) layer(g, [x, y, 0], 48, a * scale, blue)
    if (i !== 0) layer(g, [x, i === 2 ? y + a * scale : y, 0], 48, (b - a) * scale, color)
    if (i === 1 && Math.abs(b - a) < 1e-8) layer(g, [x, y + 1, 0], 49, 3, slate, 42)
    g.label(
      [x, y - 48, 50],
      ['Original', 'Message', 'Sum'][i] + (practice ? '' : ' ' + Number(values[i].toFixed(3))),
      g.ink,
      23,
      228,
    )
  }
  signal(
    g,
    [-216, y + a * scale * 0.6, 0],
    [213, y + a * scale * 0.6, 0],
    blue,
    practice ? 69 : 109,
    4,
    0,
    -121,
  )
  if (b > a) signal(g, [46, y + (b - a) * scale, 0], [212, y + b * scale - 10, 0], color, 29, 6, 0.4)
  g.label([-134, y + 27, 12], '+', g.ink, 38, 38)
  g.label([130, y + 27, 12], '=', g.ink, 38, 38)
}

export function transformerScene(g: World, m: Decoder, step: number, snow: boolean, query: number) {
  if (step === 0) predict(g, m, snow)
  else if (step === 1) attention(g, m, query)
  else if (step === 2) mix(g, m, snow)
  else shortcut(g, m.vectors[5][snow ? 3 : 2], m.residual[snow ? 3 : 2], snow)
}
