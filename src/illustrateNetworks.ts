import { weightedMessages } from './practiceGeometry'
import { worldScene } from './world'
import { scenery } from './memoryScenes'
import { audioWindows, memoryUpdate, unrolledStates } from './openingMath'
import { opening, platform, arc, disc, bridge, type Vec, type World } from './openingKit'
import { blue, teal, gold, slate, mix, num, TAU, type Studio, type Scenes } from './sceneKit'

function attention(g: Studio, ice: boolean) {
  const { s } = g
  const share = 1 / (1 + Math.exp(-2))
  worldScene(
    g.view,
    (w) => {
      w.phase = (w.phase + g.progress * 0.95) % 1
      const top = ice
        ? [
            'The ice hit the cup. It …',
            'The ice hit the cup. It melted.',
            'Two nouns compete for attention',
            'Which word fits “it”?',
          ]
        : [
            'We saw a fire and felt …',
            'Which key matches “felt”?',
            'Split one unit of attention',
            'Mix the two messages',
          ]
      const bottom = ice
        ? [
            'What could “it” refer to?',
            'Reading the full sentence gives us a clue.',
            'Softmax gives the higher score a larger share.',
            'A two-point lead gives ice about 88% of the weight.',
          ]
        : [
            'This toy head compares two earlier words.',
            'A higher score means a closer match.',
            'Softmax turns the scores into shares.',
            '0.881 × (+1) + 0.119 × (−1) ≈ 0.762',
          ]
      w.heading(top[s], w.ink, 28, false)
      weightedMessages(w, ice, s === 2 ? mix(0.5, share, g.during()) : share, ice ? 3 : 2, s)
      w.heading(bottom[s], w.ink, 23, true)
    },
    0.065,
    0.42,
  )
}
const pct = (v: number) => (v > 0.99995 ? '>99.99%' : v < 0.00005 ? '<0.01%' : num(100 * v, 2) + '%')
function contrast(g: Studio) {
  const { s, n } = g,
    t = g.during()
  const p = 1 / (1 + Math.exp(-0.6 / n))

  opening(
    g,
    [
      'Encode “go” as a unit vector',
      'Another speaker says “go”',
      'A different word competes',
      'Same angles, different temperature',
    ][s],
    [
      'Project each recording onto the blue direction.',
      'Matching score = 0.8 ÷ ' + n + ' ≈ ' + num(0.8 / n, 3),
      'Other score = 0.2 ÷ ' + n + ' ≈ ' + num(0.2 / n, 3),
      'Softmax gives “go” ' + pct(p) + ' of the match probability.',
    ][s],
    (w) => contrastProjection(w, n, s, t),
    0.055,
    0.67,
  )
}

export function contrastProjection(w: World, n: number, s: number, t: number, guided = false) {
  const p = 1 / (1 + Math.exp(-0.6 / n))
  const names = guided ? ['B · go', 'C · stop'] : ['Go', 'Stop']
  const origin: Vec = [-181, -22, 0],
    r = 162
  const point = (angle: number): Vec => [origin[0] + r * Math.cos(angle), origin[1], r * Math.sin(angle)]
  for (let i = 0; i < 72; i++) {
    const a = point((TAU * i) / 72),
      b = point((TAU * (i + 1)) / 72)
    w.face([origin, a, b], blue, 0.065)
    w.line(a, b, slate, 2)
  }
  w.line(point(Math.PI), point(0), slate, 2)
  w.arrow(origin, point(0), blue, 6)
  w.label([-16, -29, 30], guided ? 'A · go' : 'Go · 1', w.ink, 20)
  for (let i = 0; i < 2; i++) {
    if (!guided && s < i + 1) continue
    const cosine = i ? 0.2 : 0.8,
      col = i ? gold : teal
    const v = point((i ? 1 : -1) * Math.acos(cosine)),
      proj: Vec = [v[0], v[1], 0]
    w.arrow(origin, v, col, 5)
    w.line(v, proj, col, 3, 0.8)
    w.ball(proj, 7, col)
    w.label([v[0] - 25, v[1] + 22, v[2]], names[i] + ' · ' + cosine, w.ink, 21)
  }
  w.ball(point((s === 0 || guided ? t : 1) * TAU), 7, blue)
  for (let i = 0; i < 2; i++) {
    const color = i ? gold : teal,
      y = i ? -65 : 60
    const shown = guided || s > i,
      scaled = i ? 0.2 / n : 0.8 / n
    // Both score rulers have the same scale even at the smallest temperature.
    const ratio = guided
      ? s === 3
        ? i
          ? 1 - p
          : p
        : scaled / (s === 1 ? 1 : 3.2)
      : s === 3
        ? mix(0.5, i ? 1 - p : p, t)
        : shown
          ? ((s === i + 1 ? t : 1) * scaled) / Math.max(1, 0.8 / n)
          : 0
    platform(w, 222, y - 22, 0, 288, 63)
    if (ratio > 0) w.box([82 + 140 * ratio, y, 0], [280 * ratio, 42, 56], color)
    w.label(
      [224, y + 42, 0],
      names[i] + (shown ? ' · ' + (s === 3 ? pct(ratio) : num(scaled, 3)) : ' · ?'),
      w.ink,
      22,
    )
  }
}
function recurrent(g: Studio) {
  const { n, s } = g
  const steps = unrolledStates(n)
  const current = steps[s]
  opening(
    g,
    [
      'A spike enters an empty cell',
      'Reuse the previous state',
      'The same weight acts again',
      'How much of the spike remains?',
    ][s],
    'tanh(' + n + ' × ' + num(current.prev, 3) + ' + ' + current.input + ') ≈ ' + num(current.h, 3),
    (w) => {
      steps.forEach(({ input, raw, h }, i) => {
        const x = (i - 1.5) * 207,
          active = i === s
        // Depth before tanh, signed height afterwards. A negative state lies
        // below zero, so a negative recurrent weight visibly flips the sign.
        const curve = (q: number, offset = 0): Vec => [x + offset, 102 * Math.tanh(q), -65 * q]
        platform(w, x, 0, 0, 151, 27)
        for (let j = 0; j < 34; j++) {
          const a = (j - 17) / 10,
            b = a + 0.1
          const color = i > s ? slate : a < 0 ? gold : blue
          w.face(
            [curve(a, -35), curve(a, 35), curve(b, 35), curve(b, -35)],
            color,
            i > s ? 0.16 : 0.58,
            color,
            1,
          )
          w.line(curve(a), curve(b), color, 3)
        }
        const t = i < s ? 1 : active ? g.during() : 0
        if (i <= s) {
          const v = curve(raw * t)
          w.line([x, 0, v[2]], v, teal, 4, 1, 12)
          w.ball(v, 12, h < 0 ? gold : teal, 1, 13)
          if (i < s) {
            const nextRaw = steps[i + 1].raw
            const at: Vec = [x + 207, 0, -65 * nextRaw]
            arc(w, curve(raw), at, g.progress, teal, 25, 2)
          }
        }
        w.label([x, 140, -54], 'Hour ' + (i + 1) + ' · x = ' + input, active ? g.accent : w.ink, 21, 173)
        w.label(
          [x, -142, 51],
          i <= s ? 'h = ' + num(h, 3) : '?',
          i <= s ? (h < 0 ? g.amber : g.accent) : g.sub,
          23,
          166,
        )
        if (i === s && i) w.label([x - 106, 69, 0], '× ' + n, w.ink, 19, 89)
      })
    },
    -0.17,
    0.36,
  )
}
function lstm(g: Studio) {
  const { s, n } = g,
    t = g.during()
  const { previous, kept, write, total, output } = memoryUpdate(n)
  const k = s === 0 ? previous * t : s === 1 ? mix(previous, kept, t) : kept,
    add = s < 2 ? 0 : s === 2 ? write * t : write
  opening(
    g,
    [
      'Track one memory coordinate',
      'The forget gate scales the old state',
      'The input gate controls the write',
      'Read a copy without draining memory',
    ][s],
    [
      'Start with cₜ₋₁ = 0.8. Gate values are given for this step.',
      num(n, 3) + ' × 0.8 = ' + num(kept, 3) + ' kept. ' + num(0.8 - kept, 3) + ' is discarded.',
      num(kept, 3) + ' + 0.25 × 0.4 = ' + num(total, 3),
      'hₜ = 0.75 × tanh(' + num(total, 3) + ') ≈ ' + num(output, 3),
    ][s],
    (w) => {
      // All stacks use one common unit. The two contributions are added
      // before tanh. The output gate acts on that bounded copy, never on c_t.
      const stack = (x: number, z: number, a: number, b: number, color: string) => {
        const base = -98
        platform(w, x, base, z, 105, 91)
        if (a > 0) w.box([x, base + 85 * a, z], [89, 170 * a, 76], color)
        if (b > 0) w.box([x, base + 170 * a + 85 * b, z], [89, 170 * b, 76], teal)
        return [x, base + 170 * (a + b), z] as Vec
      }
      const src = stack(-313, -13, 0.8, 0, blue)
      const cell = stack(0, -13, k, add, blue)
      const seen = s === 3 ? output * g.during(0.5, 1) : 0
      const out = stack(313, -13, seen, 0, teal)
      w.label([-313, -145, 0], 'Old cₜ₋₁ · 0.8', w.ink, 23)
      w.label([0, -145, 0], (s < 2 ? 'Kept · ' : 'New cₜ · ') + num(k + add, 3), g.accent, 23)
      w.label([313, -145, 0], s === 3 ? 'Output · ' + num(seen, 3) : 'Read later', w.ink, 22)
      if (s === 0) arc(w, src, cell, g.progress, blue, 29, 4)
      else {
        const gate: Vec = [-164, 58, -16]
        disc(w, [-164, 41, -16], 37, 17, blue)
        arc(w, src, gate, g.during(0, 0.43), blue, 17)
        arc(w, gate, cell, g.during(0.43, 1), blue, 11)
        w.label([-164, 104, -17], 'Forget × ' + num(n, 3), w.ink, 20, 152)
      }
      if (s === 1 && n < 1) {
        const lost = 0.8 - k
        if (lost > 0) w.box([0, cell[1] + 85 * lost, -13], [89, 170 * lost, 76], gold, 0.26)
      }
      if (s >= 2) {
        const inlet: Vec = [0, 84, -97]
        disc(w, [0, 72, -97], 32, 17, teal)
        w.label([0, 126, -97], 'Input 0.25 × 0.4', g.green, 20, 176)
        w.label([43, cell[1] + 8, 14], '+', g.green, 27, 35)
        arc(w, inlet, cell, g.progress, teal, 6, 4)
      }
      if (s === 3) {
        const clone: Vec = [157, 28, -21]
        arc(w, cell, clone, g.during(0, 0.5), teal, 23, 3)
        disc(w, [157, 9, -21], 42, 19, teal)
        w.label([157, 86, -21], 'tanh → × 0.75', w.ink, 20, 186)
        arc(w, clone, out, g.during(0.5, 1), teal, 19, 3)
      }
    },
    0.13,
    0.29,
  )
}
function waveform(g: Studio) {
  const { s, n } = g,
    t = g.during()
  const { data, response } = audioWindows(n)
  const x = (i: number) => (i - 2.5) * 132
  opening(
    g,
    'Window ' + (s + 1) + ' · ' + num(data[s + 2]) + ' − ' + num(data[s]) + ' = ' + num(response(s)),
    'Each output subtracts the first sample from the third. The middle weight is zero.',
    (w) => {
      const at = (i: number): Vec => [x(i), 24 + 103 * data[i], -80]
      platform(w, 0, 11, -80, 796, 88)
      for (let i = 0; i < 6; i++) {
        const hot = i >= s && i <= s + 2
        const a = at(i)
        if (hot) w.box([a[0], 17, -80], [127, 12, 79], i === s + 1 ? slate : blue)
        if (i > 0) w.line(at(i - 1), a, blue, 5)
        w.line([a[0], 25, -80], a, slate, 2)
        w.ball(a, 10, hot ? teal : slate)
        w.label([a[0], a[1] + 31, -80], num(data[i]), w.ink, 21)
        if (hot) {
          const h = i - s,
            c = [gold, slate, teal][h]
          const tap: Vec = [a[0], -4, 45]
          disc(w, [a[0], -20, 45], 41, 16, c)
          w.label(tap, ['−1', '0', '+1'][h], w.ink, 22)
          arc(w, a, tap, g.during(0, 0.53), c, 8)
          if (h !== 1) arc(w, tap, [x(s + 1), -79, 135], g.during(0.37, 0.85), c, 0)
        }
      }
      for (let i = 0; i < 4; i++) {
        const active = i === s
        const u = x(i + 1)
        platform(w, u, -84, 135, 102, 70)
        if (i <= s) {
          const v = response(i) * (active ? t : 1)
          w.line([u, -83, 135], [u, -83 + 56 * v, 135], v >= 0 ? teal : gold, 5)
          w.ball([u, -83 + 56 * v, 135], active ? 11 : 7, v >= 0 ? teal : gold)
        }
        w.label([u, -147, 125], i <= s ? num(response(i), 3) : '?', active ? g.accent : g.sub, 21, 116)
      }
      w.label([-331, -90, 134], 'Outputs', w.ink, 21)
    },
    0.02,
    0.36,
  )
}
function denoise(g: Studio) {
  const { n, s } = g
  const clean = 0.8,
    noisy = 0.94,
    removed = noisy - 0.6 * n,
    restored = removed / 0.8
  const t = g.during()
  const level =
    s === 0
      ? clean
      : s === 1
        ? mix(0.64, noisy, t)
        : s === 2
          ? mix(noisy, removed, t)
          : mix(removed, restored, t)
  g.title(
    [
      'Start with a clean pixel',
      'Mix in a known amount of noise',
      'Subtract the estimated noise',
      'Undo the 0.8 scaling',
    ][s],
    [
      'Brightness · 0.8',
      '0.8 × 0.8 + 0.6 × 0.5 = 0.94',
      '0.94 − 0.6 × (' + n + ') = ' + num(removed, 3),
      num(removed, 3) + ' ÷ 0.8 = ' + num(restored, 3),
    ][s],
  )
  scenery(g, t, level)
}
function robot(g: Studio) {
  const { s, n } = g,
    t = g.during(),
    delta = 0.2 * (n - 1)
  const score = s < 2 ? 0 : s === 2 ? delta * t : delta
  const share = 1 / (1 + Math.exp(-score))
  opening(
    g,
    [
      'The robot sampled left',
      'Reward ' + n + ' · expected 1',
      'Left score changes by ' + num(delta),
      'Next choice · ' + num(share * 100, 1) + '% left',
    ][s],
    [
      'Both actions start equally likely.',
      'Advantage = ' + n + ' − 1 = ' + num(n - 1),
      'Step size 0.4 × (1 − 0.5) × ' + num(n - 1) + ' = ' + num(delta),
      'The reward changes the odds of a future action.',
    ][s],
    (w) => {
      const start: Vec = [0, 0, 72],
        left: Vec = [-277, 0, -90],
        right: Vec = [277, 0, -90]
      for (let i = 0; i < 2; i++) {
        const target = i ? right : left,
          color = i ? teal : blue
        for (let j = 0; j <= 7; j++) {
          const pt = bridge(start, target, j / 7)
          disc(w, [pt[0], -21, pt[2]], 22, 17, color)
        }
        w.label([target[0], 95, target[2]], i ? 'Right' : 'Left', w.ink, 23)
        if (!i && s > 0) w.label([-160, 100, -91], 'Reward ' + n, g.amber, 19, 113)
      }
      const p = bridge(start, left, s ? 1 : t, 22)
      w.box([p[0], p[1] + 34, p[2]], [66, 60, 65], blue)
      w.line([p[0], p[1] + 62, p[2]], [p[0], p[1] + 80, p[2]], blue, 4)
      w.ball([p[0], p[1] + 81, p[2]], 6, gold)
      for (const dx of [-14, 14]) w.ball([p[0] + dx, p[1] + 36, p[2] + 35], 7, '#ffffff', 1, 8)
      for (let i = 0; i < 2; i++) {
        const fraction = i ? 1 - share : share,
          u = i ? 350 * share : -350 * (1 - share)
        w.box([u, -60, 123], [700 * fraction, 40, 70], i ? teal : blue)
        w.label([u, -103, 136], (i ? 'Right ' : 'Left ') + num(fraction * 100, 1) + '%', w.ink, 22)
      }
      if (s === 1) arc(w, [-220, 71, -80], [0, -37, 80], t, gold, -15)
      if (s === 3) w.ball([-349 + 698 * t, -28, 123], 9, t < share ? blue : teal)
    },
    0.06,
    0.42,
  )
}
export const illustratedNetworks: Scenes = {
  attention: (g) => attention(g, false),
  'attention-in-context': (g) => attention(g, true),
  contrastive: contrast,
  recurrent,
  lstm,
  'audio-convolution': waveform,
  diffusion: denoise,
  'policy-gradient': robot,
}
