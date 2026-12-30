import type { Guide } from './guideSpec'
import {
  arc,
  deck,
  ring,
  cylinder,
  move,
  track,
  blue,
  teal,
  orange,
  navy,
  ice,
  cyan,
  gold,
  grid,
  n,
  tau,
  type World,
  type Vec,
} from './modelSceneKit'

const fruit = [100, 120, 140, 160, 180, 200]
const picks = [false, false, true, false, true, true]
const weight = (g: World, p: Vec, w: number, selected?: boolean) => {
  const r = selected === undefined ? 35 : selected ? 41 : 30
  const color = selected === undefined ? ice : selected ? teal : blue
  cylinder(g, move(p, 0, -12), 59, 12, navy)
  ring(g, p, 57, color, 7)
  const c = move(p, 0, r + 3)
  for (const k of [-1, 1]) g.ball(move(c, k * r * 0.22), r, '#eb4149')
  g.ball(move(c, -r * 0.47, r * 0.49, r * 0.65), r * 0.14, '#ffaf91')
  g.line(move(c, 0, r * 0.76), move(c, 6, r * 1.31), '#893b20', 6)
  g.box(move(c, 14, r * 1.19), [22, 7, 17], '#35a753')
  g.label(move(p, 0, -56, 29), w + ' g', g.ink, 21, 101)
}
function line(g: World, cut: number) {
  deck(g, [0, -39, 0], 795, 163)
  fruit.forEach((w, i) => {
    const p: Vec = [(i - 2.5) * 128, -31, 0]
    weight(g, p, w, picks[i])
    g.label(move(p, 0, 151), picks[i] ? 'Large' : 'Small', g.ink, 19, 97)
  })
  const x = (cut - 150) * 6.4
  const a: Vec = [x, -35, 76],
    b: Vec = [x, 90, -76]
  g.face([a, move(a, 0, 125), b, move(b, 0, -125)], cyan, 0.27, blue, 2)
  track(g, [a, move(a, 0, 125), b], blue, 4)
  g.label([x, -149, 21], cut + ' g cutoff', g.ink, 23)
}
function errors(cut: number) {
  return fruit.filter((x, i) => x >= cut !== picks[i]).length
}
const welcome: Guide = {
  intro:
    'A fruit stand sorts apples by size. The sorter has a scale, but no ruler. Could it learn to guess which apples are large just from their weight?',
  steps: [
    {
      tab: 'Situation',
      title: 'A person sorts first. The machine gets examples.',
      note: 'Someone measured each apple and labeled it small or large. Each weight is a clue, called a feature. The recorded size is the answer, called a label.',
      draw(g) {
        for (const [i, w] of [120, 180].entries()) {
          const x = i ? 206 : -206
          const p: Vec = [x, -36, 0]
          deck(g, move(p, 0, -18), 235, 216)
          weight(g, p, w, !!i)
          const z = 172 * (g.phase - 0.5)
          g.line(move(p, -98, 69, z), move(p, 98, 69, z), cyan, 6)
          g.label([x, 124, 0], i ? 'Large' : 'Small', g.ink, 28)
        }
      },
    },
    {
      tab: 'Rule',
      title: 'Try a dividing line',
      note: (x) =>
        'Guess large at ' +
        x +
        ' grams or above. The labels above the apples show the true sizes. The cutoff is one number we can change. This adjustable rule is our model.',
      control: ['Cutoff (g)', 110, 190, 20, 150],
      view: [0.08, 0.36],
      draw: line,
    },
    {
      tab: 'Learn',
      title: 'Compare the guesses with the labels',
      note: (_, v) =>
        'Your rule makes ' +
        errors(v[1]) +
        ' mistakes out of six. Training means using examples to find a rule with fewer mistakes. A heavy apple can still be small, so weight alone cannot get all six right.',
      view: [0.07, 0.28],
      draw(g, _, v) {
        for (const [i, w] of fruit.entries()) {
          const x = (i - 2.5) * 129,
            guess = w >= v[1],
            right = guess === picks[i]
          g.label([x, 135, 0], w + ' g')
          for (const j of [1, -1]) {
            const large = j === 1 ? guess : picks[i]
            const p: Vec = [x, j * 58, 0]
            g.box(p, [111, 48, 62], large ? teal : blue)
            g.label(move(p, 0, 4, 35), large ? 'Large' : 'Small', g.ink, 21, 100)
          }
          track(
            g,
            [
              [x, 32, 0],
              [x, -32, 0],
            ],
            right ? teal : orange,
            right ? 4 : 9,
          )
          g.label([x, -127, 0], right ? 'Match' : 'Miss', right ? g.ink : orange, 20, 105)
        }
        g.label([0, -178, 0], 'Guess above · actual size below', g.ink, 20, 420)
      },
    },
    {
      tab: 'Test',
      title: 'Weigh a new apple before seeing the label',
      note: (x, v) =>
        'Your ' +
        v[1] +
        ' g rule predicts ' +
        (x >= v[1] ? 'large' : 'small') +
        '. To test it, measure the apple and compare. Save fresh examples for this check so you can tell whether the rule works beyond the training set.',
      control: ['New weight (g)', 95, 205, 5, 170],
      draw(g, x, v) {
        weight(g, [-261, -36, 0], x)
        const p: Vec = [0, 0, 0]
        track(g, [[-186, 0, 0], p], blue)
        g.box(p, [134, 94, 94], ice)
        g.label([0, 8, 55], v[1] + ' g?')
        for (const k of [-1, 1]) {
          const q: Vec = [266, k * 83, 0],
            on = x >= v[1] === (k === 1)
          g.box(q, [172, 62, 82], on ? (k > 0 ? teal : blue) : ice)
          g.label(move(q, 0, 2, 46), k > 0 ? 'Large' : 'Small')
          if (on) arc(g, [69, 0, 0], move(q, -90), 28, 0, k > 0 ? teal : blue, 7)
        }
        g.label([-261, 109, 0], 'New apple')
      },
    },
  ],
  recall: [
    [
      'Which part did we adjust during training?',
      'The cutoff weight',
      'The recorded sizes',
      'We change the rule while keeping the answers fixed.',
    ],
    [
      'Where should you check the rule after choosing it?',
      'On fresh apples',
      'Only on the six training apples',
      'A fresh test reveals whether the rule generalizes.',
    ],
  ],
}

function wave(g: World, p: Vec, amplitude: number, c: string, w = 245) {
  deck(g, move(p, 0, -84), w + 18, 123)
  const path: Vec[] = []
  for (let k = 0; k <= 60; k++) {
    const t = k / 60
    const pt = move(p, (t - 0.5) * w, 86 * amplitude * Math.sin(3 * tau * t), 0)
    path.push(pt)
    if (k % 3 === 0) g.line(move(pt, 0, -pt[1] - 74), pt, c, 2, 0.5)
  }
  track(g, path, c, 6)
}
function curve(g: World, x: number, spread: number) {
  const p: Vec = [x, -51, 0]
  deck(g, p, 353, 116)
  for (let k = -15; k <= 15; k++) {
    const h = 4 + (29 * Math.exp(-0.5 * (k / 10 / spread) ** 2)) / spread
    g.box(move(p, k * 11, h / 2), [10, h, 69], k === 0 ? navy : blue)
  }
  const chosen = move(p, 0, 10, 54)
  track(g, [move(chosen, 0, 130), chosen], orange, 6)
  g.label(move(p, 0, -54, 42), 'Center 1')
}

// Restore the paired distributions from the worked example. Use one scale
// for both axes so the shift and compression are visible for every spread.
function drawSample(g: World, spread: number, epsilon: number) {
  const point = (code: boolean, e: number): Vec => [
    82 * (code ? 1 + spread * e : e) - 46,
    -82 + (43 * Math.exp(-0.5 * e * e)) / (code ? spread : 1),
    code ? 108 : -110,
  ]
  for (const code of [false, true]) {
    const color = code ? blue : teal
    const z = point(code, 0)[2]
    deck(g, [-46, -84, z], 592, 55)
    for (let j = -42; j < 42; j++) {
      const a = point(code, j / 12),
        b = point(code, (j + 1) / 12)
      g.face([[a[0], -82, z], a, b, [b[0], -82, z]], color, 0.43)
      g.line(a, b, color, 4)
    }
    const p = point(code, epsilon)
    g.line([p[0], -82, z], p, orange, 4)
    g.ball(p, 10, orange)
    g.label([316, -51, z], code ? 'Code z' : 'Draw ε', g.ink, 22, 125)
    g.label(move(p, 0, 37), n(code ? 1 + spread * epsilon : epsilon))
  }
  arc(g, point(false, epsilon), point(true, epsilon), 58, 0, orange, 5)
}
const variations: Guide = {
  intro:
    'A sound designer wants several versions of one chime. How can each ring sound slightly different while keeping the same pitch?',
  steps: [
    {
      tab: 'Situation',
      title: 'Keep the pitch. Change the loudness.',
      note: 'These drawings have three cycles in the same time. The taller wave is louder. Our toy decoder changes just this one property of a sound.',
      draw(g) {
        wave(g, [-204, 0, 0], 0.29, blue, 294)
        wave(g, [204, 0, 0], 0.91, teal, 294)
        g.label([-204, 131, 0], 'Soft')
        g.label([204, 131, 0], 'Loud')
      },
    },
    {
      tab: 'Encode',
      title: 'Describe a range instead of a single setting',
      note: (x) =>
        'An encoder turns the sound into a center and a spread. Our center is 1 and the spread is ' +
        x +
        '. A wide curve makes distant codes more likely. Height shows relative likelihood.',
      control: ['Spread', 0.2, 0.5, 0.05, 0.5],
      draw(g, x) {
        wave(g, [-231, 0, 0], 0.5, teal)
        arc(g, [-91, 0, 0], [32, 0, 0], 62)
        curve(g, 213, x)
        g.label([-231, 124, 0], 'Recorded chime')
      },
    },
    {
      tab: 'Sample',
      title: 'Where does the same draw land on each curve?',
      note: (x, v) =>
        'The orange path takes your draw from the teal curve to the blue one. Move that many spreads from the center. The code is 1 + ' +
        v[1] +
        ' × (' +
        x +
        ') = ' +
        n(1 + v[1] * x) +
        '. The decoder halves that number to set loudness.',
      control: ['Draw in spreads', -2, 2, 0.1, 1],
      view: [-0.21, 0.45],
      draw(g, x, v) {
        drawSample(g, v[1], x)
      },
    },
    {
      tab: 'Compare',
      title: 'One recording can give several variations',
      note: (_, v) =>
        'These draws are −2, ' +
        v[2] +
        ' and +2. During training the decoder tries to reconstruct the original. A second cost keeps the learned code distribution near a shared reference so nearby samples stay useful.',
      draw(g, _, v) {
        ;[-2, v[2], 2].forEach((x, i) => {
          const p: Vec = [(i - 1) * 269, 0, 0],
            h = (1 + x * v[1]) * 0.5
          wave(g, p, h, i === 1 ? teal : blue, 203)
          g.label(move(p, 0, 139), 'Loudness ' + n(h), g.ink, 22, 207)
          g.label(move(p, 0, -157), 'Draw ' + x)
        })
      },
    },
  ],
  recall: [
    [
      'What does the encoder provide?',
      'A center and a spread',
      'A fixed loudness for every draw',
      'We draw a code from that distribution before decoding it.',
    ],
    [
      'What does shrinking the spread change?',
      'The variation between draws',
      'The pitch of each example',
      'The code stays closer to its center. Our toy decoder changes amplitude only.',
    ],
  ],
}

function skyline(g: World, x: number, t: number, seed = 0, prediction?: number) {
  grid(
    g,
    [x, -12, 0],
    23,
    288,
    (i, j) => {
      const roof = 4 + ((Math.floor(i / 5) * 13) % 9)
      const building = j >= roof && i % 5 !== 4
      const lit = building && j % 3 !== 0 && (i % 5) % 2 === 1
      const key = i === 11 && j === 14
      // Deterministic Gaussian draws keep the static fixed while the noise level changes.
      const u = (k: number) => {
        const s = Math.sin((2 * (23 * j + i) + k + 1) * 137.317 + seed) * 17315.28
        return Math.max(0.00001, s - Math.floor(s))
      }
      const noise = key && seed === 0 ? 0.5 : Math.sqrt(-2 * Math.log(u(0))) * Math.cos(tau * u(1))
      const clean = lit ? 0.8 : building ? 0.07 : 0.24
      const scale = Math.sqrt(1 - t * t)
      const signal = clean * scale + noise * t
      // Match the worked example. The window receives the chosen estimate.
      // For the other pixels illustrate the same proportional prediction error.
      const value = prediction === undefined ? signal : (signal - (t * noise * prediction) / 0.5) / scale
      const v = Math.min(1, Math.max(0, value))
      return [5 + 49 * v, v > 0.67 ? gold : v > 0.46 ? ice : v > 0.19 ? blue : navy]
    },
    0.98,
  )
}
function windowPin(g: World, x: number, level: number): Vec {
  const surface: Vec = [x, -7 + 49 * Math.max(0, Math.min(1, level)), (3 * 288) / 23]
  const mark = move(surface, 0, 11)
  g.line(surface, mark, cyan, 4)
  ring(g, mark, 13, cyan, 4)
  g.ball(mark, 6, orange, 1, 60)
  return mark
}
const restore = (x: number) => (0.94 - 0.6 * x) / 0.8
const diffusion: Guide = {
  intro:
    'A poster artist wants to generate a skyline at night. Why would training a model to predict static help it draw buildings and glowing windows?',
  steps: [
    {
      tab: 'Situation',
      title: 'Start with a picture whose answer you know',
      note: 'On the left is a clean training image. On the right the buildings are buried in static. We made the static ourselves, so we know exactly what the model should predict.',
      view: [0.09, 0.93],
      draw(g) {
        skyline(g, -214, 0)
        skyline(g, 214, 0.9)
        arc(g, [-61, 0, 0], [61, 0, 0], 68)
        g.label([-214, -90, 136], 'Night skyline')
        g.label([214, -90, 136], 'Training input')
      },
    },
    {
      tab: 'Noise',
      title: 'Follow one lit window as noise is added',
      control: ['Noise strength', 0, 1, 0.05, 0.6],
      note: (x) =>
        'The clean brightness is 0.8. Mix in a known noise value of 0.5. At this setting the clean image counts for ' +
        n(Math.sqrt(1 - x * x)) +
        ' and noise counts for ' +
        x +
        '. The window reads ' +
        n(0.8 * Math.sqrt(1 - x * x) + 0.5 * x) +
        '.',
      view: [0.13, 0.78],
      draw(g, x) {
        skyline(g, -198, x)
        const p = windowPin(g, -198, 0.8 * Math.sqrt(1 - x * x) + 0.5 * x),
          q: Vec = [211, 0, 0]
        arc(g, p, q, 144, -67)
        const h = 145 * (0.8 * Math.sqrt(1 - x * x) + 0.5 * x)
        g.box(move(q, 0, h / 2 - 82), [105, h, 127], gold)
        g.label([211, -157, 0], 'One window')
        g.label([211, 122, 0], n(h / 145))
      },
    },
    {
      tab: 'Predict',
      title: 'Try to undo one training example',
      note: (x) =>
        'At noise strength 0.6, subtract 0.6 × ' +
        x +
        ' from 0.94 and divide by 0.8 to get ' +
        n(restore(x)) +
        '. ' +
        (x === 0.5
          ? 'The estimate matches the original.'
          : x < 0.5
            ? 'Too bright. Increase the estimate.'
            : 'Too dim. Decrease the estimate.') +
        ' The other pixels illustrate the same relative noise error.',
      control: ['Predicted noise', 0.3, 0.9, 0.05, 0.7],
      view: [0.09, 0.93],
      draw(g, x) {
        skyline(g, -214, 0.6)
        skyline(g, 214, 0.6, 0, x)
        const p = windowPin(g, -214, 0.94)
        const q = windowPin(g, 214, restore(x))
        const middle: Vec = [0, 129, -76]
        arc(g, p, middle, 56, 0, blue, 5)
        arc(g, middle, q, 56, 0, teal, 5, 0.5)
        g.label(move(middle, 0, 44), 'Subtract ' + n(0.6 * x) + ', then ÷ 0.8', g.ink, 22, 321)
        g.label([-214, -90, 136], 'Noisy · 0.94')
        g.label([214, -90, 136], 'Estimate · ' + n(restore(x)))
      },
    },
    {
      tab: 'Generate',
      title: 'Repeat small steps to draw a fresh picture',
      note: 'At generation time there is no clean picture to consult. A network uses the current image and noise level to estimate noise. A sampling rule uses that estimate to make a slightly cleaner image. These frames illustrate the process.',
      view: [0.11, 0.88],
      draw(g) {
        skyline(g, -212, 1, 13)
        skyline(g, 212, 0.9 * (1 - g.phase), 13)
        arc(g, [-53, 14, 0], [53, 14, 0], 48)
        g.label([-212, -90, 136], 'Fresh noise')
        g.label([212, -90, 136], 'Denoising')
      },
    },
  ],
  recall: [
    [
      'Where does the training target come from?',
      'The noise we added',
      'A person outlining the buildings',
      'The random noise is recorded while constructing the training input.',
    ],
    [
      'What does generation start from?',
      'Fresh noise',
      'A clean poster to copy',
      'The learned network guides the updates. No target poster is supplied.',
    ],
  ],
}

function stats(a: number[]) {
  const mean = a.reduce((s, x) => s + x, 0) / a.length
  const spread = Math.sqrt(a.reduce((s, x) => s + (x - mean) ** 2, 0) / a.length)
  return { mean, spread, norm: a.map((x) => (x - mean) / Math.sqrt(spread ** 2 + 0.00001)) }
}
const rows = (x: number) => [
  [1, 3, 5, x],
  [3, 7, 9, 13],
]
function profile(g: World, x: number, a: number[], s: number, mid = 0) {
  const p: Vec = [x, -52, 0]
  for (const [i, v] of a.entries()) {
    const c = move(p, 66 * (i - 1.5)),
      h = v * s
    g.box(move(c, 0, h / 2), [57, Math.max(0.6, Math.abs(h)), 89], h < 0 ? orange : blue)
    g.label(move(c, 0, h + (h < 0 ? -33 : 33)), n(v), g.ink, 21, 63)
  }
  track(g, [move(p, -153, mid * s, 54), move(p, 153, mid * s, 54)], teal, 4)
}
const normalize: Guide = {
  intro:
    'A writing assistant reads “green tea”. Each word has four internal readings. If one reading for “green” spikes, should that change how we normalize “tea”?',
  steps: [
    {
      tab: 'Situation',
      title: 'Each word has its own set of numbers',
      note: 'These four numbers stand in for a token’s features. The teal line marks the average within each word. We will normalize each group separately.',
      draw(g) {
        rows(7).forEach((a, i) => {
          const x = (i * 2 - 1) * 205
          profile(g, x, a, 13, stats(a).mean)
          g.label([x, -137, 0], i ? 'tea' : 'green')
        })
      },
    },
    {
      tab: 'Center',
      title: 'Subtract the mean of one word',
      control: ['Last feature of “green”', 1, 19, 1, 7],
      note: (x) =>
        'The average for “green” is ' +
        n(stats(rows(x)[0]).mean) +
        '. Subtract it from all four readings. Orange means below the average. Now the centered numbers sum to zero.',
      draw(g, x) {
        const a = rows(x)[0],
          m = stats(a).mean
        profile(g, -214, a, 9, m)
        profile(
          g,
          214,
          a.map((v) => v - m),
          12,
        )
        arc(g, [-62, 55, 0], [62, 55, 0], 49)
        g.label([-214, -164, 0], 'Original')
        g.label([214, -164, 0], 'Centered')
      },
    },
    {
      tab: 'Scale',
      title: 'Measure distance in units of spread',
      note: (_, v) =>
        'The standard deviation is ' +
        n(stats(rows(v[1])[0]).spread) +
        '. Divide each centered reading by the spread, with a tiny safeguard for zero. A learned scale and shift can follow. Here they are 1 and 0.',
      draw(g, _, v) {
        const a = rows(v[1])[0],
          s = stats(a)
        profile(
          g,
          -214,
          a.map((x) => x - s.mean),
          12,
        )
        profile(g, 214, s.norm, 53)
        arc(g, [-62, 55, 0], [62, 55, 0], 49)
        g.label([-214, -169, 0], 'Centered')
        g.label([214, -169, 0], 'Normalized')
      },
    },
    {
      tab: 'Compare',
      title: 'Change “green” and watch “tea”',
      note: 'The right group stays fixed. Layer normalization computes a separate mean and spread for each token. Only a later operation such as attention can carry this change across words.',
      control: ['Last feature of “green”', 1, 19, 1, 13],
      draw(g, x) {
        rows(x).forEach((a, i) => {
          const k = (i * 2 - 1) * 205
          profile(g, k, stats(a).norm, 54)
          g.label([k, -194, 0], i ? 'tea' : 'green')
        })
      },
    },
  ],
  recall: [
    [
      'Which values set the mean for “tea”?',
      'The four readings for tea',
      'All eight readings',
      'This layer normalizes across features within one token.',
    ],
    [
      'Before the learned shift, what does a negative value mean?',
      'Below the token mean',
      'The word has negative sentiment',
      'Centering measures position relative to the local average.',
    ],
  ],
}
export const extraWalks: Record<string, Guide> = {
  'first-lab': welcome,
  variational: variations,
  diffusion,
  'visual-normalization': normalize,
}
