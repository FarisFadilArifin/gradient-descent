import { plot, fmt, type Experiment } from './experiments.ts'

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
const rad = (degrees: number) => (degrees * Math.PI) / 180
const gini = (a: number, total: number) => 2 * (a / total) * (1 - a / total)
const posterior = (x: number) => (95 * x) / (95 * x + 5 * (100 - x))
const sq = (x: number) => x * x
const liftMargin = (n: number) => 196 * Math.sqrt((0.1 * 0.9 + 0.12 * 0.88) / n)

const plots: Record<string, Experiment> = {
  framing: plot(
    'Can you get 2,400 visits to end in a sale?',
    'Start with 10,000 visits. Of the visits that reach checkout, 60% end in a sale. Move the slider until the blue line meets the target.',
    'Reach checkout (%)',
    [0, 100, 1, 32],
    [
      ['Visits with a sale', (x) => 60 * x],
      ['Target', () => 2400],
    ],
    (x) =>
      '10,000 × ' +
      x +
      '/100 × 0.60 = ' +
      60 * x +
      ' visits with a sale. ' +
      (x > 40
        ? 'You cleared the target.'
        : x < 40
          ? 'You need ' + (2400 - 60 * x) + ' more.'
          : 'You reached the target at 40%.') +
      ' For every 100 extra visits that reach checkout, 60 more end in a sale.',
  ),
  python: plot(
    'Can a loop count the same sale twice?',
    'Two receipts have known amounts of $12 and $8. A retry resends the first receipt with the same ID. Add retries and watch both totals.',
    'Retries',
    [0, 8, 1, 1],
    [
      ['All known rows ($)', (x) => 20 + 12 * x],
      ['Unique IDs ($)', () => 20],
    ],
    (x) =>
      'The loop visits ' +
      (x + 2) +
      ' rows with known amounts but only two distinct IDs. Summing first adds $' +
      12 * x +
      ' in duplicate charges. Deduplicate by ID because two different shoppers can spend the same amount.',
  ),
  sql: plot(
    'When does a join inflate revenue?',
    'One $30 order contains several items. Each item matches the same order row. Increase the item count without changing the order price.',
    'Items in order',
    [1, 10, 1, 2],
    [
      ['After join ($)', (x) => 30 * x],
      ['Order total ($)', () => 30],
    ],
    (x) =>
      'SUM(order_total) adds $30 once per match, giving ' +
      x +
      ' × $30 = $' +
      30 * x +
      '. Group items by order before joining to preserve one row per order.',
  ),
  exploration: plot(
    'Which summary moves with one outlier?',
    'Three orders took 10, 12 and 14 minutes. Change the last delivery time. Can a single late driver double the mean from 15 to 30 minutes?',
    'Last delivery (min)',
    [14, 150, 2, 24],
    [
      ['Mean (min)', (x) => (36 + x) / 4],
      ['Median (min)', () => 13],
    ],
    (x) =>
      'The total is ' +
      (36 + x) +
      ' minutes. Divide by four for the mean. The two middle times stay 12 and 14, so the median stays 13. Keep the long delay when estimating total staffing time.',
  ),
  vectors: plot(
    'Which feature outweighs the cost?',
    'Each unit of quality contributes two points. Serving the item costs four points. Find where the weighted score changes sign.',
    'Quality',
    [0, 5, 0.1, 3],
    [
      ['Weighted quality', (x) => 2 * x],
      ['Net score', (x) => 2 * x - 4],
    ],
    (x) =>
      '[2, −1] · [' +
      x +
      ', 4] = ' +
      fmt(2 * x) +
      ' − 4 = ' +
      fmt(2 * x - 4) +
      '. ' +
      (x > 2
        ? 'Quality covers the cost.'
        : x < 2
          ? 'Cost outweighs quality.'
          : 'Here the contributions cancel.'),
  ),
  calculus: plot(
    'How far can you trust a local slope?',
    'At price p, demand is 10 − p. Compare the revenue curve with its tangent, the line matching its slope at p = 4. Find where the curve turns downhill.',
    'Price',
    [0, 10, 0.1, 4],
    [
      ['Revenue', (x) => x * (10 - x)],
      ['Tangent estimate', (x) => 24 + 2 * (x - 4)],
    ],
    (x) =>
      'The local slope here is 10 − 2 × ' +
      x +
      ' = ' +
      fmt(10 - 2 * x) +
      '. ' +
      (x < 5
        ? 'A small price increase raises revenue.'
        : x > 5
          ? 'A small price increase lowers revenue.'
          : 'You found the peak.') +
      ' The fixed tangent overestimates by (p − 4)² = ' +
      fmt(sq(x - 4)) +
      '.',
  ),
  pca: plot(
    'How much variation survives the projection?',
    'Two centered points sit at (2, 2) and (−2, −2). Rotate a unit axis through the origin. Find the direction that preserves all their spread.',
    'Axis angle (°)',
    [0, 180, 1, 30],
    [
      ['Kept variance', (x) => 4 * sq(Math.cos(rad(x)) + Math.sin(rad(x)))],
      ['Lost variance', (x) => 4 * sq(Math.cos(rad(x)) - Math.sin(rad(x)))],
    ],
    (x) =>
      'The first projection is 2 cos θ + 2 sin θ = ' +
      fmt(2 * (Math.cos(rad(x)) + Math.sin(rad(x)))) +
      '. The other is its opposite. Their average squared projection plus the discarded variance always equals 8.',
  ),
  'gradient-descent': plot(
    'Can a downhill step make loss worse?',
    'Start at weight 2 with loss w². The slope is 4. Change the learning rate and find the point where a step stops improving the result.',
    'Learning rate',
    [0, 1.5, 0.025, 0.8],
    [
      ['After one step', (x) => sq(2 - 4 * x)],
      ['Original loss', () => 4],
    ],
    (x) =>
      'New weight = 2 − 4 × ' +
      x +
      ' = ' +
      fmt(2 - 4 * x) +
      '. ' +
      (x === 0.5
        ? 'You landed at the minimum.'
        : x === 0
          ? 'No movement.'
          : x > 1
            ? 'The overshoot erased the gain.'
            : x === 1
              ? 'The sign flipped but the distance stayed the same.'
              : x > 0.5
                ? 'You crossed zero but ended closer.'
                : 'The step moved closer to zero.'),
  ),
  bayes: plot(
    'How trustworthy is a positive flag?',
    'The detector catches 95% of defects and flags 5% of good parts. Vary the defective share of a batch of 10,000. When do half the flags point to real defects?',
    'Defective parts (%)',
    [0, 50, 1, 1],
    [
      ['Defects among flags (%)', (x) => 100 * posterior(x)],
      ['Defects overall (%)', (x) => x],
    ],
    (x) =>
      'Expect ' +
      95 * x +
      ' true flags and ' +
      5 * (100 - x) +
      ' false flags. Divide true flags by all ' +
      (500 + 90 * x) +
      ' flags. ' +
      (x < 5
        ? 'False alarms dominate because good parts are so common.'
        : x === 5
          ? 'Exactly half the flags are real.'
          : 'True flags outnumber false alarms.'),
  ),
  sampling: plot(
    'What does a larger sample buy?',
    'Half of voters support a proposal. Compare uncertainty in the observed percentage from n independent responses and from four times as many. Can you halve the error by doubling n?',
    'Responses (n)',
    [25, 400, 5, 100],
    [
      ['Standard error (pp)', (x) => 50 / Math.sqrt(x)],
      ['At 4n (pp)', (x) => 25 / Math.sqrt(x)],
    ],
    (x) =>
      '50 / √' +
      x +
      ' = ' +
      fmt(50 / Math.sqrt(x)) +
      ' percentage points (pp). Averaging divides variance by n. Taking its square root explains why halving the standard error takes four times the responses.',
  ),
  hypotheses: plot(
    'When does a small difference look unusual?',
    'A route saves an average of two minutes. Assume independent normal savings with known standard deviation 10. Find the smallest sample size that clears a two-sided 5% z cutoff.',
    'Sample size',
    [10, 200, 1, 80],
    [
      ['Observed z', (x) => 0.2 * Math.sqrt(x)],
      ['Cutoff', () => 1.96],
    ],
    (x) =>
      'The difference spans 2 / (10 / √' +
      x +
      ') standard errors. ' +
      (x >= 97 ? 'It exceeds the cutoff.' : 'It still falls inside the central 95% under the null.') +
      ' The effect stays at two minutes. Choose the sample size before collecting data.',
  ),
  experiments: plot(
    'Does a lift cover the cost?',
    'Two independent randomized groups convert at 10% and 12%. Increase both groups equally. Find when the entire approximate 95% interval exceeds the one-point break-even lift.',
    'People per group',
    [100, 10000, 100, 2000],
    [
      ['Upper bound (pp)', (x) => 2 + liftMargin(x)],
      ['Lower bound (pp)', (x) => 2 - liftMargin(x)],
    ],
    (x) =>
      'The gap is 2 percentage points (pp). Its standard error is 100 × √(0.1956 / ' +
      x +
      ') = ' +
      fmt(100 * Math.sqrt(0.1956 / x)) +
      ' points. ' +
      (2 - liftMargin(x) > 1
        ? 'Even the lower bound clears the cost.'
        : 2 - liftMargin(x) > 0
          ? 'The lift looks positive but may fall short of the cost.'
          : 'Zero still fits inside this interval.'),
  ),
  causality: plot(
    'Create a lift without changing the product',
    'Loyal customers buy 30% of the time and new ones buy 10%. The no-coupon group is 20% loyal. Change only the mix among coupon recipients. Can you reverse the apparent effect?',
    'Loyal recipients (%)',
    [0, 100, 1, 80],
    [
      ['Coupon rate (%)', (x) => 10 + 0.2 * x],
      ['No coupon (%)', () => 14],
    ],
    (x) =>
      'The apparent effect is ' +
      fmt(0.2 * x - 4) +
      ' percentage points. Compare within either customer group and the effect is exactly zero. A shared mix of customers removes this particular imbalance.',
  ),
  'linear-regression': plot(
    'Where does the fitted line miss?',
    'A rent model predicts $300 plus $22 per square meter. Compare that line to a $1,500 listing. Find the area where the residual changes sign.',
    'Area (m²)',
    [20, 90, 1, 50],
    [
      ['Prediction ($)', (x) => 300 + 22 * x],
      ['Listed rent ($)', () => 1500],
    ],
    (x) =>
      'Residual = observed − predicted = $1,500 − $' +
      (300 + 22 * x) +
      ' = ' +
      (1200 - 22 * x) +
      ' dollars. ' +
      (22 * x < 1200 ? 'The model underprices this apartment.' : 'The model overprices this apartment.'),
  ),
  'logistic-regression': plot(
    'How does a score become a decision?',
    'Convert a raw score to a probability with the sigmoid. A packing house selects apples at 70%. Find the smallest displayed score that qualifies.',
    'Raw score',
    [-6, 6, 0.1, 0.5],
    [
      ['Apple probability (%)', (x) => 100 * sigmoid(x)],
      ['Cutoff (%)', () => 70],
    ],
    (x) =>
      'Odds = exp(' +
      x +
      ') ≈ ' +
      fmt(Math.exp(x)) +
      '. Divide odds by one plus odds. ' +
      (sigmoid(x) >= 0.7 ? 'Send this fruit to the apple bin.' : 'This fruit stays below the cutoff.') +
      ' Equal odds at zero give 50%.',
  ),
  trees: plot(
    'Does this split make the groups purer?',
    'Four of ten customers cancel. Four customers are inactive. Redistribute cancellations between inactive and active groups while holding the total fixed. Can one question separate everyone perfectly?',
    'Inactive cancellations',
    [0, 4, 1, 3],
    [
      ['Weighted impurity', (x) => 0.4 * gini(x, 4) + 0.6 * gini(4 - x, 6)],
      ['Before split', () => 0.48],
    ],
    (x) =>
      'The two cancellation rates are ' +
      x +
      '/4 and ' +
      (4 - x) +
      '/6. Weight their Gini impurities by 0.4 and 0.6. The gain is ' +
      fmt(0.48 - 0.4 * gini(x, 4) - 0.6 * gini(4 - x, 6)) +
      '. Similar rates give little reason to split.',
  ),
  'gradient-boosting': plot(
    'Why shrink each correction?',
    'Start at 30 with a target of 50. For this experiment every new tree predicts the full remaining error on this example. Compare how quickly two learning rates bring the forecast within one order.',
    'Trees added',
    [0, 30, 1, 3],
    [
      ['Rate 0.5', (x) => 50 - 20 * 0.5 ** x],
      ['Rate 0.1', (x) => 50 - 20 * 0.9 ** x],
    ],
    (x) =>
      'At rate 0.1 each tree leaves 90% of the gap. After ' +
      x +
      ' rounds that leaves ' +
      fmt(20 * 0.9 ** x) +
      ' orders. Check new examples to decide whether more trees help there too.',
  ),
  overfitting: plot(
    'Fit the signal or chase one noisy point?',
    'A lunch stand sold 50 orders at noon yesterday and 20 at noon today. Fit yesterday, check on today. Move the forecast closer to 50 and watch the two squared errors.',
    'Noon forecast',
    [20, 50, 1, 40],
    [
      ['Training error²', (x) => sq(x - 50)],
      ['Check error²', (x) => sq(x - 20)],
    ],
    (x) =>
      'The training residual is ' +
      (50 - x) +
      ' while the fresh residual is ' +
      (20 - x) +
      '. A flexible curve can hit 50 exactly. Use many independent checks to tell whether the spike repeats.',
  ),
  regularization: plot(
    'When does a weight disappear?',
    'A single standardized feature has an unpenalized weight of 3. Increase the strength of the ridge and lasso penalties together. Find which one discards the feature first.',
    'Penalty strength λ',
    [0, 5, 0.05, 1],
    [
      ['L1 · Lasso weight', (x) => Math.max(3 - x, 0)],
      ['L2 · Ridge weight', (x) => 3 / (1 + x)],
    ],
    (x) =>
      'Ridge divides 3 by ' +
      fmt(1 + x) +
      '. Lasso subtracts ' +
      x +
      ' from 3 and stops at zero. ' +
      (x >= 3 ? 'Only ridge keeps a signal from this feature.' : 'Both still use this feature.'),
  ),
  'hyperparameter-search': plot(
    'How often will one trial get lucky?',
    'Suppose each ineffective setting has an independent 5% chance of looking excellent by chance. Increase the number of settings until a misleading win becomes more likely than not.',
    'Settings tried',
    [1, 100, 1, 20],
    [
      ['Any lucky result (%)', (x) => 100 * (1 - 0.95 ** x)],
      ['One trial (%)', () => 5],
    ],
    (x) =>
      'The chance that none look excellent is 0.95 raised to ' +
      x +
      ', or ' +
      fmt(100 * 0.95 ** x) +
      '%. Real settings often correlate. Keep an untouched test set for the selected model.',
  ),
  evaluation: plot(
    'Which classifier costs less to operate?',
    'Of 19 problems, model A misses 3 and B misses 1. A raises 8 false alarms and B raises 18, each costing $5. With unlimited reviewers, find the break-even cost of a miss.',
    'Cost per miss ($)',
    [0, 60, 1, 30],
    [
      ['A total ($)', (x) => 40 + 3 * x],
      ['B total ($)', (x) => 90 + x],
    ],
    (x) =>
      'B spends $50 extra on alarms and saves $' +
      2 * x +
      ' on misses. ' +
      (x > 25
        ? 'Choose B for these costs.'
        : x < 25
          ? 'Choose A for these costs.'
          : 'The policies tie at $115.') +
      ' With only 25 review slots, B’s 18 false and 18 true alarms would exceed capacity.',
  ),
}

export default plots
