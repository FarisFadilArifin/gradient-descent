import { short as f, type Trace } from './traceSpec.ts'
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
export default {
  'first-lab': {
    title: 'How can the model improve without fixing a mistake?',
    setup:
      'One dot is really teal. Give teal a starting score of −1 and blue a fixed score of zero. Add a small correction to teal. Watch the cost before the winner changes.',
    control: 'Correction to the teal score',
    range: [0, 3, 0.1, 0.4],
    steps(x) {
      const z = x - 1,
        p = sigmoid(z)
      return [
        [
          'Score gap',
          '−1 + ' + x,
          z,
          '',
          'The gap tells you which color wins. A tie gives both colors the same probability.',
        ],
        [
          'Teal chance',
          '100 ÷ (1 + exp(' + f(-z) + '))',
          p * 100,
          '%',
          'Exponentiation turns a score gap into odds. Dividing those odds by one plus the odds puts the answer between zero and one.',
        ],
        [
          'Cost',
          '−ln(' + f(p) + ')',
          -Math.log(p),
          '',
          'Because the label is teal, the penalty uses its probability. Lower cost means more probability reached the true color.',
        ],
      ]
    },
    read: (x) =>
      x === 1
        ? 'Exactly even odds. A tie rule decides the class but has no effect on the cost.'
        : x < 1
          ? 'Blue still wins. Compare the cost with the cost at zero correction. The penalty can move even while the label stays blue.'
          : 'Teal now wins. Increasing the gap further keeps lowering the penalty, with smaller gains.',
  },
  'linear-regression': {
    title: 'What does one slow print job do to the slope?',
    setup:
      'The first two jobs took 4 and 5 minutes for 10 and 20 pages. Change the time of the 30-page job and predict the time for 25 pages. Center pages at their mean of 20.',
    control: 'Last job (minutes)',
    range: [2, 14, 0.5, 8],
    steps(t) {
      const y = (9 + t) / 3,
        w = (t - 4) / 20
      return [
        [
          'Mean time',
          '(4 + 5 + ' + t + ') ÷ 3',
          y,
          'min',
          'At the mean page count the fitted time equals the mean observed time.',
        ],
        [
          'Cross sum',
          '−10 × 4 + 0 × 5 + 10 × ' + t,
          10 * (t - 4),
          '',
          'Centered pages sum to zero. Subtracting mean time from every outcome therefore cancels in the cross sum.',
        ],
        [
          'Slope',
          f(10 * (t - 4)) + ' ÷ (100 + 0 + 100)',
          w,
          'min/page',
          'Divide the cross sum by squared page deviations. Time and pages now have different units.',
        ],
        [
          'Forecast',
          f(y) + ' + 5 × ' + f(w),
          y + 5 * w,
          'min',
          'Start at 20 pages and travel five pages along the fitted line. This avoids extrapolating to an empty job to find the intercept.',
        ],
      ]
    },
    read: (t) =>
      t === 4
        ? 'Equal endpoint times flatten the line. The middle job still sets its height.'
        : t < 4
          ? 'The last job is faster than the first. This sample gives a negative slope despite the extra pages.'
          : 'Each extra minute on the last job adds 1/3 minute to the mean and another 5/20 minute through the slope.',
  },
  'logistic-regression': {
    title: 'What does one extra round buy?',
    setup:
      'A beginner starts with odds of one correct answer to four incorrect. Each practice round doubles those odds. Keep an eye on the gain from just one more round.',
    control: 'Completed rounds',
    range: [0, 7, 1, 1],
    steps(n) {
      const o = 0.25 * 2 ** n,
        p = o / (1 + o)
      return [
        [
          'Log odds',
          'ln(0.25) + ' + n + ' × ln(2)',
          Math.log(o),
          '',
          'Each fixed addition on this scale becomes multiplication on the odds scale.',
        ],
        [
          'Odds',
          '0.25 × 2^' + n,
          o,
          '',
          'Odds of 2 mean two expected successes per failure. Probabilities cannot be read directly from this number.',
        ],
        [
          'Probability',
          '100 × ' + o + ' ÷ ' + f(1 + o),
          100 * p,
          '%',
          'Count successes among all attempts, including the failures in the denominator.',
        ],
        [
          'Next gain',
          '100 × (2 × ' + o + ' / ' + f(1 + 2 * o) + ' − ' + f(p) + ')',
          100 * ((2 * o) / (1 + 2 * o) - p),
          'points',
          'Subtract the starting probability from the probability after another doubling.',
        ],
      ]
    },
    read: (n) =>
      n < 2
        ? 'Odds start below one. A doubling near even odds changes probability more than a doubling near certainty.'
        : n === 2
          ? 'One-to-one odds means 50%. Another round raises the chance to two thirds.'
          : 'The same multiplier now buys progressively fewer percentage points because probability approaches a ceiling.',
  },
  trees: {
    title: 'Which question separates the queue?',
    setup:
      'For 0 through 5 jobs ahead, same-day outcomes are yes, yes, no, yes, no, no. Split after a selected queue length. The parent has three successes out of six.',
    control: 'Largest queue in left branch',
    range: [0, 4, 1, 2],
    steps(k) {
      const n = k + 1,
        h = [1, 2, 2, 3, 3][k],
        l = h / n,
        r = (3 - h) / (6 - n),
        a = n / 6
      return [
        [
          'Left success',
          h + ' ÷ ' + n,
          l,
          '',
          'Only rows at or below the threshold enter the left branch.',
        ],
        [
          'Right success',
          3 - h + ' ÷ ' + (6 - n),
          r,
          '',
          'Subtract the left counts from the parent totals. Both children must contain observations.',
        ],
        [
          'Rate gap',
          f(l) + ' − ' + f(r),
          l - r,
          '',
          'A big difference makes the split useful, provided both groups carry enough weight.',
        ],
        [
          'Gini gain',
          '2 × ' + f(a) + ' × ' + f(1 - a) + ' × ' + f(l - r) + '²',
          2 * a * (1 - a) * (l - r) ** 2,
          '',
          'Multiply the squared gap by twice the product of the two group shares. That discounts tiny branches.',
        ],
      ]
    },
    read: (k) =>
      k === 1 || k === 3
        ? 'This ties the best gain. One side is pure and the other still needs work.'
        : k === 2
          ? 'The balanced split looks tidy but the two groups have similar outcomes. Try moving the boundary one job.'
          : 'A branch with one example is perfectly pure. The rest of the queue still dominates the score.',
  },
  'gradient-boosting': {
    title: 'What exactly reaches the second tree?',
    setup:
      'In the day group the targets are 10 and 14. Both forecasts begin at 18, the whole dataset mean. Keep the day group together for two successive trees.',
    control: 'Learning rate',
    range: [0, 1, 0.05, 0.5],
    steps(r) {
      const a = 18 - 6 * r,
        b = a + r * (12 - a)
      return [
        [
          'First correction',
          '((10 − 18) + (14 − 18)) ÷ 2',
          -6,
          '',
          'A single leaf must share a correction, so it averages the two residuals.',
        ],
        [
          'First forecast',
          '18 − 6 × ' + r,
          a,
          '',
          'Shrink the correction before adding it. The rate controls how much of this leaf to trust.',
        ],
        [
          'Fresh correction',
          '12 − ' + f(a),
          12 - a,
          '',
          'Refit the leaf to the new mistakes. Because both forecasts are equal, average residual equals target mean minus current forecast.',
        ],
        [
          'Second forecast',
          f(a) + ' + ' + r + ' × (' + f(12 - a) + ')',
          b,
          '',
          'Add the second prediction to the ensemble. Each pass leaves a fraction 1 minus the learning rate of the old mean error.',
        ],
      ]
    },
    read: (r) =>
      r === 0
        ? 'Trees can propose good corrections without changing any forecasts when the rate is zero.'
        : r === 1
          ? 'The second leaf now predicts zero. Its two remaining errors are opposite and cancel. A finer split could still help.'
          : 'The two forecasts move toward 12. Their individual residuals still differ by four because the leaf treats both rows alike.',
  },
  overfitting: {
    title: 'When does a biased model beat a flexible one?',
    setup:
      'True average demand is 15, with noise variance 4. A stable predictor gives 16, 17 or 18 equally often. A second predictor gives 15 minus a spread, 15, or 15 plus the spread. Vary its spread.',
    control: 'Flexible prediction spread',
    range: [0, 6, 0.25, 5],
    steps(s) {
      return [
        [
          'Stable bias²',
          '(17 − 15)²',
          4,
          '',
          'The expected stable forecast is 17. Square its average miss before adding variation.',
        ],
        [
          'Stable risk',
          '4 + (1 + 0 + 1) / 3 + 4',
          4 + 2 / 3 + 4,
          '',
          'The variance uses the three equally likely worlds as a population. The last four comes from future demand noise.',
        ],
        [
          'Flexible variance',
          '(' + s + '² + 0 + ' + s + '²) / 3',
          (2 * s * s) / 3,
          '',
          'The second predictor is centered on 15, so all its excess risk comes from different fits across training samples.',
        ],
        [
          'Flexible risk',
          '0 + ' + f((2 * s * s) / 3) + ' + 4',
          4 + (2 * s * s) / 3,
          '',
          'Both models face the same future noise. It adds to each risk and cancels in the comparison.',
        ],
      ]
    },
    read: (s) =>
      s * s > 7
        ? 'The stable model wins despite its bias. Reducing variation would help the flexible fit more than moving its mean.'
        : 'The flexible model wins. At spread √7 its variance catches up with the stable model’s combined bias and variance.',
  },
  regularization: {
    title: 'Why does a weak negative signal vanish?',
    setup:
      'Follow the sensor with an unpenalized weight of −0.3. A standardized input makes the squared loss increase by half the squared displacement from that weight.',
    control: 'Penalty strength',
    range: [0, 1, 0.05, 0.5],
    steps(x) {
      const r = -0.3 / (1 + x),
        l = -Math.max(0.3 - x, 0)
      return [
        [
          'Ridge weight',
          '−0.3 ÷ (1 + ' + x + ')',
          r,
          '',
          'Ridge balances the loss slope w + 0.3 against the penalty slope λw.',
        ],
        [
          'Lasso magnitude',
          'max(0, 0.3 − ' + x + ')',
          Math.abs(l),
          '',
          'On the negative side the penalty slope is −λ. If the stationary point would cross zero, stop at the corner.',
        ],
        [
          'Lasso weight',
          '−1 × ' + f(Math.abs(l)),
          l,
          '',
          'Restore the original sign after shrinking the magnitude.',
        ],
        [
          'Lasso fit cost',
          '0.5 × (' + f(l) + ' + 0.3)²',
          0.5 * (l + 0.3) ** 2,
          '',
          'This is additional prediction loss alone. The regularized objective also includes λ times the absolute weight.',
        ],
      ]
    },
    read: (x) =>
      x >= 0.3
        ? 'The lasso sensor is silent. Increasing the penalty now changes only the ridge weight in this example.'
        : 'Both sensors remain active. The lasso reaches zero when the penalty matches the original magnitude.',
  },
  'hyperparameter-search': {
    title: 'Can two validation averages disagree?',
    setup:
      'Two validation folds have 20 cases each. A third smaller fold has ten. Compare a shallow tree with 2, 3, 2 errors and a deeper tree with 1, 2 and a variable final count.',
    control: 'Deep tree errors in fold 3',
    range: [0, 10, 1, 4],
    steps(x) {
      return [
        [
          'Shallow by fold',
          '100 × (2/20 + 3/20 + 2/10) / 3',
          15,
          '%',
          'Equal weight per fold answers how well a uniformly picked fold performs.',
        ],
        [
          'Deep by fold',
          '100 × (1/20 + 2/20 + ' + x + '/10) / 3',
          (100 * (0.15 + x / 10)) / 3,
          '%',
          'A mistake in the short fold changes this average twice as much as one in a long fold.',
        ],
        ['Shallow pooled', '100 × 7 / 50', 14, '%', 'Each validation example now has equal weight.'],
        [
          'Deep pooled',
          '100 × (3 + ' + x + ') / 50',
          2 * (3 + x),
          '%',
          'Pool counts before dividing. Decide what population you want to represent before looking at the winner.',
        ],
      ]
    },
    read: (x) =>
      x === 4
        ? 'Pooled counts tie, but the shallow model wins on equal-weight folds. The short fold changes the comparison.'
        : x <= 3
          ? 'The deep tree wins by both rules. Increase the last error count until one comparison ties.'
          : 'The shallow tree now wins by both rules. Those last ten examples are influential under either weighting.',
  },
  evaluation: {
    title: 'Which review is worth a scarce slot?',
    setup:
      'A known issue costs $30 if missed. A clean review costs $5. One slot remains and another case has a 25% chance of being an issue. Change the new case’s calibrated risk.',
    control: 'New case risk (%)',
    range: [0, 100, 1, 40],
    steps(x) {
      const p = x / 100
      return [
        [
          'Miss cost',
          '30 × ' + p,
          30 * p,
          'USD',
          'Without review only true issues incur the modeled cost.',
        ],
        [
          'Review cost',
          '5 × (1 − ' + p + ')',
          5 * (1 - p),
          'USD',
          'With review only false alarms incur cost. This assumes the intervention fully resolves a real issue.',
        ],
        [
          'Expected savings',
          f(30 * p) + ' − ' + f(5 * (1 - p)),
          35 * p - 5,
          'USD',
          'Avoided cost minus intervention cost gives the gain over doing nothing.',
        ],
        [
          'Advantage',
          '(' + f(35 * p - 5) + ') − 3.75',
          35 * p - 8.75,
          'USD',
          'The alternative saves 35 × 0.25 − 5 = 3.75 dollars. Giving up that option is the opportunity cost.',
        ],
      ]
    },
    read: (x) =>
      x > 25
        ? 'The new case pays more than the alternative.'
        : x === 25
          ? 'The slot is worth the same to both cases. Use a predeclared tie rule.'
          : x >= 15
            ? 'Reviewing would save money but the other case earns more. Capacity changes the decision.'
            : 'The new case fails even the unlimited-capacity test.',
  },
  attention: {
    title: 'Where does the output actually come from?',
    setup:
      'The head has four coordinates per key. Its dot products are 4 and 2. The second source sends 8. Vary what the first sends without changing either key.',
    control: 'Value from source 1',
    range: [-4, 8, 0.5, 0],
    steps(v) {
      const p = sigmoid(1)
      return [
        [
          'Score lead',
          '(4 − 2) / √4',
          1,
          '',
          'Subtract the two scaled scores. A common offset cancels when dividing their exponentials.',
        ],
        [
          'First share',
          'exp(1) / (exp(1) + 1)',
          p,
          '',
          'One extra score unit multiplies the first mass by e. Normalizing shares the budget between both sources.',
        ],
        [
          'First message',
          f(p) + ' × (' + v + ')',
          p * v,
          '',
          'The attention probability is nonnegative, but a negative value sends a negative message.',
        ],
        [
          'Mixed output',
          f(p * v) + ' + ' + f(1 - p) + ' × 8',
          p * v + 8 * (1 - p),
          '',
          'The two messages add. Only if both values are the same does this output ignore the attention distribution.',
        ],
      ]
    },
    read: (v) =>
      v === 0
        ? 'The largest share sends zero. Its presence still leaves less room for the second source.'
        : v === 8
          ? 'Both sources send 8. Any normalized mixture now gives 8.'
          : v < 0
            ? 'Opposite signs let the two sources cancel. Watch the output cross zero between −3 and −2.5.'
            : 'Both contributions are positive. Compare the input values with the output, which must lie between them.',
  },
  'attention-in-context': {
    title: 'Where does the missing probability go?',
    setup:
      'The current token may read two past positions with scores 2 and 1. The future word should be hidden. Sweep its raw score and compare two ways of masking.',
    control: 'Future score',
    range: [-3, 8, 0.5, 5],
    steps(x) {
      const e = Math.exp,
        s = e(2) + e(1),
        t = s + e(x)
      return [
        [
          'Visible mass',
          'exp(2) + exp(1)',
          s,
          '',
          'A causal mask sets the future score to negative infinity before exponentiation, which contributes zero mass.',
        ],
        [
          'Safe weight',
          'exp(2) / ' + f(s),
          e(2) / s,
          '',
          'The first share should depend only on positions that already exist.',
        ],
        [
          'Leaky weight',
          'exp(2) / (' + f(s) + ' + exp(' + x + '))',
          e(2) / t,
          '',
          'Normalizing before hiding the future inserts its score in the denominator.',
        ],
        [
          'Retained mass',
          f(s) + ' / ' + f(t),
          s / t,
          '',
          'If you simply erase the future output, this fraction is all that remains of the visible weights.',
        ],
      ]
    },
    read: (x) =>
      x < 1
        ? 'The bug is easy to miss when the future score is small. Increase it without changing the prefix.'
        : 'The safe weight is invariant. Multiplying an already normalized row by a binary mask leaves the earlier weights sensitive to the future.',
  },
  retrieval: {
    title: 'Which claim must the assistant withhold?',
    setup:
      'A camera manual lists two 70-token passages for the camera and one 60-token passage for the battery, in that order. Skip anything that no longer fits. Compare the two ways of spending the budget.',
    control: 'Context budget (tokens)',
    range: [70, 220, 10, 150],
    steps(b) {
      const left = b - 70,
        after = left >= 70 ? left - 70 : left
      return [
        [
          'After A',
          b + ' − 70',
          left,
          'tokens',
          'A supports the camera claim. Only the battery claim remains unsupported.',
        ],
        [
          'After B',
          left + (left >= 70 ? ' − 70' : ' − 0'),
          after,
          'tokens',
          'A rank-first reader takes B when it fits, even though it repeats the camera fact.',
        ],
        [
          'Rank coverage',
          '(1 + ' + Number(after >= 60) + ') × 50',
          50 + 50 * Number(after >= 60),
          '%',
          'C covers the second claim if at least 60 tokens are left.',
        ],
        [
          'Skip duplicates',
          '(1 + ' + Number(left >= 60) + ') × 50',
          50 + 50 * Number(left >= 60),
          '%',
          'Rejecting B leaves the entire post-A budget available to C.',
        ],
      ]
    },
    read: (b) =>
      b < 130
        ? 'Neither policy can fit both facts. Answer the camera claim only.'
        : b < 140
          ? 'B is too large, which accidentally saves room for C. Try increasing the budget by ten.'
          : b < 200
            ? 'Rank-first selection loses battery support because B fits. A bigger budget can reduce coverage.'
            : 'Both fit all facts. Extra passages can still consume computation or distract the reader.',
  },
  clustering: {
    title: 'How does a single home move the boundary?',
    setup:
      'Homes are at 0, 1, a movable position, 8 and 9. Start centers at 0 and 9. Assign each home to the closer center, with ties going left, then average each group once.',
    control: 'Movable home',
    range: [2, 7, 0.5, 5],
    steps(x) {
      const first = x <= 4.5,
        l = first ? (1 + x) / 3 : 0.5,
        r = first ? 8.5 : (17 + x) / 3
      return [
        [
          'Cost difference',
          x + '² − (9 − ' + x + ')²',
          x * x - (9 - x) ** 2,
          '',
          'Negative means the left center is closer. Both distances use the old centers.',
        ],
        [
          'Left mean',
          first ? '(0 + 1 + ' + x + ') / 3' : '(0 + 1) / 2',
          l,
          '',
          'Recompute the center using only its assigned homes.',
        ],
        [
          'Right mean',
          first ? '(8 + 9) / 2' : '(' + x + ' + 8 + 9) / 3',
          r,
          '',
          'The exact same assignment must supply both updates. Updating one center early can change membership.',
        ],
        [
          'New boundary',
          '(' + f(l) + ' + ' + f(r) + ') / 2',
          (l + r) / 2,
          '',
          'The next assignment changes sides where both centers have equal distance.',
        ],
      ]
    },
    read: (x) =>
      x === 4.5
        ? 'The tie rule determines which center moves. Reverse it to test whether that first choice matters.'
        : x < 4.5
          ? 'The movable home pulls the left mean rightward.'
          : 'The movable home pulls the right mean leftward. Crossing the old boundary changed both means at once.',
  },
  forecast: {
    title: 'What information reaches a Friday forecast?',
    setup:
      'Replay the café’s second week. Last Friday sold 60 lunches, yesterday sold 51 and this Friday sold 62. Suppose the sales feed is delayed. Only use matching weekdays for the seasonal estimate.',
    control: 'Extra reporting delay (days)',
    range: [0, 6, 1, 0],
    steps(d) {
      const orders = [51, 55, 49, 53, 90, 95, 60],
        last = orders[d]
      return [
        [
          'Last known index',
          '11 − ' + d,
          11 - d,
          '',
          'Number days starting at one with Monday. The second Friday is day 12. Even without delay, day 11 is the latest complete day.',
        ],
        [
          'Latest sales',
          'day ' + (11 - d),
          last,
          'orders',
          'The ledger for days 5 through 11 reads 60, 95, 90, 53, 49, 55, 51. Move backward from Thursday.',
        ],
        [
          'Latest error',
          '|62 − ' + last + '|',
          Math.abs(62 - last),
          'orders',
          'The freshest available value is the simple baseline. Use the true outcome only to grade it.',
        ],
        [
          'Weekly error',
          '|62 − 60|',
          2,
          'orders',
          'Day 5 is the previous Friday. It is still visible over this entire range.',
        ],
      ]
    },
    read: (d) =>
      d === 6
        ? 'The last available day is also last Friday. Both methods now make the same prediction.'
        : d >= 4
          ? 'A weekend spike makes the latest observation a poor match for Friday.'
          : 'The seasonal method wins on this day. Repeat on every forecast cutoff before choosing it.',
  },
  pipelines: {
    title: 'Does today’s ticket mix explain 160 errors?',
    setup:
      'The system expects a 5% error rate on routine tickets and 25% on urgent tickets. Audit a fixed batch of 1,000 tickets while varying how many are urgent.',
    control: 'Urgent tickets',
    range: [0, 1000, 50, 400],
    steps(n) {
      const expected = 50 + 0.2 * n
      return [
        [
          'Routine misses',
          '(1000 − ' + n + ') × 0.05',
          (1000 - n) * 0.05,
          '',
          'Replacing a routine ticket removes its old expected contribution.',
        ],
        [
          'Urgent misses',
          n + ' × 0.25',
          n * 0.25,
          '',
          'Expected counts can be fractional even though actual tickets cannot.',
        ],
        [
          'Expected total',
          f((1000 - n) * 0.05) + ' + ' + f(0.25 * n),
          expected,
          '',
          'This holds both historical rates fixed and changes only volume by type.',
        ],
        [
          'Unexplained',
          '160 − ' + f(expected),
          160 - expected,
          '',
          'A residual is a reason to investigate. Sampling variation can also move a single batch.',
        ],
      ]
    },
    read: (n) =>
      n === 550
        ? 'The mix exactly accounts for 160 in expectation. Opposite within-group shifts could still cancel.'
        : n < 550
          ? 'Observed errors exceed the historical expectation. Inspect the error rate in each ticket type.'
          : 'The historical expectation is worse than the observation. More urgent traffic can mask genuine improvement.',
  },
  decisions: {
    title: 'How much can we afford to spend on a call?',
    setup:
      'Among 200 people per group, 150 attended without a reminder, 164 with a text and 170 with a call. Value an extra visit at $25. Texts cost $1 each.',
    control: 'Cost per call ($)',
    range: [0, 4, 0.25, 3],
    steps(c) {
      return [
        [
          'Text net',
          '(164 − 150) × 25 − 200',
          150,
          'USD',
          'Charge for all texts and credit only extra attendance relative to control.',
        ],
        [
          'Call benefit',
          '(170 − 150) × 25',
          500,
          'USD',
          'With equal group sizes we can compare raw counts. Unequal groups would require rates.',
        ],
        [
          'Call net',
          '500 − 200 × ' + c,
          500 - 200 * c,
          'USD',
          'Every assigned recipient costs money, including the people who would attend anyway.',
        ],
        [
          'Call advantage',
          '(' + f(500 - 200 * c) + ') − 150',
          350 - 200 * c,
          'USD',
          'Compare with the best available alternative. A positive return alone is insufficient.',
        ],
      ]
    },
    read: (c) =>
      c === 1.75
        ? 'The two policies tie. Six extra visits pay exactly for the additional calling costs.'
        : c < 1.75
          ? 'Calls earn the larger expected net return on these estimates.'
          : 'Texts win despite producing fewer visits. Use uncertainty in the attendance gain to stress-test this choice.',
  },
} satisfies Record<string, Trace>
