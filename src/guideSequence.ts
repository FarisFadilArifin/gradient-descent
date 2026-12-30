import type { Guide } from './guideSpec'
import { sequenceScenes } from './modelSceneSequence'
import {
  type World,
  type Vec,
  blue,
  teal,
  orange,
  gold,
  violet,
  navy,
  ice,
  white,
  cyan,
  move,
  mix,
  n,
  tau,
  deck,
  chip,
  cylinder,
  ring,
  track,
  arc,
  tank,
  stack,
} from './modelSceneKit'

const pct = (x: number) => Math.round(100 * x) + '%'
function tag(g: World, p: Vec, text: string, dy = -72, w = 195) {
  g.label(move(p, 0, dy), text, g.ink, 25, w)
}
function pad(g: World, p: Vec, name: string, color = blue, w = 110) {
  g.box(move(p, 0, -13), [w, 20, 82], navy)
  g.box(move(p, 0, 5), [w - 3, 19, 79], color)
  g.label(move(p, 0, 18), name, g.ink, 25, w + 5)
}
function row(g: World, words: string[], y: number, colors: (i: number) => string, z = 0) {
  const stride = Math.min(180, 774 / words.length)
  return words.map((word, i) => {
    const p: Vec = [(i - (words.length - 1) / 2) * stride, y, z]
    pad(g, p, word, colors(i), stride - 17)
    return p
  })
}
function station(g: World, p: Vec, name: string, c = blue, dy = -74, w = 168) {
  chip(g, p, 80, 74, c)
  tag(g, p, name, dy, w)
}
function signal(g: World, a: Vec, b: Vec, c = blue, width = 5) {
  if (width === 0) {
    g.line(a, b, ice, 2, 0.44)
    return
  }
  track(g, [a, b], c, width)
  g.arrow(mix(a, b, 0.81), b, c, Math.min(5, width))
}
function gate(g: World, p: Vec, t: number, c = violet) {
  for (const s of [-1, 1]) {
    g.box(move(p, 0, s * (20 + 28 * t)), [46, 38, 64], c)
    g.box(move(p, 0, s * (4 + 28 * t)), [51, 7, 68], ice)
  }
}
function cup(g: World, p: Vec, c: string, tea = false) {
  cylinder(g, move(p, 0, -4), 79, 9, white)
  ring(g, move(p, 0, 4), 76, c, 4)
  cylinder(g, p, 47, 73, c)
  ring(g, move(p, 0, 74), 46, white, 6)
  cylinder(g, move(p, 0, 73), 41, 2, tea ? '#dd8331' : '#502517')
  const loop = (i: number) =>
    move(p, 41 + 31 * Math.sin((i * Math.PI) / 18), 36 + 26 * Math.cos((i * Math.PI) / 18))
  for (let i = 0; i < 18; i++) g.line(loop(i), loop(i + 1), c, 11)
  if (tea) {
    g.line(move(p, -15, 76), move(p, -44, 77, 20), white, 3)
    g.line(move(p, -44, 77, 20), move(p, -49, 47, 20), white, 3)
    g.box(move(p, -49, 44, 20), [7, 22, 21], gold)
  }
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j < 12; j++) {
      const t = (g.phase + j / 20 + i / 3 + 1) % 1
      g.ball(move(p, 17 * i + 5 * Math.sin(8 * t + i), 79 + t * 57, 3), 5 + 3 * t, cyan, 0.52 * (1 - t))
    }
}
function book(g: World, p: Vec, c: string) {
  for (const side of [-1, 1]) {
    g.box(move(p, side * 75, -10), [151, 9, 190], c)
    for (let j = 0; j < 3; j++) g.box(move(p, side * 76, 7 * j), [139, 7, 178], white)
    for (let j = 0; j < 7; j++)
      g.box(move(p, side * 72, 19, -65 + 20 * j), [j === 6 ? 66 : 107, 3, 6], j === 2 ? orange : navy)
  }
  g.box(p, [10, 28, 190], navy)
  g.box(move(p, 29, 22, 52), [14, 4, 124], teal)
}
function message(g: World, p: Vec, words: string[], c: string) {
  const h = words.length * 48 + 55
  g.box(move(p, 0, -h / 2 - 7), [227, 14, 100], navy)
  g.box(p, [320, h, 24], navy)
  // The screen and each message are separate raised surfaces.
  const front = g.project([0, 0, 1])[2]
  const panel = (center: Vec, w: number, h: number, color: string, bias: number) => {
    g.face(
      [
        move(center, -w / 2, -h / 2),
        move(center, w / 2, -h / 2),
        move(center, w / 2, h / 2),
        move(center, -w / 2, h / 2),
      ],
      color,
      1,
      white,
      1,
      bias * front,
    )
  }
  panel(move(p, 0, 0, 13), 296, h - 29, white, 1)
  words.forEach((word, i) => {
    const q = move(p, (i % 2 ? 1 : -1) * 25, 49 * ((words.length - 1) / 2 - i), 17)
    panel(q, 227, 41, i % 2 ? ice : c, 42)
    g.label(q, word, g.ink, 23, 209)
  })
}
const rnn: Guide = {
  intro:
    'A customer writes “I never liked it.” If a review app forgets “never” by the last word, it could recommend the wrong product.',
  steps: [
    {
      tab: 'Situation',
      title: 'Would you give both reviews the same rating?',
      note: 'The ending is identical. The app needs to carry one earlier clue all the way to “it”.',
      draw(g) {
        for (const s of [-1, 1]) {
          const x = s * 204
          message(g, [x, 2, 0], [s < 0 ? 'I liked it' : 'I never liked it'], s < 0 ? teal : orange)
          for (let i = 0; i < 5; i++) {
            const p: Vec = [x + (i - 2) * 50, 98 + 4 * Math.sin(tau * g.phase - i), -58]
            const point = (k: number) =>
              move(
                p,
                (k % 2 ? 10 : 23) * Math.sin((k * Math.PI) / 5),
                (k % 2 ? 10 : 23) * Math.cos((k * Math.PI) / 5),
              )
            for (let k = 0; k < 10; k++)
              g.face([p, point(k), point(k + 1)], i < (s < 0 ? 5 : 1) ? gold : ice, 1, orange, 1)
          }
          tag(g, [x, -49, 0], s < 0 ? 'Positive' : 'Negative')
        }
      },
    },
    {
      tab: 'Memory',
      title: 'Pass a small memory from word to word',
      control: ['Words read', 1, 4, 1, 2],
      note: (x) =>
        [
          'Start with an empty memory. Each word updates the same set of numbers.',
          '“Never” can change the memory before the model sees the opinion.',
          '“Liked” meets a memory shaped by “never”.',
          'The app uses the final memory to rate the review. The colors trace the clue, not a measured prediction.',
        ][x - 1],
      draw(g, x) {
        const words = row(
          g,
          ['I', 'never', 'liked', 'it'],
          -92,
          (i) => (i >= x ? ice : i === 1 ? orange : blue),
          54,
        )
        words.forEach((p, i) => {
          const q = move(p, 0, 168, -104)
          if (i < x) signal(g, move(p, 0, 28, -13), move(q, 0, -26, 13), i === 1 ? orange : blue)
          if (i > 0 && i < x) signal(g, move(q, -137), move(q, -44), i === 1 ? blue : orange)
          station(g, q, i < x ? 'After ' + (i + 1) : 'Waiting', i >= x ? ice : i ? orange : blue, 62)
        })
      },
    },
    {
      tab: 'Update',
      title: 'Combine the new clue with the previous state',
      control: ['Weight on memory', 0, 1.5, 0.1, 0.8],
      note: (x) =>
        'One example number starts at −0.8. Add 0.5 for “liked” after weighting the past. The tanh function squeezes the result to ' +
        n(Math.tanh(0.5 - 0.8 * x)) +
        ' between −1 and 1.',
      draw(g, x) {
        pad(g, [-300, 87, -34], '−0.8', orange)
        pad(g, [-300, -93, 34], '+0.5', blue)
        tag(g, [-300, 87, -34], 'Past', 66)
        tag(g, [-300, -93, 34], 'Liked')
        signal(g, [-245, 87, -34], [-152, 87, -34], orange)
        gate(g, [-124, 87, -34], x / 1.5)
        tag(g, [-124, 87, -34], '× ' + n(x), 84)
        if (x)
          track(
            g,
            [
              [-100, 87, -34],
              [32, 87, -34],
              [32, 0, 0],
            ],
            orange,
            9 * x,
          )
        signal(g, [-245, -93, 34], [15, -14, 0])
        pad(g, [32, 0, 0], '+', teal, 58)
        tag(g, [32, 0, 0], n(0.5 - 0.8 * x), -77)
        signal(g, [62, 0, 0], [129, 0, 0], teal)
        pad(g, [172, 0, 0], 'tanh', violet, 79)
        signal(g, [213, 0, 0], [268, 0, 0], teal)
        pad(g, [330, 0, 0], n(Math.tanh(0.5 - 0.8 * x)), teal)
        tag(g, [330, 0, 0], 'New state')
      },
    },
    {
      tab: 'Full model',
      title: 'Reuse one cell for every word',
      note: 'Unrolled review classifier. Each copy uses the same weights. The last state feeds a classifier. During training, the orange path carries the error signal back through time.',
      draw(g) {
        const pts: Vec[] = []
        ;['I', 'never', 'liked', 'it'].forEach((w, i) => {
          const p: Vec = [-325 + i * 157, 16, -25]
          pts.push(p)
          pad(g, move(p, 0, -126, 61), w, i === 1 ? orange : ice)
          signal(g, move(p, 0, -91, 46), move(p, 0, -28, 10))
          pad(g, p, 'RNN', blue, 94)
          if (i) signal(g, move(p, -110), move(p, -49), teal)
        })
        signal(g, [194, 16, -25], [264, 16, -25], teal)
        station(g, [309, 16, -25], 'Rating', teal)
        track(
          g,
          [
            [309, 38, -25],
            [309, 105, -54],
            ...pts.reverse().map((p) => move(p, 0, 89, -29)),
            [-325, 39, -25],
          ],
          orange,
        )
        g.label([0, 153, -54], 'Training signal travels back', g.ink, 26, 405)
      },
    },
  ],
  recall: [
    [
      'What reaches “liked” from “never”?',
      'The updated memory',
      'A second classifier',
      'The same cell reads the next word together with the previous state.',
    ],
    [
      'What if the weight on the past is zero at every step?',
      'Only the current word matters',
      'The entire review survives',
      'There is no path for a previous state to influence this update.',
    ],
  ],
}
// One scalar cell with a fixed previous state and candidate. Values are shared
// across steps so changing one gate also changes the assembled diagram.
function cell(values: number[]) {
  const kept = 0.008 * values[1]
  const added = 0.004 * values[2]
  const stored = kept + added
  const shown = (Math.tanh(stored) * values[3]) / 100
  return { kept, added, stored, shown }
}
const lstm: Guide = {
  intro:
    'Your café sold most of its pastries before lunch. The line is short now. Can a forecast remember the morning rush without announcing another rush?',
  steps: [
    {
      tab: 'Situation',
      title: 'An empty counter can mean a busy morning',
      note: 'A stock forecast needs the earlier sales. A display showing the current line can stay quiet.',
      draw(g) {
        for (const s of [-1, 1]) {
          const x = s * 211
          deck(g, [x, -68, 0], 319, 210)
          cup(g, [x - 82, -66, -9], s < 0 ? blue : teal)
          for (let i = 0; i < 6; i++) {
            const q: Vec = [x + 33 + 65 * (i % 2), -61, 65 * (Math.floor(i / 2) - 1)]
            cylinder(g, q, 31, 5, white)
            if (s < 0 || i === 5) {
              ring(g, move(q, 0, 14), 15, orange, 16)
              ring(g, move(q, 0, 20), 15, gold, 9)
            }
          }
          tag(g, [x, 60, -28], s < 0 ? '8 am · 6 left' : 'Noon · 1 left', 64, 280)
        }
        g.arrow([-38, 6, 0], [38, 6, 0], g.ink, 5)
      },
    },
    {
      tab: 'Forget',
      title: 'Decide how much of the rush to keep',
      control: ['Old memory kept (%)', 0, 100, 5, 85],
      note: (x) =>
        'The forget gate acts like a valve. Starting from 0.8, keeping ' +
        x +
        '% leaves ' +
        n(0.008 * x) +
        ' in this one memory slot.',
      draw(g, x) {
        tank(g, -253, [[0.8, blue]])
        tank(g, 253, [[0.008 * x, blue]])
        gate(g, [0, 10, 0], x / 100)
        signal(g, [-186, 10, 0], [-29, 10, 0], blue, 11)
        signal(g, [29, 10, 0], [185, 10, 0], blue, 0.12 * x)
        tag(g, [0, 10, 0], x + '% open', 112)
        tag(g, [-253, 0, 0], 'Old · 0.8', -124)
        tag(g, [253, 0, 0], 'Kept · ' + n(0.008 * x), -124)
      },
    },
    {
      tab: 'Write',
      title: 'Add only part of the new information',
      control: ['Proposal written (%)', 0, 100, 5, 25],
      note: (_, values) => {
        const { kept, added } = cell(values)
        return (
          'Keep ' +
          n(kept) +
          ' from the rush. The input gate adds ' +
          n(added) +
          ' of a 0.4 proposal. These two gates can open independently.'
        )
      },
      draw(g, x, values) {
        const { kept, added, stored } = cell(values)
        // Both tanks span the entire 0–1.2 range of this example.
        tank(g, -258, [[0.4 / 1.2, orange]])
        tank(g, 258, [
          [kept / 1.2, blue],
          [added / 1.2, orange],
        ])
        gate(g, [0, 36, 0], x / 100)
        signal(g, [-192, 36, 0], [-27, 36, 0], orange, 10)
        signal(g, [27, 36, 0], [188, 36, 0], orange, 0.12 * x)
        tag(g, [0, 36, 0], 'Write ' + x + '%', 95)
        tag(g, [-258, 0, 0], 'Proposal · 0.4', -130)
        tag(g, [258, 0, 0], 'Store · ' + n(stored), -130)
      },
    },
    {
      tab: 'Read',
      title: 'Show less without erasing anything',
      control: ['Output gate (%)', 0, 100, 5, 25],
      note: (x, values) => {
        const { stored, shown } = cell(values)
        return (
          'Storage is ' +
          n(stored) +
          '. Tanh maps it to ' +
          n(Math.tanh(stored)) +
          '. Show ' +
          x +
          '% of that and the visible signal is ' +
          n(shown) +
          '.'
        )
      },
      draw(g, x, values) {
        const { kept, added, stored, shown } = cell(values)
        tank(g, -294, [
          [kept / 1.2, blue],
          [added / 1.2, orange],
        ])
        signal(g, [-228, 8, 0], [-142, 8, 0], blue, stored * 8)
        pad(g, [-91, 8, 0], 'tanh', ice, 98)
        signal(g, [-39, 8, 0], [42, 8, 0], teal, 10 * Math.tanh(stored))
        gate(g, [71, 8, 0], x / 100)
        signal(g, [101, 8, 0], [220, 8, 0], teal, 10 * shown)
        tank(g, 290, [[shown / 1.2, teal]])
        tag(g, [-294, 0, 0], 'Stored · ' + n(stored), -126)
        tag(g, [290, 0, 0], 'Shown · ' + n(shown), -126)
        tag(g, [71, 8, 0], x + '% open', 112)
      },
    },
    {
      tab: 'Full model',
      title: 'Follow the two paths through one LSTM cell',
      note: (_, values) => {
        const { kept, added, stored, shown } = cell(values)
        return (
          'The current input and previous output set the gates and proposal. Your settings keep ' +
          n(kept) +
          ' and add ' +
          n(added) +
          '. The next step receives ' +
          n(stored) +
          ' in storage and ' +
          n(shown) +
          ' as visible output.'
        )
      },
      view: [0.11, 0.29],
      draw(g, _, values) {
        const { kept, added, stored, shown } = cell(values)
        const upper = (x: number): Vec => [x, 99, -48]
        const lower = (x: number): Vec => [x, -67, 37]
        pad(g, upper(-340), 'Old · 0.8', blue, 121)
        pad(g, upper(-149), '×', violet, 58)
        pad(g, upper(39), '+', blue, 58)
        pad(g, upper(334), n(stored), blue, 100)
        tag(g, upper(334), 'Stored', 58)
        signal(g, upper(-279), upper(-181))
        signal(g, upper(-119), upper(6), blue, kept * 10)
        signal(g, upper(69), upper(281), blue, stored * 8)
        for (const [x, name, val] of [
          [-149, 'Forget', values[1] + '%'],
          [-24, 'Input', values[2] + '%'],
          [102, 'Proposal', '0.4'],
          [226, 'Output', values[3] + '%'],
        ] as const) {
          pad(g, lower(x), name, x === 102 ? orange : violet, 106)
          tag(g, lower(x), val, -31, 90)
          signal(g, [x, -149, 64], move(lower(x), 0, -29, 8), navy, 3)
        }
        pad(g, [39, 3, 0], '×', orange, 57)
        for (const x of [-24, 102]) signal(g, move(lower(x), 0, 21, -6), [39, 0, 0], orange)
        signal(g, [39, 28, -8], [39, 73, -38], orange, added * 19)
        signal(g, move(lower(-149), 0, 22, -6), move(upper(-149), 0, -29, 12), violet)
        track(g, [upper(143), [143, 20, -9]], teal)
        pad(g, [143, 18, -9], 'tanh', ice, 78)
        signal(g, [183, 18, -9], [214, 18, -9], teal)
        pad(g, [246, 18, -9], '×', teal, 58)
        signal(g, move(lower(226), 0, 21, -6), [246, -7, 6], violet)
        signal(g, [277, 18, -9], [339, 18, -9], teal, shown * 10)
        tag(g, [342, 18, -9], 'Shown · ' + n(shown), -55, 144)
        pad(g, [-299, -149, 64], 'Input + prior output', ice, 219)
        track(
          g,
          [
            [-189, -149, 64],
            [226, -149, 64],
          ],
          navy,
        )
      },
    },
  ],
  recall: [
    [
      'Close only the output gate. What survives?',
      'The stored memory',
      'Only the visible signal',
      'The output gate acts after the memory update.',
    ],
    [
      'Can the cell keep the rush and also write a new clue?',
      'Yes, the gates are independent',
      'No, their shares sum to one',
      'Kept memory and the gated proposal add together.',
    ],
  ],
}
// Long sequences
function speaker(g: World) {
  const p: Vec = [-289, 0, -44]
  deck(g, move(p, 0, -108), 162, 130)
  g.box(p, [152, 212, 98], navy)
  const front = g.project([0, 0, 1])[2]
  for (const [y, r] of [
    [55, 26],
    [-34, 55],
  ]) {
    const center = move(p, 0, y, 66 + 7 * Math.sin(4 * tau * g.phase))
    for (let i = 0; i < 32; i++) {
      const pt = (k: number) =>
        move(p, r * Math.cos((k * tau) / 32), y + r * Math.sin((k * tau) / 32), 52)
      g.face([pt(i), pt(i + 1), center], i < 16 ? blue : violet, 1, '', 1, 47 * front)
      g.line(pt(i), pt(i + 1), ice, 5, 1, 51 * front)
    }
    g.ball(center, r * 0.41, cyan, 1, 53 * front)
  }
}
function wave(g: World, count: number, start: number, d: number, active: number) {
  let prev: Vec | undefined
  for (let i = 0; i < count; i++) {
    const t = ((i - 2 * g.phase) * Math.PI) / 4
    const p: Vec = [start + i * d, 47 * Math.sin(t) + 23 * Math.sin(2 * t), 0]
    const col = i === active ? orange : i > active ? ice : blue
    if (prev) g.line(prev, p, col, 5)
    g.ball(p, 10, col)
    g.line(p, [p[0], -95, 0], col, 2, 0.47)
    prev = p
  }
}
const wavenet: Guide = {
  intro:
    'Your speaker is playing a voice. To synthesize the next instant of sound, how far back into the vibration should a model listen?',
  steps: [
    {
      tab: 'Situation',
      title: 'A voice is a stream of tiny measurements',
      note: 'Each blue point records the wave’s height at one instant. The orange point is the next sample we want to predict.',
      draw(g) {
        speaker(g)
        wave(g, 16, -144, 34, 15)
        tag(g, [76, 58, 0], 'Already played', 64)
        tag(g, [366, 56, 0], 'Next', 64, 100)
      },
    },
    {
      tab: 'Causality',
      title: 'Only read samples already played',
      control: ['Last known sample', 2, 7, 1, 5],
      note: (x) =>
        'Use samples ' +
        (x - 1) +
        ' and ' +
        x +
        ' to predict sample ' +
        (x + 1) +
        '. Allowing that target into the filter would give away the answer.',
      draw(g, x) {
        const p = (i: number): Vec => [(i - 4.5) * 93, -85, 40]
        for (let i = 1; i <= 8; i++)
          pad(g, p(i), i <= x ? String(i) : '?', i > x ? ice : i >= x - 1 ? blue : navy, 74)
        const tap = move(p(x), 0, 142, -74)
        for (const i of [x - 1, x]) signal(g, move(p(i), 0, 24, -8), move(tap, 0, -18, 9))
        pad(g, tap, 'Filter', blue, 87)
        signal(g, move(tap, 45), move(p(x + 1), 0, 30, -9), orange)
        tag(g, tap, 'Predict ' + (x + 1), 72)
      },
    },
    {
      tab: 'Dilation',
      title: 'Space the taps farther apart each layer',
      control: ['Layers', 1, 3, 1, 3],
      note: (x) =>
        'Each filter reads two positions. Adjacent taps reach ' +
        (x + 1) +
        ' samples. Doubling the gap each layer reaches ' +
        2 ** x +
        '. Gray samples sit outside the reach of the final output.',
      view: [0.1, 0.39],
      draw(g, x) {
        sequenceScenes.wavenet(g, x, x + 1, 2 ** x)
      },
    },
    {
      tab: 'Full model',
      title: 'Combine clues at several time scales',
      note: 'A causal input feeds repeated blocks. Each multiplies a tanh filter by a sigmoid gate. One projection adds back to the stream. Skip projections sum across blocks before the next-sample classifier.',
      draw(g) {
        pad(g, [-316, -64, 22], 'Causal', ice, 112)
        for (const [i, x] of [-148, 27, 202].entries()) {
          pad(g, [x, -64, 22], 'Gap ' + 2 ** i, blue, 95)
          signal(g, [x - 118, -64, 22], [x - 49, -64, 22])
          arc(g, [x - 77, -64, 22], [x + 75, -64, 22], -60, 30, violet)
          g.ball([x + 75, -64, 22], 13, violet)
          signal(g, [x, -39, 16], [x, 79, -48], teal)
          g.ball([x, 88, -48], 14, teal)
          if (i) signal(g, [x - 164, 88, -48], [x - 14, 88, -48], teal)
        }
        signal(g, [217, 88, -48], [298, 88, -48], teal)
        pad(g, [350, 88, -48], 'Next', orange, 94)
        tag(g, [20, 88, -48], 'Sum skip paths', 64, 290)
        tag(g, [0, -110, 45], 'Residual paths', -49, 271)
      },
    },
  ],
  recall: [
    [
      'Can the filter see the sample it predicts?',
      'No, only earlier samples',
      'Yes, during training',
      'A causal prediction for the next instant uses only the known prefix.',
    ],
    [
      'Do gaps of 1, 2 and 4 miss every other input?',
      'No, they reach all eight samples',
      'Yes, only four are reachable',
      'The first layer fills in adjacent pairs before the wider filters combine them.',
    ],
  ],
}
const mamba: Guide = {
  intro:
    'An order comes in for Mina. After a long string of instructions, the barista still needs the name for the cup. Which words should change that memory?',
  steps: [
    {
      tab: 'Situation',
      title: 'Remember the name through the extra details',
      note: 'A compact memory can hold the name while other parts track the drink. Watch the name travel from the message to the order.',
      draw(g) {
        message(g, [-217, -19, 0], ['Mina', 'iced tea', 'less sugar'], orange)
        deck(g, [233, -69, 0], 215, 184)
        cup(g, [228, -65, 0], teal, true)
        arc(g, [-214, 30, 19], [228, 16, 0], 111, -65, orange, 6)
        tag(g, [228, -62, 0], 'Mina', -100)
      },
    },
    {
      tab: 'Step size',
      title: 'Let each word set its own pace',
      control: ['Step size on “iced”', 0, 4, 0.1, 0.2],
      note: (x) =>
        'On “iced”, the name slot gets no new name to write. The blue area shrinks to ' +
        pct(Math.exp(-x)) +
        ' of its original size. That is how much of “Mina” survives. The orange share multiplies a blank input here.',
      view: [0.2, 0.35],
      draw(g, x) {
        const kept = Math.exp(-x)
        sequenceScenes.mamba(g, x, kept, 1 - kept)
      },
    },
    {
      tab: 'Readout',
      title: 'Read different parts of the same state',
      control: ['Weight on name (%)', 0, 100, 10, 80],
      note: (x) =>
        'In this example, the readout takes ' +
        x +
        '% of the name signal and ' +
        (100 - x) +
        '% of the drink signal. The stored values stay put. Real read weights can also be negative.',
      draw(g, x) {
        pad(g, [-283, 87, -47], 'Name', orange, 129)
        pad(g, [-283, -83, 47], 'Drink', teal, 129)
        stack(g, [313, 0, 0], 6, 99, 108, 104, blue)
        for (const s of [-1, 1]) {
          const a = s === 1 ? x / 100 : 1 - x / 100
          signal(g, [-217, s * 87, -s * 47], [56, 0, 0], s === 1 ? orange : teal, 14 * a)
          tag(g, [-90, s * 47, -s * 28], pct(a), s * 58)
        }
        pad(g, [88, 0, 0], '+', ice, 61)
        signal(g, [120, 0, 0], [253, 0, 0])
        tag(g, [313, 0, 0], 'Readout', -111)
      },
    },
    {
      tab: 'Full model',
      title: 'Inside a Mamba sequence block',
      note: 'Mamba-1 splits a projected input. A short causal convolution helps set the write, step and read parameters for a running state. A second branch gates its output before projection and residual addition.',
      draw(g) {
        const xs = [-327, -161, 19, 178, 335]
        const marks = ['Project', 'Conv + SiLU', 'State scan', '×', 'Project']
        xs.forEach((x, i) => {
          const w = i === 3 ? 57 : 128
          pad(g, [x, 21, 0], marks[i], i === 2 ? teal : blue, w)
          if (i) signal(g, [xs[i - 1] + (i === 4 ? 30 : 65), 21, 0], [x - w / 2 - 1, 21, 0])
        })
        track(
          g,
          [
            [-327, -3, 0],
            [-327, -81, 46],
            [178, -81, 46],
            [178, -4, 0],
          ],
          violet,
        )
        pad(g, [-85, -81, 46], 'SiLU gate', violet, 138)
        arc(g, [-392, 21, 0], [395, 21, 0], 116, -57, orange)
        tag(g, [0, 134, -57], 'Residual', 34)
        g.ball([395, 21, 0], 14, orange)
        tag(g, [19, 21, 0], 'Write · Δ · read', 71, 199)
      },
    },
  ],
  recall: [
    [
      'When a filler word arrives, which step preserves more of the old trace?',
      'A small step',
      'A large step',
      'In the decay example the retained fraction is exp(−Δ).',
    ],
    [
      'Does a new readout require keeping every old word?',
      'No, it reads a fixed-size state',
      'Yes, it rereads every word',
      'A compact state saves space but can lose information.',
    ],
  ],
}
// Language tasks
const word2vec: Guide = {
  intro:
    'Someone searches a café menu for “coffee”. How could a search tool learn that “tea” is related, even if nobody wrote a list of similar drinks?',
  steps: [
    {
      tab: 'Situation',
      title: 'Two drinks fit the same sentence',
      note: '“I ordered hot coffee” and “I ordered hot tea” give both drinks the same neighbors. A model can learn from that pattern across many orders.',
      draw(g) {
        for (const s of [-1, 1]) {
          const x = 204 * s
          deck(g, [x, -62, 0], 286, 175)
          cup(g, [x, -59, 0], s < 0 ? blue : teal, s > 0)
          tag(g, [x, 75, -23], s < 0 ? 'I ordered hot coffee' : 'I ordered hot tea', 57, 317)
          tag(g, [x, -62, 0], s < 0 ? 'Coffee' : 'Tea')
        }
      },
    },
    {
      tab: 'Neighbors',
      title: 'Turn a sentence into training pairs',
      control: ['Words on each side', 1, 3, 1, 2],
      note: (x) =>
        'Keep “coffee” in the center. The ' +
        2 * x +
        ' highlighted neighbors each form one positive pair with it. A wider window includes more distant clues.',
      draw(g, x) {
        const pts = row(g, ['we', 'had', 'hot', 'coffee', 'after', 'the', 'walk'], -65, (i) =>
          i === 3 ? orange : Math.abs(i - 3) <= x ? teal : ice,
        )
        for (let i = 1; i <= x; i++)
          for (const s of [-1, 1])
            arc(g, move(pts[3], 0, 18), move(pts[3 + s * i], 0, 18), 45 * i, -27 * i, teal, 5)
        tag(g, [0, 117, -29], 2 * x + ' positive pairs', 46, 250)
      },
    },
    {
      tab: 'Training',
      title: 'Reward real pairs and penalize sampled pairs',
      control: ['Score for “hot”', -3, 3, 0.5, 1],
      note: (x) =>
        'The score is a dot product between two lists of numbers. A sigmoid turns it into ' +
        pct(1 / (1 + Math.exp(-x))) +
        ' for the real pair. Training pushes this up and sampled scores down.',
      draw(g, x) {
        pad(g, [-305, 0, 0], 'coffee', orange, 132)
        for (const s of [-1, 1]) {
          const q: Vec = [0, s * 87, -s * 42]
          const v = s > 0 ? 1 / (1 + Math.exp(-x)) : 1 / (1 + Math.exp(1))
          pad(g, q, s > 0 ? 'hot' : 'road', s > 0 ? teal : ice)
          signal(g, [-239, 0, 0], move(q, -58), s > 0 ? teal : violet, 3 + 7 * v)
          const base = move(q, 118)
          g.box(move(base, 88), [182, 21, 44], ice)
          g.box(move(base, 88 * v, 14), [176 * v, 18, 43], s > 0 ? teal : violet)
          tag(g, move(base, 86), pct(v) + (s > 0 ? ' · raise' : ' · lower'), s * 60)
        }
      },
    },
    {
      tab: 'Full model',
      title: 'Train two tables, then keep the word vectors',
      note: 'Skip-gram with negative sampling looks up a center row and several context rows. Their dot products feed sigmoid losses. Both tables learn. Similar contexts can bring center vectors closer.',
      draw(g) {
        for (const s of [-1, 1]) {
          const p: Vec = [-171, s * 81, -s * 41]
          pad(g, move(p, -155), s > 0 ? 'Coffee' : 'Hot + noise', s > 0 ? orange : ice, 138)
          signal(g, move(p, -84), move(p, -48))
          stack(g, p, 6, 87, 71, 91, s > 0 ? orange : teal)
          tag(g, p, s > 0 ? 'Word table' : 'Context table', s * 75)
          signal(g, move(p, 49), [20, 0, 0], s > 0 ? orange : teal)
        }
        pad(g, [87, 0, 0], 'Dot products', blue, 146)
        signal(g, [162, 0, 0], [225, 0, 0])
        pad(g, [309, 0, 0], 'Sigmoid loss', violet, 154)
      },
    },
  ],
  recall: [
    [
      'Why can “coffee” and “tea” end up close?',
      'They share neighbors',
      'Both contain the letter e',
      'Skip-gram learns from pairs of nearby words.',
    ],
    [
      'Does a sampled pair mean those words can never occur together?',
      'No, it is a training contrast',
      'Yes, they must be unrelated',
      'Random samples can even include a genuine neighbor.',
    ],
  ],
}
// Source words and translated prefix occupy different depth planes.
function translation(g: World, complete: boolean) {
  const src = row(g, ['té', 'verde'], 89, () => blue, -67)
  const dst = row(
    g,
    ['start', 'green', complete ? 'tea' : '?'],
    -83,
    (i) => (i === 2 ? orange : teal),
    67,
  )
  arc(g, src[1], dst[1], 18, -12, teal, 6)
  arc(g, src[0], dst[2], -15, 32, orange, 6)
  tag(g, [-284, 89, -67], 'Spanish', 0)
  tag(g, [-330, -83, 67], 'English', 0)
}
const transformer: Guide = {
  intro:
    'A café menu says “té verde”. In English the words swap order. How does a translator know which Spanish word to consult next?',
  steps: [
    {
      tab: 'Situation',
      title: '“Green” comes first. What comes next?',
      note: 'The Spanish word “té” is first, but the English translation needs it last. The model needs a way to look back across the whole source.',
      draw(g) {
        deck(g, [-229, -50, 0], 254, 190)
        cup(g, [-229, -49, 0], teal, true)
        book(g, [194, -23, 0], orange)
        tag(g, [-229, 86, -30], 'té verde', 50)
        tag(g, [194, 86, -30], 'green ___', 50)
        arc(g, [-154, -5, 0], [99, -5, 0], 85, -19)
      },
    },
    {
      tab: 'Encode',
      title: 'Let the Spanish words read one another',
      note: 'The encoder starts with a vector for each token and its position. Self-attention lets each position combine information from both words. Each keeps its own updated vector.',
      draw(g) {
        const p = row(g, ['té', 'verde'], -94, () => blue, 71)
        p.forEach((q, i) => {
          const top = move(q, 0, 191, -145)
          stack(g, top, 5, 101, 67, 93, i ? teal : orange)
          p.forEach((r, j) =>
            signal(g, move(r, 0, 24, -17), move(top, 0, -39, 17), i === j ? blue : teal),
          )
          tag(g, top, i ? 'verde' : 'té', 73)
        })
        tag(g, [-290, -94, 71], 'Tokens', 0)
        tag(g, [-290, 97, -74], 'In context', 0)
      },
    },
    {
      tab: 'Decode',
      title: 'Read the English prefix, then consult the source',
      note: 'The decoder can read “start” and “green”. It cannot see the missing English token. Cross-attention lets it ask both Spanish positions for help. The lines show the intended word matches.',
      draw(g) {
        translation(g, false)
      },
    },
    {
      tab: 'Cross-attention',
      title: 'A stronger match gets more of the message',
      control: ['Match score for “té”', 0, 4, 0.1, 2],
      note: (x) => {
        const t = 1 / (1 + Math.exp(1 - x))
        return (
          'Follow “té” in blue and “verde” in orange. The query from “green” gives “verde” a score of 1. Softmax gives “té” ' +
          pct(t) +
          '. Mixing example values 2 and 6 gives ' +
          n(2 * t + 6 * (1 - t)) +
          '.'
        )
      },
      view: [0.15, 0.42],
      draw(g, x) {
        const t = 1 / (1 + Math.exp(1 - x))
        sequenceScenes.transformer(g, x, t, 2 * t + 6 * (1 - t))
      },
    },
    {
      tab: 'Full model',
      title: 'Two stacks work together to translate',
      note: 'One layer of each stack is shown. Blue reads the Spanish phrase. Orange carries that context to the English decoder. Each arc adds the input back before normalization. After six layers, a linear map and softmax score the next word.',
      view: [0.1, 0.32],
      draw(g) {
        // The repeated region excludes token inputs and the final vocabulary prediction.
        for (const encoder of [true, false]) {
          const y = encoder ? 84 : -74,
            z = encoder ? -54 : 54
          const color = encoder ? blue : teal
          const p = (x: number): Vec => [x, y, z]
          const labels = encoder ? ['Self-attn', 'Feedforward'] : ['Masked', 'Cross-attn', 'Feedforward']
          const positions = encoder ? [-177, -4] : [-177, -4, 159]
          const sign = encoder ? 1 : -1
          const end = positions[positions.length - 1]
          const center = (end - 177) / 2
          const start = p(-335)
          pad(g, start, encoder ? 'té verde' : 'green', color, 122)
          signal(g, p(-271), p(-220), color)
          deck(g, move(p(center), 0, -33), end + 272, 112)
          for (const [i, x] of positions.entries()) {
            if (i) signal(g, p(positions[i - 1] + 44), p(x - 44), color)
            if (i === positions.length - 1) {
              stack(g, p(x), 4, 73, 65, 72, color)
            } else {
              for (let h = -1; h <= 1; h++) {
                const head = move(p(x), 0, h * 19, -h * 11)
                g.box(head, [74, 15, 61], h === 0 ? cyan : color)
              }
            }
            arc(g, p(x - 53), p(x + 53), 56, -18, color, 3, i * 0.17)
            g.ball(p(x + 53), 7, color)
            tag(g, p(x), labels[i], sign * 94, 143)
          }
          tag(g, p(-301), encoder ? 'Encoder × 6' : 'Decoder × 6', encoder ? -72 : 78, 155)
        }
        signal(g, [58, 84, -54], [8, -40, 42], orange, 7)
        tag(g, [145, 10, 0], 'Keys + values', 0, 175)
        signal(g, [215, -74, 54], [271, -74, 54], teal)
        const probs = [0.14, 0.78, 0.08]
        probs.forEach((p, i) =>
          g.box([284 + 60 * p, -45 - 31 * i, 54], [120 * p, 16, 50], i === 1 ? teal : ice),
        )
        tag(g, [328, -74, 54], 'tea', -94, 120)
      },
    },
  ],
  recall: [
    [
      'Which part can see the whole Spanish menu entry?',
      'The encoder',
      'Only the final English word',
      'The encoder builds a contextual vector at each source position.',
    ],
    [
      'Which part matches an English query to Spanish keys?',
      'Cross-attention',
      'Masked self-attention',
      'Masked attention reads the English prefix. Cross-attention reads the source.',
    ],
  ],
}
// Encoder vs decoder
function bat(g: World, x: number, animal: boolean) {
  deck(g, [x, -79, 0], 309, 174)
  if (animal) {
    const y = 28 + 8 * Math.sin(tau * g.phase)
    g.ball([x, y, 0], 33, navy)
    g.ball([x, y + 25, 8], 26, navy)
    for (const s of [-1, 1]) {
      const a: Vec = [x + 19 * s, y, 0]
      const b: Vec = [x + 76 * s, y + 45, -6]
      const t: Vec = [x + 144 * s, y + 57 * Math.cos(tau * g.phase), 21]
      g.face([a, b, t], navy)
      for (const [i, p] of [a, b].entries()) {
        const q = i ? t : b
        const m = move(mix(p, q, 0.5), 0, -54, 16)
        g.face([p, m, q], violet, 1, navy, 4)
      }
      g.face(
        [
          [x + s * 8, y + 44, 0],
          [x + s * 25, y + 66, 0],
          [x + s * 23, y + 30, 0],
        ],
        navy,
      )
      g.ball([x + s * 9, y + 29, 31], 5, gold)
    }
  } else {
    const c: Vec = [x - 48, -78, 0]
    cylinder(g, c, 20, 13, navy)
    cylinder(g, move(c, 0, 13), 12, 66, orange)
    cylinder(g, move(c, 0, 79), 25, 106, gold)
    ring(g, move(c, 0, 152), 25, orange, 6)
    g.ball([x + 45, -50 + 59 * Math.abs(Math.sin(tau * g.phase)), 28], 28, white)
  }
}
const bert: Guide = {
  intro:
    'A reader sees “the bat”. Is this a flying animal or a piece of sports equipment? The clue might come after the word.',
  steps: [
    {
      tab: 'Situation',
      title: 'The ending changes what “bat” means',
      note: 'If you stopped at “bat”, both scenes would fit. Reading the whole sentence gives the model another clue.',
      draw(g) {
        bat(g, -206, true)
        bat(g, 206, false)
        tag(g, [-206, -57, 0], 'The bat flew', -113, 295)
        tag(g, [206, -57, 0], 'The bat broke', -113, 295)
      },
    },
    {
      tab: 'Mask',
      title: 'Hide one word and keep the rest',
      control: ['Hidden position', 1, 5, 1, 3],
      note: (x) =>
        'For this training example, replace “' +
        ['the', 'gray', 'bat', 'flew', 'away'][x - 1] +
        '” with a mask. The original word becomes the target. Each word stands for one token.',
      draw(g, x) {
        const words = ['the', 'gray', 'bat', 'flew', 'away']
        const pts = row(
          g,
          words.map((w, i) => (i === x - 1 ? '[MASK]' : w)),
          -46,
          (i) => (i === x - 1 ? orange : ice),
          39,
        )
        const q = pts[x - 1]
        const target = move(q, 0, 150 + 8 * Math.sin(tau * g.phase), -87)
        pad(g, target, words[x - 1], teal, 115)
        tag(g, target, 'Target', 61)
        g.line(move(q, 0, 20, -6), move(target, 0, -27, 6), orange, 4, 0.65)
      },
    },
    {
      tab: 'Read both ways',
      title: 'Let clues on either side reach the gap',
      note: 'The mask position makes a query. It can attend to “gray” on the left and “flew” on the right. The lines show available context. Training determines how much each clue matters.',
      draw(g) {
        const pts = row(
          g,
          ['the', 'gray', '[MASK]', 'flew', 'away'],
          -81,
          (i) => (i === 2 ? orange : i < 2 ? blue : teal),
          43,
        )
        for (const [i, p] of pts.entries())
          signal(g, move(p, 0, 22, -9), [0, 57, -36], i === 2 ? orange : i < 2 ? blue : teal)
        stack(g, [0, 96, -62], 5, 101, 70, 89, orange)
        tag(g, [0, 96, -62], 'Context at the gap', 72, 296)
      },
    },
    {
      tab: 'Full model',
      title: 'Use the encoder output at the hidden position',
      note: 'BERT Base, masked-word task. Token, position and segment embeddings add together. Twelve encoder layers mix context and apply a feed-forward network. The prediction head scores vocabulary words at the selected position.',
      draw(g) {
        const pts = row(
          g,
          ['the', 'gray', '[MASK]', 'flew', 'away'],
          -132,
          (i) => (i === 2 ? orange : ice),
          59,
        )
        pts.forEach((p, i) => {
          const q = move(p, 0, 137, -63)
          for (let k = 0; k < 3; k++)
            g.box(move(q, 0, (k - 1) * 25), [105, 17, 83], i === 2 ? orange : k === 1 ? cyan : blue)
          signal(g, move(p, 0, 19, -9), move(q, 0, -40, 10))
          if (i < 4) g.line(move(q, 53), move(q, 100), teal, 5)
        })
        signal(g, [0, 38, -16], [0, 93, -48], orange)
        pad(g, [0, 118, -54], 'bat?', teal, 143)
        tag(g, [-242, 91, -54], 'Encoder × 12', 0, 209)
        tag(g, [235, 118, -54], 'Word scores', 0, 211)
      },
    },
  ],
  recall: [
    [
      'Can “flew” influence an earlier mask?',
      'Yes, both directions are open',
      'No, only previous tokens count',
      'An encoder can combine information from either side.',
    ],
    [
      'What answer is used to train the hidden position?',
      'The original token',
      'Always the next token',
      'The masked-word task reconstructs a selected token.',
    ],
  ],
}
const gpt: Guide = {
  intro:
    'Your keyboard suggests a word after “see you”. During training it has the whole text. How do we stop it from peeking at the answer?',
  steps: [
    {
      tab: 'Situation',
      title: 'Which word would you type next?',
      note: 'The model ranks possible continuations. A suggestion only uses what you have typed so far. The choices here are examples.',
      draw(g) {
        message(g, [-212, 0, 0], ['when?', 'see you …'], teal)
        for (const [i, name] of ['soon', 'tomorrow', 'there'].entries()) {
          const p: Vec = [243, (1 - i) * 94, (i - 1) * 56]
          pad(g, p, name, i ? ice : teal, 189)
          arc(g, [-56, 6, 14], move(p, -97), 0, 18, i ? blue : teal, i ? 3 : 8)
        }
      },
    },
    {
      tab: 'Targets',
      title: 'Shift each answer one place ahead',
      note: 'The position reading “see” predicts “you”. The one reading “you” predicts “soon”. Training can score all these predictions together because the original message is already available.',
      draw(g) {
        const p = row(g, ['see', 'you', 'soon'], -86, () => blue, 52)
        const targets = row(g, ['you', 'soon', '!'], 85, () => teal, -52)
        p.forEach((q, i) => signal(g, move(q, 0, 24, -8), move(targets[i], 0, -25, 8)))
        tag(g, [-345, -86, 52], 'Input', 0, 112)
        tag(g, [-345, 85, -52], 'Target', 0, 112)
      },
    },
    {
      tab: 'Causal mask',
      title: 'Block every route to a future word',
      control: ['Position reading', 1, 4, 1, 2],
      note: (x) =>
        'Each row is a reader. Its raised tiles are the positions it can use. Row ' +
        x +
        ' reads “' +
        ['see', 'you', 'soon', '!'].slice(0, x).join(' ') +
        '”. The pale tiles are blocked before softmax.',
      view: [0.15, 0.74],
      draw(g, x) {
        deck(g, [0, -63, 0], 488, 364)
        const words = ['see', 'you', 'soon', '!']
        for (let i = 0; i < 4; i++) {
          const z = (i - 1.5) * 89
          g.label([-315, -40, z], words[i], g.ink, 26, 114)
          g.label([(i - 1.5) * 120, 36, -202], words[i], g.ink, 26, 115)
          for (let j = 0; j < 4; j++) {
            const h = j > i ? 4 : i === x - 1 ? 72 + 4 * Math.sin(tau * g.phase - j) : 27
            g.box(
              [(j - 1.5) * 120, -63 + h / 2, z],
              [113, h, 82],
              j > i ? ice : i === x - 1 ? teal : blue,
            )
          }
        }
      },
    },
    {
      tab: 'Full model',
      title: 'Add the chosen token and repeat',
      note: 'A decoder-only Transformer embeds the prefix with position information. Each block has masked self-attention and a feed-forward network with residuals and normalization. The final position gives next-token probabilities.',
      draw(g) {
        const xs = [-314, -153, 10, 171, 330]
        xs.forEach((x, i) => {
          pad(
            g,
            [x, 0, 0],
            ['See you', 'Embed', 'Masked', 'Feedforward', 'Scores'][i],
            i === 4 ? teal : blue,
            129,
          )
          if (i) signal(g, [xs[i - 1] + 66, 0, 0], [x - 66, 0, 0])
        })
        arc(g, [-69, 0, 0], [88, 0, 0], 64, -29, violet)
        arc(g, [92, 0, 0], [247, 0, 0], 64, -29, violet)
        tag(g, [91, 88, -44], 'Repeat blocks', 40, 230)
        track(
          g,
          [
            [330, -24, 0],
            [330, -111, 53],
            [-314, -111, 53],
            [-314, -26, 0],
          ],
          teal,
          6,
        )
        pad(g, [0, -111, 53], 'Append “soon”', teal, 195)
      },
    },
  ],
  recall: [
    [
      'At “you”, what is the training target in “see you soon”?',
      'soon',
      'you',
      'Each target is shifted one token forward.',
    ],
    [
      'Why does generation need another pass after “soon”?',
      'The chosen token changes the prefix',
      'The model retrains its weights',
      'The next prediction depends on the newly extended text.',
    ],
  ],
}
// Efficient generation
function cachePair(g: World, p: Vec, c: string) {
  for (const s of [-1, 1]) {
    g.box(move(p, s * 16), [28, 48, 49], s < 0 ? c : ice)
    for (let j = -1; j <= 1; j++) g.box(move(p, 16 * s, 13 * j, 26), [16, 5, 3], navy)
  }
}
const llama: Guide = {
  intro:
    'You ask a chatbot about your train after dozens of messages. It saves clues from earlier tokens so it can reply quickly. Can several readers share those saved clues?',
  steps: [
    {
      tab: 'Situation',
      title: 'A longer conversation fills the cache',
      control: ['Tokens saved', 1, 8, 1, 5],
      note: (x) =>
        'A cache stores earlier keys and values. Keys help match a question. Values carry the information back. Here one reader has saved ' +
        x +
        ' pairs in one layer.',
      draw(g, x) {
        message(g, [-212, 0, 0], ['train at 9', 'thanks', 'what time?'], teal)
        deck(g, [214, -69, 0], 316, 173)
        for (let i = 0; i < x; i++)
          cachePair(
            g,
            [
              106 + (i % 4) * 72,
              -44 + (i === x - 1 ? 5 * Math.sin(g.phase * tau) : 0),
              Math.floor(i / 4) * 79 - 42,
            ],
            blue,
          )
        arc(
          g,
          [-56, 14, 0],
          [106 + ((x - 1) % 4) * 72, -12, Math.floor((x - 1) / 4) * 79 - 42],
          107,
          -44,
        )
        tag(g, [211, 56, -71], x + ' saved pairs', 77, 246)
      },
    },
    {
      tab: 'Readers',
      title: 'Give every query head its own pair',
      note: 'A head is one reader inside attention. In ordinary multi-head attention, four readers require four saved key–value pairs per past token in this layer.',
      draw(g) {
        for (let i = 0; i < 4; i++) {
          const p: Vec = [(i - 1.5) * 164, 71, -62]
          cachePair(g, p, blue)
          const q = move(p, 0, -145, 122)
          g.ball(q, 31, teal)
          signal(g, move(q, 0, 26, -10), move(p, 0, -32, 10))
          tag(g, q, 'Head ' + (i + 1), -61)
        }
        tag(g, [0, 76, -62], '4 pairs for one token', 76, 319)
      },
    },
    {
      tab: 'Sharing',
      title: 'Let a group use one saved pair',
      control: ['Heads per group', 1, 4, 1, 3],
      note: (x) =>
        'Two groups still store just two pairs per token. ' +
        (x === 1
          ? 'With one reader per group this matches ordinary attention.'
          : 'With ' +
            2 * x +
            ' queries this saves ' +
            (2 * x - 2) +
            ' pairs. Each query can still prefer different tokens.'),
      draw(g, x) {
        for (const s of [-1, 1]) {
          const p: Vec = [s * 197, 76, -62]
          cachePair(g, p, s < 0 ? blue : teal)
          tag(g, p, 'One pair', 78)
          for (let j = 0; j < x; j++) {
            const q = move(p, (j - (x - 1) / 2) * 82, -149, 123)
            g.ball(q, 29, s < 0 ? blue : teal)
            signal(g, move(q, 0, 27, -10), move(p, 0, -32, 10), s < 0 ? blue : teal)
          }
          tag(g, move(p, 0, -149, 123), x === 1 ? '1 query' : x + ' queries', -69)
        }
      },
    },
    {
      tab: 'Full model',
      title: 'Where sharing fits in Llama 2',
      note: 'Llama 2 70B decoder, one repeated block shown. RMSNorm comes before attention and the SwiGLU feed-forward network. Rotary positions affect queries and keys. The cache holds keys and values for each group.',
      draw(g) {
        const xs = [-334, -177, 0, 172, 332]
        xs.forEach((x, i) => {
          pad(
            g,
            [x, -26, 15],
            ['Embed', 'Grouped', 'SwiGLU', 'Norm', 'Scores'][i],
            i === 1 ? teal : blue,
            114,
          )
          if (i) signal(g, [xs[i - 1] + 58, -26, 15], [x - 59, -26, 15])
        })
        cachePair(g, [-177, 97, -47], teal)
        signal(g, [-177, 68, -32], [-177, 0, 6], teal)
        tag(g, [-177, 97, -47], 'KV cache', 62)
        for (const x of [-177, 0]) arc(g, [x - 83, -26, 15], [x + 83, -26, 15], -65, 34, violet)
        tag(g, [-90, -91, 49], 'Residual paths', -52, 255)
        tag(g, [89, 68, -25], 'Repeat decoder block', 33, 296)
      },
    },
  ],
  recall: [
    [
      'Six query heads share two groups. How many pairs per token per layer?',
      'Two',
      'Six',
      'Each group stores one key and one value for that token.',
    ],
    [
      'Must two heads sharing keys read identical information?',
      'No, their queries can differ',
      'Yes, their scores must match',
      'The query also determines how strongly each key matches.',
    ],
  ],
}
function parcel(g: World, p: Vec, c: string) {
  g.box(p, [62, 51, 56], c)
  g.box(move(p, 0, 27), [15, 4, 56], white)
  g.box(move(p, 0, 0, 29), [15, 51, 3], white)
  g.box(move(p, 17, 7, 30), [13, 15, 3], navy)
}
const expertScores = [0.1, 0.6, 0.4, 0.9, 0.3, 0.2, 0.8, 0.5]
const rank = expertScores.map((_, i) => i).sort((i, j) => expertScores[j] - expertScores[i])
const moe: Guide = {
  intro:
    'A parcel depot has eight sorting stations. Sending each parcel through all eight would waste work. What if a dispatcher could pick just the stations it needs?',
  steps: [
    {
      tab: 'Situation',
      title: 'Route one parcel to a selected station',
      note: 'The dispatcher sends this parcel down the middle lane. A model can also route work, but it can send the same token to several experts and combine their answers.',
      view: [0.34, 0.54],
      draw(g) {
        deck(g, [0, -63, 0], 706, 321)
        for (let i = -1; i <= 1; i++) {
          const p: Vec = [262, -41, i * 106]
          g.box(p, [158, 35, 88], navy)
          for (let j = 0; j < 7; j++) g.box(move(p, (j - 3) * 21, 20), [14, 9, 83], i ? ice : teal)
          g.line([-104, -40, 0], move(p, -78), i ? ice : teal, 17)
        }
        g.box([-221, -42, 0], [250, 36, 97], blue)
        for (let j = 0; j < 11; j++) g.box([-326 + j * 21, -20, 0], [13, 11, 89], ice)
        parcel(g, [-309 + 620 * g.phase, 7, 0], orange)
        tag(g, [-220, 32, -56], 'Incoming', 69)
        tag(g, [223, 32, -80], 'Selected lane', 74, 215)
      },
    },
    {
      tab: 'Route',
      title: 'Choose the highest scores for one token',
      control: ['Experts selected', 1, 8, 1, 2],
      note: (x) =>
        'A small network called the router gives each expert a score. Here it selects ' +
        rank
          .slice(0, x)
          .map((i) => 'E' + (i + 1))
          .join(', ') +
        '. Only the selected networks process this token.',
      draw(g, x) {
        const p: Vec = [0, -115, 72]
        pad(g, p, 'Router', orange, 152)
        expertScores.forEach((v, i) => {
          const pick = rank.indexOf(i) < x
          const q: Vec = [(i - 3.5) * 100, 57, -49]
          if (pick) signal(g, move(p, 0, 22, -9), move(q, 0, -30, 7), teal)
          chip(g, q, 74, 66, pick ? teal : ice)
          tag(g, q, 'E' + (i + 1), 53, 79)
          tag(g, q, n(v), 97, 81)
        })
      },
    },
    {
      tab: 'Mix',
      title: 'Turn two expert answers into one result',
      control: ['Share for E4 (%)', 0, 100, 5, 55],
      note: (x) =>
        'The router normally sets these shares by normalizing selected scores. Override them here. E4 returns 2 and E7 returns 6, so the weighted sum is ' +
        n(0.02 * x + 0.06 * (100 - x)) +
        '.',
      draw(g, x) {
        for (const s of [-1, 1]) {
          const p: Vec = [-275, s * 79, -s * 45]
          const share = s === 1 ? x : 100 - x
          pad(g, p, s === 1 ? 'E4 · 2' : 'E7 · 6', s === 1 ? teal : blue, 146)
          signal(g, move(p, 76), [5, 0, 0], s === 1 ? teal : blue, share * 0.16)
          tag(g, [-99, s * 47, -s * 22], share + '%', s * 52)
        }
        pad(g, [40, 0, 0], '+', orange, 61)
        signal(g, [74, 0, 0], [220, 0, 0])
        pad(g, [285, 0, 0], n(0.02 * x + 0.06 * (100 - x)), blue, 121)
        tag(g, [285, 0, 0], 'Combined', -78)
      },
    },
    {
      tab: 'Full model',
      title: 'Replace a feed-forward layer with experts',
      note: 'Example sparse decoder block. After attention, the router selects two feed-forward networks. Both receive the same token vector. Their weighted sum joins the residual stream. Normalization is omitted here.',
      draw(g) {
        pad(g, [-322, 0, 0], 'Attention', blue, 125)
        signal(g, [-258, 0, 0], [-201, 0, 0])
        pad(g, [-143, 0, 0], 'Router', orange, 110)
        for (let i = 0; i < 8; i++) {
          const p: Vec = [
            12 + (i % 2) * 90,
            (1.5 - Math.floor(i / 2)) * 73,
            (Math.floor(i / 2) - 1.5) * 25,
          ]
          const on = i === 3 || i === 6
          chip(g, p, 68, 58, on ? teal : ice)
          if (on) {
            signal(g, [-86, 0, 0], move(p, -36), teal)
            signal(g, move(p, 36), [211, 0, 0], teal)
            tag(g, p, 'E' + (i + 1), 10, 68)
          }
        }
        pad(g, [267, 0, 0], 'Mix', teal, 102)
        signal(g, [320, 0, 0], [392, 0, 0])
        arc(g, [-227, 0, 0], [393, 0, 0], 151, -64, violet)
        g.ball([393, 0, 0], 14, violet)
        tag(g, [62, 156, -61], 'Skip path', 20)
      },
    },
  ],
  recall: [
    [
      'With eight experts and two selected, how many expert networks run on this token?',
      'Two',
      'Eight',
      'The router scores every option but dispatches only to the chosen networks.',
    ],
    [
      'Can a single expert be overloaded?',
      'Yes, many tokens can choose it',
      'No, every route is balanced',
      'The top scores may favor the same network repeatedly.',
    ],
  ],
}
export const sequenceGuides: Record<string, Guide> = {
  rnn,
  lstm,
  wavenet,
  mamba,
  word2vec,
  transformer,
  bert,
  gpt,
  llama,
  moe,
}
