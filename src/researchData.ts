import type { ResearchLesson } from './researchSpec'
import type { Vec, World } from './world'

const blue = '#1c5cf5',
  green = '#009c8c',
  orange = '#ed792c',
  navy = '#234576',
  white = '#f6fbff',
  ice = '#c8dcff'
const front: [number, number] = [0.12, 0.18]
const wave = (g: World, offset = 0) => (1 - Math.cos((g.phase + offset) * 2 * Math.PI)) / 2
const f = (x: number) => String(Number(x.toFixed(3)))
const place = (j: number) => -280 + j * 185
const waits = [4, 6, 6, 8, 10, 12]
function ticket(g: World, x: number, y: number, n: number | undefined, estimate: boolean) {
  const color = n === undefined ? navy : estimate ? green : blue
  g.box([x, y, 0], [120, 82, 14], color)
  g.box([x, y, 9], [108, 69, 5], white)
  for (let j = 0; j < 5; j++) g.box([x - 37 + 18 * j, y + 28, 14], [9, 4, 3], ice)
  if (n === undefined) {
    g.box([x, y - 1, 14], [108, 69, 6], navy)
    g.line([x - 53, y + 30, 19], [x, y - 7, 19], ice, 3)
    g.line([x + 53, y + 30, 19], [x, y - 7, 19], ice, 3)
    g.ball([x, y - 7, 22], 10, orange)
  } else {
    g.label([x, y + 3, 23], (estimate ? '≈ ' : '') + n, color, 24, 95)
    // One tick represents one minute of waiting.
    for (let i = 0; i < n; i++) g.box([x - 43 + i * 7, y - 22, 16], [5, 9, 3], color)
  }
}
function receiptRows(g: World, estimate: boolean) {
  for (let j = 0; j < 8; j++) {
    const x = place(j % 4),
      y = (j < 4 ? 78 : -88) + 9 * wave(g, j / 8)
    ticket(g, x, y, waits[j] ?? (estimate ? 11 : undefined), j >= 6)
  }
  g.heading(estimate ? 'Kiosk average  ·  6 min' : 'Kiosk  ·  4 of 4 recorded', g.ink, 23, false)
  g.heading(estimate ? 'Counter average  ·  11 min' : 'Counter  ·  2 of 4 recorded', g.ink, 23, true)
}
const chances = [
  [20, 20, 20, 20],
  [10, 10, 50, 50],
  [10, 50, 10, 50],
]
function mechanisms(g: World, mode: number) {
  for (let j = 0; j < 4; j++) {
    const x = place(j),
      missing = chances[mode - 1][j]
    const y = 60 - missing * 2
    // The orange shutter covers exactly the fraction of the 200-unit
    // display that corresponds to the chance of losing a record.
    g.box([x, -40, 0], [125, 200, 20], blue)
    g.box([x, 60 - missing, 14], [125, 2 * missing, 9], orange)
    g.line([x - 62, y, 21], [x + 62, y, 21], white, 4)
    const p = x - 56 + 112 * wave(g)
    g.box([p, y, 25], [12, 10, 6], white)
    g.label([x, 122, 0], (j < 2 ? 'Kiosk' : 'Counter') + ' · ' + (j % 2 ? 15 : 5), g.ink, 21, 175)
    g.label([x, -107, 21], missing + '%', g.ink, 27, 114)
  }
  g.heading('Order channel and hypothetical wait (min)', g.ink, 22, false)
  g.heading('Orange = chance the wait goes missing', g.ink, 22, true)
}
const pooled = (m: number) => (46 + 2 * m) / 8
function bounds(g: World, m: number) {
  const x = (minutes: number) => (minutes - 8.25) * 135
  g.box([0, -40, 0], [745, 20, 109], navy)
  g.box([0, -25, 0], [675, 8, 88], ice)
  for (const value of [5.75, 9, 10.75]) {
    const p = x(value)
    g.box([p, -19, 0], [6, 9, 100], value === 9 ? orange : blue)
    g.label([p, -127, 0], value === 9 ? '9 min limit' : value + ' min', g.ink, 22, 165)
  }
  const marker = x(pooled(m))
  g.box([marker, 0, 0], [24, 32, 96], green)
  g.arrow([marker, 95 + 14 * wave(g), 0], [marker, 28, 0], green, 6)
  g.label([marker, 139, 0], f(pooled(m)) + ' min', g.ink, 25, 210)
  g.heading('Possible mean for all eight customers', g.ink, 22, true)
}
const missing: ResearchLesson = {
  id: 'missing-data',
  after: 'exploration',
  title: 'Missing data',
  subtitle: 'When a café loses two pickup times, what can you still promise?',
  terms: [
    'missing data',
    'MCAR',
    'MAR',
    'MNAR',
    'sensitivity analysis',
    'imputation',
    'partial identification',
  ],
  guide: {
    intro:
      'A café promises an average wait below nine minutes. All eight orders are in the system. Two pickup times are missing. Can the café say it kept its promise?',
    steps: [
      {
        tab: 'Situation',
        title: 'Which customers are missing from the average?',
        view: front,
        note: 'Blue tickets show minutes waited. Six tickets add up to 46 minutes. Their average is 7.67. Both missing times are from the slower counter line. Leaving them out gives the faster kiosk extra influence.',
        draw: (g) => receiptRows(g, false),
      },
      {
        tab: 'Cause',
        title: 'What makes a ticket disappear?',
        view: front,
        control: ['Possible cause', 1, 3, 1, 1],
        note: (k) =>
          [
            'A random printer fault loses 20% of tickets regardless of channel or wait. The data are missing completely at random (MCAR). These chances are hypothetical.',
            'The counter printer fails more often. Within each channel the chance stays the same for short and long waits. Given the recorded channel, this is missing at random (MAR).',
            'Customers who wait longer are more likely to leave without scanning, even within the same channel. Missingness still depends on the unseen wait. This is missing not at random (MNAR).',
          ][k - 1],
        draw: mechanisms,
      },
      {
        tab: 'Estimate',
        title: 'What if only the channel matters?',
        view: front,
        note: 'Under the second explanation, use the recorded counter average of 11 as an estimate for each missing wait. The green values are guesses. Both channels served four people, so weight them equally. The estimated mean is (6 + 11) ÷ 2 = 8.5 minutes.',
        draw: (g) => receiptRows(g, true),
      },
      {
        tab: 'Bounds',
        title: 'How slow would the missing orders have to be?',
        view: [0.15, 0.44],
        control: ['Missing pair’s average (min)', 0, 20, 1, 13],
        note: (m) =>
          'Suppose every wait must lie between 0 and 20 minutes. A missing average of ' +
          m +
          ' puts the full mean at ' +
          f(pooled(m)) +
          '. ' +
          (m >= 13
            ? 'The promise fails in this scenario. The records cannot rule it out.'
            : 'The promise holds in this scenario. Try 13 minutes.'),
        draw: bounds,
      },
    ],
    recall: [
      [
        'Which proposed cause still depends on a wait we cannot see, even within one channel?',
        'Long waits reduce scans',
        'A faulty counter printer alone',
        'A missing pickup time can depend on its own value. The observed rows alone generally cannot resolve this.',
      ],
      [
        'Why do kiosk and counter receive equal weight in the estimate?',
        'Each served four orders',
        'Both have four measured waits',
        'We know the channel of every order, even for the two missing pickup times.',
      ],
    ],
  },
  review: ['Cause', 'Estimate'],
  math: {
    title: 'Separate the estimate from the limits',
    explanation:
      'Let m be the mean of the two missing waits. Their combined time is 2m. Add that to the known 46 and divide by all eight customers. The mean rises by a quarter of a minute for each extra minute in m.',
    formula: 'Mean = (46 + 2m) ÷ 8     ·     0 ≤ m ≤ 20',
    takeaway:
      'The possible means run from 5.75 to 10.75 minutes. These are logical bounds under the stated limits. They say nothing about how likely each value is. If a 20-minute cap has no evidence behind it, the upper bound must change.',
  },
  experiment:
    'Start with all six observed times. Raise the assumed maximum to 30. Which conclusions move? Then replace 12 with 16 and check whether the channel estimate still clears the promise.',
  python: `kiosk = [4, 6, 6, 8]
counter = [10, 12]
known = sum(kiosk + counter)
cap = 20
def full_mean(missing_mean):
    return (known + 2 * missing_mean) / 8

print("Recorded", round(known / 6, 2))
print("Channel estimate", full_mean(sum(counter) / 2))
print("Bounds", full_mean(0), full_mean(cap))
print("At the limit", (9 * 8 - known) / 2)`,
  output: 'Recorded 7.67\nChannel estimate 8.5\nBounds 5.75 10.75\nAt the limit 13.0',
  check: [
    'All four counter pickup times disappear. Suppose the cause depends only on channel. Can you estimate the counter mean from the remaining kiosk times alone?',
    'No, there is no counter example left',
    'Yes, use the kiosk average',
    'The recorded data must include comparable examples in every group you want to estimate. You need a new measurement or an extra assumption linking the channels.',
  ],
  research: {
    question: 'What evidence could tell a printer failure from impatient customers skipping a scan?',
    method:
      'Randomly select orders in each channel before pickup. Independently record their actual waits and whether the usual scanner logged them. Within each channel, compare missing rates across wait lengths. Report uncertainty and how often the independent check also failed.',
    limitation:
      'The original six times cannot settle why the other two disappeared. Filling both with one mean hides variation. For statistical inference, propagate uncertainty about plausible replacements and repeat the analysis under alternative missingness assumptions.',
    papers: [['Rubin · Inference and missing data (1976)', 'https://doi.org/10.1093/biomet/63.3.581']],
  },
}

function sensors(g: World, x: number) {
  for (const side of [-1, 1]) {
    const cx = side * 186
    g.box([cx, -81, 0], [318, 18, 158], navy)
    for (let j = 0; j < x; j++) {
      const dx = cx + 66 * (j - (x - 1) / 2)
      g.box([dx, -35, 0], [48, 70, 63], side < 0 ? blue : green)
      g.box([dx, -31, 33], [33, 26, 5], white)
    }
    const height = 100 * wave(g)
    g.box([cx, height, -34], [300, 9, 33], ice)
    g.box([cx, height - 3, 18], [290, 5, 97], orange, 0.35)
    g.label([cx, 157, 0], (side < 0 ? 'Scanner A' : 'Scanner B') + '  ·  ' + x, g.ink, 24, 250)
  }
  g.heading('Observed packing time  ·  ' + 4 * x + ' min', g.ink, 24, true)
}
const commonWeight = (penalty: number) => 20 / (10 + penalty)
function surface(g: World, a: number, b: number, penalty: number) {
  // The two axes are the weights. Rotate the grid so the line of
  // equally good unpenalized fits runs across the front of the view.
  const pos = (u: number, v: number): Vec => [
    (u - v) * 89,
    -87 + 1.15 * (5 * (u + v - 4) ** 2 + penalty * (u * u + v * v)),
    (u + v - 4) * 73,
  ]
  const n = 18
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const u = (i * 4) / n,
        v = (j * 4) / n,
        h = 4 / n
      const tint = ['#004cbb', '#1267d5', '#207fee', '#3d92ff', '#6aaafc', '#8ebefa', '#b2d7ff']
      const k = Math.min(6, Math.floor((pos(u + h / 2, v + h / 2)[1] + 87) / 13))
      g.face([pos(u, v), pos(u + h, v), pos(u + h, v + h), pos(u, v + h)], tint[k], 0.9, ice, 1)
    }
  for (let i = 0; i < 32; i++) {
    const t = i / 8
    g.line(pos(t, 4 - t), pos(t + 0.125, 4 - t - 0.125), white, 4, 1, 3)
  }
  const [x, y, z] = pos(a, b)
  g.line([x, y, z], [x, y + 67, z], orange, 4)
  g.ball([x, y + 10 + 7 * wave(g), z], 14, orange, 1, 12)
  g.label([x, y + 106, z], '(' + f(a) + ', ' + f(b) + ')', g.ink, 24, 211)
  g.heading(
    penalty ? 'Height = squared errors + penalty' : 'Height = sum of squared errors',
    g.ink,
    23,
    false,
  )
  g.heading('More weight on B   ←        →   More on A', g.ink, 22, true)
}
function compare(g: World, values: number[], names: string[], limit: number) {
  const point = (v: number) => (v * 300) / limit
  for (const i of [0, 1]) {
    const y = 72 - 145 * i,
      p = point(values[i]),
      color = i ? green : blue
    g.box([0, y - 18, 0], [636, 11, 70], ice)
    g.box([0, y + 1, 0], [4, 68, 70], navy)
    if (p !== 0) g.box([p / 2, y, 0], [Math.abs(p), 24, 44], color)
    g.ball([p, y + 7 * wave(g), 0], 13, color)
    g.label([p, y + 55, 0], names[i] + '  ' + f(values[i]), g.ink, 23, 193)
  }
  g.heading('Negative   ←          0          →   Positive', g.ink, 22, true)
}
const correlated: ResearchLesson = {
  id: 'correlated-features',
  after: 'linear-regression',
  title: 'Correlated features',
  subtitle: 'Two barcode scanners agree on every order. Can we tell which one the model relies on?',
  terms: [
    'multicollinearity',
    'non-identifiability',
    'ridge regression',
    'regularization',
    'distribution shift',
    'condition number',
  ],
  guide: {
    intro:
      'A warehouse predicts packing time from two scanners. Both count the same boxes. One box takes four minutes and two boxes take eight. Could models that fit both orders disagree tomorrow?',
    steps: [
      {
        tab: 'Situation',
        title: 'Every box gets counted twice',
        view: front,
        control: ['Boxes', 1, 2, 1, 2],
        note: 'Call the readings A and B. Predict minutes as a × A + b × B. We assume no fixed setup time. A weight of 4 on either scanner works. So does 2 on each.',
        draw: sensors,
      },
      {
        tab: 'Ties',
        title: 'Slide along a valley of perfect fits',
        view: [0.06, 0.66],
        control: ['Weight on A', 0, 4, 0.25, 1],
        note: (a) =>
          'The orange marker is one model. Weights ' +
          a +
          ' and ' +
          (4 - a) +
          ' add to 4. The training error stays zero anywhere on the white line. The data identify the sum, but they cannot identify the individual weights.',
        draw: (g, a) => surface(g, a, 4 - a, 0),
      },
      {
        tab: 'Near tie',
        title: 'Would a tiny difference solve the problem?',
        view: front,
        control: ['Extra reading on B', 0.01, 0.1, 0.01, 0.02],
        note: (d) =>
          'Change the second order. A reads 2, B reads ' +
          f(2 + d) +
          ' and time is 8.1. The extra 0.1 minute forces b = 0.1 ÷ ' +
          f(d) +
          ' = ' +
          f(0.1 / d) +
          '. The fit is now unique. Tiny measurement changes can swing the weights.',
        draw: (g, d) => compare(g, [4 - 0.1 / d, 0.1 / d], ['Weight A', 'Weight B'], 10),
      },
      {
        tab: 'Ridge',
        title: 'Give large weights a cost',
        view: [0.06, 0.66],
        control: ['Penalty strength', 0, 4, 0.5, 2],
        note: (t) =>
          t === 0
            ? 'Return to the original two orders. At zero penalty we show the shortest weight pair among many ties. Raise the penalty to lift both ends of the valley.'
            : 'Back on the original data, ridge gives each scanner weight ' +
              f(commonWeight(t)) +
              '. Their sum falls to ' +
              f(2 * commonWeight(t)) +
              '. We accept some error in exchange for smaller weights.',
        draw: (g, t) => surface(g, commonWeight(t), commonWeight(t), t),
      },
      {
        tab: 'New data',
        title: 'One scanner starts missing boxes',
        view: front,
        control: ['Scanner B reading', 0, 2, 1, 1],
        note: (n, v) =>
          'A still reads 2. The two perfect fits predict 8 and ' +
          4 * n +
          ' minutes. The balanced rule from Ridge predicts ' +
          f(commonWeight(v[3]) * (2 + n)) +
          '. You need examples where the scanners disagree to test which rule holds up.',
        draw: (g, n, v) => {
          compare(g, [8, 4 * n], ['A only', 'B only'], 10)
          const p = commonWeight(v[3]) * (2 + n) * 30
          g.line([p, -116, 52], [p, 109, 52], orange, 4)
          g.heading('Balanced rule  ·  ' + f(p / 30) + ' min', g.ink, 24, false)
        },
      },
    ],
    recall: [
      [
        'When A always equals B, what do the two orders pin down?',
        'The sum of the weights',
        'Each weight separately',
        'Moving weight from one scanner to the other leaves the prediction unchanged.',
      ],
      [
        'What changes when a tiny difference separates the columns?',
        'A unique fit can still be unstable',
        'A unique fit must be reliable',
        'The data contain very little information about the difference. Dividing by that small difference magnifies measurement errors.',
      ],
    ],
  },
  review: ['Ties', 'Near tie'],
  math: {
    title: 'Why does ridge choose equal weights?',
    explanation:
      'Both original orders contribute squared errors. The second misses by twice as much, so its square counts four times as much. This gives the factor 5 below. The ridge penalty adds a charge for the squared length of the weight pair.',
    formula: 'Cost = 5(a + b − 4)² + λ(a² + b²)',
    takeaway:
      'For a fixed sum, a² + b² equals half the squared sum plus half the squared difference. Any positive penalty favors a = b. Set the derivative 10(a + b − 4) + 2λa to zero. Both weights become 20/(10 + λ). At λ = 0 the formula picks one of many solutions.',
  },
  experiment:
    'Check three perfect fits on the old orders, then compare their predictions when B fails. Set the ridge penalty to 4. Try changing B from 0 to 1 on the new order.',
  python: `orders = [(1, 1, 4), (2, 2, 8)]
for a, b in [(4, 0), (2, 2), (0, 4)]:
    loss = sum((a*A + b*B - y)**2 for A, B, y in orders)
    print("Training loss", loss, "new time", a*2 + b*0)

penalty = 2
weight = 20 / (10 + penalty)
print("Ridge time", round(weight*(2 + 0), 3))`,
  output:
    'Training loss 0 new time 8\nTraining loss 0 new time 4\nTraining loss 0 new time 0\nRidge time 3.333',
  check: [
    'A third order has readings (3, 3) and takes 12 minutes. Does it tell us which weight should be larger?',
    'No, it tests the same sum',
    'Yes, three orders determine two weights',
    'A third row on the same line gives no new direction. A row such as (2, 1) would help separate the weights.',
  ],
  research: {
    question: 'Do stable predictions imply stable coefficients?',
    method:
      'Simulate noisy measurements while narrowing the gap between scanners. Refit ordinary least squares and ridge across seeds. Compare the spread of each weight and their sum, then score both normal orders and independent scanner failures. Tune the penalty only on validation data.',
    limitation:
      'The condition number compares the largest and smallest stretches of the feature matrix. It grows near a redundant direction and depends on feature units. Standardize with training data before comparing penalties. A stable coefficient still cannot establish that changing a scanner changes packing time.',
    papers: [
      [
        'Hoerl & Kennard · Ridge regression (1970)',
        'https://www.tandfonline.com/doi/abs/10.1080/00401706.1970.10488634',
      ],
    ],
  },
}
export const researchData: ResearchLesson[] = [missing, correlated]
