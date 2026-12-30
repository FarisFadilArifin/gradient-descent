import {
  type Guide,
  type Vec,
  type World,
  lesson,
  step,
  say,
  wave,
  store,
  slip,
  coins,
  line,
  tileBoard,
  meter,
  blue,
  teal,
  orange,
  white,
  navy,
  arc,
  move,
  ice,
  gold,
  n,
} from './walkBasicsKit'

function packageBox(g: World, x: number, y: number, z: number) {
  g.box([x, y, z], [83, 55, 67], orange)
  g.box([x, y + 29, z], [15, 4, 67], gold)
  g.box([x, y, z + 35], [15, 55, 4], gold)
  g.box([x - 21, y + 6, z + 35], [22, 13, 4], white)
}

// Keep all three trays on the same 10,000-visit scale, including a
// fractional last tile when a group contains fewer than 100 visits.
function visits(g: World, checkout: number) {
  for (const [i, count] of [10000, checkout * 100, checkout * 60].entries()) {
    const x = (i - 1) * 288
    const color = [navy, blue, teal][i]
    tileBoard(g, x, 10, 10, 21, () => ice)
    for (let j = 0; j < Math.ceil(count / 100); j++) {
      const f = Math.min(1, (count - 100 * j) / 100)
      const px = x + ((j % 10) - 4.5) * 21
      const pz = (Math.floor(j / 10) - 4.5) * 21
      g.box([px - 9.5 * (1 - f), -13, pz], [19 * f, 18, 19], color)
    }
    say(g, x, 72, ['Visits', 'Checkout', 'Sales'][i], 215, -103)
    say(g, x, -73, count.toLocaleString('en-US'), 180, 105)
    if (i) {
      arc(g, [x - 184, 8, 0], [x - 104, 8, 0], 26, 0, color)
      say(g, x - 144, 76, (i === 1 ? checkout : 60) + '%', 88)
    }
  }
}
function join(g: World, count: number, sum: boolean) {
  slip(g, -302, 0, 'Order A', '$30')
  for (let i = 0; i < count; i++) {
    const y = (i - (count - 1) / 2) * 79
    arc(g, [-232, 0, 0], [-92, y, 0], 12, 0, blue, 3, i / count)
    packageBox(g, -45, y, 0)
    say(g, 76, y, 'A · $30', 105)
    if (sum) arc(g, [139, y, 0], [240, 0, 0], 12, 0, orange, 4, i / count)
  }
  say(g, -302, -130, 'One payment')
  if (sum) coins(g, 306, 3 * count, '$' + 30 * count)
  else say(g, 259, 0, count + (count === 1 ? ' match' : ' matches'))
}
function delivery(g: World, p: Vec, color: string) {
  g.box(p, [68, 34, 43], color)
  g.box(move(p, 38, -6), [24, 22, 43], navy)
  g.box(move(p, 38, 11), [17, 12, 38], ice)
  for (const s of [-1, 1]) for (const d of [-1, 1]) g.ball(move(p, s * 26, -16, 19 * d), 10, navy)
}
function times(g: World, last: number, kind: 'trip' | 'mean' | 'median') {
  const values = [10, 12, 14, last]
  const at = (t: number) => -305 + t * 6.7
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 111
    const c = kind === 'median' ? [ice, teal, teal, ice][i] : i === 3 ? orange : blue
    g.box([23, -26, z], [680, 6, 67], ice)
    g.box([(at(0) + at(values[i])) / 2, -17, z], [6.7 * values[i], 13, 46], c)
    if (kind === 'trip') delivery(g, [at(values[i] * g.phase), 14, z], c)
    else g.ball([at(values[i]), 6 + wave(g, i * 0.2) * 9, z], 13, c)
    g.label([-370, -10, z], values[i] + ' min', g.ink, 21, 91)
  }
  if (kind !== 'trip') {
    const m = kind === 'median' ? 13 : (36 + last) / 4
    const x = at(m)
    g.line([x, 9, -211], [x, 9, 210], navy, 4, 1, 140)
    say(g, x, 2, (kind === 'median' ? 'Median ' : 'Mean ') + n(m) + ' min', 229, 255)
  }
}
export const dataWalks: Record<string, Guide> = {
  framing: lesson(
    'The checkout team says 60% of visits end in a sale. The owner says fewer than one in five do. Which visits did they count?',
    [
      step(
        'Situation',
        'Start at the shop door',
        'Imagine 10,000 visits. A shopper who comes back tomorrow adds another visit. We want to know what happened during each visit.',
        (g) => {
          store(g, -218)
          arc(g, [-94, 19, 42], [46, 4, 20], 63)
          tileBoard(g, 205, 10, 10, 26, () => blue)
          say(g, -218, -152, 'Shop entrance')
          say(g, 205, -152, '100 visits per tile')
        },
      ),
      step(
        'Checkout',
        'How many reach the payment screen?',
        (x) =>
          'Blue tiles reached checkout. Each tile stands for 100 visits, so ' +
          x +
          ' tiles mean ' +
          (100 * x).toLocaleString('en-US') +
          ' checkout visits.',
        (g, x) => {
          tileBoard(g, -166, 10, 10, 30, (i) => (i < x ? blue : ice))
          say(g, -166, -160, '10,000 visits')
          meter(g, 207, 0, 268, x / 100)
          say(g, 207, 60, x + '% reach checkout')
        },
        ['Visits reaching checkout (%)', 10, 90, 1, 32],
        [0.1, 0.74],
      ),
      step(
        'Payment',
        'Count only the visits that reached checkout',
        (_, v) =>
          'Keep the payment success rate at 60%. Out of ' +
          v[1] * 100 +
          ' checkouts, ' +
          v[1] * 60 +
          ' end in a purchase.',
        (g, _, v) => {
          tileBoard(g, -203, 5, 2, 51, (i) => (i < 6 ? teal : ice))
          arc(g, [-61, 0, 0], [57, 0, 0], 58)
          slip(g, 210, 0, 'Paid', String(v[1] * 60), teal)
          say(g, -203, -144, '6 in 10 pay')
          say(g, 210, -144, v[1] * 100 + ' checkouts')
        },
      ),
      step(
        'Together',
        'The same sales answer two questions',
        (_, v) =>
          v[1] * 60 +
          ' paid visits divided by all 10,000 visits gives ' +
          n(v[1] * 0.6) +
          '%. Dividing by the ' +
          v[1] * 100 +
          ' checkout visits gives 60%. The number you divide by is the denominator.',
        (g, _, v) => visits(g, v[1]),
        undefined,
        [0.09, 0.69],
      ),
    ],
    [
      'Which visits belong in a payment success rate?',
      'Visits reaching checkout',
      'Every shop visit',
      'Only visits that reached checkout had a chance to pay there.',
    ],
    [
      'Can the shop sell more while checkout success stays at 60%?',
      'Yes, if more visits reach checkout',
      'No, 60% fixes total sales',
      'The same fraction of a larger group produces more purchases.',
    ],
  ),
  python: lesson(
    'A store terminal loses its connection and sends a receipt twice. A Python script has four rows. How much money can you safely report?',
    [
      step(
        'Situation',
        'A message can arrive more than once',
        'Read the order ID on each receipt. A and A are identical retries. B uses cents. C has no price yet.',
        (g) => {
          for (const [i, a] of ['A', 'A', 'B', 'C'].entries()) {
            const x = (i - 1.5) * 187
            slip(
              g,
              x,
              i === 1 ? 16 * wave(g) : 0,
              a,
              ['$12', '$12', '800¢', '?'][i],
              i === 1 ? orange : blue,
            )
          }
          arc(g, [-280, 87, 0], [-93, 100, 0], 40, 0, orange)
          say(g, 0, -142, '4 messages · 3 order IDs', 340)
        },
      ),
      step(
        'Duplicates',
        'Keep one record for order A',
        (x) =>
          x === 1
            ? 'One receipt gives $12. Save it under the order ID so the next copy has a match.'
            : 'Adding ' +
              x +
              ' copies gives $' +
              x * 12 +
              '. Looking up A first keeps the total at $12. If the amounts disagree, flag the conflict.',
        (g, x) => {
          for (let i = 0; i < x; i++) {
            const y = (i - (x - 1) / 2) * 70
            g.box([-230, y, 0], [212, 54, 25], i ? orange : blue)
            say(g, -230, y, 'A · $12', 165, 20)
          }
          arc(g, [-67, 0, 0], [100, 0, 0], 52)
          slip(g, 212, 0, 'A', '$12', teal)
          say(g, -230, -175, x + ' received')
          say(g, 212, -143, '1 kept')
        },
        ['Copies of receipt A', 1, 4, 1, 2],
      ),
      step(
        'Units',
        'Turn cents into dollars before adding',
        'Order B says 800 cents. Divide by 100 and it contributes $8. Now both amounts use the same unit.',
        (g) => {
          slip(g, -286, 0, 'B', '800¢')
          line(g, [-208, 0, 0], [-95, 0, 0])
          say(g, -155, 58, '÷ 100', 125)
          coins(g, 0, 8, 'B · $8')
          coins(g, 258, 12, 'A · $12')
        },
      ),
      step(
        'Result',
        'Report what is known and what is missing',
        'A and B add up to $20. Keep C as None in Python. A blank price leaves the total uncertain. A zero price would mean C was free.',
        (g) => {
          slip(g, -287, 0, 'A + B', '$20', teal)
          arc(g, [-209, 0, 0], [-91, 0, 0], 42)
          coins(g, 0, 20, '$20 known')
          slip(g, 267, 0, 'C', 'None', orange)
          say(g, 267, -139, '1 price missing')
        },
      ),
    ],
    [
      'What identifies a repeated payment here?',
      'A matching order ID and details',
      'A matching price alone',
      'Different orders can cost exactly the same amount.',
    ],
    [
      'C turns out to be free. What changes?',
      'The missing count falls to zero',
      'Known sales increase',
      'The sum stays $20. A recorded zero resolves the uncertainty.',
    ],
  ),
  sql: lesson(
    'One shopper pays $30 for a box containing two items. The SQL report shows $60. Where did the extra $30 come from?',
    [
      step(
        'Situation',
        'One payment covers both items',
        'One orders row holds the payment. The packing list has one row for each item. Both items carry order ID A.',
        (g) => {
          slip(g, -240, 0, 'A', '$30')
          for (let i = 0; i < 2; i++) {
            const x = 116 + 152 * i
            packageBox(g, x, 0, 0)
            arc(g, [-172, 0, 0], [x, 41, 0], 71 + 28 * i, 0, blue, 3, 0.5 * i)
            say(g, x, -111, 'A · item ' + (i + 1), 135)
          }
          say(g, -240, -111, '1 order')
        },
      ),
      step(
        'Join',
        'Follow the shared order ID',
        (x) =>
          'A join makes one row per matching pair. With ' +
          x +
          ' matching ' +
          (x === 1 ? 'item' : 'items') +
          ', the same payment appears ' +
          x +
          (x === 1 ? ' time.' : ' times.'),
        (g, x) => join(g, x, false),
        ['Items in order A', 1, 4, 1, 2],
      ),
      step(
        'Sum',
        'Add the repeated amounts',
        (_, v) =>
          'SUM reads every row. It reports ' +
          v[1] +
          ' × $30 = $' +
          30 * v[1] +
          '. The customer still paid only $30.',
        (g, _, v) => join(g, v[1], true),
      ),
      step(
        'Result',
        'Count money once per order',
        (_, v) =>
          'Group the ' +
          v[1] +
          ' item rows by order ID before joining. Now each order has one item count alongside one payment. Summing payments is safe again.',
        (g, _, v) => {
          for (let i = 0; i < v[1]; i++) packageBox(g, -303 + 33 * i, -35 + 26 * i, -i * 12)
          line(g, [-139, 0, 0], [-77, 0, 0])
          slip(g, 10, 0, 'A · $30', v[1] + (v[1] === 1 ? ' item' : ' items'), teal)
          line(g, [92, 0, 0], [193, 0, 0])
          coins(g, 276, 3, '$30 paid')
        },
      ),
    ],
    [
      'What does one row mean just after this join?',
      'One matching item and order',
      'One distinct payment',
      'The order row appears once for each matching item.',
    ],
    [
      'Would SUM(DISTINCT total) fix every order report?',
      'No, orders can cost the same',
      'Yes, it removes all repeated IDs',
      'DISTINCT total compares prices. Two different $30 orders should contribute $60.',
    ],
  ),
  exploration: lesson(
    'Three lunches arrived quickly. A road closure delayed the fourth. What wait should you quote to a customer, and how much driver time should you budget?',
    [
      step(
        'Situation',
        'Compare four delivery times',
        'Each lane measures time. Three drivers finish in 10, 12 and 14 minutes. The last driver takes 84. The long orange lane is a real trip.',
        (g) => times(g, 84, 'trip'),
        undefined,
        [0.04, 0.76],
      ),
      step(
        'Mean',
        'Share all four trips equally',
        (x) =>
          'Together the trips took ' +
          (36 + x) +
          ' minutes. Divide by four for a mean of ' +
          n((36 + x) / 4) +
          ' minutes. Every extra four minutes on the last trip adds one to the mean.',
        (g, x) => times(g, x, 'mean'),
        ['Last delivery (minutes)', 14, 96, 2, 84],
        [0.04, 0.76],
      ),
      step(
        'Median',
        'Look between the two middle times',
        (_, v) =>
          'Sort the times. Even with the last trip at ' +
          v[1] +
          ' minutes, 12 and 14 stay in the middle. Their average is the median, 13 minutes.',
        (g, _, v) => times(g, v[1], 'median'),
        undefined,
        [0.04, 0.76],
      ),
      step(
        'Together',
        'Choose a summary for the decision',
        (_, v) =>
          'Tell customers that the middle of these waits is 13 minutes. Budget ' +
          (36 + v[1]) +
          ' driver minutes for these trips. The mean times four recovers the whole workload.',
        (g, _, v) => {
          for (const [i, t] of [13, (36 + v[1]) / 4, v[1]].entries()) {
            const y = 109 - 105 * i
            say(g, -299, y, ['Median', 'Mean', 'Longest'][i], 143)
            meter(g, 13, y, 435, t / 96, [teal, blue, orange][i])
            say(g, 310, y, n(t) + ' min', 139)
          }
        },
      ),
    ],
    [
      'Which summary changes when the longest trip gets even longer?',
      'The mean',
      'The median',
      'The middle two times stay put. The total driver time rises.',
    ],
    [
      'Which value recovers total driver time when multiplied by four?',
      'Mean',
      'Median',
      'The mean divides total time by the number of trips.',
    ],
  ),
}
