import type { Guide } from './guideSpec'
import { augmentedWing, clipDirections, otherScenes } from './modelSceneOther'
import {
  type World,
  type Vec,
  move,
  arc,
  track,
  mix,
  navy,
  white,
  ice,
  blue,
  teal,
  orange,
  deck,
  cylinder,
  ring,
  stack,
  chip,
  wing,
  grid,
  butterfly,
  n,
} from './modelSceneKit'
import { vision } from './guideAppliedVision'
import { synthesis } from './guideAppliedSynthesis'

function sensor(g: World, p: Vec, h: number, c: string) {
  cylinder(g, move(p, 0, -10), 39, 12, navy)
  cylinder(g, p, 30, 125, ice, 0.11)
  cylinder(g, p, 29, 125 * h, c)
  ring(g, move(p, 0, 125 * h), 30, white, 3)
  ring(g, move(p, 0, 125), 31, blue, 3)
  for (let i = 0; i <= 5; i++) g.line(move(p, 29, i * 25), move(p, 39, i * 25), g.ink, 2)
  g.label(move(p, 0, 157), n(h * 100) + '%', g.ink, 23)
}
function stations(g: World, third: number, after = false) {
  const points: Vec[] = [
    [-245, -80, 91],
    [0, -80, -149],
    [245, -80, 91],
  ]
  points.forEach((p, i) => {
    const b = points[(i + 1) % 3]
    const start = mix(p, b, 0.15),
      end = mix(p, b, 0.85)
    for (const s of [-1, 1]) g.line(move(start, 0, 0, s * 8), move(end, 0, 0, s * 8), navy, 4)
    for (let j = 0; j <= 14; j++) {
      const q = mix(start, end, j / 14)
      g.line(move(q, 0, 0, -13), move(q, 0, 0, 13), ice, 6)
    }
    const train = move(mix(start, end, (g.phase + i / 3) % 1), 0, 14)
    g.box(train, [44, 24, 25], blue)
    g.box(move(train, 0, 3, 13), [31, 8, 4], white)
    deck(g, p, 103, 98)
    sensor(g, p, after ? (0.4 + third) / 3 : [0.1, 0.3, third][i], after ? teal : blue)
    g.label(move(p, 0, -56, 23), 'Station ' + ['A', 'B', 'C'][i])
  })
}
function graphLayers(g: World, attention: boolean) {
  const names = attention
    ? ['Sensors', 'Learn scores', 'Mix neighbors', 'Prediction']
    : ['Stations', 'Graph layer 1', 'Graph layer 2', 'Class scores']
  names.forEach((text, k) => {
    const x = (k - 1.5) * 204
    const ps: Vec[] = [
      [x + 5, 96, -30],
      [x - 48, -21, 40],
      [x + 41, -67, -30],
    ]
    for (let i = 0; i < 3; i++) {
      const p = ps[i],
        q = ps[(i + 1) % 3]
      const width = attention && k > 0 ? [2, 8, 5][i] : 4
      if (k < 3) track(g, [p, q], i === 0 ? teal : blue, width, i / 3)
      g.ball(p, k === 0 ? 15 + 6 * i : 21, k === 3 ? [orange, blue, teal][i] : [blue, teal, blue][i])
      if (k === 3) {
        for (let j = 0; j < 3; j++)
          g.box(move(p, 28 + j * 12, 0), [10, i === j ? 46 : 18, 14], i === j ? teal : ice)
      }
    }
    if (k) g.arrow([x - 132, 15, 0], [x - 74, 15, 0], blue, 4)
    g.label([x, -151, 0], text, g.ink, 22, 187)
  })
}
function receive(g: World, weight: number, mode: 'start' | 'score') {
  const a: Vec = [-270, -63, 0],
    b: Vec = [270, -63, 0],
    out: Vec = [0, -63, 25]
  sensor(g, a, 0.9, blue)
  sensor(g, b, 0.1, teal)
  for (const [p, w, c] of [
    [a, weight, blue],
    [b, 1 - weight, teal],
  ] as [Vec, number, string][]) {
    const q = move(p, p[0] > 0 ? -42 : 42, 78)
    const dest = move(out, p[0] > 0 ? 45 : -45, 19)
    arc(g, q, dest, 65, 0, c, 2 + 9 * w)
    if (mode !== 'start')
      g.label(move(mix(q, dest, 0.5), 0, 100), Math.round(w * 100) + '% share', g.ink, 20, 148)
  }
  chip(g, out, 105, 91, orange)
  g.label(move(a, 0, -73), 'Upstream')
  g.label(move(b, 0, -73), 'Tributary')
  g.label(move(out, 0, -73), 'Junction')
}

function pair(g: World) {
  butterfly(g, [-236, 0, 0], 237, 22)
  for (const s of [-1, 1]) {
    const p: Vec = [193, 0, s * 110]
    arc(g, [-100, 18, 0], move(p, -98), 51, 0, s < 0 ? blue : teal)
    grid(g, p, 16, 167, (i, j) => {
      const sample = s === 1 ? augmentedWing : wing
      return [7, sample((i - 7.5) / 12 + s * 0.24, (j - 7.5) / 11)]
    })
    g.label(move(p, 150), s < 0 ? 'View A' : 'View B')
  }
  g.label([-236, 0, 164], 'Original')
}
function doubleEncoder(g: World, text: boolean) {
  for (const s of [1, -1]) {
    const c = s === 1 ? blue : teal
    const a: Vec = [-321, 87 * s, 0],
      b: Vec = [-124, 87 * s, 0],
      out: Vec = [75, 87 * s, 0]
    if (text && s === -1) {
      chip(g, a, 127, 55, teal)
      g.label(move(a, 0, -64), '“Butterfly”')
    } else if (text) butterfly(g, a, 116, 16)
    else {
      const sample = s === 1 ? augmentedWing : wing
      grid(g, a, 14, 116, (i, j) => [7, sample((i - 6.5) / 10 + s * 0.24, (j - 6.5) / 10)])
    }
    stack(g, b, 4, 65, 77, 69, text ? c : blue)
    for (let i = 0; i < 5; i++) g.box(move(out, 17 * i - 34), [15, 27 + 22 * Math.cos(i + s / 4), 31], c)
    track(g, [move(a, 65), b, out, [284, 0, 0]], c, 4)
    g.label(
      move(b, 0, 76 * s),
      text ? (s === 1 ? 'Image encoder' : 'Text encoder') : 'Shared encoder',
      g.ink,
      20,
      186,
    )
    g.label(move(out, 0, 76 * s), text ? 'Unit vector' : 'Projection', g.ink, 20, 150)
  }
  grid(g, [286, 0, 0], 4, 132, (i, j) => {
    const pair = text ? i === j : Math.abs(i - j) === 1 && Math.floor(i / 2) === Math.floor(j / 2)
    return pair ? [47, teal] : [8, !text && i === j ? navy : ice]
  })
  g.label([286, -107, 0], 'Compare pairs')
}
export const appliedGuides: Record<string, Guide> = {
  ...vision,
  ...synthesis,
  gcn: {
    intro:
      'A transit team wants to spot crowded stops. A quiet station could soon get busy if trains arrive from packed neighbors.',
    steps: [
      {
        tab: 'Situation',
        title: 'Follow the train lines',
        note: 'Each gauge shows how full a station is. A station becomes a node in a graph. Each direct connection is an edge along which information can travel.',
        view: [0.05, 0.49],
        draw(g) {
          stations(g, 0.8)
        },
      },
      {
        tab: 'Gather',
        title: 'Let A read its two neighbors',
        note: (x) =>
          'Count A itself too. In this triangle each station receives the same three readings. Their average is (10 + 30 + ' +
          x +
          ') ÷ 3 = ' +
          n((40 + x) / 3) +
          '%.',
        control: ['Station C fullness (%)', 5, 100, 5, 80],
        view: [0.06, 0.35],
        draw(g, x) {
          for (let i = 0; i < 3; i++) {
            const p: Vec = [-302 + i * 165, -75, 0]
            sensor(g, p, [0.1, 0.3, x / 100][i], blue)
            arc(g, move(p, 0, 55), [250, -21, 0], 133 - i * 38, -80, teal, 4, i / 3)
            g.label(move(p, 0, -57), ['A', 'B', 'C'][i])
          }
          sensor(g, [271, -75, 0], (40 + x) / 300, teal)
          g.label([271, -132, 0], 'New A')
        },
      },
      {
        tab: 'Update',
        title: 'What happened to the differences?',
        note: (_, values) =>
          'With 10%, 30% and ' +
          values[1] +
          '%, each station gets ' +
          n((40 + values[1]) / 3) +
          '%. This example uses a multiplier of one. The updated features are identical even though the actual crowds differ.',
        view: [0.05, 0.49],
        draw(g, _, values) {
          stations(g, values[1] / 100, true)
        },
      },
      {
        tab: 'Full model',
        title: 'Repeat the same rule across the graph',
        note: 'A two-layer GCN scales messages using connection counts, applies shared learned weights and mixes neighbors including self. A nonlinear step separates the layers. The final scores can classify each station.',
        draw(g) {
          graphLayers(g, false)
        },
      },
    ],
    recall: [
      [
        'What lets two stations exchange messages directly?',
        'An edge connects them',
        'Their readings are similar',
        'Edges decide which messages can pass in one layer.',
      ],
      [
        'Why did the stations become identical?',
        'They mixed the same inputs with equal weights',
        'Every graph always does this',
        'Different neighborhoods can preserve different information.',
      ],
    ],
  },
  gat: {
    intro:
      'Two river sensors report very different water levels. How much should a flood warning system listen to each one?',
    steps: [
      {
        tab: 'Situation',
        title: 'Two readings reach the junction',
        note: 'One sensor reads 90% of its range, the other 10%. An equal average gives 50%. Graph attention lets the model learn a different mix.',
        draw(g) {
          receive(g, 0.5, 'start')
        },
      },
      {
        tab: 'Score',
        title: 'Turn connection scores into shares',
        note: 'A learned rule scores each neighbor together with the receiving node. Softmax converts those scores into shares adding up to 100%. Thicker lines carry more influence.',
        draw(g) {
          receive(g, 0.75, 'score')
        },
      },
      {
        tab: 'Combine',
        title: 'Follow the stronger message',
        note: (x) =>
          'The two readings are 0.9 and 0.1. Equal shares give 0.5. Give the upstream sensor ' +
          x +
          '% of the weight to get ' +
          n(0.1 + 0.008 * x) +
          '. The junction receives both contributions and adds them.',
        control: ['Upstream share (%)', 5, 95, 5, 75],
        view: [0.04, 0.38],
        draw(g, x) {
          otherScenes.gat(g, x / 100, 0.5, 0.1 + 0.008 * x)
        },
      },
      {
        tab: 'Full model',
        title: 'Learn one mix per receiving node',
        note: 'One attention head transforms features, scores connected pairs and sums the weighted messages. Multiple heads can learn different mixes. Later layers turn the combined features into predictions.',
        draw(g) {
          graphLayers(g, true)
        },
      },
    ],
    recall: [
      [
        'If one of two shares rises, what happens to the other?',
        'It falls',
        'It stays fixed',
        'Their sum must stay at 100%.',
      ],
      [
        'Does a thicker connection prove a sensor is accurate?',
        'No, it shows learned influence',
        'Yes, it guarantees reliability',
        'Check reliability on new data and test what happens if that reading is wrong.',
      ],
    ],
  },
  simclr: {
    intro:
      'You have thousands of unlabeled wildlife photos. Could a model learn useful features just by matching different crops of the same picture?',
    steps: [
      {
        tab: 'Situation',
        title: 'Find the two views that belong together',
        note: 'A crop changes the framing. Color changes the appearance. We know these two views match because we made both from the same original.',
        view: [0.16, 0.94],
        draw: pair,
      },
      {
        tab: 'Compare',
        title: 'Give one view a matching task',
        note: (x) =>
          'Pick one view as the anchor. Of ' +
          2 * x +
          ' views, skip the anchor itself. That leaves one partner and ' +
          (2 * x - 2) +
          ' views from other photos.',
        control: ['Original photos', 2, 8, 1, 4],
        view: [0.14, 0.53],
        draw(g, count) {
          otherScenes.simclr(g, count, 1, 2 * count - 2)
        },
      },
      {
        tab: 'Learn',
        title: 'Make the partner easier to find',
        note: 'The model learns to give the partner a higher similarity than competing views. These arrows illustrate how the two directions can draw closer during training.',
        draw(g) {
          const p: Vec = [-84, -85, 12],
            t = 0.5 + 0.5 * Math.sin(g.time * 1.8)
          const a: Vec = [-84, 135, 12],
            b: Vec = [-84 - 220 * Math.sin(0.3 + t), -85 + 220 * Math.cos(0.3 + t), 12],
            c: Vec = [136, -85, 12]
          g.arrow(p, a, blue, 7)
          g.arrow(p, b, teal, 7)
          g.arrow(p, c, orange, 7)
          g.label(move(a, 0, 40), 'Anchor')
          g.label(move(b, -64, 10), 'Partner')
          g.label(move(c, 89), 'Other view')
          ring(g, p, 48, ice)
        },
      },
      {
        tab: 'Full model',
        title: 'Train on pairs, keep the encoder',
        note: 'Both views use the same encoder and projection network. Compare directions across the batch. Here four views form two pairs. Raised tiles mark partners, dark tiles exclude self-matches. Keep the encoder for new tasks.',
        draw(g) {
          doubleEncoder(g, false)
        },
      },
    ],
    recall: [
      [
        'What makes two views partners?',
        'They came from the same photo',
        'They have the same label',
        'The original photo supplies the pairing without labels.',
      ],
      [
        'Can two butterfly photos compete?',
        'Yes, if the originals differ',
        'No, the category always wins',
        'Standard SimCLR uses other originals as negatives, even within one category.',
      ],
    ],
  },
  clip: {
    intro:
      'You type “butterfly” in a photo search. How can words find a picture even if nobody tagged that photo?',
    steps: [
      {
        tab: 'Situation',
        title: 'Which caption fits the picture?',
        note: 'An image encoder reads the pixels. A text encoder reads each description. Both produce lists of numbers that can be compared in the same space.',
        view: [0.13, 0.82],
        draw(g) {
          butterfly(g, [-192, 0, 0], 263, 24)
          for (const s of [-1, 1]) {
            const p: Vec = [208, 0, s * 98]
            chip(g, p, 204, 87, s === -1 ? teal : orange)
            arc(g, [-48, 19, 0], move(p, -109, 7), 43, 0, s === -1 ? teal : orange)
            g.label(move(p, 0, 37), s === -1 ? '“A butterfly”' : '“A leaf”')
          }
        },
      },
      {
        tab: 'Directions',
        title: 'Smaller angle, stronger match',
        note: (x) =>
          'All arrows reach the same sphere. Follow each caption down to the image axis. The butterfly similarity is ' +
          n(x) +
          ' and the leaf stays at 0.3. ' +
          (Math.abs(x - 0.3) < 0.001 ? 'They tie.' : x > 0.3 ? 'Butterfly wins.' : 'Leaf wins.'),
        control: ['Butterfly similarity', -0.8, 0.95, 0.05, 0.8],
        view: [0.18, 0.31],
        draw(g, x) {
          clipDirections(g, x)
        },
      },
      {
        tab: 'Rank',
        title: 'Compare just these two captions',
        note: (scale, values) =>
          'Multiply ' +
          n(values[1]) +
          ' and 0.3 by ' +
          scale +
          ', then use softmax to turn them into shares. The butterfly receives ' +
          n(100 / (1 + Math.exp(scale * (0.3 - values[1])))) +
          '% of the two choices. Larger scales sharpen any lead.',
        control: ['Score multiplier', 1, 8, 1, 5],
        draw(g, scale, values) {
          const p = 1 / (1 + Math.exp(scale * (0.3 - values[1])))
          butterfly(g, [-247, 0, 0], 187, 20)
          for (let i = 0; i < 2; i++) {
            const q: Vec = [25 + i * 219, -69, 0]
            sensor(g, q, i === 0 ? p : 1 - p, i === 0 ? teal : orange)
            g.label(move(q, 0, -65), i === 0 ? 'Butterfly' : 'Leaf')
            arc(g, [-140, 10, 0], move(q, 0, 35), 65 + i * 74, -33, i === 0 ? teal : orange)
          }
        },
      },
      {
        tab: 'Full model',
        title: 'Learn from image and caption pairs',
        note: 'During training, compare every image with every caption in a batch. Reward the paired entries in both directions. The raised diagonal shows the intended matches. At search time, rank photos by similarity.',
        view: [0.17, 0.4],
        draw(g) {
          doubleEncoder(g, true)
        },
      },
    ],
    recall: [
      [
        'Why can a sentence match a picture?',
        'Their encoders learn a shared space',
        'The pixels contain the caption',
        'Training rewards agreement between paired pictures and text.',
      ],
      [
        'What if we add “a moth” as a third caption?',
        'The butterfly share can fall',
        'The butterfly similarity must drop',
        'The original similarity is unchanged, but another caption now competes for weight.',
      ],
    ],
  },
}
