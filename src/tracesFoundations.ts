import { short, type Trace } from './traceSpec.ts'

const pct = (share: number) => short(100 * share) + '%'
const signed = (x: number) => (x < 0 ? '(' + short(x) + ')' : short(x))

export default {
  framing: {
    title: 'Which purchases slipped past the funnel?',
    setup:
      'Keep all 10,000 visits, including 3,200 checkouts and 1,920 visits with a purchase through checkout. Let other visits end in a one-click purchase. Count each visit once, even if a shopper returns later.',
    control: 'Visits with a one-click purchase',
    range: [0, 800, 40, 0],
    steps: (x) => {
      const regular = 3200 * 0.6
      const extra = x / 10000
      return [
        [
          'Regular path',
          '3,200 × 0.60',
          regular,
          'visits',
          'Only visits reaching checkout belong in the completion calculation.',
        ],
        [
          'Bypass share',
          x + ' / 10,000 × 100',
          100 * extra,
          '%',
          'These visits already count toward the 10,000. They can end in a purchase without reaching checkout.',
        ],
        [
          'Buying visits',
          regular + ' + ' + x,
          regular + x,
          'visits',
          'The two paths are disjoint. If one visit could buy both ways, we would subtract the overlap.',
        ],
        [
          'Overall rate',
          '(' + regular + ' + ' + x + ') / 10,000 × 100',
          (100 * (regular + x)) / 10000,
          '%',
          'Return to the original visit count so every opportunity appears in the denominator exactly once.',
        ],
      ]
    },
    read: (x) =>
      x === 0
        ? 'At zero bypass purchases, the original funnel accounts for every successful visit. Try reaching 2,400 successful visits without changing checkout.'
        : 'Checkout still converts at 60%. One-click adds ' +
          short(x / 100) +
          ' percentage points overall, ' +
          (x < 480
            ? 'leaving ' + (480 - x) + ' successful visits to reach the goal.'
            : x === 480
              ? 'meeting the goal exactly.'
              : 'beating the goal by ' + (x - 480) + ' successful visits.'),
  },
  python: {
    title: 'What if the missing receipt really was free?',
    setup:
      'A reports $12 twice. B reports 800 cents. At the starting position C has no amount. Move one step to recover a confirmed zero, then try a paid order.',
    control: 'C in dollars (−1 means missing)',
    range: [-1, 15, 1, -1],
    steps: (x) => {
      const missing = x < 0
      const n = missing ? 2 : 3
      const subtotal = 1200 + 800 + (missing ? 0 : 100 * x)
      return [
        [
          'Distinct IDs',
          '4 messages − 1 retry',
          3,
          'orders',
          'The second A is a retry, even if a different order has exactly the same amount.',
        ],
        [
          'Known orders',
          '2 + ' + Number(!missing),
          n,
          'orders',
          'Convert the slider’s missing marker to None before doing any arithmetic. A known zero still has a receipt.',
        ],
        [
          'Coverage',
          n + ' / 3 × 100',
          (100 * n) / 3,
          '%',
          'Count the orders with evidence. Summing their money alone cannot reveal how complete the report is.',
        ],
        [
          'Known subtotal',
          missing ? '12 × 100 + 800' : '12 × 100 + 800 + ' + x + ' × 100',
          subtotal,
          'cents',
          'Normalize to cents, then add each verified order once. A missing order is absent from this addition.',
        ],
        [
          'Known mean',
          subtotal + ' / ' + n,
          subtotal / n,
          'cents',
          'Divide the known subtotal by the number of priced orders. A zero contributes to the denominator.',
        ],
      ]
    },
    read: (x) =>
      x < 0
        ? 'Only A and B are priced. Counting C as zero would lower the mean without adding evidence.'
        : x === 0
          ? 'The subtotal stayed at $20, yet coverage reached 100% and the mean fell. Recovering a zero is informative.'
          : x === 12
            ? 'C costs exactly as much as A. Their IDs differ, so both payments belong in the total.'
            : 'All three receipts are known. Adding $' +
              x +
              ' for C puts the total at $' +
              (20 + x) +
              '.',
  },
  sql: {
    title: 'Can a left join create a phantom item?',
    setup:
      'Order A costs $30 and contains two items. Add paid orders worth $30 each that are still waiting for items. Compare COUNT(*) with COUNT(item_id) after a left join.',
    control: 'Orders without items',
    range: [0, 6, 1, 1],
    steps: (x) => {
      const rows = 2 + x
      const orders = 1 + x
      return [
        [
          'Paid orders',
          '1 + ' + x,
          orders,
          'orders',
          'Each payment has its own order ID, even when the amounts match.',
        ],
        [
          'COUNT(*)',
          '2 + ' + x + ' × 1',
          rows,
          'rows',
          'A left join emits one row containing a missing item key for each unmatched order. COUNT(*) includes it.',
        ],
        [
          'COUNT(item_id)',
          rows + ' − ' + x,
          rows - x,
          'items',
          'A nonmissing item ID identifies each real item. COUNT(column) skips the missing keys.',
        ],
        [
          'Joined sum',
          rows + ' × $30',
          30 * rows,
          'USD',
          'Each matching row repeats the entire order amount. The missing item rows also carry their order amount.',
        ],
        [
          'Correct sum',
          orders + ' × $30',
          30 * orders,
          'USD',
          'Grouping items first gives one row per paid order after the left join, including the unmatched orders.',
        ],
      ]
    },
    read: (x) =>
      x === 0
        ? 'Both counts agree here. A’s two items still duplicate its $30 payment. Add an unmatched order to separate the two bugs.'
        : 'COUNT(*) overstates the item count by ' +
          x +
          '. The revenue error stays $30 because only A has multiple matches.',
  },
  exploration: {
    title: 'Why can several promises tie for best?',
    setup:
      'Keep the four trips at 10, 12, 14 and 84 minutes. Move a single delivery promise from the median of 13 to the mean of 30. Watch how the penalties respond.',
    control: 'Promise (minutes)',
    range: [8, 40, 1, 13],
    steps: (t) => {
      const times = [10, 12, 14, 84]
      const gaps = times.map((x) => Math.abs(t - x))
      const abs = gaps.reduce((a, b) => a + b, 0)
      const sum = gaps.reduce((a, b) => a + b * b, 0)
      const best = times.reduce((s, x) => s + (30 - x) ** 2, 0)
      return [
        [
          'Early or on time',
          'Count trips ≤ ' + t,
          times.filter((x) => x <= t).length,
          'trips',
          'Move the promise one minute later. Every trip already on time gains a minute of absolute error.',
        ],
        [
          'Absolute loss',
          gaps.join(' + '),
          abs,
          'min',
          'Early and late misses both cost one point per minute. Once two trips lie on each side, the changes cancel.',
        ],
        [
          'Squared loss',
          gaps.map((x) => x + '²').join(' + '),
          sum,
          'min²',
          'Squaring a long delay gives it a much larger influence. The 84-minute trip now pulls the best promise later.',
        ],
        [
          'Excess over best',
          '4 × (' + t + ' − 30)²',
          sum - best,
          'min²',
          'The squared loss at the mean is the baseline. Subtracting it leaves four times the squared distance from 30.',
        ],
      ]
    },
    read: (t) =>
      t >= 12 && t <= 14
        ? 'Any promise from 12 through 14 gives 76 minutes of absolute error. Squared error still falls as you move toward 30.'
        : t === 30
          ? 'At the mean there is no excess squared loss. Absolute error is already above its minimum.'
          : 'The promise is ' +
            Math.abs(t - 30) +
            ' minutes from the mean. Moving the same distance to its other side gives the same squared loss.',
  },
  vectors: {
    title: 'Why can changing units reverse a decision?',
    setup:
      'Score quality 3 and cost $4 with weights [2, −1]. Store more units per dollar, all the way to cents, while keeping the product fixed.',
    control: 'Cost units per dollar',
    range: [1, 100, 1, 1],
    steps: (x) => {
      const stored = 4 * x
      const costWeight = -1 / x
      return [
        [
          'Stored cost',
          '4 × ' + x,
          stored,
          'units',
          'The price stays at four dollars. Only the number written in the feature column changes.',
        ],
        [
          'Old rule',
          '2 × 3 − ' + stored,
          6 - stored,
          'points',
          'The original rule charges one point per dollar. Applying it to the new raw number charges one point per smaller unit.',
        ],
        [
          'Updated weight',
          '−1 / ' + x,
          costWeight,
          'points/unit',
          'Each new unit is worth only a fraction of a dollar, so divide the old weight by the same conversion factor.',
        ],
        [
          'Repaired score',
          '6 − ' + stored + ' / ' + x,
          6 + stored * costWeight,
          'points',
          'The scale factor and its reciprocal cancel. The rating now reflects the same trade between quality and price.',
        ],
      ]
    },
    read: (x) =>
      x === 1
        ? 'At one unit per dollar the rules coincide. At which setting does the original score first turn negative?'
        : x === 100
          ? 'In cents the stored price is 400. A weight of −0.01 restores the original score of 2.'
          : 'The old rule now scores ' +
            (6 - 4 * x) +
            '. No product changed. When units change, update the matching weight or convert inputs back.',
  },
  calculus: {
    title: 'Can two biased slope estimates cancel?',
    setup:
      'Revenue is price times demand, R(p) = p(10 − p). At $4 revenue is $24. Take a step of h dollars to either side and compare the two slopes.',
    control: 'Step size ($)',
    range: [0.1, 2, 0.1, 1],
    steps: (h) => {
      const revenue = (p: number) => p * (10 - p)
      const left = revenue(4 - h)
      const right = revenue(4 + h)
      const before = (24 - left) / h
      const after = (right - 24) / h
      return [
        [
          'Revenue at 4 − h',
          short(4 - h) + ' × ' + short(6 + h),
          left,
          'USD',
          'A price cut of h dollars attracts h additional expected buyers under this demand model.',
        ],
        [
          'Revenue at 4 + h',
          short(4 + h) + ' × ' + short(6 - h),
          right,
          'USD',
          'A price increase of the same size gives up the same amount of demand.',
        ],
        [
          'Left slope',
          '(24 − ' + short(left) + ') / ' + short(h),
          before,
          'USD/$',
          'Measure the increase from the lower price back to four dollars. This slope exceeds the local derivative by h.',
        ],
        [
          'Right slope',
          '(' + short(right) + ' − 24) / ' + short(h),
          after,
          'USD/$',
          'Measure the next increase away from four dollars. This slope falls short of the derivative by h.',
        ],
        [
          'Centered slope',
          '(' + short(before) + ' + ' + short(after) + ') / 2',
          (before + after) / 2,
          'USD/$',
          'Symmetric steps cancel the two errors exactly for a quadratic. A curve with a cubic term can leave a residual error.',
        ],
      ]
    },
    read: (h) =>
      h === 2
        ? 'At $6 revenue is back to $24. A zero forward slope across two dollars can hide the positive instantaneous slope at $4.'
        : 'The one-sided estimates differ by ' +
          short(2 * h) +
          ' but their average stays at 2. Try a smaller step to shrink the disagreement.',
  },
  pca: {
    title: 'Can one sensor move while both estimates change?',
    setup:
      'Keep the training mean [3, 2] and the shared unit diagonal. Start from [5, 4]. Change only the second reading, then decode both coordinates from the saved number.',
    control: 'Second sensor reading',
    range: [0, 8, 1, 4],
    steps: (x) => {
      const y = x - 2
      const code = (2 + y) / Math.SQRT2
      const shift = code / Math.SQRT2
      return [
        [
          'Center sensor 2',
          x + ' − 2',
          y,
          'units',
          'Subtract its training mean. The first centered coordinate stays 5 − 3 = 2.',
        ],
        [
          'Saved coordinate',
          '(2 + ' + signed(y) + ') / √2',
          code,
          'units',
          'Project onto the diagonal. Both coordinates receive the same weight, so either one can move the code.',
        ],
        [
          'Shared movement',
          short(code) + ' / √2',
          shift,
          'units',
          'Multiply the code by each coordinate of the unit axis. Here the shared movement is the average of the two centered readings.',
        ],
        [
          'Restored sensor 1',
          '3 + ' + short(shift),
          3 + shift,
          'units',
          'The decoder has only one movement to apply. Even the unchanged sensor inherits half of the change.',
        ],
        [
          'Restored sensor 2',
          '2 + ' + short(shift),
          2 + shift,
          'units',
          'The original sensor means differ by one. The two restored readings must always differ by that same amount.',
        ],
      ]
    },
    read: (x) =>
      x === 4
        ? 'The reading lies on the retained line. Move sensor 2 by two units and check how far sensor 1 follows.'
        : x === 0
          ? 'The centered reading [2, −2] is perpendicular to the saved axis. Its code is zero and both outputs revert to their training means.'
          : 'A change of ' +
            short(x - 4) +
            ' in sensor 2 moves each reconstruction by ' +
            short((x - 4) / 2) +
            '. The discarded difference cannot be recovered from the code.',
  },
  'gradient-descent': {
    title: 'Follow the sign through successive updates',
    setup:
      'Start at weight 2, keep the learning rate at 0.8 and use loss w². Advance one update at a time. Does crossing zero make the loss go up?',
    control: 'Update number',
    range: [1, 7, 1, 1],
    steps: (k) => {
      const w = 2 * (-0.6) ** (k - 1)
      const grad = 2 * w
      const delta = -0.8 * grad
      const next = w + delta
      return [
        [
          'Starting weight',
          '2 × (−0.6)^' + (k - 1),
          w,
          '',
          'Each previous update multiplied the weight by 1 − 2 × 0.8 = −0.6. Update one starts before any multiplications.',
        ],
        [
          'Gradient',
          '2 × ' + signed(w),
          grad,
          '',
          'The slope points away from the bottom. Its sign names the direction of increasing loss.',
        ],
        [
          'Change',
          '−0.8 × ' + signed(grad),
          delta,
          '',
          'The negative step opposes the slope. Its magnitude is 1.6 times the current distance to zero.',
        ],
        [
          'New weight',
          short(w) + ' + ' + signed(delta),
          next,
          '',
          'This step is long enough to cross the minimum. The remaining distance is only 60% of the old one.',
        ],
        [
          'New loss',
          signed(next) + '²',
          next * next,
          '',
          'Squaring removes the sign and multiplies loss by 0.6² = 0.36 at every update.',
        ],
      ]
    },
    read: (k) =>
      'After update ' +
      k +
      ' the weight is ' +
      (k % 2 ? 'negative' : 'positive') +
      '. Loss is ' +
      pct(0.36 ** k) +
      ' of the initial loss. A sign change alone cannot diagnose divergence.',
  },
  bayes: {
    title: 'What must improve to trust most red lights?',
    setup:
      'Keep 100 defective parts and 9,900 good ones. The scanner catches 95 defects. Lower only its false alarm rate until most flagged parts are defective.',
    control: 'Good parts flagged (%)',
    range: [0, 8, 0.1, 5],
    steps: (x) => {
      const rate = x / 100
      const tp = 100 * 0.95
      const fp = 9900 * rate
      const total = tp + fp
      return [
        [
          'Caught defects',
          '100 × 0.95',
          tp,
          'parts',
          'Sensitivity describes what happens to defective parts. Holding it fixed isolates the effect of false alarms.',
        ],
        [
          'False alarms',
          '9,900 × ' + short(x) + ' / 100',
          fp,
          'parts',
          'Apply the false alarm rate only to good parts. These are expected counts, so fractional values are meaningful.',
        ],
        [
          'All red lights',
          tp + ' + ' + short(fp),
          total,
          'parts',
          'Combine both routes into the review queue. Missing defects never enter this denominator.',
        ],
        [
          'Precision',
          tp + ' / ' + short(total) + ' × 100',
          (100 * tp) / total,
          '%',
          'Stand at the review queue and ask what share is actually defective.',
        ],
      ]
    },
    read: (x) =>
      x === 0
        ? 'Every red light is a true defect in this model. Five defective parts still slip through undetected.'
        : x < 95 / 99
          ? 'Most red lights now signal defects. In a real scanner, a stricter threshold might also reduce the 95 caught defects.'
          : 'False alarms still outnumber real defects. The break-even rate is only 95 / 9,900, about 0.96%. Try 0.9%.',
  },
  sampling: {
    title: 'Why is fifty-fifty the hardest share to estimate?',
    setup:
      'Keep 100 independent voters per poll. Move the true support rate away from 50% in either direction and compare the typical error in a new poll.',
    control: 'True support (%)',
    range: [0, 100, 5, 50],
    steps: (x) => {
      const p = x / 100
      const variance = p * (1 - p)
      const count = variance * 100
      const spread = Math.sqrt(count)
      return [
        [
          'Opposition',
          '100 − ' + x,
          100 - x,
          '%',
          'Each response is either yes or no. A certain answer leaves no room for random changes.',
        ],
        [
          'One vote’s variance',
          short(p) + ' × ' + short(1 - p),
          variance,
          '',
          'Code yes as one and no as zero. The average squared value is p, so subtracting the squared mean gives p − p².',
        ],
        [
          'Count variance',
          '100 × ' + short(variance),
          count,
          'votes²',
          'Independent votes have no shared random movement. Their variances add when you total the responses.',
        ],
        [
          'Count spread',
          '√' + short(count),
          spread,
          'votes',
          'The square root returns to votes and measures the typical size of a count fluctuation.',
        ],
        [
          'Share error',
          short(spread) + ' / 100 × 100',
          (spread / 100) * 100,
          'points',
          'Divide by the poll size to get a proportion. Multiply by 100 to express the error in percentage points.',
        ],
      ]
    },
    read: (x) =>
      x === 0 || x === 100
        ? 'All voters agree. Every random sample gives exactly the same response under this model.'
        : x === 50
          ? 'Here p(1 − p) reaches its maximum of 0.25. Unknown support? This gives a conservative planning value for independent polls.'
          : 'Swap yes and no. Support of ' +
            (100 - x) +
            '% gives the same standard error because the two variance factors trade places.',
  },
  hypotheses: {
    title: 'Which claim does a two-minute saving support?',
    setup:
      'Keep the estimated saving at two minutes with standard error 0.8. Change only the minimum saving you would need to justify a new route. Use a two-sided normal 95% interval.',
    control: 'Minimum saving (minutes)',
    range: [0, 4, 0.1, 0],
    steps: (x) => {
      const gap = 2 - x
      const margin = 1.96 * 0.8
      return [
        [
          'Extra saving',
          '2 − ' + short(x),
          gap,
          'min',
          'Subtract the threshold from the measured saving. Positive means the point estimate clears the cost.',
        ],
        [
          'Standardized gap',
          signed(gap) + ' / 0.8',
          gap / 0.8,
          'SE',
          'This counts how many standard errors separate the estimate and the threshold. The standard error stays fixed.',
        ],
        [
          'Half-width',
          '1.96 × 0.8',
          margin,
          'min',
          'The central 95% of a standard normal distribution lies approximately within 1.96 standard deviations of zero.',
        ],
        [
          'Lower margin',
          short(gap) + ' − ' + short(margin),
          gap - margin,
          'min',
          'To support a gain beyond the threshold, this lower endpoint of the excess saving must clear zero.',
        ],
        [
          'Upper margin',
          short(gap) + ' + ' + short(margin),
          gap + margin,
          'min',
          'A negative upper endpoint puts even the high end of the interval below the required saving.',
        ],
      ]
    },
    read: (x) =>
      x < 2 - 1.96 * 0.8
        ? 'The full interval supports savings beyond ' +
          short(x) +
          ' minutes. The measured effect stays fixed as the question changes.'
        : x > 2 + 1.96 * 0.8
          ? 'Even the high end falls short of this hurdle. A useful time saving and a saving large enough for this decision are different claims.'
          : 'The interval straddles this hurdle. These data support some saving but leave uncertainty about meeting the requirement.',
  },
  experiments: {
    title: 'How many extra purchases clear the launch hurdle?',
    setup:
      'Of 2,000 visitors assigned to the original checkout, 200 buy. Keep 2,000 independent visitors in the redesign group and vary how many buy. Find the first count where the entire approximate 95% interval clears a one-point lift.',
    control: 'Redesign purchases',
    range: [200, 300, 1, 240],
    steps: (x) => {
      const b = x / 2000
      const lift = 100 * (b - 0.1)
      const vOld = (10000 * 0.1 * 0.9) / 2000
      const vNew = (10000 * b * (1 - b)) / 2000
      const se = Math.sqrt(vOld + vNew)
      return [
        [
          'Redesign rate',
          x + ' / 2,000 × 100',
          100 * b,
          '%',
          'Keep all assigned visitors in the denominator. Each additional buyer adds 0.05 percentage points.',
        ],
        [
          'Absolute lift',
          short(100 * b) + ' − 10',
          lift,
          'points',
          'Subtract the original conversion rate. The launch hurdle uses percentage points, so no division by the old rate is needed.',
        ],
        [
          'Redesign variance',
          short(100 * b) + ' × ' + short(100 * (1 - b)) + ' / 2,000',
          vNew,
          'points²',
          'Using both rates in percent gives squared percentage points directly. The same calculation gives 0.45 for control.',
        ],
        [
          'Lift uncertainty',
          '√(0.45 + ' + short(vNew) + ')',
          se,
          'points',
          'With independent arms the variances add. Take the square root to get the standard error of the difference.',
        ],
        [
          'Lower endpoint',
          short(lift) + ' − 1.96 × ' + short(se),
          lift - 1.96 * se,
          'points',
          'Subtract the margin from the observed lift. A lower endpoint above one point clears the chosen cost threshold.',
        ],
      ]
    },
    read: (x) => {
      const b = x / 2000
      const lower = b - 0.1 - 1.96 * Math.sqrt((0.09 + b * (1 - b)) / 2000)
      return lower > 0.01
        ? 'The lower endpoint clears one point at ' +
            x +
            ' purchases. Step back to find the boundary. For a real trial, set the stopping rule before collecting data.'
        : lower > 0
          ? 'The interval clears zero, but the lower end still falls short of one point. Positive evidence alone does not cover the cost.'
          : 'At ' +
            x +
            ' purchases the approximate interval still includes a zero lift. The data leave room for no improvement.'
    },
  },
  causality: {
    title: 'Whose coupon effect are you estimating?',
    setup:
      'The opening coupon example had zero effect in each group. Now suppose a new coupon raises purchase rates by two percentage points for loyal customers and five for newcomers. Change the mix of 100 visitors while keeping both effects fixed.',
    control: 'Loyal visitors (%)',
    range: [0, 100, 5, 60],
    steps: (x) => {
      const fresh = 100 - x
      const loyal = x * 0.02
      const gain = fresh * 0.05
      return [
        [
          'New visitors',
          '100 − ' + x,
          fresh,
          'visitors',
          'Changing the target audience changes how frequently each group’s effect matters.',
        ],
        [
          'Loyal gain',
          x + ' × 0.02',
          loyal,
          'purchases',
          'Two percentage points means two extra purchases per hundred loyal visitors. Multiply 0.02 by the actual number of loyal visitors.',
        ],
        [
          'Newcomer gain',
          fresh + ' × 0.05',
          gain,
          'purchases',
          'New visitors benefit more per person in this scenario. Fractional purchases describe an average across repeated campaigns.',
        ],
        [
          'Expected lift',
          short(loyal) + ' + ' + short(gain),
          loyal + gain,
          'points',
          'The two groups are disjoint and their sizes total 100, so the expected extra purchases equal the lift in percentage points.',
        ],
      ]
    },
    read: (x) =>
      x === 0 || x === 100
        ? 'Only one group remains. Its own ' +
          (x === 100 ? 2 : 5) +
          '-point gain becomes the audience gain.'
        : 'With ' +
          x +
          '% loyal visitors, expect ' +
          short(5 - 0.03 * x) +
          ' extra purchases per 100 visitors. Each ten-point shift toward loyal visitors removes 0.3 expected purchases if both effects hold.',
  },
} satisfies Record<string, Trace>
