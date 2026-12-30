import {
  type Guide,
  type Vec,
  type World,
  lesson,
  step,
  say,
  wave,
  platform,
  blue,
  orange,
  navy,
  teal,
  white,
  cyan,
  ice,
  gold,
  move,
  series,
  samples,
  line,
  arc,
  track,
  n,
  ring,
  cylinder,
  meter,
  person,
} from './walkBasicsKit'

function headphones(g: World, x: number) {
  const pts = samples(33, (i) => [
    x - 91 * Math.cos((i * Math.PI) / 32),
    11 + 102 * Math.sin((i * Math.PI) / 32),
    0,
  ])
  for (let i = 1; i < pts.length; i++) g.line(pts[i - 1], pts[i], navy, 18)
  for (const s of [-1, 1]) {
    g.box([x + 86 * s, -25, 0], [38, 91, 76], blue)
    g.box([x + 63 * s, -25, 0], [16, 74, 70], navy)
    for (let i = 0; i < 3; i++) {
      const dy = (i + wave(g)) * 14
      g.line([x + s * (117 + dy), -58 + dy / 3, 0], [x + s * (117 + dy), 7 - dy / 3, 0], cyan, 4)
    }
  }
}
function contribution(g: World, quality: number, cost: number, total = false) {
  const at = (t: number, y: number): Vec => [-70 + t * 43, y, 0]
  const row = (a: number, b: number, y: number, c: string) => {
    for (let i = 0; i < Math.abs(b - a); i++)
      g.box(at(a + Math.sign(b - a) * (i + 0.5), y), [40, 34, 52], c)
    line(g, at(a, y + 34), at(b, y + 34), c)
  }
  row(0, quality, 68, teal)
  if (cost) row(quality, quality - cost, -27, orange)
  const result = quality - cost
  if (total) {
    g.line(at(0, -114), at(result, -114), blue, 6)
    g.ball(at(result, -114), 12 + 3 * wave(g), blue)
    say(g, -293, -114, 'Score ' + n(result), 145)
  }
  say(g, -293, 68, 'Quality +' + quality, 159)
  if (cost) say(g, -293, -27, 'Cost −' + cost, 147)
  g.line(at(0, -140), at(0, 133), navy, 2)
  say(g, -70, 164, '0')
  say(g, -70 + quality * 43, 164, String(quality))
}
function venue(g: World, price: number) {
  platform(g, -126, 427, 214, -50)
  for (let i = 0; i < 10; i++) {
    const x = -126 + ((i % 5) - 2) * 73,
      z = i < 5 ? -51 : 51
    g.box([x, -23, z], [54, 54, 44], navy)
    g.box([x, 0, z - 21], [53, 79, 11], blue)
    g.box([x, 9, z], [53, 12, 50], blue)
    if (i < 10 - price) person(g, [x, 13 + 4 * wave(g, i / 10), z + 10], teal, 1.1)
  }
  say(g, -126, -142, 10 - price + ' of 10 seats sold', 311)
  say(g, 242, 79, '$' + price + ' per seat')
  const h = (10 - price) * price
  for (let i = 0; i < h; i++)
    g.box([242 + 26 * ((i % 5) - 2), -53 + 22 * Math.floor(i / 5), 0], [24, 19, 47], gold)
  say(g, 242, -142, '$' + h + ' revenue')
}
function revenue(g: World, x: number, peak = false) {
  const at = (p: number, r = p * (10 - p)): Vec => [(p - 5) * 64, r * 9 - 106, 0]
  platform(g, 0, 656, 78, -111)
  const curve = samples(101, (i) => at(i / 10))
  for (let i = 0; i < 100; i++)
    g.face([at(i / 10, 0), curve[i], curve[i + 1], at((i + 1) / 10, 0)], blue, 0.2)
  series(g, curve)
  const slope = 10 - 2 * x,
    tangent = (t: number) => at(x + t, x * (10 - x) + slope * t)
  g.line(tangent(-1.15), tangent(1.15), orange, 6, 1, 6)
  g.ball(at(x), 13, orange, 1, 10)
  say(g, (x - 5) * 64, 167, peak ? 'Peak · $25' : 'Slope ' + slope)
  say(g, 0, -169, 'Ticket price · $' + x, 305)
  if (peak)
    for (const p of [4, 6]) {
      const a = at(p)
      g.ball(a, 10, teal)
      const b = move(a, (p - 5) * 145, -68)
      g.line(a, b, teal, 2)
      say(g, b[0], b[1] - 31, '$' + p + ' → $24')
    }
}
function sensor(g: World, x: number, reading: number, color: string) {
  const p: Vec = [x, -67, 0]
  cylinder(g, move(p, 0, -19), 78, 19, navy)
  cylinder(g, p, 59, reading * 27, color)
  for (let i = 0; i <= 6; i++) {
    const a = move(p, 63, 27 * i, 16)
    g.line(a, move(a, 15), navy, 3)
  }
  cylinder(g, p, 64, 163, ice, 0.13)
  ring(g, move(p, 0, reading * 27 + wave(g) * 8), 63, color, 5)
  say(g, x, -148, 'Reading ' + n(reading))
}
function projection(g: World, b: number) {
  const point = (a: number, y: number): Vec => [67 * a, 0, -67 * y]
  platform(g, 0, 563, 540, -22)
  g.line(point(-4, 0), point(4, 0), navy, 3)
  g.line(point(0, -4), point(0, 4), navy, 3)
  for (let i = -9; i <= 9; i++) {
    const t = i / 3,
      noise = 0.24 * Math.sin(i * 2)
    g.ball(point(t + noise, t - noise), 8, ice)
    g.ball(point(t - noise, t + noise), 8, ice)
  }
  const a = point(2, b),
    m = (2 + b) / 2,
    h = point(m, m)
  line(g, point(-3.6, -3.6), point(3.6, 3.6))
  if (b !== 2) track(g, [a, h], orange, 5)
  g.ball(a, 15, orange, 1, 18)
  g.ball(h, 10, teal, 1, 42)
  say(g, -268, 47, 'Change in B', 162, -211)
  say(g, 284, 32, 'Change in A', 162, 123)
  say(g, 0, 0, 'Score ' + n((2 + b) / Math.SQRT2), 207, 326)
}
function apartment(g: World, area: number) {
  const width = area * 4,
    depth = 186
  platform(g, -113, width, depth, -46)
  const left = -113 - width / 2
  for (let j = 0; j < area / 10; j++)
    for (let k = 0; k < 10; k++)
      g.box([left + 20 + 40 * j, -43, (k - 4.5) * 18], [38, 5, 16], j % 2 ? white : ice)
  g.box([-113, 1, -depth / 2], [width, 94, 8], blue)
  g.box([left, 1, 0], [8, 94, depth], blue)
  g.box([left + 33, -20, -26], [54, 46, 93], teal)
  g.box([left + 33, 4, -55], [47, 10, 23], white)
  g.box([-113 + width / 2 - 36, -7, 21], [55, 76, 44], navy)
  g.box([-113 + width / 2 - 36, 33, 21], [57, 5, 47], gold)
  line(g, [left, -29, 118], [left + width, -29, 118])
  say(g, -113, -75, area + ' m²', 190, 157)
  say(g, 203, 52, 'Floor area × $22')
  say(g, 203, -29, '$' + area * 22)
}
function rent(g: World, area: number, compare = false) {
  const p = (a: number, y = 300 + 22 * a): Vec => [a * 7 - 305, y * 0.143 - 135, 0]
  g.line(p(0, 2050), p(0, 0), navy, 3)
  g.line(p(0, 0), p(85, 0), navy, 3)
  series(g, [p(0), p(80)])
  g.ball(p(0), 9, teal)
  say(g, -362, -76, '$300', 91)
  const q = p(area)
  g.line(p(area, 0), q, teal, 3)
  g.ball(q, 13, teal)
  say(g, q[0], -169, area + ' m²')
  if (compare) {
    const actual = p(area, 1500)
    g.line(q, actual, orange, 7)
    g.ball(actual, 10, orange)
    for (const [a, r] of [
      [15, 570],
      [30, 1050],
      [65, 1750],
      [78, 1940],
    ])
      g.ball(p(a, r), 8, ice)
    say(g, -172, 127, 'Actual $1,500', 192)
    g.line([-90, 99, 0], actual, orange, 2)
    say(g, 218, -21, 'Estimate $1,400', 197)
    g.line([142, -1, 0], q, teal, 2)
  } else say(g, q[0] - 73, q[1] + 54, '$' + (300 + 22 * area))
}
function apple(g: World, x: number, y: number, scale = 1) {
  const at = (a: number, b: number, c = 0): Vec => [x + a * scale, y + b * scale, c * scale]
  for (const s of [-1, 1]) g.ball(at(s * 24, 0), 60 * scale, '#f33e38')
  g.line(at(0, 28), at(12, 95), navy, 11 * scale, 1, 80)
  g.face([at(9, 71), at(49, 103), at(70, 95), at(48, 71)], teal)
  const k = 61 * Math.sin(g.phase * Math.PI * 2)
  g.line(at(-92, k, 68), at(92, k, 68), cyan, 4, 1, 82)
}
const probability = (score: number) => 1 / (1 + Math.exp(-score))
function sigmoid(g: World, score: number, cutoff?: number) {
  const p = (s: number, y = probability(s)): Vec => [s * 68, 275 * (y - 0.5), 0]
  platform(g, 0, 714, 106, -145)
  series(
    g,
    samples(101, (i) => p(i / 10 - 5)),
  )
  const a = p(score)
  if (cutoff !== undefined) {
    const threshold = cutoff / 100
    for (let i = -20; i < 20; i++) {
      g.line(p(i / 4, threshold), p((i + 0.65) / 4, threshold), orange, 4)
    }
    say(g, 309, 275 * (threshold - 0.5) + 28, cutoff + '% cutoff', 153)
  }
  g.line(p(score, 0), a, teal, 4)
  g.ball(a, 14, teal)
  g.line(a, p(-5, probability(score)), teal, 3)
  say(g, -359, a[1] + 31, n(probability(score) * 100) + '%', 131)
  say(g, score * 68, -179, 'Score ' + score)
}
export const mathWalks: Record<string, Guide> = {
  vectors: lesson(
    'A shopping app compares headphones. A listener wants good sound at a low price. How can the app combine those two preferences?',
    [
      step(
        'Situation',
        'Keep the ratings in a fixed order',
        'Write [3, 4] for quality 3 and cost 4. This ordered list is a vector. Each entry describes one feature of the headphones.',
        (g) => {
          headphones(g, -204)
          meter(g, 202, 40, 294, 0.6)
          meter(g, 202, -75, 294, 0.8, orange)
          say(g, 202, 94, 'Quality · 3 of 5')
          say(g, 202, -19, 'Cost · 4 of 5')
        },
      ),
      step(
        'Quality',
        'Give each quality point a weight',
        (x) =>
          x +
          ' quality points × 2 gives ' +
          2 * x +
          ' points. Each extra rating point lengthens the teal arrow by two.',
        (g, x) => contribution(g, x * 2, 0),
        ['Quality', 1, 5, 1, 3],
      ),
      step(
        'Cost',
        'Count cost in the opposite direction',
        (_, v) =>
          'A cost point has weight −1. Four cost points move the score four steps back from ' +
          2 * v[1] +
          '.',
        (g, _, v) => contribution(g, 2 * v[1], 4),
      ),
      step(
        'Together',
        'Add the two weighted contributions',
        (_, v) =>
          'The dot product pairs the ratings with their weights. ' +
          v[1] +
          ' × 2 + 4 × (−1) = ' +
          (2 * v[1] - 4) +
          '. The same weights can score another pair of headphones.',
        (g, _, v) => contribution(g, 2 * v[1], 4, true),
      ),
    ],
    [
      'How much does one extra quality point add?',
      '2 points',
      '1 point',
      'The quality weight is 2. Each step changes the total by two.',
    ],
    [
      'What if cost and quality swap places?',
      'Swap the weights too',
      'Keep the weights in place',
      'Each weight has to follow the measurement it describes.',
    ],
  ),
  calculus: lesson(
    'A venue has ten seats. Higher prices earn more per seat, but some customers walk away. When should the owner stop raising prices?',
    [
      step(
        'Situation',
        'Start with a $2 ticket',
        'In this example, each extra dollar costs one sale. A $2 ticket attracts eight buyers, bringing in $16.',
        (g) => venue(g, 2),
      ),
      step(
        'Revenue',
        'Multiply the price by seats sold',
        (x) =>
          '$' +
          x +
          ' × ' +
          (10 - x) +
          ' seats = $' +
          x * (10 - x) +
          '. The gold tiles count dollars. Watch what happens after $5.',
        (g, x) => venue(g, x),
        ['Ticket price ($)', 1, 9, 1, 4],
      ),
      step(
        'Slope',
        'Would a tiny price increase help?',
        (_, v) =>
          'Treat demand as smooth. The orange line shows the local slope, called the derivative. Here it equals 10 − 2 × ' +
          v[1] +
          ' = ' +
          (10 - 2 * v[1]) +
          '. ' +
          (v[1] < 5
            ? 'A small increase helps.'
            : v[1] > 5
              ? 'A small increase hurts.'
              : 'The line is flat. Check both sides.'),
        (g, _, v) => revenue(g, v[1]),
      ),
      step(
        'Result',
        'Check both sides of the flat spot',
        'At $5 the slope crosses from positive to negative. Both $4 and $6 earn $24. The $5 ticket earns $25, the most this demand curve allows.',
        (g) => revenue(g, 5, true),
      ),
    ],
    [
      'At $6 the slope is negative. Which small move raises revenue?',
      'Lower the price',
      'Raise the price',
      'At $6 the extra dollar per ticket no longer offsets the lost buyers.',
    ],
    [
      'Does a flat slope alone prove a peak?',
      'No, check both sides',
      'Yes, always',
      'A valley can have a flat slope too. Here revenue rises and then falls.',
    ],
  ),
  pca: lesson(
    'A machine sends two sensor readings every second. Both usually rise together. Can you save one number and reconstruct both readings?',
    [
      step(
        'Situation',
        'Compare two sensors with different baselines',
        'Sensor A usually reads 3 and B reads 2. Today they read 5 and 4. Look at the change from each sensor’s usual level.',
        (g) => {
          sensor(g, -194, 5, blue)
          sensor(g, 194, 4, teal)
          say(g, -194, 156, 'A · usual 3')
          say(g, 194, 156, 'B · usual 2')
        },
      ),
      step(
        'Center',
        'Subtract each usual reading',
        (x) =>
          'A changed by 5 − 3 = 2. B changed by ' +
          x +
          ' − 2 = ' +
          (x - 2) +
          '. Centering turns raw readings into changes from the training mean.',
        (g, x) => {
          sensor(g, -255, 5, blue)
          sensor(g, 255, x, teal)
          say(g, 0, 83, 'Changes')
          say(g, 0, 7, '(2, ' + (x - 2) + ')')
          arc(g, [-174, 0, 0], [-75, 0, 0], 36)
          arc(g, [174, 0, 0], [75, 0, 0], 36, 0, teal)
        },
        ['Sensor B', 1, 5, 1, 4],
      ),
      step(
        'Project',
        'Keep the distance along the diagonal',
        (_, v) =>
          'PCA picks the direction with the most spread in the training readings. Here it is the blue diagonal. The centered pair lands ' +
          n(v[1] / Math.SQRT2) +
          ' units along it. ' +
          (v[1] === 4 ? 'Both changes match exactly.' : 'The orange gap is lost.'),
        (g, _, v) => projection(g, v[1] - 2),
        undefined,
        [0.01, 0.72],
      ),
      step(
        'Result',
        'Rebuild the readings from one shared change',
        (_, v) =>
          'Move ' +
          n(v[1] / 2) +
          ' units along each sensor axis, then add the usual readings back. ' +
          (v[1] === 4
            ? 'Both readings return exactly.'
            : 'The reconstruction misses the difference between the two changes.'),
        (g, _, v) => {
          sensor(g, -193, 3 + v[1] / 2, blue)
          sensor(g, 193, 2 + v[1] / 2, teal)
          say(g, -193, 157, 'A · actual 5')
          say(g, 193, 157, 'B · actual ' + v[1])
          say(g, 0, 0, '+' + n(v[1] / 2) + ' each', 142)
        },
      ),
    ],
    [
      'What does the stored score measure?',
      'Signed distance along the main direction',
      'Distance away from the line',
      'Projection keeps movement along the learned axis.',
    ],
    [
      'What happens to sideways movement?',
      'It disappears in this one-number code',
      'It is stored in the center',
      'The center is fixed across readings. It cannot restore the missing detail.',
    ],
  ),
  'linear-regression': lesson(
    'An apartment listing shows 50 square meters and hides the rent. Nearby listings suggest a straight-line rule. What should you budget?',
    [
      step(
        'Situation',
        'Start with what the listing shows',
        'The floor plan gives one input, its area. The number we want to predict is monthly rent.',
        (g) => apartment(g, 50),
      ),
      step(
        'Slope',
        'Give every extra square meter the same price',
        (x) =>
          x +
          ' m² × $22 gives $' +
          22 * x +
          ' for the space. The slope is $22 per square meter, so adding 10 m² always adds $220.',
        (g, x) => apartment(g, x),
        ['Area (m²)', 30, 80, 10, 50],
      ),
      step(
        'Intercept',
        'Add the fixed part of the rent',
        (_, v) =>
          'The line starts at $300. That starting value is the intercept. At ' +
          v[1] +
          ' m² the estimate is $300 + $' +
          22 * v[1] +
          ' = $' +
          (300 + 22 * v[1]) +
          '.',
        (g, _, v) => rent(g, v[1]),
      ),
      step(
        'Result',
        'Check the original 50 m² listing',
        'The owner reveals $1,500. Actual rent minus the $1,400 prediction gives a $100 residual. Least squares fits the line by minimizing squared gaps across the training listings.',
        (g) => rent(g, 50, true),
      ),
    ],
    [
      'What does a 10 m² increase add?',
      '$220',
      '$520',
      'Only the area term changes. Both apartments already include the same $300.',
    ],
    [
      'What does a positive residual mean?',
      'The estimate was too low',
      'The estimate was too high',
      'The real rent exceeded the estimate.',
    ],
  ),
  'logistic-regression': lesson(
    'Two fruit packers see the same camera reading. One accepts the fruit as an apple and the other checks it by hand. Can both be following the model?',
    [
      step(
        'Situation',
        'The camera measures redness',
        'Multiply redness by a learned weight and add a constant. This fruit gets a score of 0.49. A score can go below zero or above one.',
        (g) => {
          apple(g, -222, 0, 1.35)
          line(g, [-75, 0, 0], [48, 0, 0])
          meter(g, 221, 0, 261, 0.549, orange)
          say(g, 221, 77, 'Score 0.49')
          say(g, 221, -61, '−5 to +5')
        },
      ),
      step(
        'Sigmoid',
        'Turn a score into a probability',
        (x) =>
          'The S-shaped sigmoid maps ' +
          x +
          ' to ' +
          n(probability(x) * 100) +
          '%. Scores near zero give probabilities near 50%. At either end, the curve flattens.',
        (g, x) => sigmoid(g, x),
        ['Camera score', -4, 4, 0.01, 0.49],
      ),
      step(
        'Cutoff',
        'Choose the minimum chance for the apple bin',
        (x, v) =>
          'The estimate is ' +
          n(probability(v[1]) * 100) +
          '%. At a ' +
          x +
          '% cutoff, ' +
          (probability(v[1]) * 100 >= x ? 'the fruit qualifies.' : 'the fruit goes to inspection.'),
        (g, x, v) => sigmoid(g, v[1], x),
        ['Cutoff (%)', 10, 90, 5, 50],
      ),
      step(
        'Result',
        'Route the fruit using both numbers',
        (_, v) =>
          'The camera score sets the probability. The packing house sets the rule. At ' +
          v[2] +
          '%, this fruit goes to ' +
          (probability(v[1]) * 100 >= v[2] ? 'the apple bin.' : 'inspection.'),
        (g, _, v) => {
          const ok = probability(v[1]) * 100 >= v[2]
          apple(g, -241, 0)
          for (const s of [-1, 1]) {
            const c = s === 1 ? teal : orange,
              active = (s === 1) === ok
            g.box([223, 91 * s, 0], [188, 42, 99], active ? c : ice)
            say(g, 223, 91 * s + 42, s === 1 ? 'Apple bin' : 'Inspect')
            if (active) line(g, [-111, 0, 0], [114, 91 * s, 0], c)
          }
        },
      ),
    ],
    [
      'Does raising the cutoff change the probability?',
      'No',
      'Yes',
      'The score and sigmoid stay fixed when you change the decision rule.',
    ],
    [
      'What probability does a zero score give?',
      '50%',
      '0%',
      'The sigmoid passes through one half at zero.',
    ],
  ),
}
