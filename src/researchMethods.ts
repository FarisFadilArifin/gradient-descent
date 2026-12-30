import type { ResearchLesson } from './researchSpec'
import type { World, Vec } from './world'

const blue = '#155cff',
  teal = '#009688',
  orange = '#e47729',
  ice = '#cadff9'
const { cos, sin, PI } = Math
const fmt = (v: number) => Number(v.toPrecision(4))
const view: [number, number] = [0.29, 0.26]
// Transform the whole unit sphere, not just a ring in the image plane.
// The rolling meridian marks matching directions on both objects.
function shell(g: World, x: number, axes: Vec, scale: number, angle: number) {
  const point = (a: number, b: number): Vec => [
    x + scale * axes[0] * cos(a) * cos(b),
    scale * axes[1] * sin(b),
    scale * axes[2] * sin(a) * cos(b),
  ]
  const tint = x < 0 ? teal : blue
  for (let i = 0; i < 24; i++)
    for (let j = -6; j < 6; j++) {
      const a = (i * PI) / 12,
        b = (j * PI) / 12,
        k = PI / 12
      g.face(
        [point(a, b), point(a + k, b), point(a + k, b + k), point(a, b + k)],
        tint,
        0.13 + 0.06 * cos(a) * cos(b),
        tint,
        0.78,
      )
    }
  const longitude = 2 * PI * g.phase
  for (let j = -10; j < 10; j++)
    g.line(point(longitude, (j * PI) / 20), point(longitude, ((j + 1) * PI) / 20), tint, 3, 0.8)
  const chosen = point(0, angle)
  g.arrow([x, 0, 0], chosen, orange, 6)
  g.ball(chosen, 10, orange)
}
function stretch(g: World, axes: Vec, angle: number, caption: string) {
  const scale = 158 / Math.max(1.7, ...axes)
  shell(g, -229, [1, 1, 1], scale, angle)
  shell(g, 214, axes, scale, angle)
  g.arrow([-69, 0, 0], [18, 0, 0], g.ink, 3)
  g.label([-229, -146, 0], 'Unit sphere', g.ink, 24, 265)
  g.label([214, -146, 0], '× ' + axes.map(fmt).join('  /  '), g.ink, 23, 342)
  g.heading(caption, g.ink, 24, false)
}

const singular: ResearchLesson = {
  id: 'singular-values',
  after: 'pca',
  title: 'Singular values and lost directions',
  subtitle: 'Can a layer amplify one signal while erasing another?',
  terms: [
    'matrix geometry',
    'SVD',
    'condition number',
    'rank',
    'Jacobian',
    'dynamical isometry',
    'gradient flow',
  ],
  guide: {
    intro:
      'A motion sensor follows a robot arm. A sideways nudge looks twice as big on screen. An upward nudge nearly disappears. Can you recover the original motion?',
    steps: [
      {
        tab: 'Situation',
        title: 'Try the same nudge in two directions',
        view,
        control: ['Angle in degrees', 0, 90, 5, 35],
        note: (v) =>
          'The orange arrow starts one unit long. At ' +
          v +
          '° it leaves the sensor with length ' +
          fmt(Math.hypot(2 * cos((v * PI) / 180), 0.5 * sin((v * PI) / 180))) +
          '. Try 0° and 90°. The blue surface shows every possible result for a unit nudge.',
        draw: (g, v) =>
          stretch(g, [2, 0.5, 1], (v * PI) / 180, 'Same input length  →  different output lengths'),
      },
      {
        tab: 'Axes',
        title: 'How thin can the output get?',
        view,
        control: ['Vertical gain', 0, 1, 0.1, 0.3],
        note: (v) =>
          v === 0
            ? 'All vertical positions collapse to the same result. One direction is lost. The matrix now has rank two.'
            : 'The three axis lengths are the singular values in this aligned example. The longest is 2 and the shortest is ' +
              v +
              '. Their ratio is ' +
              fmt(2 / v) +
              ', the condition number. Move toward zero.',
        draw: (g, v) =>
          stretch(
            g,
            [2, v, 1],
            PI / 2,
            v === 0 ? 'Flat disk · one lost direction' : 'Longest ÷ shortest = ' + fmt(2 / v),
          ),
      },
      {
        tab: 'Noise',
        title: 'What happens when you undo the distortion?',
        view,
        control: ['Vertical gain', 0.05, 1, 0.05, 0.1],
        note: (v) =>
          'A sensor error of 0.05 becomes an error of ' +
          fmt(0.05 / v) +
          ' after dividing by ' +
          v +
          '. The stretched surface on the right shows all possible reconstructed errors for a measurement error of size 0.05. Both shapes use the same scale.',
        draw: (g, v) => {
          const scale = 135 * v
          shell(g, -215, [1, 1, 1], scale, PI / 2)
          shell(g, 215, [0.5, 1 / v, 1], scale, PI / 2)
          g.label([-215, -168, 0], 'Measured · 0.05', g.ink, 23, 330)
          g.label([215, -168, 0], 'Recovered · ' + fmt(0.05 / v), g.ink, 23, 340)
          g.arrow([-47, 0, 0], [47, 0, 0], g.ink, 3)
          g.heading('Undoing a weak gain also amplifies noise', g.ink, 23, false)
        },
      },
      {
        tab: 'Layers',
        title: 'What if several layers stretch the same way?',
        view,
        control: ['Aligned layers', 1, 4, 1, 2],
        note: (n) =>
          'Each layer doubles one axis and halves another. After ' +
          n +
          ' the longest radius is ' +
          2 ** n +
          ' and the shortest is ' +
          0.5 ** n +
          '. The volume stays the same. Even a network that preserves volume can lose useful detail.',
        draw: (g, n) =>
          stretch(
            g,
            [2 ** n, 0.5 ** n, 1],
            0,
            'Condition number  ' + 4 ** n + '   ·   volume unchanged',
          ),
      },
    ],
    recall: [
      [
        'A sensor halves vertical motion. What does its inverse do to vertical measurement noise?',
        'Doubles it',
        'Halves it',
        'Reconstruction divides the measured value and its error by 0.5.',
      ],
      [
        'One singular value is zero. Can any exact inverse restore every input?',
        'No',
        'Yes, with enough precision',
        'Two different inputs can produce the very same observation.',
      ],
    ],
  },
  review: ['Noise', 'Axes'],
  math: {
    title: 'Recover the geometry behind the numbers',
    explanation:
      'A linear map can turn the input axes, stretch them independently and turn the result again. The singular value decomposition (SVD) writes those three operations from right to left. Orthogonal turns can also include reflections.',
    formula: 'A = U Σ Vᵀ     ·     κ₂ = σmax / σmin',
    takeaway:
      'For an invertible square matrix the ratio measures worst-case relative sensitivity. In a network the local map is the Jacobian J. Backpropagation multiplies by Jᵀ. Both have the same singular values, but their input and output directions swap. The product of the largest stretches is only an upper bound unless the directions line up.',
  },
  experiment:
    'Both layers have the same three singular values. Swap the two gains in the second layer. Predict the total stretch on each axis before running.',
  python: `first = [2, 0.5, 1]
for second in [first, [0.5, 2, 1]]:
    axes = [a*b for a, b in zip(first, second)]
    print(axes, "condition", max(axes)/min(axes))`,
  output: '[4, 0.25, 1] condition 16.0\n[1.0, 1.0, 1] condition 1.0',
  check: [
    'Two layers both have condition number 4. Must the pair have condition number 16?',
    'No, the second can undo the first',
    'Yes, the ratios always multiply',
    'A stretch by 2 followed by 0.5 restores that axis. Direction matters even when both layers have identical singular values.',
  ],
  research: {
    question: 'Can two networks with the same average stretch train at different speeds?',
    method:
      'Match depth, activation, training batches and initial mean squared stretch. Compare several random and orthogonal starts. For each seed, measure the smallest, middle and largest singular values of the input-to-output Jacobian on the same examples. Track updates to a fixed validation loss, including runs that never reach it.',
    limitation:
      'A well-conditioned matrix can still shrink every signal. A tiny multiple of the identity has condition number 1. Report absolute scales too. A measurement at initialization can change during training.',
    papers: [
      [
        'Boyd · The geometry of singular values',
        'https://web.stanford.edu/class/archive/ee/ee263/ee263.1082/lectures/symm2.pdf#page=13',
      ],
      ['Pennington, Schoenholz & Ganguli · Dynamical isometry', 'https://arxiv.org/abs/1711.04735'],
    ],
  },
}

// Each page represents one issue date. A forecast can be used for fitting
// only when its target has both happened and been reported.
function calendar(
  g: World,
  today: number,
  horizon: number,
  delay: number,
  chosen: number,
  fold: boolean,
) {
  const day = (n: number) => (n - 6.5) * 66
  const lift = (n: number) => 6 + (n === chosen || n === today ? 9 * (1 + sin(2 * PI * g.phase)) : 0)
  for (let n = 1; n <= 12; n++) {
    const ok = n + horizon + delay <= today
    const color = n === today ? blue : n > today ? ice : ok ? teal : orange
    const x = day(n),
      y = lift(n)
    g.box([x, y, 0], [59, 9, 134], color)
    g.box([x, y + 7, 0], [53, 6, 114], color)
    g.box([x, y + 11, 37], [49, 3, 19], '#f3f8ff')
    for (const k of [-1, 1]) g.box([x + 14 * k, y + 14, -53], [6, 14, 14], '#6481a4')
    g.label([x, -58, 25], String(n), g.ink, 22, 49)
    if (fold && ok) g.line([x, y + 14, 16], [x, y + 14, -12], '#f3f8ff', 8)
  }
  const start = day(chosen),
    end = day(chosen + horizon)
  const p = (u: number): Vec => [start + (end - start) * u, 27 + 90 * sin(u * PI), -8]
  for (let i = 0; i < 24; i++) g.line(p(i / 24), p((i + 1) / 24), blue, 4)
  g.ball(p(g.phase), 10, blue)
  g.label([(start + end) / 2, 148, 0], chosen + ' → ' + (chosen + horizon), g.ink, 26, 218)
  const x = day(today)
  g.box([x, -20, 0], [6, 12, 219], blue)
  g.label([x, -130, 0], 'Today · ' + today, g.ink, 23, 189)
  const last = today - horizon - delay
  g.heading('Last usable training day  ' + last, g.ink, 23, false)
  g.heading('Teal · ready      Orange · still waiting', g.ink, 22, true)
}
const calendarView: [number, number] = [0.08, 0.58]
const forecast: ResearchLesson = {
  id: 'forecast-gaps',
  after: 'forecast',
  title: 'When a forecast sees the future',
  subtitle: 'Which past orders have answers you could actually know today?',
  terms: [
    'rolling origin',
    'lookahead',
    'label leakage',
    'delayed labels',
    'backtesting',
    'time series cross validation',
    'gap',
  ],
  guide: {
    intro:
      'A bakery predicts sales three days ahead. You’re testing the forecast after closing on day 8. Can you train on a forecast made yesterday?',
    steps: [
      {
        tab: 'Situation',
        title: 'Follow yesterday’s forecast to its answer',
        view: calendarView,
        note: 'The blue arc runs from day 7 to day 10. Yesterday’s forecast needs sales from day 10, which is still in the future. Only the teal dates have answers by closing time today.',
        draw: (g) => calendar(g, 8, 3, 0, 7, false),
      },
      {
        tab: 'Horizon',
        title: 'How far back must the last training row start?',
        view: calendarView,
        control: ['Days ahead', 1, 4, 1, 3],
        note: (h) =>
          'Day ' +
          (8 - h) +
          ' is the last start whose answer arrives by day 8. Leave ' +
          (h - 1) +
          ' earlier start dates out immediately before today. The forecast horizon controls this gap.',
        draw: (g, h) => calendar(g, 8, h, 0, 8 - h, false),
      },
      {
        tab: 'Delay',
        title: 'What if the sales report takes another day?',
        view: calendarView,
        control: ['Reporting delay', 0, 3, 1, 1],
        note: (d) =>
          'A sale on day ' +
          (8 - d) +
          ' reaches you on day 8. For a three-day forecast, the last usable start is day ' +
          (5 - d) +
          '. Check when a value arrived as well as the date printed on it.',
        draw: (g, d) => calendar(g, 8, 3, d, 5 - d, false),
      },
      {
        tab: 'Replay',
        title: 'Move the test date and rebuild the training set',
        view: calendarView,
        control: ['Test day', 6, 9, 1, 8],
        note: (t) =>
          'Keep a three-day horizon and a one-day reporting delay. Fit on starts 1 through ' +
          (t - 4) +
          ', predict day ' +
          (t + 3) +
          ' and save the forecast. Score it after the report arrives. Repeating this is rolling-origin evaluation.',
        draw: (g, t) => calendar(g, t, 3, 1, t, true),
      },
    ],
    recall: [
      [
        'After closing on day 8, is the answer for a three-day forecast made on day 6 available?',
        'No, it needs day 9',
        'Yes, day 6 has passed',
        'Availability depends on the target date. Day 6 is only the start.',
      ],
      [
        'The sales report is delayed a day. What moves earlier?',
        'The last usable training start',
        'The date you want to predict',
        'Keep the business question fixed and remove training answers that have not arrived.',
      ],
    ],
  },
  review: ['Situation', 'Delay'],
  math: {
    title: 'Turn the clock into a split rule',
    explanation:
      'Let i be the day a forecast was issued, h its horizon, d the reporting delay and t the current day after reports arrive. Keep a training example only if its answer has arrived.',
    formula: 'i + h + d ≤ t     ·     gap = h + d − 1',
    takeaway:
      'The gap counts daily rows strictly between the last training start and the first test start. This formula assumes one row per day and fixed delays. For irregular records, compare timestamps directly. If forecasts go out before closing, a same-day total may still be unavailable.',
  },
  experiment:
    'This bakery predicts the mean of all eligible target days. Run the replay, then set delay to zero. Notice which actual observations each version learns from.',
  python: `sales = [4, 7, 5, 8, 6, 10, 12, 9, 11, 15, 13, 16]
horizon, delay = 3, 1
for today in [6, 7, 8, 9]:
    starts = [i for i in range(1, today)
              if i + horizon + delay <= today]
    known = [sales[i + horizon - 1] for i in starts]
    guess = sum(known) / len(known)
    actual = sales[today + horizon - 1]  # scored later
    print(today, starts[-1], round(guess, 2), actual)`,
  output: '6 2 7.0 11\n7 3 8.0 15\n8 4 9.0 13\n9 5 9.0 16',
  check: [
    'A five-day forecast is issued after reports arrive on day 20. Reports lag by two days. What is the latest eligible start?',
    'Day 13',
    'Day 15',
    'Day 13 targets day 18. The report arrives on day 20. A day 15 forecast would need a report from day 22.',
  ],
  research: {
    question: 'How much optimism comes from using reports too soon?',
    method:
      'Freeze the test dates and compare two replays. One uses the historical release times. The other deliberately treats delayed sales as available immediately. Refit each preprocessing step inside each window. Compare absolute errors by date, including a seasonal baseline available at issue time.',
    limitation:
      'A contaminated replay can even score worse by chance. Inspect the actual timestamps. Errors on adjacent dates may move together, so resample blocks of dates when estimating uncertainty.',
    papers: [
      ['Hyndman & Athanasopoulos · Time series cross-validation', 'https://otexts.com/fpp3/tscv.html'],
      [
        'scikit-learn · TimeSeriesSplit and the gap parameter',
        'https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html',
      ],
    ],
  },
}
export const researchMethods: ResearchLesson[] = [singular, forecast]
