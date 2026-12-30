import { normalCdf } from './caseMath'
import {
  type Guide,
  type World,
  type Vec,
  lesson,
  step,
  say,
  wave,
  platform,
  store,
  person,
  meter,
  arc,
  tileBoard,
  samples,
  series,
  n,
  teal,
  blue,
  white,
  ice,
  navy,
  orange,
  track,
} from './walkBasicsKit'
function reject(g: World, rate: number) {
  const falseCount = 99 * rate
  tileBoard(g, -222, 10, 10, 24, (i) => (i < rate ? orange : ice))
  say(g, -222, 118, '9,900 good parts')
  say(g, -222, -139, rate + '% flagged')
  arc(g, [-82, 0, 0], [72, 0, 0], 72, 0, orange)
  meter(g, 232, 0, 255, rate / 10, orange)
  say(g, 232, 82, falseCount + ' false alarms')
  say(g, 232, -85, 'Scale 0–990')
}
// Bring back the stacked bell curves from dataScenes.bell. The two curves
// share both axes. Halving the spread doubles the height, preserving area.
function share(g: World, replies: number, compare = false) {
  const depth = compare ? 284 : 88
  platform(g, 0, 650, depth, -69)
  const sizes = compare ? [replies, replies * 4] : [replies]
  const narrowest = 50 / Math.sqrt(sizes.at(-1)!)
  for (const [i, count] of sizes.entries()) {
    const width = 50 / Math.sqrt(count)
    const z = compare ? (i ? -117 : 117) : 0
    const point = (x: number, h = 0): Vec => [x * 10, h - 66, z]
    const curve = (x: number) =>
      point(x, ((173 * narrowest) / width) * Math.exp(-0.5 * (x / width) ** 2))
    const color = i ? teal : blue
    g.line(point(-32), point(32), navy, 3)
    for (let j = -64; j < 64; j++) {
      const a = j / 2,
        b = (j + 1) / 2
      g.face([point(a), curve(a), curve(b), point(b)], color, 0.32)
      g.line(curve(a), curve(b), color, 4)
    }
    for (const sign of [-1, 1]) {
      const x = sign * width
      g.line(point(x), curve(x), orange, 4)
      g.ball(curve(x), 7, orange)
    }
    g.ball(curve((6 * g.phase - 3) * width), 7, color)
    if (compare) {
      say(g, -247, 9, count + ' replies', 171, z)
      say(g, 242, 9, n(width) + ' points', 168, z)
    }
  }
  for (const v of [20, 40, 50, 60, 80]) {
    const x = (v - 50) * 10
    g.line([x, -66, depth / 2 - 14], [x, -66, depth / 2], navy, 3)
    say(g, x, -104, v + '%', 85, depth / 2)
  }
}
function trips(g: World, x: number) {
  for (let i = 0; i < 2; i++) {
    const z = (i - 0.5) * 200,
      c = i ? teal : blue
    const d = 20 - (i ? x : 0)
    g.box([6, -26, z], [602, 10, 88], ice)
    g.box([14 * d - 267, -15, z], [28 * d, 7, 61], c)
    const t = -267 + 28 * Math.min(d, 20 * g.phase)
    g.box([t, 18, z], [67, 30, 40], c)
    g.box([t, 40, z], [35, 19, 40], white)
    for (const s of [-1, 1]) for (const k of [-1, 1]) g.ball([t + 20 * s, 3, z + 17 * k], 9, navy)
    say(g, -339, 10, i ? 'New' : 'Old', 83, z)
    say(g, 338, 10, d + ' min', 113, z)
  }
}
function nullCurve(g: World, difference: number, shade = false) {
  const at = (x: number, h = 0): Vec => [111 * x, h - 101, 0]
  const h = (x: number) => 235 * Math.exp(-0.5 * (x / 0.8) ** 2)
  platform(g, 0, 733, 84, -103)
  for (let i = -64; i < 64; i++) {
    const u = i / 20,
      v = (i + 1) / 20,
      extreme = shade && Math.abs((u + v) / 2) >= difference
    const c = extreme ? orange : blue
    g.face([at(u), at(u, h(u)), at(v, h(v)), at(v)], c, extreme ? 0.95 : 0.24)
    g.line(at(u), at(v), c, extreme ? 11 : 3)
  }
  series(
    g,
    samples(129, (i) => at((i - 64) / 20, h((i - 64) / 20))),
  )
  for (const s of [-1, 1]) {
    const x = difference * s
    g.line(at(x), at(x, Math.max(82, h(x))), orange, 3)
    if (difference !== 0) say(g, 111 * x, -159, (s === 1 ? '+' : '−') + difference, 95)
  }
  say(g, 0, 169, 'No true difference', 278)
}
function group(g: World, x: number, sales: number, c: string) {
  tileBoard(g, x, 10, 10, 26, (i) => (i < sales ? c : ice))
  say(g, x, 126, x < 0 ? 'Original' : 'Redesign')
  say(g, x, -158, sales + '% purchased')
}
const margin = 196 * Math.sqrt((0.1 * 0.9 + 0.12 * 0.88) / 2000)
function interval(g: World, target: number) {
  const at = (v: number, y: number): Vec => [-236 + 120 * v, y, 0]
  const lo = 2 - margin,
    hi = 2 + margin
  g.line(at(-1, -64), at(5, -64), navy, 3)
  for (let i = -1; i <= 5; i++) {
    g.line(at(i, -72), at(i, -56), navy, 3)
    say(g, at(i, 0)[0], -100, String(i), 61)
  }
  g.box([4, 15, 0], [240 * margin, 22, 35], ice)
  track(g, [at(lo, 34), at(hi, 34)], blue, 7)
  g.ball(at(2, 34), 16, blue)
  for (const i of [lo, hi]) say(g, at(i, 0)[0], 78, n(i), 103)
  g.line(at(target, -66), at(target, 111), orange, 6, 1, 81)
  say(g, at(target, 0)[0], 146, 'Goal ' + target, 172)
  say(g, 0, -155, 'Gain in percentage points', 371)
}
function shoppers(g: World, x: number, loyal: number, buys = false) {
  if (buys) {
    tileBoard(g, x, 10, 10, 25, (i) =>
      i < loyal ? (i % 10 < 3 ? teal : ice) : i % 10 === 0 ? orange : ice,
    )
    say(g, x, -154, n(10 + 0.2 * loyal) + '% buy')
  } else {
    platform(g, x, 288, 234)
    for (let i = 0; i < 10; i++)
      person(
        g,
        [x + ((i % 5) - 2) * 51, -51 + 9 * wave(g, i / 10), i < 5 ? -57 : 57],
        i < loyal / 10 ? teal : orange,
        1.12,
      )
    say(g, x, -154, loyal + '% loyal')
  }
  say(g, x, 117, x < 0 ? 'Coupon' : 'No coupon')
}
export const statsWalks: Record<string, Guide> = {
  bayes: lesson(
    'A factory scanner detects 95% of defects. The red light comes on. Why might the part in your hand still be perfectly good?',
    [
      step(
        'Situation',
        'Count the chances for a false alarm',
        'Only 100 of the 10,000 parts are faulty. Each tile represents 100 parts, so just one orange tile is faulty. This starting share is the base rate.',
        (g) => {
          tileBoard(g, -176, 10, 10, 27, (i) => (i === 0 ? orange : ice))
          arc(g, [-295, 2, -120], [156, 35, 0], 136, 0, orange)
          platform(g, 229, 145, 130)
          for (let i = 0; i < 4; i++) g.box([229, 9 * i - 31, 0], [95, 7, 81], orange)
          say(g, -176, -151, '100 batches')
          say(g, 229, -151, '100 faulty parts')
        },
        undefined,
        [0.1, 0.63],
      ),
      step(
        'Hits',
        'Start with the 100 faulty parts',
        'The scanner catches 95 of the 100 faults. Five slip through. This tells us how often a faulty part triggers an alert.',
        (g) => {
          tileBoard(g, -186, 10, 10, 26, (i) => (i < 95 ? teal : orange))
          say(g, -186, -150, '100 faults')
          meter(g, 203, 45, 299, 0.95, teal)
          say(g, 203, 95, '95 detected')
          meter(g, 203, -75, 299, 0.05, orange)
          say(g, 203, -24, '5 missed')
        },
      ),
      step(
        'False alarms',
        'Now scan all 9,900 good parts',
        (x) =>
          'Even at ' +
          x +
          '%, good parts trigger ' +
          99 * x +
          ' alerts. There are many more chances to raise a false alarm than to catch a fault.',
        (g, x) => reject(g, x),
        ['False alarm rate (%)', 0, 10, 1, 5],
      ),
      step(
        'Result',
        'Stand at the reject bin',
        (_, v) =>
          'Count only the alerts. Of ' +
          (95 + 99 * v[2]) +
          ' flags, 95 are real faults. That gives ' +
          n(9500 / (95 + 99 * v[2])) +
          '%. Bayes’ rule connects this share to the original defect rate.',
        (g, _, v) => {
          const f = 99 * v[2],
            q = 95 / (95 + f)
          say(g, -194, 122, '95 real faults')
          say(g, 194, 122, f + ' false alarms')
          g.box([-314 * (1 - q), 0, 0], [628 * q, 68, 91], teal)
          if (f) g.box([314 * q, 0, 0], [628 * (1 - q), 68, 91], orange)
          arc(g, [-194, 94, 0], [-314 * (1 - q), 40, 0], 24, 0, teal)
          if (f) arc(g, [194, 94, 0], [314 * q, 40, 0], 24, 0, orange)
          say(g, 0, -126, n(100 * q) + '% of alerts are real faults', 423)
        },
      ),
    ],
    [
      'Which group answers “Is this alert real?”',
      'All flagged parts',
      'All faulty parts',
      'You already know the light came on. Restrict the count to parts with a light.',
    ],
    [
      'With 5% false alarms, what happens if fewer parts are faulty?',
      'A smaller share of alerts is real',
      'The detector catches a larger fraction of defects',
      'Fewer faults create fewer true alerts while good parts can still trigger false ones.',
    ],
  ),
  sampling: lesson(
    'Two pollsters ask about a new park. One reports 52% support and the other reports 40%. Could both have drawn a fair sample?',
    [
      step(
        'Situation',
        'Two groups of 25 give different answers',
        'Each square is one respondent. Blue means yes. Even in a city split exactly in half, separate random draws can give 13 or 10 yes votes.',
        (g) => {
          for (const x of [-190, 190]) {
            tileBoard(g, x, 5, 5, 52, (i) => (i < (x < 0 ? 13 : 10) ? blue : ice))
            say(g, x, -155, x < 0 ? '13 of 25 · 52%' : '10 of 25 · 40%')
          }
        },
        undefined,
        [0.13, 0.72],
      ),
      step(
        'Repeat',
        'Collect the results of many polls',
        'Imagine repeating the poll independently. Taller parts of this approximate curve mark more common results. Orange marks one typical step, called a standard error, either side of 50%.',
        (g) => {
          share(g, 25)
          say(g, 0, 156, '25 replies · 10 points', 327)
        },
      ),
      step(
        'Sample size',
        'Increase the number of independent replies',
        (x) =>
          'For a 50–50 city, the standard error is 50 divided by the square root of ' +
          x +
          '. That gives ' +
          n(50 / Math.sqrt(x)) +
          ' percentage points. Watch the orange marks move closer.',
        (g, x) => {
          share(g, x)
          say(g, 0, 156, n(50 / Math.sqrt(x)) + ' points', 295)
        },
        ['Replies per poll', 25, 400, 25, 100],
      ),
      step(
        'Result',
        'How many replies halve the typical error?',
        (_, v) =>
          'Go from ' +
          v[2] +
          ' to ' +
          4 * v[2] +
          ' replies. The teal curve is half as wide and twice as tall. More polls land near 50%. A larger sample still misses people the survey leaves out.',
        (g, _, v) => share(g, v[2], true),
        undefined,
        [-0.18, 0.5],
      ),
    ],
    [
      'What varies across polls in this example?',
      'The people selected',
      'The city’s support rate',
      'Random selection changes the mix even if the city stays exactly 50–50.',
    ],
    [
      'What halves the standard error?',
      'Four times as many replies',
      'Twice as many replies',
      'The square root of four is two. This assumes independent replies from the same population.',
    ],
  ),
  hypotheses: lesson(
    'A bus company measures a two-minute saving on a shortcut. Could ordinary traffic variation produce a gap this large if both routes were equally fast?',
    [
      step(
        'Situation',
        'Measure the difference in average trip times',
        'In the trial the old route takes 20 minutes and the shortcut takes 18 on average. Positive savings favor the shortcut.',
        (g) => trips(g, 2),
        undefined,
        [0.08, 0.66],
      ),
      step(
        'Null model',
        'Imagine both routes are equally fast',
        'If the true saving is zero, repeated trials still produce different results. We model them with a bell curve centered on zero. The orange marks show one standard error, 0.8 minutes.',
        (g) => nullCurve(g, 0.8),
      ),
      step(
        'Distance',
        'Count standard errors from zero',
        (x) =>
          'A gap of ' +
          x +
          ' minutes is ' +
          n(x / 0.8) +
          ' standard errors from zero. The marks sit equally far out because either route could look faster by chance.',
        (g, x) => nullCurve(g, x),
        ['Observed saving (minutes)', 0.4, 2.8, 0.2, 2],
      ),
      step(
        'Result',
        'Count results at least this extreme',
        (_, v) =>
          'Under that equal-speed model, the chance of a gap of ' +
          v[2] +
          ' minutes or more in either direction is about ' +
          n(200 * normalCdf(-v[2] / 0.8)) +
          '%. This two-sided probability is the p-value.',
        (g, _, v) => nullCurve(g, v[2], true),
      ),
    ],
    [
      'Why count the left tail too?',
      'An equally large delay also counts',
      'It doubles the observed saving',
      'A two-sided test treats a large gap in either direction as evidence.',
    ],
    [
      'What does the p-value assume?',
      'The equal-speed model holds',
      'The shortcut is better',
      'It measures how surprising the data would be under the null model. It does not give the probability that model is true.',
    ],
  ),
  experiments: lesson(
    'A redesigned checkout earns 40 more purchases in a trial. The change costs enough that it needs one extra purchase per 100 visits. Is the gain convincing?',
    [
      step(
        'Situation',
        'Give the two designs a fair comparison',
        'Randomly assign 2,000 visitors to each version. Count everyone assigned, including people who leave before the final screen.',
        (g) => {
          for (const x of [-227, 227]) {
            store(g, x, x < 0 ? blue : teal)
            arc(
              g,
              [0, 64, 0],
              [x - Math.sign(x) * 91, 9, 0],
              69,
              0,
              x < 0 ? blue : teal,
              4,
              x < 0 ? 0.5 : 0,
            )
            say(g, x, -152, x < 0 ? 'Original · 2,000' : 'Redesign · 2,000')
          }
          person(g, [0, 7, 0], orange)
        },
      ),
      step(
        'Rates',
        'Compare purchases per hundred visitors',
        'The original got 200 purchases and the redesign got 240. Divide each by 2,000. The difference is 12% − 10% = 2 percentage points. One tile represents 20 people.',
        (g) => {
          group(g, -195, 10, blue)
          group(g, 195, 12, teal)
        },
        undefined,
        [0.08, 0.7],
      ),
      step(
        'Uncertainty',
        'Compare the whole interval with the goal',
        (x) =>
          'The blue dot is the observed gain. An approximate 95% confidence interval runs from ' +
          n(2 - margin) +
          ' to ' +
          n(2 + margin) +
          ' points. The orange line marks the ' +
          x +
          '-point gain needed to pay for the change.',
        (g, x) => interval(g, x),
        ['Required gain (points)', 0, 4.5, 0.25, 1],
      ),
      step(
        'Result',
        'Would you roll out this design?',
        (_, v) =>
          v[2] < 2 - margin
            ? 'Even the low end clears your target. Check other costs and side effects before launch.'
            : v[2] > 2 + margin
              ? 'Even the high end falls short of your target. The trial gives little reason to launch at this cost.'
              : 'This trial still allows gains that fall short of your target. Plan a more precise test before committing.',
        (g, _, v) => {
          interval(g, v[2])
          say(
            g,
            -271,
            81,
            v[2] < 2 - margin ? 'Clears goal' : v[2] > 2 + margin ? 'Below goal' : 'Uncertain',
            158,
          )
        },
      ),
    ],
    [
      'Which people belong in the denominator?',
      'Everyone assigned to that version',
      'Only people reaching the last page',
      'The design itself can affect who reaches the last page.',
    ],
    [
      'Does evidence of a positive lift guarantee the redesign pays for itself?',
      'No, the gain may be too small',
      'Yes, any gain covers costs',
      'Compare the plausible size of the gain with the minimum worthwhile effect.',
    ],
  ),
  causality: lesson(
    'A store sends coupons mostly to regulars. The recipients buy more often. How many purchases did the coupon itself cause?',
    [
      step(
        'Situation',
        'Regular customers already buy more',
        'Imagine a shop where a coupon changes nothing. Regulars buy on 30% of visits. New customers buy on 10%. Watch how a preference for sending offers to regulars changes the numbers.',
        (g) => {
          store(g, 0)
          for (const x of [-278, 278]) {
            person(g, [x, -58, 0], x < 0 ? teal : orange, 1.65)
            say(g, x, -142, x < 0 ? 'Regular · 30%' : 'New · 10%')
            arc(g, [x, 36, 0], [x * 0.44, 9, 0], 70, 0, x < 0 ? teal : orange)
          }
        },
      ),
      step(
        'Mix',
        'Look at the two groups before the offer',
        'Teal shoppers are regulars. They make up 80% of coupon recipients but only 20% of the comparison group. Loyalty affects both the offer and the purchase.',
        (g) => {
          shoppers(g, -191, 80)
          shoppers(g, 191, 20)
        },
      ),
      step(
        'Rates',
        'Count sales within each mix',
        'Each tile is a visit. Colored tiles are purchases. Regulars contribute three sales per ten and new shoppers one. That gives 26 sales with coupons and 14 without, per hundred visits.',
        (g) => {
          shoppers(g, -194, 80, true)
          shoppers(g, 194, 20, true)
        },
        undefined,
        [0.12, 0.71],
      ),
      step(
        'Result',
        'Compare the same mix on both sides',
        (x) =>
          'Give each group ' +
          x +
          '% regulars. Both rates become ' +
          n(10 + 0.2 * x) +
          '%. The gap came from loyalty, a confounder. In real data, other differences can still hide a true effect.',
        (g, x) => {
          shoppers(g, -194, x, true)
          shoppers(g, 194, x, true)
        },
        ['Regulars in both groups (%)', 0, 100, 10, 50],
        [0.12, 0.71],
      ),
    ],
    [
      'Why did coupon recipients buy more?',
      'More were regular customers',
      'The coupon changed the price they paid in this example',
      'In the example, regulars buy more with or without a coupon.',
    ],
    [
      'Does matching loyalty eliminate every possible bias?',
      'No, other differences may remain',
      'Yes, the groups are now identical',
      'A shop may also target offers by unrecorded purchase intent.',
    ],
  ),
}
