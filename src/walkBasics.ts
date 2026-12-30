import {
  type Guide,
  type World,
  type Vec,
  lesson,
  step,
  say,
  wave,
  deck,
  platform,
  person,
  tileBoard,
  meter,
  series,
  samples,
  n,
  blue,
  teal,
  orange,
  ice,
  navy,
  gold,
  arc,
  move,
  track,
} from './walkBasicsKit'
import { dataWalks } from './walkBasicsData'
import { mathWalks } from './walkBasicsMath'
import { statsWalks } from './walkBasicsStats'

function subscribers(g: World, x: number, y: number, count: number, cancel: number) {
  for (let i = 0; i < count; i++) {
    const p: Vec = [x + (i - (count - 1) / 2) * 47, y, i < cancel ? 19 : 0]
    person(g, p, i < cancel ? orange : blue)
    g.box(move(p, 0, -7), [42, 11, 44], ice)
  }
}
function split(g: World, measure = false) {
  subscribers(g, 0, 83, 10, 4)
  for (const s of [-1, 1]) {
    const count = s < 0 ? 4 : 6,
      cancel = s < 0 ? 3 : 1,
      share = cancel / count
    arc(g, [s * 38, 66, 0], [s * 207, -22, 0], 12, 0, s < 0 ? blue : teal)
    subscribers(g, s * 207, -91, count, cancel)
    const group = s < 0 ? 'Inactive' : 'Active'
    say(g, s * 207, -138, group + ' · ' + cancel + ' of ' + count, 255)
    if (measure) say(g, s * 276, 28, 'Gini ' + n(2 * share * (1 - share)), 153)
  }
}
const lunch = [6, 12, 25, 16, 24, 12, 6],
  validation = [6, 14, 19, 20, 18, 14, 5]
// Least-squares fit of orders = a + b × minutesFromNoon², in 20-minute units.
const average = lunch.reduce((a, b) => a + b, 0) / lunch.length
const xx = lunch.map((_, i) => (i - 3) ** 2 - 4)
const curvature = xx.reduce((s, x, i) => s + x * lunch[i], 0) / xx.reduce((s, x) => s + x * x, 0)
function fit(t: number, kind: number) {
  if (kind === 1) return average
  if (kind === 2) return average + curvature * ((t - 3) ** 2 - 4)
  const i = Math.min(Math.floor(t), 5)
  return lunch[i] + (lunch[i + 1] - lunch[i]) * (t - i)
}
function error(kind: number, data: number[]) {
  return n(data.reduce((s, y, i) => s + Math.abs(y - fit(i, kind)), 0) / data.length)
}
function queue(g: World) {
  platform(g, 0, 705, 219, -66)
  lunch.forEach((y, i) => {
    const x = (i - 3) * 97
    for (let j = 0; j < y; j++) {
      const z = 74 - 35 * (j % 5)
      g.box([x, -61 + 12 * Math.floor(j / 5), z], [64, 11, 31], i === 2 || i === 4 ? orange : blue)
    }
    say(g, x, 20 + 12 * Math.floor(y / 5), String(y), 69)
  })
  const bus: Vec = [-327 + g.phase * 654, 110, -119]
  g.box(bus, [127, 57, 54], gold)
  for (let j = -2; j <= 2; j++) g.box(move(bus, 23 * j, 8, 29), [18, 26, 4], ice)
  for (const s of [-1, 1]) g.ball(move(bus, s * 39, -29, 26), 14, navy)
  say(g, 0, -160, '11 am      →      Noon      →      1 pm', 511)
}
function lunchFit(g: World, kind: number, isTest: boolean) {
  const data = isTest ? validation : lunch
  const p = (i: number, y: number): Vec => [(i - 3) * 107, y * 9 - 110, 0]
  platform(g, 0, 702, 98, -111)
  series(
    g,
    samples(79, (i) => p(i / 13, fit(i / 13, kind))),
    blue,
  )
  data.forEach((y, i) => {
    const pt = p(i, y)
    g.line(pt, p(i, fit(i, kind)), orange, 5)
    g.ball(pt, 12, isTest ? teal : orange)
  })
  say(g, 0, 175, (isTest ? 'New day' : 'Training day') + ' · mean miss ' + error(kind, data), 434)
  say(g, 0, -166, '11 am      →      Noon      →      1 pm', 537)
}
function audit(g: World, limit: number, truth = false) {
  // Known problems by rank. The top 24 include 16 faults and 8 harmless cases.
  const positives = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 20, 24, 29, 62]
  const hits = positives.filter((i) => i < limit).length
  if (truth) {
    // Restore the original four trays so the learner can find both ways a
    // decision can be wrong by following a row and a column.
    const misses = positives.length - hits
    const counts = [hits, limit - hits, misses, 100 - limit - misses]
    for (const [i, count] of counts.entries()) {
      const x = i % 2 ? 199 : -91,
        z = i < 2 ? -118 : 118
      const color = [blue, orange, teal, navy][i]
      deck(g, [x, -12, z], 218, 142)
      for (let j = 0; j < count; j++) {
        const h = 11 + wave(g, j / 10) * (i === 1 || i === 2 ? 16 : 2)
        g.box(
          [x + ((j % 10) - 4.5) * 21, h / 2 - 12, z + (Math.floor(j / 10) - 3.5) * 17],
          [18, h, 14],
          color,
        )
      }
      if (i < 2) say(g, x, 25, i ? 'No problem' : 'Real problem', 215, -225)
      if (i % 2 === 0) say(g, -312, 0, i ? 'Passed' : 'Flagged', 150, z)
      say(g, x, -13, count + [' caught', ' false alarms', ' missed', ' correct'][i], 239, z + 109)
    }
  } else {
    tileBoard(g, -176, 10, 10, 28, (i) => (i < limit ? blue : ice))
    say(g, -176, -168, 'Highest risk first', 240)
    meter(g, 204, 0, 239, limit / 25)
    say(g, 204, 76, limit + ' of 25 slots')
    say(g, 204, -82, 100 - limit + ' unreviewed')
  }
}
function costs(g: World, m: number) {
  for (const [i, cost] of [40, m * 3].entries()) {
    const x = i ? 188 : -188
    platform(g, x, 224, 137, -84)
    for (let j = 0; j < cost / 5; j++) {
      const lift = j === cost / 5 - 1 ? 8 * wave(g, i / 2) : 0
      g.box([x, -76 + j * 6 + lift, 0], [136, 5, 71], i ? teal : orange)
    }
    say(g, x, -160, i ? '3 missed faults' : '8 false alarms')
    say(g, x, -42 + cost * 1.2 + 8 * wave(g, i / 2), '$' + cost)
  }
}
function kmeans(g: World, amount: number, phase: number) {
  const groups = amount <= 50 ? [[20, amount], [90]] : [[20], [amount, 90]]
  const means = groups.map((a) => a.reduce((s, x) => s + x, 0) / a.length)
  const at = (x: number, y: number, z = 0): Vec => [7 * (x - 50), y, z]
  const pos = (i: number) =>
    phase === 3
      ? means[i]
      : phase === 2
        ? (1 - g.phase) * (i ? 80 : 20) + g.phase * means[i]
        : i
          ? 80
          : 20
  platform(g, 0, 720, 236, -52)
  for (let i = 0; i <= 10; i++) {
    const p = at(i * 10, -46)
    g.line(p, move(p, 0, 0, 21), navy, 3)
  }
  for (let i = 0; i < 2; i++) {
    const c = i ? teal : blue
    const x = pos(i),
      p = at(x, 74, -75)
    g.box(p, [95, 51, 14], c)
    g.box(move(p, 0, -73), [8, 97, 9], navy)
    g.label(move(p, 0, 52), '$' + n(phase === 2 ? means[i] : x), g.ink, 24, 126)
    for (const a of groups[i]) {
      const q = at(a, -48, 69)
      person(g, q, phase ? c : orange, 1.14)
      say(g, q[0], -95, '$' + a, 93, 112)
      if (phase) track(g, [move(q, 0, 14, -18), move(p, 0, -88, 0)], c, 4)
      else g.ball(move(q, 0, 104 + 8 * wave(g, a / 100)), 7, orange)
    }
  }
}
export const basicWalks: Record<string, Guide> = {
  ...dataWalks,
  ...mathWalks,
  ...statsWalks,
  trees: lesson(
    'Four of ten subscribers cancel. Your team can ask one question before deciding who needs help. Which question makes cancellation easier to predict?',
    [
      step(
        'Situation',
        'Every subscriber starts in the same group',
        'Orange subscribers canceled. With no other clues, the best common estimate of the cancellation rate in this sample is 4 out of 10.',
        (g) => {
          subscribers(g, 0, 14, 10, 4)
          meter(g, 0, -85, 470, 0.4, orange)
          say(g, 0, 146, '4 canceled · 6 stayed', 306)
        },
      ),
      step(
        'Split',
        'Ask whether the account was active recently',
        'Of four inactive subscribers, three canceled. Of six active ones, just one canceled. A tree follows the answer down a branch and can ask another question there.',
        (g) => split(g),
      ),
      step(
        'Impurity',
        'How mixed is one group?',
        (x) =>
          'Draw twice, putting the first subscriber back. With ' +
          x +
          ' of 10 canceling, the chance the two outcomes differ is ' +
          n(2 * x * (10 - x)) +
          '%. This is Gini impurity. A group with one outcome has zero impurity.',
        (g, x) => {
          subscribers(g, 0, 44, 10, x)
          // 100 ordered pairs with replacement
          tileBoard(
            g,
            -171,
            10,
            10,
            16,
            (i) => (i % 10 < x !== Math.floor(i / 10) < x ? orange : ice),
            -104,
          )
          say(g, 164, -62, 2 * x * (10 - x) + ' mixed pairs', 239)
          say(g, 164, -111, 'out of 100')
          arc(g, [-97, 26, 0], [-169, -84, 0], 28)
        },
        ['Cancellations in a group of ten', 0, 10, 1, 4],
        [0.05, 0.57],
      ),
      step(
        'Result',
        'Check the split on the original ten accounts',
        'The original impurity is 0.48. Weight each branch by its share of subscribers. The average drops to about 0.32. That drop tells the tree this split helps.',
        (g) => split(g, true),
      ),
    ],
    [
      'Which branch has a higher cancellation rate?',
      'Inactive accounts',
      'Active accounts',
      'Three of four inactive subscribers canceled. Only one of six active subscribers did.',
    ],
    [
      'Why weight each branch by its size?',
      'Every subscriber should count equally',
      'Small branches should count more',
      'A pure group with one account tells you little about the rest.',
    ],
  ),
  overfitting: lesson(
    'A late bus split yesterday’s lunch rush into two peaks. Should the kitchen prepare for the same pattern tomorrow?',
    [
      step(
        'Situation',
        'Count orders every twenty minutes',
        'Each stack counts orders in one time slot. Yesterday’s two busiest slots were either side of noon. We only have one day of training data.',
        (g) => queue(g),
      ),
      step(
        'Fit',
        'Give the forecast more freedom to bend',
        (x) =>
          [
            '',
            'A flat line predicts the same number all morning. It misses the rush.',
            'One smooth bend captures a rise and fall around noon.',
            'Connecting every observation gives zero error on yesterday’s orders, including the late bus.',
          ][x],
        (g, x) => lunchFit(g, x, false),
        ['Curve choice · 1 flat, 2 smooth, 3 exact', 1, 3, 1, 3],
      ),
      step(
        'Validation',
        'Freeze the curve and try a new day',
        (_, v) =>
          'The green points are a separate day. This forecast misses by ' +
          error(v[1], validation) +
          ' orders per slot on average. We kept these points out of the fit.',
        (g, _, v) => lunchFit(g, v[1], true),
      ),
      step(
        'Result',
        'Compare the misses on both days',
        'The exact curve wins on yesterday’s orders but loses to the smooth curve on fresh orders. Learning details that fail to repeat is overfitting. Check more days before deciding.',
        (g) => {
          const labels = ['Flat', 'Smooth', 'Exact']
          say(g, -76, 147, 'Training')
          say(g, 216, 147, 'New day')
          labels.forEach((label, i) => {
            const y = 82 - 97 * i
            say(g, -305, y, label, 135)
            for (const j of [0, 1]) {
              const e = error(i + 1, j ? validation : lunch),
                x = j ? 216 : -76
              meter(g, x, y, 202, +e / 8, j ? teal : blue)
              say(g, x, y - 43, e)
            }
          })
        },
      ),
    ],
    [
      'Which day should help choose a curve?',
      'A day held out of training',
      'Only the day used for fitting',
      'A separate day tests whether a learned pattern repeats.',
    ],
    [
      'Is zero training error enough to prove overfitting?',
      'No, compare new errors too',
      'Yes, always',
      'A rule might fit perfectly and still work well. The warning here is worse performance on unseen orders.',
    ],
  ),
  evaluation: lesson(
    'A review team can check 25 of 100 cases. One missed problem costs six times as much as one unnecessary review. How should the team judge its alerts?',
    [
      step(
        'Situation',
        'Start with a queue of 24 alerts',
        'Each tile represents a case, ranked from highest to lowest risk across rows. Blue cases go to the team. A later audit checks what happened to everyone.',
        (g) => audit(g, 24),
        undefined,
        [0.08, 0.7],
      ),
      step(
        'Audit',
        'Count the two ways alerts go wrong',
        'Each block is one case. Read across the flagged row. Of 24 alerts, 16 were real problems and eight were false alarms. Follow the real problem column down to find the three misses.',
        (g) => audit(g, 24, true),
        undefined,
        [0.05, 0.84],
      ),
      step(
        'Cost',
        'Price each type of mistake',
        (x) =>
          'Each false alarm costs $5. At $' +
          x +
          ' per miss, the total is 8 × $5 + 3 × $' +
          x +
          ' = $' +
          (40 + 3 * x) +
          '. One tile represents $5.',
        (g, x) => costs(g, x),
        ['Cost of a miss ($)', 5, 60, 5, 30],
      ),
      step(
        'Result',
        'Would one more review help?',
        (_, v) =>
          'The next case in this example is a real problem. Reviewing 25 catches it within capacity. At your cost of $' +
          v[2] +
          ' per miss, the revised error cost is $' +
          (40 + 2 * v[2]) +
          '. Validate the policy on fresh cases.',
        (g, _, v) => {
          tileBoard(g, -188, 10, 10, 26, (i) => (i < 25 ? (i === 24 ? teal : blue) : ice))
          say(g, -188, -160, '25 cases reviewed')
          const before = 40 + 3 * v[2],
            after = before - v[2]
          meter(g, 211, 43, 263, before / 220, orange)
          meter(g, 211, -70, 263, after / 220, teal)
          say(g, 211, 99, '24 reviews · $' + before)
          say(g, 211, -19, '25 reviews · $' + after)
        },
        undefined,
        [0.08, 0.63],
      ),
    ],
    [
      'Which mistake uses up a review slot?',
      'A false alarm',
      'A missed fault',
      'A harmless case was sent to the review queue. The missed fault never reached it.',
    ],
    [
      'Does the cheapest policy always work in practice?',
      'No, check queue capacity',
      'Yes, cost covers everything',
      'A policy can call for more inspections than the team can complete.',
    ],
  ),
  clustering: lesson(
    'A shop has receipts but no customer categories. Three shoppers spent $20, $40 and $90. Can two typical spending amounts describe those purchases?',
    [
      step(
        'Situation',
        'Place two starting signs',
        'The signs at $20 and $80 are guesses. Each person stands at their purchase amount. We want short distances between people and their assigned signs.',
        (g) => kmeans(g, 40, 0),
      ),
      step(
        'Assign',
        'Join the nearer sign',
        (x) =>
          'The middle shopper is $' +
          (x - 20) +
          ' from the first sign and $' +
          (80 - x) +
          ' from the second. ' +
          (x === 50 ? 'At a tie we choose the first sign.' : 'The shorter distance wins.'),
        (g, x) => kmeans(g, x, 1),
        ['Middle purchase ($)', 35, 70, 5, 40],
      ),
      step(
        'Update',
        'Move each sign to its group’s average',
        (_, v) =>
          v[1] <= 50
            ? 'The first group averages $' +
              n((20 + v[1]) / 2) +
              '. The second shopper group has one purchase, $90. The moving signs head toward these averages.'
            : 'The first sign stays at $20. The other heads to the average of $' +
              v[1] +
              ' and $90, which is $' +
              n((v[1] + 90) / 2) +
              '.',
        (g, _, v) => kmeans(g, v[1], 2),
      ),
      step(
        'Result',
        'Assign again with the new centers',
        'Each shopper is still closest to their own group’s sign. K-means has settled here. The mean minimizes the sum of squared distances within each group.',
        (g, _, v) => kmeans(g, v[1], 3),
      ),
    ],
    [
      'Which sign is nearer a $40 purchase at the start?',
      '$20',
      '$80',
      'The gaps are $20 and $40 respectively.',
    ],
    [
      'What determines a new sign position?',
      'The mean of purchases in that group',
      'The single largest purchase',
      'Using the mean minimizes squared distances for the current group.',
    ],
  ),
}
