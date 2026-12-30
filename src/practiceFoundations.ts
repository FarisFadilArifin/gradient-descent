import type { GuidedPractice } from './guidedPractice'

const show = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 2 })

// The practice starts at the same values as the opening. Change only the
// quantity named by the slider, so learners can check one prediction at a time.
export const foundationLessons: Record<string, GuidedPractice> = {
  framing: {
    intuition:
      'One sale belongs to two groups. It counts as a visit and as a visit that reached checkout.',
    question: 'How can the shop make more sales if 60% still finish checkout?',
    setup:
      'Start with 10,000 visits. Send more people to checkout. Six in every ten who reach it will buy.',
    control: 'Visits reaching checkout (%)',
    range: [10, 60, 1, 32],
    stops: [
      [16, 'Half as many'],
      [32, 'Original 32%'],
      [40, 'Try 40%'],
    ],
    labels: ['Reached checkout', 'Made a purchase'],
    values: (x) => [100 * x, 60 * x],
    explain: (x, a, b) => [
      `${show(b)} sales from ${show(a)} checkouts.`,
      `Those same buyers are 60% of the people at checkout and ${show(0.6 * x)}% of all visitors. The group you divide by changes the answer.`,
    ],
    quiz: [
      'Of 10,000 visits, 4,000 reach checkout and 2,400 end in a sale. What share of all visits end in a sale?',
      ['60%', '24%', '40%'],
      1,
      'Use all 10,000 visits as the group. 2,400 out of 10,000 is 24%. The 60% figure uses just the 4,000 checkouts.',
    ],
  },
  python: {
    intuition: 'A store can receive the same receipt twice even when a customer pays just once.',
    question: 'Did the second copy of A bring in more money?',
    setup:
      'Order A cost $12. Order B cost 800 cents, or $8. C’s price is missing. Resend identical copies of A and compare the two ways to total known payments.',
    control: 'Extra copies of receipt A',
    range: [0, 4, 1, 1],
    stops: [
      [0, 'No repeats'],
      [1, 'One repeat'],
      [3, 'Three repeats'],
    ],
    labels: ['Add every priced receipt', 'Count each known order once'],
    unit: '$',
    values: (x) => [20 + 12 * x, 20],
    explain: (x, a, b) => [
      x
        ? `Adding all receipts counts $${a - b} too much.`
        : 'With one receipt per order, both methods agree.',
      'Only count a repeat once when the order ID and the details agree. We know about $20 so far. C could still add more.',
    ],
    quiz: [
      'A and B each paid $12. A sent an identical receipt twice. What is the known total?',
      ['$12', '$36', '$24'],
      2,
      'A and B are different orders even though their prices match. Keep one copy of A and one of B.',
    ],
  },
  sql: {
    intuition:
      'One receipt covers the whole basket. Matching it to several items can repeat its price on the screen.',
    question: 'Does the payment grow as more item rows match?',
    setup:
      'One customer paid $30. Give that order more items. The join places a copy of the full payment beside every matching item.',
    control: 'Items in the same order',
    range: [1, 6, 1, 2],
    stops: [
      [1, 'One item'],
      [2, 'Two items'],
      [3, 'Three items'],
    ],
    labels: ['Add the matched rows', 'Count the order once'],
    unit: '$',
    values: (x) => [30 * x, 30],
    explain: (x, a) => [
      x === 1 ? 'One match gives one payment.' : `One payment now appears ${x} times.`,
      `Adding the rows gives $${a}. Use the order ID to keep one total per order before adding payments.`,
    ],
    quiz: [
      'One $30 order matches three items. What should the shop count as revenue from this order?',
      ['$30', '$90', '$10'],
      0,
      'The three rows describe items in one order. The customer paid $30 once. Summing the joined rows would give $90.',
    ],
  },
  exploration: {
    intuition:
      'A dispatcher planning a shift and a customer wondering how long a trip usually takes may need different answers.',
    question: 'Can one delivery move the middle of the list?',
    setup:
      'Three trips take 10, 12 and 14 minutes. Set the fourth time. Try a long delay, then move that trip into the middle of the list.',
    control: 'Fourth trip (minutes)',
    range: [10, 100, 1, 84],
    stops: [
      [84, '84 minutes'],
      [24, '24 minutes'],
      [11, '11 minutes'],
    ],
    labels: ['Mean · share all the minutes', 'Median · middle pair'],
    unit: ' min',
    values: (x) => [(36 + x) / 4, (12 + Math.min(x, 14)) / 2],
    explain: (x, a, b) => {
      const ordered = [10, 12, 14, x].sort((a, b) => a - b)
      return [
        `Sorted times are ${ordered.join(', ')} minutes.`,
        `Divide all ${36 + x} minutes by four to get ${show(a)}. Halfway between ${ordered[1]} and ${ordered[2]} is ${show(b)}. A longer delay at the end leaves the middle pair alone.`,
      ]
    },
    quiz: [
      'The fourth trip takes 11 minutes. In the sorted list 10, 11, 12, 14, what is the median?',
      ['13 minutes', '11.5 minutes', '11.75 minutes'],
      1,
      'The middle pair is now 11 and 12. Their midpoint is 11.5. The average of all four times is 11.75.',
    ],
  },
  vectors: {
    intuition:
      'An ordered list lets you keep two clues separate until you decide how much each clue counts.',
    question: 'How much quality does it take to cover a cost of 4?',
    setup:
      'Each quality point earns two votes. Each cost point takes one away. Keep cost at 4 and change only the quality.',
    control: 'Quality points',
    range: [0, 5, 1, 3],
    stops: [
      [1, 'Quality 1'],
      [2, 'Quality 2'],
      [3, 'Quality 3'],
    ],
    labels: ['Quality votes', 'Score after cost'],
    values: (x) => [2 * x, 2 * x - 4],
    explain: (x, a, b) => [
      b === 0
        ? 'The two effects balance.'
        : b > 0
          ? 'Quality more than covers the cost.'
          : 'The cost outweighs quality.',
      `${x} × 2 gives ${a} votes. Subtract 4 to get ${b}. Multiplying matching entries and adding them gives one score, called a dot product.`,
    ],
    quiz: [
      'The product has quality 3 and cost 4. Double quality, then subtract cost. What does this rule return?',
      ['Two separate scores, 6 and 4', 'One score of 10', 'One score of 2'],
      2,
      'Quality adds 6 and cost takes away 4. The two measurements combine into one score. A second set of weights would give a second score.',
    ],
  },
  calculus: {
    intuition: 'A more expensive ticket brings in more money per sale, but may leave more seats empty.',
    question: 'At this price, would a small increase help?',
    setup:
      'Each $1 increase costs one ticket sale. Set the starting price and compare today’s revenue with what you would earn at the next whole dollar.',
    control: 'Ticket price ($)',
    range: [1, 9, 1, 4],
    stops: [
      [4, 'Charge $4'],
      [5, 'Charge $5'],
      [6, 'Charge $6'],
    ],
    labels: ['Revenue now', 'Revenue at $1 more'],
    unit: '$',
    values: (x) => [x * (10 - x), (x + 1) * (9 - x)],
    explain: (x, a, b) => [
      `Charge $1 more and revenue ${b > a ? 'rises' : 'falls'} by $${Math.abs(b - a)}.`,
      `You sell ${10 - x} tickets at $${x}, then ${9 - x} at $${x + 1}. ${x === 5 ? 'At $5 the curve is flat at its peak. A whole dollar takes you past it.' : 'The slope tells you which way the curve heads for a tiny price change.'}`,
    ],
    quiz: [
      'Revenue goes from $24 at $4 to $25 at $5 and back to $24 at $6. Where does the smooth curve level off before falling?',
      ['$5', '$6', '$4'],
      0,
      'At $5 the slope is zero. A small increase helps on the way up to $5 and hurts on the other side.',
    ],
  },
  pca: {
    intuition:
      'If two sensors always rise together, one number can describe both changes. A disagreement is the detail that may disappear.',
    question: 'What gets lost when the sensors move by different amounts?',
    setup:
      'The usual readings are 3 and 2. The second sensor now reads 4, up by 2. Change the first reading. The diagonal gives both sensors the same average rise.',
    control: 'First sensor reading',
    range: [3, 7, 1, 5],
    stops: [
      [5, 'Both up by 2'],
      [6, 'First up by 3'],
      [3, 'First unchanged'],
    ],
    labels: ['Actual first reading', 'Rebuilt first reading'],
    values: (x) => [x, 3 + (x - 3 + 2) / 2],
    explain: (x, a, b) => [
      a === b
        ? 'Both readings come back exactly.'
        : `The first reading is off by ${show(Math.abs(a - b))}.`,
      `The changes are ${x - 3} and 2. Their average is ${show(b - 3)}. Adding that to each usual reading gives ${show(b)} and ${show(b - 1)}. The diagonal keeps the shared change.`,
    ],
    quiz: [
      'The pair changes from (3, 2) to (6, 4). What does storing just the average rise lose?',
      [
        'Both original starting values',
        'The fact that the first sensor rose more',
        'The fact that both readings rose',
      ],
      1,
      'The changes are 3 and 2. Replacing both with 2.5 gives (5.5, 4.5). One number preserves their common movement but loses the difference.',
    ],
  },
  'gradient-descent': {
    intuition:
      'Training means adjusting a model’s weights to reduce its mistakes. Imagine two knobs. Turn either one and the error changes. How do we find a way downhill?',
    question: 'How far can the first step go before the loss gets worse?',
    setup:
      'Keep the second weight at zero. Start at 2 on the white line, where the slope is 4. The learning rate sets how much of that slope to subtract.',
    control: 'Learning rate',
    range: [0, 1.5, 0.1, 0.8],
    stops: [
      [0.8, 'Rate 0.8'],
      [1, 'Rate 1'],
      [1.2, 'Rate 1.2'],
    ],
    labels: ['Starting loss', 'Loss after one step'],
    values: (x) => [4, (2 - 4 * x) ** 2],
    explain: (x, a, b) => [
      `The new weight is 2 − ${show(4 * x)} = ${show(2 - 4 * x)}.`,
      `Square it to get ${show(b)}. ${a === b ? 'The distance from zero stayed the same.' : a > b ? 'You landed closer to zero, so the loss fell.' : 'You landed farther from zero, so the loss rose.'}`,
    ],
    quiz: [
      'A single jump moves the weight from 2 to −1.2. Did it help?',
      ['Yes, the loss fell to 1.44', 'No, crossing zero always hurts', 'No, the loss stayed at 4'],
      0,
      'The distance to zero shrank. Squaring −1.2 gives 1.44, less than the original loss of 4.',
    ],
  },
  bayes: {
    intuition: 'A scanner can catch almost every fault and still send you mostly good parts to inspect.',
    question: 'How many red lights are real faults?',
    setup:
      'The scanner catches 95% of faulty parts and flags 5% of good ones. Change how many of the 10,000 parts are faulty. Count only the red lights.',
    control: 'Faulty parts in the batch',
    range: [0, 1000, 20, 100],
    stops: [
      [100, '100 faulty'],
      [500, '500 faulty'],
      [1000, '1,000 faulty'],
    ],
    labels: ['Faults caught', 'False alarms'],
    values: (x) => [(x * 95) / 100, ((10000 - x) * 5) / 100],
    explain: (x, a, b) => [
      `${a} of ${show(a + b)} red lights are real faults.`,
      `That’s ${show((100 * a) / (a + b))}% of the alarms. Even a 5% false alarm rate matters when ${show(10000 - x)} good parts go through the scanner.`,
    ],
    quiz: [
      'The scanner catches 95 faults and raises 495 false alarms. Which calculation tells you how often a red light points to a fault?',
      ['95 out of 100 faulty parts', '95 out of all 10,000 parts', '95 out of 590 red lights'],
      2,
      'Start with the red lights. There are 95 + 495 = 590. Only 95 point to real faults, about 16 in every 100 alarms.',
    ],
  },
  sampling: {
    intuition:
      'Two polls can disagree just because different people answered. Repeat each poll many times to see how much answers usually vary.',
    question: 'How many replies cut the usual variation in half?',
    setup:
      'Half the voters support the proposal. Compare repeated polls of 25 people with a larger poll. Each person is picked independently. Smaller numbers mean less variation.',
    control: 'People in the second poll',
    range: [25, 1600, 25, 100],
    stops: [
      [25, '25 replies'],
      [100, '100 replies'],
      [400, '400 replies'],
    ],
    labels: ['Typical error with 25 replies', 'Typical error with your sample'],
    unit: ' pts',
    values: (x) => [10, 50 / Math.sqrt(x)],
    explain: (x, a, b) => [
      `${show(x)} replies give a typical error of ${show(b)} percentage points.`,
      x === 25
        ? 'The polls have the same size. They can still get different answers. Try 100 replies.'
        : `That is about ${show((100 * b) / a)}% of the original spread. Four times as many people halves the spread across repeated polls. One poll can still miss by more.`,
    ],
    quiz: [
      'Polls of 100 people have a typical error of 5 percentage points. What happens with 400 people?',
      ['It falls to 2.5 points', 'Every poll is exactly right', 'It falls to 1.25 points'],
      0,
      'Four times the replies means half the usual spread. A larger sample helps, but the answer still depends on who was picked.',
    ],
  },
  hypotheses: {
    intuition:
      'Saving two minutes would be striking on a route that hardly varies. In unpredictable traffic it might happen by chance.',
    question: 'Would a two-minute gap be unusual by chance?',
    setup:
      'Imagine the routes are equally fast. Change how much the average gap usually varies between tests. Our comparison marks the size of the gap we would exceed only about 5% of the time in either direction combined.',
    control: 'Typical variation in the average gap (minutes)',
    range: [0.4, 2, 0.1, 0.8],
    stops: [
      [0.4, 'Steady traffic'],
      [0.8, 'Original 0.8'],
      [1.6, 'More variation'],
    ],
    labels: ['Observed saving', 'Cutoff for an unusual gap'],
    unit: ' min',
    values: (x) => [2, 1.96 * x],
    explain: (x, a, b) => [
      a > b ? 'Two minutes clears the cutoff.' : 'Two minutes could easily fit the usual variation.',
      `The gap is ${show(a / x)} times the typical variation. With the bell curve here, a gap beyond 1.96 times that variation in either direction is unusual.`,
    ],
    quiz: [
      'The saving stays at two minutes. If the typical variation doubles from 0.8 to 1.6 minutes, how does that change the evidence?',
      [
        'The route saves twice as much time',
        'The same gap looks less unusual',
        'The gap becomes impossible by chance',
      ],
      1,
      'At first the saving was 2.5 times the typical variation. Now it is only 1.25 times. A gap of this size is easier to explain by chance.',
    ],
  },
  experiments: {
    intuition: 'A new checkout can increase sales and still bring in too little to cover its cost.',
    question: 'Is even the low end of the estimated gain enough?',
    setup:
      'The old checkout converts 10% of visits and the new one 12%. To pay off, the gain must exceed 1 percentage point. Keep both rates fixed as more visitors try each version.',
    control: 'Visitors per version',
    range: [1000, 10000, 500, 2000],
    stops: [
      [2000, '2,000 each'],
      [5000, '5,000 each'],
      [10000, '10,000 each'],
    ],
    labels: ['Low end of the estimated gain', 'Break-even gain'],
    unit: ' pts',
    values: (x) => [2 - 196 * Math.sqrt((0.1 * 0.9 + 0.12 * 0.88) / x), 1],
    explain: (x, a, b) => [
      a > b
        ? 'Even the low estimate covers the cost.'
        : 'A gain too small to pay off is still plausible.',
      `The observed gain stays at 2 points. With ${show(x)} people per version the approximate 95% range runs from ${show(a)} to ${show(4 - a)} points. More visitors narrow it.`,
    ],
    quiz: [
      'With 2,000 people per version, the estimated gain ranges from 0.06 to 3.94 points. Does the whole range clear the 1-point cost?',
      [
        'Yes, any gain covers the cost',
        'Yes, because the observed gain was 2 points',
        'No, the low end is below 1 point',
      ],
      2,
      'A gain of 0.06 points is positive but below 1. A useful decision compares the whole range with the cost of launching.',
    ],
  },
  causality: {
    intuition:
      'If regular customers get more coupons, the coupon group can buy more even when the coupons change nobody’s behavior.',
    question: 'What happens when the groups have the same mix?',
    setup:
      'Loyal shoppers buy 30% of the time. New shoppers buy 10% of the time. Coupons have no effect here. Move loyal shoppers between two equal groups until each is half loyal.',
    control: 'Loyal shoppers in the coupon group (%)',
    range: [20, 80, 5, 80],
    stops: [
      [80, 'Original mix'],
      [50, 'Same mix'],
      [20, 'Reverse the mix'],
    ],
    labels: ['Buyers with coupons', 'Buyers without coupons'],
    unit: '%',
    values: (x) => [10 + x / 5, 30 - x / 5],
    explain: (x, a, b) => [
      a === b
        ? 'The apparent advantage disappears.'
        : a > b
          ? 'The coupon looks helpful.'
          : 'The coupon looks harmful.',
      `The coupon group is ${x}% loyal. The other is ${100 - x}% loyal. Only the customer mix changed. Each kind of shopper buys just as often as before.`,
    ],
    quiz: [
      'Both groups are now half loyal and half new. Why do their purchase rates match at 20%?',
      [
        'The mix is identical and coupons change neither group’s behavior here',
        'Matching groups proves every coupon is useless',
        'Everyone now buys at exactly the same rate',
      ],
      0,
      'In both groups, half the shoppers buy at a rate of 30% and half at 10%. Averaging the same mix produces the same 20%.',
    ],
  },
  'linear-regression': {
    intuition:
      'A line turns a starting rent and a price per square meter into one prediction for each apartment.',
    question: 'When does the listing sit above the prediction?',
    setup:
      'Keep the listed rent at $1,500. Start the estimate at $300 and add $22 per square meter. Change the area and watch the gap.',
    control: 'Apartment area (m²)',
    range: [30, 80, 1, 50],
    stops: [
      [40, '40 m²'],
      [50, '50 m²'],
      [60, '60 m²'],
    ],
    labels: ['Predicted rent', 'Listed rent'],
    unit: '$',
    values: (x) => [300 + 22 * x, 1500],
    explain: (x, a, b) => [
      `The listing is $${show(Math.abs(b - a))} ${a < b ? 'above' : 'below'} the prediction.`,
      `The area contributes ${x} × $22 = $${show(x * 22)}. Add the fixed $300 to get $${show(a)}. Only the area changes between apartments.`,
    ],
    quiz: [
      'The 50 m² apartment is predicted at $1,400. What does the same line predict for 60 m²?',
      ['$1,500', '$1,620', '$1,920'],
      1,
      'Ten more square meters add 10 × $22 = $220. The starting $300 is already in the first prediction.',
    ],
  },
  'logistic-regression': {
    intuition: 'A fruit sorter can be more cautious without changing what its camera sees.',
    question: 'Can you change the label without changing the fruit?',
    setup:
      'The camera still gives the same fruit a 62% chance of being an apple. Change the minimum chance required to call it an apple. Below that minimum, choose orange.',
    control: 'Minimum chance for apple (%)',
    range: [40, 80, 1, 50],
    stops: [
      [50, 'Require 50%'],
      [62, 'Require 62%'],
      [70, 'Require 70%'],
    ],
    labels: ['Apple probability', 'Decision cutoff'],
    unit: '%',
    values: (x) => [62, x],
    explain: (x, a, b) => [
      a >= b ? 'The sorter chooses apple.' : 'The sorter chooses orange.',
      `The same 62% estimate ${a === b ? 'exactly meets' : a > b ? 'clears' : 'falls below'} the ${x}% cutoff. Only the decision rule changed.`,
    ],
    quiz: [
      'You raise the cutoff from 50% to 70% for this fruit. What happens to the model’s 62% estimate?',
      ['It rises to 70%', 'It drops to 38%', 'It stays at 62%'],
      2,
      'The cutoff changes which label the sorter uses. The fruit’s measurements and the model’s probability stay the same.',
    ],
  },
  trees: {
    intuition:
      'A useful question puts people with similar outcomes together. A group where everyone agrees is easy to predict.',
    question: 'When does asking about activity tell us who cancels?',
    setup:
      'Four of ten customers cancel. Four customers are inactive and six are active. Move the cancellations between those groups. The score measures how often two random picks disagree. Lower means less mixing.',
    control: 'Cancellations among the four inactive customers',
    range: [0, 4, 1, 3],
    stops: [
      [2, 'Two inactive'],
      [3, 'Original three'],
      [4, 'All four inactive'],
    ],
    labels: ['Mix before asking', 'Average mix after asking'],
    values: (x) => {
      const inactive = x / 4,
        active = (4 - x) / 6
      return [0.48, 0.4 * 2 * inactive * (1 - inactive) + 0.6 * 2 * active * (1 - active)]
    },
    explain: (x, a, b) => [
      b === 0
        ? 'The question separates everyone perfectly.'
        : `${x} of 4 inactive and ${4 - x} of 6 active customers cancel.`,
      `Before the split, two picks with replacement disagree ${show(100 * a)}% of the time. Within the groups, the average drops to ${show(100 * b)}%. Larger groups count more.`,
    ],
    quiz: [
      'All four inactive customers cancel. Everyone active stays. How mixed are the groups after the split?',
      ['Zero mix in both groups', 'Just as mixed as before', 'The inactive group is fully mixed'],
      0,
      'Pick twice within either group and you always get the same outcome. The chance of disagreement is zero.',
    ],
  },
  'gradient-boosting': {
    intuition:
      'A second tree gets to fix what the first one missed. It starts from the latest forecast.',
    question: 'What is left for the next tree to fix?',
    setup:
      'The bakery expected 30 orders and needed 50. The first tree suggests 16 more, the next suggests 10 and the last suggests 6. Take half of each suggestion.',
    control: 'Trees added',
    range: [0, 3, 1, 1],
    stops: [
      [0, 'Before trees'],
      [1, 'One tree'],
      [3, 'Three trees'],
    ],
    labels: ['Current forecast', 'Orders needed'],
    values: (x) => [[30, 38, 43, 46][x], 50],
    explain: (x, a, b) => [
      `Still short by ${b - a} orders.`,
      x === 0
        ? 'Start with a gap of 20. The first tree predicts a correction of 16, so taking half will add 8.'
        : `Tree ${x} suggests ${[0, 16, 10, 6][x]}. Take half and add ${[0, 8, 5, 3][x]} to ${[0, 30, 38, 43][x]} to get ${a}. ${x === 1 ? 'Half the suggested 16 is 8, even though the original gap was 20.' : 'The next tree would learn from the new gap.'}`,
    ],
    quiz: [
      'The first tree takes the forecast from 30 to 38. The bakery needs 50. How many orders are still missing?',
      ['20', '12', '8'],
      1,
      'The original gap was 20. We added half the suggested 16, or 8. The next correction starts from the remaining 50 − 38 = 12.',
    ],
  },
  overfitting: {
    intuition:
      'A curve can remember one unusual lunch rush so well that it predicts a normal day poorly.',
    question: 'Does a more flexible curve make a better forecast?',
    setup:
      'Compare the four curves from the lunch stand. Check each on the same day it never studied. A lower error means a better forecast.',
    control: 'Curve number, from simplest to most flexible',
    range: [1, 4, 1, 1],
    stops: [
      [1, 'Straight line'],
      [2, 'One bend'],
      [4, 'Most flexible'],
    ],
    labels: ['Error on the new day', 'Best error among the four'],
    unit: ' orders',
    values: (x) => [[18, 6, 9, 20][x - 1], 6],
    explain: (x, a, b) => [
      a === b
        ? 'One bend gives the smallest error.'
        : `This curve misses by ${a - b} more orders than the best curve.`,
      [
        'A straight line misses the lunch peak. Try one bend.',
        'One bend follows the usual rush without chasing the smaller bumps.',
        'The extra bends fit yesterday’s bumps. On a different day the error grows again.',
        'A close fit to yesterday’s surprise rush can make a poor forecast today. That is overfitting.',
      ][x - 1],
    ],
    quiz: [
      'A more flexible curve fits the day it studied better, but its error on the new day rises from 6 to 20. Which curve would you keep for now?',
      ['The one with an error of 20', 'Whichever curve bends more', 'The one with an error of 6'],
      2,
      'The goal is to forecast another day. The smaller error on the day held back for comparison is the better sign.',
    ],
  },
  regularization: {
    intuition:
      'A weight is how strongly a model relies on one clue. You can charge for its length or for the area of a square built on it.',
    question: 'What happens to both costs when you halve the weight?',
    setup:
      'Start with a weight of 3. Move it toward zero. L1 measures the length of one side. L2 measures the whole square. Here you choose the weight and compare its costs.',
    control: 'Weight',
    range: [0, 3, 0.1, 3],
    stops: [
      [3, 'Start at 3'],
      [1.5, 'Half size'],
      [0.5, 'Try 0.5'],
    ],
    labels: ['L1 · side length', 'L2 · square area'],
    values: (x) => [Math.abs(x), x * x],
    explain: (x, a, b) => [
      a === b ? 'The two costs match here.' : b > a ? 'The square costs more.' : 'The side costs more.',
      `At ${x}, one side costs ${x}. The square costs ${x} × ${x} = ${show(b)}. Halving both sides leaves one quarter of the area.`,
    ],
    quiz: [
      'The weight falls from 3 to 1.5. The old L2 cost was 9. What is the new L2 cost?',
      ['2.25', '4.5', '1.5'],
      0,
      'The square is 1.5 across and 1.5 high. Its area is 2.25, one quarter of 9.',
    ],
  },
  'hyperparameter-search': {
    intuition:
      'To learn which setting helped, compare two training runs that differ in only that setting.',
    question: 'Which pair of settings gives the smallest error?',
    setup:
      'Each tree can ask up to two or four questions along a path. Choose that depth. Compare both learning rates on the same examples held back from training.',
    control: 'Tree depth',
    range: [2, 4, 2, 2],
    stops: [
      [2, 'Depth 2'],
      [4, 'Depth 4'],
    ],
    labels: ['Error at rate 0.001', 'Error at rate 0.01'],
    values: (x) => (x === 2 ? [0.36, 0.28] : [0.31, 0.24]),
    explain: (x, a, b) => [
      `At depth ${x}, the larger rate lowers the error from ${a} to ${b}.`,
      x === 2
        ? 'Try depth 4. Both rates run again, so two rates and two depths give four trials.'
        : 'The smallest error is 0.24 at depth 4 and rate 0.01. Test this winner on fresh examples to see how well it holds up.',
    ],
    quiz: [
      'You train all pairs of two learning rates and two depths. How many training runs and different rates is that?',
      ['Two runs and two rates', 'Four runs and two rates', 'Four runs and four rates'],
      1,
      'Each of the two depths uses both rates. That makes four runs, but changing depth does not create a new rate.',
    ],
  },
  evaluation: {
    intuition:
      'A missed problem costs money. A false alarm costs time and money. The team has room to review only 25 cases.',
    question: 'Can the team use the cheaper rule?',
    setup:
      'Rule A flags 24 cases, including 8 false alarms, and misses 3 problems. B flags 36, including 18 false alarms, and misses 1. Each false alarm costs $5. Change the cost of a miss.',
    control: 'Cost of one missed problem ($)',
    range: [0, 60, 5, 30],
    stops: [
      [10, '$10 a miss'],
      [25, '$25 a miss'],
      [30, '$30 a miss'],
    ],
    labels: ['A · 24 of 25 review slots', 'B · 36 reviews, 11 over limit'],
    unit: '$',
    values: (x) => [40 + 3 * x, 90 + x],
    explain: (x, a, b) => [
      a === b
        ? 'Both cost the same. Only A fits.'
        : a < b
          ? 'A costs less and fits the team.'
          : 'B looks cheaper, but only A fits the team.',
      `A costs $40 in false alarms plus $${3 * x} in misses. B would save $${2 * x} on misses but needs 36 reviews. The team can only do 25.`,
    ],
    quiz: [
      'At $30 per miss, A costs $130 and B would cost $120. Which rule can this team run with 25 review slots?',
      [
        'B, because $120 is less',
        'Both, because they each miss fewer than 25',
        'A, because 24 reviews fit and 36 do not',
      ],
      2,
      'B needs 11 more reviews than the team can handle. Its $120 estimate assumes every flagged case gets reviewed.',
    ],
  },
}
