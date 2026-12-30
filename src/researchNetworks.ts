import type { ResearchLesson } from './researchSpec'
import type { Vec, World } from './world'

const blue = '#185eff',
  aqua = '#0dccd6',
  red = '#f35352',
  amber = '#ffac1a'
const navy = '#102951',
  paper = '#deedff'
const fmt = (v: number) => String(Number(v.toFixed(4)))
const score = (star: number, mark: number) => 1 - (1 - (3 * star + mark) / 4) ** 2
const faceView: [number, number] = [0.2, 0.32]
const starSprite = [
  '..............MM',
  '.......A......MM',
  '......AAA.......',
  '......AAA.......',
  '.....AAAAA......',
  '.AAAAAAAAAAAAA..',
  '..AAAAAAAAAAA...',
  '...AAAAAAAAA....',
  '....AAAAAAA.....',
  '...AAAAAAAAA....',
  '...AAA...AAA....',
  '..AA.......AA...',
  '................',
]
// Two equal-brightness pixel groups. The raised surfaces encode brightness.
// The background and frame stay fixed throughout the attribution path.
function poster(g: World, center: Vec, width: number, star: number, mark: number) {
  const [x, y, z] = center
  const u = width / 17
  g.box([x, y, z - u * 0.48], [width, 14 * u, u * 0.78], navy)
  for (const [j, row] of starSprite.entries()) {
    for (let i = 0; i < row.length; i++) {
      const kind = row[i]
      if (kind === '.') continue
      const intensity = kind === 'A' ? star : mark
      const h = u * (0.15 + 1.9 * intensity)
      const color = kind === 'A' ? [255, 177, 18] : [30, 208, 249]
      const fill =
        '#' +
        color
          .map((chan, k) =>
            Math.round([12, 31, 60][k] * (1 - intensity) + chan * intensity)
              .toString(16)
              .padStart(2, '0'),
          )
          .join('')
      g.box([x + (i - 7.5) * u, y + (6 - j) * u, z + h / 2], [u * 0.96, u * 0.96, h], fill)
    }
  }
}
function comparison(g: World, mark: number) {
  const lift = 8 * Math.sin(g.phase * Math.PI * 2)
  poster(g, [-215, 0, 0], 310, 1, 1)
  poster(g, [215, lift, 0], 310, 1, mark)
  g.arrow([-32, 0, 0], [32, 0, 0], blue, 5)
  g.label([-215, 161, 0], 'Original', g.ink, 24)
  g.label([215, 161, 0], 'Edited corner', g.ink, 24, 295)
  g.label([-215, -162, 0], 'Score 1', g.ink, 25)
  g.label([215, -162, 0], 'Score ' + fmt(score(1, mark)), g.ink, 25, 280)
}
function response(g: World, x: number) {
  poster(g, [-246, 0, 0], 274, x, x)
  g.label([-246, -151, 0], 'Brightness ' + fmt(x), g.ink, 23, 300)
  const point = (u: number): Vec => [15 + 335 * u, -115 + 237 * score(u, u), 0]
  g.arrow([15, -115, 0], [396, -115, 0], g.ink, 2)
  g.arrow([15, -115, 0], [15, 170, 0], g.ink, 2)
  for (let j = 0; j < 40; j++) {
    const a = point(j / 40),
      b = point((j + 1) / 40)
    g.face([a, b, [b[0], b[1], -32], [a[0], a[1], -32]], aqua, 0.65)
    g.line(a, b, blue, 6)
  }
  const [px, py] = point(x)
  const slope = 2 * (1 - x)
  const tangent = (v: number): Vec => [px + v * 63, py + (v * 63 * slope * 237) / 335, 6]
  g.line(tangent(-1), tangent(1), amber, 7)
  g.ball(tangent(Math.sin(2 * Math.PI * g.phase)), 8, amber)
  g.ball([px, py, 6], 10, blue)
  g.label([215, -159, 0], 'Brightness →', g.ink, 22, 275)
  g.label([193, 172, 0], 'Slope ' + fmt(slope), g.ink, 24, 250)
  g.label([-246, 156, 0], 'Score ' + fmt(score(x, x)), g.ink, 24, 260)
}
function path(g: World, x: number) {
  for (let i = 0; i < 5; i++) {
    const u = i / 4
    const pos: Vec = [(i - 2) * 165, (i - 2) * 21, 0]
    poster(g, pos, 150, u, u)
    g.label([pos[0], pos[1] + 104, 0], fmt(u), g.ink, 23, 140)
    g.label([pos[0], pos[1] - 103, 0], fmt(2 * (1 - u)), g.ink, 23, 140)
  }
  const center: Vec = [(x - 2) * 165, (x - 2) * 21, 0]
  const delta = 9 * Math.sin(2 * Math.PI * g.phase)
  g.box([center[0], center[1], -13], [161, 134, 9], blue)
  g.line([center[0] - 75, center[1] - 71, 0], [center[0] + 75, center[1] - 71, 0], blue, 5 + delta / 4)
  g.box([center[0], center[1] - 71, 0], [150 + delta, 7, 5], blue)
  g.heading('Brightness along the path', g.ink, 23, false)
  g.heading('Slope at each image', g.ink, 23, true)
}
function attribution(g: World, b: number) {
  const factor = 1 - b / 4,
    gold = 0.75 * factor,
    cyan = 0.25 * (1 - b) * factor
  const lift = 6 * Math.sin(2 * Math.PI * g.phase)
  poster(g, [-260, 0, 0], 228, 0, b)
  poster(g, [36, lift, 0], 228, gold / 0.75, 0)
  poster(g, [299, -lift, 0], 228, 0, 4 * cyan)
  g.label([-260, 147, 0], 'Reference', g.ink, 23, 232)
  g.label([36, 147, 0], 'Star', g.ink, 23)
  g.label([299, 147, 0], 'Corner', g.ink, 23)
  g.label([-260, -144, 0], fmt(score(0, b)), g.ink, 24)
  g.label([36, -144, 0], '+' + fmt(gold), g.ink, 24)
  g.label([299, -144, 0], '+' + fmt(cyan), g.ink, 24)
  g.heading('Starting score  +  two contributions  =  1', g.ink, 22, true)
}

const attributionLesson: ResearchLesson = {
  id: 'integrated-gradients',
  after: 'convolution',
  title: 'Which pixels changed the prediction?',
  subtitle: 'Trace a star detector’s score back to the picture and a tiny corner stamp.',
  terms: [
    'Integrated gradients',
    'Feature attribution',
    'Saliency',
    'Saturation',
    'Baseline',
    'Completeness',
  ],
  guide: {
    intro:
      'An arcade app awards a point when a photo contains a gold star. Every winning photo also has a blue stamp. Did that stamp help the model say yes?',
    steps: [
      {
        tab: 'Situation',
        title: 'Keep the star. Fade just the stamp.',
        view: faceView,
        control: ['Stamp brightness', 0, 1, 0.1, 0],
        note: (b) =>
          'The score drops by ' +
          fmt(1 - score(1, b)) +
          '. ' +
          (b === 1
            ? 'Slide toward zero to hide the stamp.'
            : 'The star stayed the same. The score moved, so this detector uses the stamp.'),
        draw: comparison,
      },
      {
        tab: 'Slope',
        title: 'Why can a gradient miss a clue?',
        view: faceView,
        control: ['Whole image brightness', 0, 1, 0.05, 1],
        note: (x) =>
          x === 1
            ? 'At full brightness the orange line is flat. Both local gradients are zero. Move back to 0.5 to find a steeper part of the curve.'
            : 'The orange line measures how quickly the score changes here. A small nudge now has an effect. This detector saturates as its score approaches 1.',
        draw: response,
      },
      {
        tab: 'Path',
        title: 'Measure the slope all the way from dark to bright',
        view: [0.12, 0.23],
        control: ['Snapshot', 0, 4, 1, 2],
        note: (i) =>
          'At brightness ' +
          fmt(i / 4) +
          ' the slope is ' +
          fmt(2 - i / 2) +
          '. Each image brightens both groups together. The integrated gradients method averages each group’s own slope over the whole path.',
        draw: path,
      },
      {
        tab: 'Credit',
        title: 'Change the starting image. Keep the final score.',
        view: [0.12, 0.25],
        control: ['Stamp in reference', 0, 1, 0.1, 0],
        note: (b) =>
          b === 0
            ? 'From a blank image the star earns 0.75 and the stamp earns 0.25. Slide to 1 to begin with the stamp already visible.'
            : b === 1
              ? 'The stamp starts and ends at full brightness, so it gets zero credit. The star explains the remaining gain of 0.5625. The starting picture defines the question.'
              : 'The reference already scores ' +
                fmt(score(0, b)) +
                '. The two credits together explain the remaining ' +
                fmt(1 - score(0, b)) +
                ' of the score.',
        draw: attribution,
      },
    ],
    recall: [
      [
        'Can the score depend on the stamp when its local slope is zero?',
        'Yes, try a larger change',
        'No, the stamp is irrelevant',
        'The response flattens near full brightness. Removing the stamp still changes the score.',
      ],
      [
        'What must the credits add up to?',
        'Final score minus starting score',
        'Always the full final score',
        'The reference can already have a nonzero score. The integral accounts for the change along the path.',
      ],
    ],
  },
  review: ['Slope', 'Credit'],
  math: {
    title: 'Why did removing the stamp cost only 0.0625?',
    explanation:
      'This hand-built detector reads two numbers, the average star brightness x and stamp brightness y. Mix them as s = (3x + y)/4 and score F = 1 − (1 − s)². For a blank reference, x and y both equal t along the path. The stamp slope is (1 − t)/2. Its average from 0 to 1 is 0.25.',
    formula: 'Credit for pixel i = (finalᵢ − startᵢ) × average ∂F/∂pixelᵢ along the straight path',
    takeaway:
      'Removing only the stamp holds the star bright, giving 1 − F(1, 0) = 0.0625. Brightening both together asks a different question. By the chain rule, the sum of all path contributions equals the score change. This check is called completeness.',
  },
  experiment:
    'Estimate the integral at the midpoint of each interval. Try a half-bright stamp at the start. Replace the midpoint with the right endpoint and see how the error changes with the number of steps.',
  python: `def score(x, y):
    return 1 - (1 - (3*x + y)/4)**2

for b in [0, 1]:
    star = stamp = 0.0
    steps = 8
    for j in range(steps):
        t = (j + 0.5) / steps
        x, y = t, b + t*(1-b)
        slope = 2*(1 - (3*x + y)/4)
        star += 0.75*slope / steps
        stamp += (1-b)*0.25*slope / steps
    change = score(1, 1) - score(0, b)
    print("Credits", star, stamp, "gap", abs(star+stamp-change))
print("Remove stamp", score(1, 1) - score(1, 0))`,
  output: 'Credits 0.75 0.25 gap 0.0\nCredits 0.5625 0.0 gap 0.0\nRemove stamp 0.0625',
  check: [
    'Two explanations both pass completeness. One gives the stamp zero credit. Can both be valid?',
    'Yes, they may use different references',
    'No, completeness forces one unique split',
    'A reference that already includes the stamp can give it zero credit. Check which comparison each explanation makes.',
  ],
  research: {
    question: 'Does a heatmap reveal a learned shortcut or simply reproduce image edges?',
    method:
      'Train a small classifier with stamps correlated with the label. On paired held-out images add or remove the same stamp. Record changes in a fixed class score. Compare signed stamp attribution across several reference images, then repeat after randomizing the trained layers. Report results across seeds.',
    limitation:
      'An edited picture may look unfamiliar to the model. Use matched control edits elsewhere and inspect the references. A tiny completeness error checks the arithmetic but cannot establish that the explanation is causal.',
    papers: [
      [
        'Sundararajan, Taly & Yan · Axiomatic Attribution for Deep Networks',
        'https://proceedings.mlr.press/v70/sundararajan17a.html',
      ],
      ['Adebayo et al. · Sanity Checks for Saliency Maps', 'https://arxiv.org/abs/1810.03292'],
    ],
  },
}

// The numeral and its copied predecessor occupy different slots. Moving the
// key in a later scene leaves the original token and its value untouched.
function badge(g: World, p: Vec, isRed: boolean, scale = 1) {
  const [x, y, z] = p
  if (isRed) {
    for (let i = 0; i < 16; i++) {
      const edge = (j: number): Vec => [
        x + 31 * scale * Math.cos((j * Math.PI) / 8),
        y + 31 * scale * Math.sin((j * Math.PI) / 8),
        z,
      ]
      g.face([p, edge(i), edge(i + 1)], red, 1, red, 0.7)
    }
  } else g.box(p, [57 * scale, 57 * scale, 8], blue)
}
function tile(g: World, p: Vec, token: string) {
  const [x, y, z] = p,
    symbol = token === 'red' || token === 'blue'
  g.box([x, y, z - 6], [113, 114, 23], navy)
  g.box([x, y, z + 7], [105, 106, 8], symbol ? paper : '#183e77')
  if (symbol) badge(g, [x, y, z + 17], token === 'red')
  else if (token === '?') g.label([x, y, z + 17], '?', paper, 45, 78)
  else {
    for (const k of [-1, 0, 1]) g.box([x, y + 32 * k, z + 26], [40, 8, 6], aqua)
    for (const dx of token === '3' ? [1] : [-1, 1])
      for (const dy of [-1, 1]) g.box([x + dx * 21, y + dy * 16, z + 26], [8, 27, 6], aqua)
  }
}
function codebook(g: World, copy: boolean) {
  const tokens = ['red', '3', 'blue', '8', 'red', '?']
  const row = copy ? -44 : 0
  for (let i = 0; i < tokens.length; i++) {
    const x = (i - 2.5) * 143
    const bump = copy ? 0 : 13 * Math.max(0, Math.cos(2 * Math.PI * (g.phase - i / 6)))
    tile(g, [x, row + bump, 0], tokens[i])
    if (copy && (i === 1 || i === 3)) {
      const u = g.phase
      const x0 = x - 143
      g.arrow([x0, row + 73, 0], [x - 38, 96, 0], blue, 3)
      g.box([x, 97, 0], [96, 71, 16], paper)
      badge(g, [x, 97, 12], i === 1, 0.75)
      badge(g, [x0 + u * 143, row + 68 + 73 * u + 39 * Math.sin(u * Math.PI), 24], i === 1, 0.46)
    }
  }
  if (copy) {
    g.heading('Copied label above each number', g.ink, 23, false)
    g.heading('Original tokens below', g.ink, 23, true)
  } else {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 286
      g.line([x - 114, -82, 0], [x + 114, -82, 0], i === 2 ? blue : aqua, 4)
      g.label([x, -127, 0], ['Example 1', 'Example 2', 'Next?'][i], g.ink, 24, 236)
    }
  }
}
const share = (gap: number) => 1 / (1 + Math.exp(-gap))
const pct = (p: number) => fmt(Math.round(1000 * p) / 10) + '%'
function route(g: World, gain: number, patch: number) {
  const left = share(gain * (patch === 0 ? 1 : patch === 1 ? 0 : -1))
  tile(g, [0, 88, 0], 'red')
  g.label([0, 174, 0], 'Query', g.ink, 23)
  g.box([0, -100, 0], [169, 62, 21], navy)
  g.box([-75 + 75 * left, -99, 15], [150 * left, 35, 8], blue)
  g.box([75 * left, -99, 15], [150 * (1 - left), 35, 8], amber)
  g.label([0, -170, 0], left === 0.5 ? 'Tie' : left > 0.5 ? 'Favors 3' : 'Favors 8', g.ink, 23)
  for (const d of [-1, 1]) {
    const x = d * 288,
      value = d === -1 ? '3' : '8'
    const isRed = d === -1 ? patch !== 2 : patch !== 0
    const fraction = d === -1 ? left : 1 - left
    const color = d === -1 ? blue : amber
    tile(g, [x, -41, 0], value)
    g.box([x, 89, 0], [108, 80, 14], paper)
    badge(g, [x, 89, 12], isRed, 0.85)
    g.label([x, 167, 0], isRed ? 'Red key' : 'Blue key', g.ink, 22)
    g.line([d * 70, 90, 0], [d * 218, 90, 0], isRed ? red : '#92aaca', isRed ? 5 : 2)
    g.label([x, -150, 0], value + ' gets ' + pct(fraction), g.ink, 23, 246)
    const path = (u: number): Vec => [d * (226 - 135 * u), -40 - 60 * u, 15 + 41 * Math.sin(Math.PI * u)]
    for (let i = 0; i < 14; i++) g.line(path(i / 14), path((i + 1) / 14), color, 2 + 12 * fraction)
    const [cx, cy, cz] = path(g.phase)
    g.box([cx, cy, cz], [6 + 21 * fraction, 6 + 21 * fraction, 9], color)
  }
}
const inductionLesson: ResearchLesson = {
  id: 'induction-heads',
  after: 'transformers',
  title: 'Induction heads and in-context learning',
  subtitle:
    'Follow a two-head circuit that copies the answer from a prompt, then change one internal signal.',
  terms: [
    'Induction head',
    'In-context learning',
    'Previous-token head',
    'Key composition',
    'Activation patching',
    'Mechanistic interpretability',
    'Attention',
  ],
  guide: {
    intro:
      'Your game changes its color codes every round. Today red means 3 and blue means 8. A language model sees the two examples, then red again. How could it answer without retraining?',
    steps: [
      {
        tab: 'Situation',
        title: 'Where did the answer appear before?',
        view: [0.08, 0.25],
        height: 370,
        note: 'Each tile is one token. The last red token needs the number after the earlier red. The question mark is the empty output slot. We’ll build a tiny circuit with two attention heads in different layers.',
        draw: (g) => codebook(g, false),
      },
      {
        tab: 'Label',
        title: 'Head one remembers the previous token',
        view: [0.08, 0.23],
        height: 400,
        note: 'At each number, the first head reads one position to its left. It writes a copy of that color beside the number in the model’s working memory. Every read looks backward, so no future token leaks in.',
        draw: (g) => codebook(g, true),
      },
      {
        tab: 'Match',
        title: 'The induction head looks up red and copies its number',
        view: [0.09, 0.19],
        control: ['Match bonus', 0, 6, 0.5, 3],
        note: (x) =>
          'Head two uses the last red as a query. The copied colors are keys. A match earns ' +
          x +
          ' points. Softmax gives ' +
          pct(share(x)) +
          ' of the attention to 3. Here only the two numbers are eligible. Try zero.',
        draw: (g, x) => route(g, x, 0),
      },
      {
        tab: 'Patch',
        title: 'Change the stored keys. Leave the numbers alone.',
        view: [0.09, 0.19],
        control: ['Keys changed', 0, 2, 1, 1],
        note: (x, v) =>
          x === 0
            ? 'The original labels are back. The match bonus is ' +
              v[2] +
              '. Try changing one label and then both.'
            : x === 1
              ? 'Replace the blue key with red. Both numbers now match. Each receives half the attention, even though the prompt still says blue 8.'
              : v[2] === 0
                ? 'Both stored colors are swapped. With zero match bonus the head ignores them. Raise the bonus in Match and return.'
                : 'Now 8 has the only red key. It gets ' +
                  pct(share(v[2])) +
                  ' of the attention. We changed the calculation inside the model while the prompt stayed fixed.',
        draw: (g, x, v) => route(g, v[2], x),
      },
    ],
    recall: [
      [
        'Which position holds the number the induction head should copy?',
        'The position after the earlier red',
        'The earlier red itself',
        'The previous-token head put a red label at the position containing 3. The second head reads the number there.',
      ],
      [
        'Both keys are red. Can a larger match bonus break the tie?',
        'No, both scores rise equally',
        'Yes, it sharpens every choice',
        'Softmax depends on differences. Both matches get the same bonus, so neither number gains a lead.',
      ],
    ],
  },
  review: ['Label', 'Patch'],
  math: {
    title: 'Why increasing a match bonus sharpens the copy',
    explanation:
      'Use the vector (1, 0) for red and (0, 1) for blue. The red query has dot product 1 with red and 0 with blue. Multiply each dot product by a bonus b. Softmax turns the difference between those scores into an attention share.',
    formula: 'Share for 3 = 1 / (1 + exp(score for 8 − score for 3))',
    takeaway:
      'The first head writes the previous token into the running representation. The second uses that write to form its key. This is key composition. The values carry the numbers. The attention shares are mixing weights. A real model still has to turn the mixed vector into next-token scores.',
  },
  experiment:
    'Read the same prompt three times. Change only the stored color at each number position. Predict which number gains attention. Next set bonus to 0 and repeat as a control.',
  python: `from math import exp
prompt = ["red", "3", "blue", "8", "red"]
query = prompt[-1]
positions = [1, 3]
keys = [prompt[i-1] for i in positions]
values = [prompt[i] for i in positions]
bonus = 3
for stored in (keys, ["red", "red"], keys[::-1]):
    weights = [exp(bonus * (k == query)) for k in stored]
    shares = [round(w / sum(weights), 4) for w in weights]
    print(*stored, dict(zip(values, shares)))`,
  output:
    "red blue {'3': 0.9526, '8': 0.0474}\nred red {'3': 0.5, '8': 0.5}\nblue red {'3': 0.0474, '8': 0.9526}",
  check: [
    'A head still looks at the position for 3 after its value vector is replaced with zeros. Does this prove it still copies 3?',
    'No, it may read an empty value',
    'Yes, its attention stayed high',
    'The key controls where the head reads. The value controls what travels. Test how the score for 3 changes downstream.',
  ],
  research: {
    question: 'Does a trained Transformer rely on a previous-token head for this behavior?',
    method:
      'Create balanced prompts with freshly shuffled, single-token labels. Compare red 3 blue 8 red with blue 3 red 8 red. Save the first-layer head output on the first prompt. Insert it at the two number positions on the second prompt. Measure how much the final logit for 3 minus the logit for 8 recovers. Repeat with unrelated heads and positions as controls.',
    limitation:
      'The scene uses a hand-built, restricted circuit. A trained model may combine many heads. A patch can also create unusual internal states. Repeat with different prompts and check interventions in both directions before attributing the behavior to one head.',
    papers: [
      [
        'Olsson et al. · In-context Learning and Induction Heads',
        'https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html',
      ],
      [
        'Zhang & Nanda · Towards Best Practices of Activation Patching in Language Models',
        'https://arxiv.org/abs/2309.16042',
      ],
    ],
  },
}

export const researchNetworks: ResearchLesson[] = [attributionLesson, inductionLesson]
