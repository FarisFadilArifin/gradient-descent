import type { WalkSpec } from './walkSpec.ts'

export const foundationSpecs: Record<string, WalkSpec> = {
  'features-labels': {
    title: 'Could the café know that at noon?',
    input: 'People ahead',
    options: [1, 4, 8],
    diagram: ['bars', 'guess', 'actual', 'error'],
    caption: 'Minutes until pickup',
    steps: [
      [
        'ahead = @',
        'Freeze the scene when you join the queue. The barista can already count {ahead} people ahead.',
      ],
      ['per_cup = 2', 'Use a rough pace of two minutes per order. This is an assumption we can test.'],
      [
        'guess = ahead * per_cup',
        'Multiply the two clues available now. The sign would promise {guess} minutes.',
      ],
      [
        'actual = 10',
        'The receipt clock gives us the label ten minutes later. Using it as an input would leak the answer.',
      ],
      [
        'error = abs(actual - guess)',
        'Absolute value measures how far the sign missed, whether it was early or late.',
      ],
    ],
    finish: 'The sign was off by {error} minutes. Which queue length would make it exactly right?',
  },
  'learning-from-error': {
    title: 'Should one slow latte count twice?',
    input: 'Wait time',
    options: [4, 7, 10],
    diagram: ['trend', 'new'],
    caption: 'Revised loss by wait time',
    steps: [
      [
        'wait = @',
        'Time one order from payment to pickup. We will use this observation to compare two rules.',
      ],
      ['guess = 5', 'Our original sign always promises five minutes.'],
      [
        'old = (guess - wait) ** 2',
        'Square the miss so an early and a late prediction cannot cancel. Double the miss and this cost quadruples.',
      ],
      ['update = guess + 2', 'Try increasing the displayed time by two minutes for every order.'],
      [
        'new = (update - wait) ** 2',
        'Score the revised sign on the very same latte. A lower square means a closer estimate.',
      ],
    ],
    finish:
      'Compare the two costs. A change that helps a slow order can hurt a fast one. Which waits need another test?',
  },
  'honest-splits': {
    title: 'Can a perfect score be a bad sign?',
    input: 'Training days',
    options: [2, 4, 5],
    diagram: ['tiles', 'sales', 'future'],
    caption: 'Days in time order',
    steps: [
      [
        'sales = [8, 8, 8, 8, 14, 16]',
        'The café starts a promotion on day five. Read left to right, just as the sales arrived.',
      ],
      [
        'cut = @',
        'Stop the training clock after day {cut}. Everything later stays hidden until evaluation.',
      ],
      [
        'past = sales[:cut]',
        'The slice ends just before index {cut}. Only these earlier days may set the forecast.',
      ],
      [
        'future = sales[cut:]',
        'The second slice starts exactly where the first ended. No day appears on both sides.',
      ],
      [
        'miss = future[0] - past[-1]',
        'Predict the first unseen day by repeating the last training day. Index −1 means the last item.',
      ],
    ],
    finish:
      'The next day differed by {miss} cups. A quiet test day can hide a coming rush. Try moving the cutoff.',
  },
  framing: {
    title: 'How can two checkout reports both be right?',
    input: 'Site visits',
    options: [100, 200, 400],
    diagram: ['bars', 'checkout', 'overall'],
    caption: 'Conversion per 100 people',
    steps: [
      [
        'visits = @',
        'Count everyone who arrived at the shop, even visitors who left without opening checkout.',
      ],
      [
        'starts = 80',
        'Only 80 visitors reached the payment screen. They form a smaller group inside all visits.',
      ],
      [
        'orders = 48',
        'Both reports use the same 48 completed orders. Keep this count fixed while changing traffic.',
      ],
      [
        'checkout = 100 * orders / starts',
        'This report asks how often someone who reached checkout finished paying.',
      ],
      [
        'overall = 100 * orders / visits',
        'This report starts at the front door. It includes every visit in the denominator.',
      ],
    ],
    finish:
      'The site converted {overall}% of visits. Which rate changes when more people browse but nobody else starts paying?',
  },
  sql: {
    title: 'Why did a parcel turn into three sales?',
    input: 'Tracking events',
    options: [1, 2, 3],
    diagram: ['bars', 'revenue', 'joined', 'excess'],
    caption: 'Revenue in dollars',
    steps: [
      ['price = 30', 'The orders table contains one paid order worth $30.'],
      [
        'events = @',
        'A second table records one row per tracking event. All {events} rows point to that same order.',
      ],
      [
        'joined = price * events',
        'A join on order ID repeats the price once per match. Summing the joined column counts every copy.',
      ],
      [
        'revenue = price',
        'Group the events by order before joining. That leaves exactly one price for this sale.',
      ],
      [
        'excess = joined - revenue',
        'Subtract the order total to isolate the extra money created by the join.',
      ],
    ],
    finish:
      'The extra ${excess} came from repeated rows. Two different orders can have the same price, so deduplicate IDs.',
  },
  exploration: {
    title: 'How long should the courier promise?',
    input: 'Last trip',
    options: [14, 30, 84],
    diagram: ['bars', 'mean', 'median'],
    caption: 'Delivery time in minutes',
    steps: [
      ['trips = [10, 12, 13, 14, @]', 'Four trips were routine. Change the fifth to simulate a detour.'],
      [
        'times = sorted(trips)',
        'Put the five observations in order so the middle position has a clear meaning.',
      ],
      [
        'mean = sum(times) / len(times)',
        'Every extra minute on one trip raises this five-trip average by one fifth of a minute.',
      ],
      [
        'median = times[2]',
        'Counting from zero, index two is the third trip in order. Two observations sit on either side.',
      ],
      [
        'gap = round(mean - median, 1)',
        'Subtract the middle value from the average to measure how far the late trip pulls it.',
      ],
    ],
    finish:
      'The gap is {gap} minutes. Try 84 and watch which estimate still describes the ordinary trips.',
  },
  'missing-data': {
    title: 'How much could two blank receipts hide?',
    input: 'Missing wait',
    options: [2, 8, 20],
    diagram: ['trend', 'filled'],
    caption: 'Average by assumed missing wait',
    steps: [
      [
        'logged = [3, 4, 5]',
        'These are the three pickup times the café recorded. Two receipts have blank time fields.',
      ],
      [
        'known = sum(logged) / 3',
        'Average only the recorded waits. This describes customers with working receipt clocks.',
      ],
      [
        'assume = @',
        'Give both blank receipts a hypothetical wait of {assume} minutes. This is a sensitivity test.',
      ],
      [
        'total = sum(logged) + 2 * assume',
        'Add both hypothetical waits to the observed total. A missing time is a question worth testing.',
      ],
      [
        'filled = total / 5',
        'Divide by all five customers because the total now represents five orders.',
      ],
    ],
    finish:
      'The assumed average is {filled} minutes. If long waits cause missing receipts, which estimate would worry you?',
  },
  vectors: {
    title: 'Can a cheaper headset win on sound?',
    input: 'Extra cost',
    options: [1, 3, 5],
    diagram: ['subtract', 'sound', 'penalty', 'score'],
    caption: 'Sound points minus price penalty',
    steps: [
      ['clarity = 3', 'The new headset gains three clarity points over the one you own.'],
      [
        'price = @',
        'Measure the extra price in tens of dollars. This is the second coordinate of the comparison.',
      ],
      ['sound = 2 * clarity', 'A listener gives each extra clarity point a weight of two.'],
      [
        'penalty = 2 * price',
        'Price works against the upgrade. Each extra ten dollars costs two preference points.',
      ],
      [
        'score = sound - penalty',
        'This dot product uses weights +2 and −2. A positive total favors the new headset.',
      ],
    ],
    finish:
      'A score of {score} measures preference under these weights. Which price makes the listener indifferent?',
  },
  calculus: {
    title: 'Will a pricier ticket earn more?',
    input: 'Ticket price',
    options: [8, 10, 12],
    diagram: ['bars', 'before', 'after'],
    caption: 'Revenue near this price',
    steps: [
      [
        'price = @',
        'For this theater, suppose each dollar increase costs five ticket sales, starting from 100 seats at zero.',
      ],
      ['low = price - 1', 'Try selling tickets a dollar below the chosen price.'],
      [
        'before = low * (100 - 5 * low)',
        'Revenue equals price times tickets sold. The cheaper show brings in ${before}.',
      ],
      ['high = price + 1', 'Now go a dollar above the starting price to bracket it symmetrically.'],
      [
        'after = high * (100 - 5 * high)',
        'Calculate the second revenue using the lower demand at the higher price.',
      ],
    ],
    finish:
      'Compare ${before} with ${after}. Divide the change by the two-dollar span to estimate the slope. At $10 it vanishes.',
  },
  pca: {
    title: 'Which motion survives one radio channel?',
    input: 'Sensor B',
    options: [-4, 0, 4],
    diagram: ['bars', 'a', 'b', 'rebuilt'],
    caption: 'Centered sensor readings',
    steps: [
      ['a = 4', 'Sensor A reads four units above its mean. Treat both channels as already centered.'],
      ['b = @', 'Change sensor B from moving against A to moving with it.'],
      [
        'shared = (a + b) / 2',
        'Suppose training found a diagonal first component. The average encodes position along it, up to scale.',
      ],
      ['rebuilt = shared', 'The nearest point on the line A = B has this same value on both channels.'],
      [
        'lost = abs(a - rebuilt)',
        'Measure how far the reconstruction moved A. Opposing motion cancels in the shared coordinate.',
      ],
    ],
    finish: 'The radio lost {lost} units of A. Try B = −4. Where did the disagreement go?',
  },
  'singular-values': {
    title: 'Can a layer flatten a compass direction?',
    input: 'Vertical gain',
    options: [0, 1, 3],
    diagram: ['bars', 'east', 'north'],
    caption: 'Output of two unit probes',
    steps: [
      [
        'gain = @',
        'Probe a diagonal layer that scales vertical motion independently of horizontal motion.',
      ],
      ['east = 2 * 1', 'A unit step east always emerges two units long.'],
      ['north = gain * 1', 'Send an equally long step north. Its output length is {north}.'],
      [
        'longest = max(east, north)',
        'For these nonnegative diagonal gains the larger one is the largest singular value.',
      ],
      [
        'shortest = min(east, north)',
        'The smaller gain measures the weakest direction. Zero means information in that direction disappears.',
      ],
    ],
    finish:
      'The weakest gain is {shortest}. At which setting could two points with different heights become indistinguishable?',
  },
  sampling: {
    title: 'How much can one voter swing a poll?',
    input: 'Sample size',
    options: [4, 20, 100],
    diagram: ['trend', 'swing'],
    caption: 'One voter’s effect in points',
    steps: [
      ['size = @', 'Start with an even number of people and one vote per person.'],
      ['yes = size // 2', 'Integer division gives half the sample. Begin with a perfectly tied poll.'],
      [
        'first = 100 * yes / size',
        'Express the initial share as a percentage so we can compare samples of different sizes.',
      ],
      [
        'second = 100 * (yes + 1) / size',
        'One voter switches to yes. The number interviewed stays fixed.',
      ],
      ['swing = second - first', 'Subtract the percentages to find the change in percentage points.'],
    ],
    finish:
      'One answer moved this poll by {swing} points. Larger samples soften a single vote, though biased recruitment can still skew a poll.',
  },
  'paired-bootstrap': {
    title: 'Can a single delivery reverse the win?',
    input: 'Redrawn trip',
    options: [0, 1, 2],
    choices: ['A', 'B', 'C'],
    diagram: ['tiles', 'gains', 'draw'],
    caption: 'Minutes saved on matched trips',
    steps: [
      [
        'gains = [4, 2, -3]',
        'Subtract new travel time from old time for each matched route. A negative saving means a slower delivery.',
      ],
      ['pick = @', 'Choose a route for the last draw. A, B and C have indices zero, one and two.'],
      [
        'draw = [4, -3, gains[pick]]',
        'Keep A and C for the first two draws. Sampling with replacement lets the last route appear twice.',
      ],
      [
        'total = sum(draw)',
        'Add the three paired differences. Each pair keeps its original weather and traffic together.',
      ],
      [
        'mean = round(total / 3, 2)',
        'Divide by the resample size. This is one possible bootstrap mean.',
      ],
    ],
    finish:
      'This draw saves {mean} minutes on average. Try C. A real bootstrap repeats all three draws many times.',
  },
  hypotheses: {
    title: 'How surprising is a streak of faster trips?',
    input: 'Paired wins',
    options: [3, 5, 8],
    diagram: ['trend', 'chance'],
    caption: 'Chance of a clean sweep',
    steps: [
      [
        'trips = @',
        'Choose the number of independent route pairs in advance. Suppose the new route wins every pair.',
      ],
      [
        'fair = 0.5',
        'Under the null model either route is equally likely to win a pair. We assume no ties.',
      ],
      [
        'sweep = fair ** trips',
        'All wins must occur together. Independence lets us multiply the same probability {trips} times.',
      ],
      [
        'percent = 100 * sweep',
        'Convert that probability to a percentage. We specified the faster direction before the trial.',
      ],
      [
        'chance = round(percent, 2)',
        'Round only the reported percentage. A shorter streak is easier to obtain by chance.',
      ],
    ],
    finish:
      'The one-sided chance is {chance}% under a fair race. It tells us nothing about how many minutes were saved.',
  },
  experiments: {
    title: 'Can a winning checkout still lose money?',
    input: 'New buyers',
    options: [105, 110, 120],
    diagram: ['subtract', 'extra', 'fee', 'net'],
    caption: 'Change in dollars',
    steps: [
      [
        'buyers = @',
        'Send 1,000 visitors to each checkout at random. The new version gets {buyers} buyers.',
      ],
      [
        'extra = (buyers - 100) * 4',
        'The old checkout got 100 buyers. Each extra sale contributes four dollars after product costs.',
      ],
      ['fee = 40', 'Operating the new checkout costs $40 per thousand visitors.'],
      [
        'net = extra - fee',
        'Subtract the fee from the estimated extra contribution. Zero is the break-even point.',
      ],
      [
        'ahead = net > 0',
        'Ask whether the estimated change is strictly profitable. An exact tie returns False.',
      ],
    ],
    finish:
      'The estimated net is ${net}. At 110 buyers all the extra margin goes to fees. Check uncertainty before launching.',
  },
  causality: {
    title: 'Did the coupon help or attract regulars?',
    input: 'Regulars',
    options: [20, 50, 80],
    diagram: ['bars', 'treated', 'control', 'adjusted'],
    caption: 'Purchases per 100 people',
    steps: [
      [
        'regulars = @',
        'Choose how many of the 100 coupon users are regulars. Regulars buy twice as often as newcomers.',
      ],
      ['new = 100 - regulars', 'Everyone else in this group is a newcomer. Their purchase rate is 10%.'],
      [
        'treated = (0.2*regulars + 0.1*new)',
        'Assume the coupon has zero effect. Even so, changing the mix changes expected purchases.',
      ],
      [
        'control = 15',
        'In a separate group with no coupon, fifteen of one hundred bought something. Half the group are regulars.',
      ],
      [
        'adjusted = 0.2 * 50 + 0.1 * 50',
        'Reweight coupon users to the same 50–50 mix. Each type still buys at its original rate.',
      ],
    ],
    finish:
      'The matched expectation is {adjusted} sales in both groups. Compare the raw totals to see what customer mix alone can do.',
  },
  'correlated-features': {
    title: 'Which barcode scanner gets the credit?',
    input: 'Weight on A',
    options: [0, 0.5, 1],
    diagram: ['bars', 'both', 'unplugged'],
    caption: 'Predicted count with B offline',
    steps: [
      ['a = @', 'Two scanners report the same ten boxes. Choose how much weight to put on scanner A.'],
      ['b = 1 - a', 'Give the remaining weight to B. Together their weights always add to one.'],
      [
        'both = 10 * a + 10 * b',
        'Every allocation fits the historical reading. Agreement hides which scanner the model relies on.',
      ],
      [
        'unplugged = 10 * a + 0 * b',
        'Now simulate B sending zero. Only the contribution from A remains.',
      ],
      [
        'drop = both - unplugged',
        'Compare predictions before and after the outage. Equal training fits can react differently.',
      ],
    ],
    finish:
      'The predicted count fell by {drop}. A test where the scanners disagree distinguishes these models.',
  },
  'logistic-regression': {
    title: 'Which fruit goes to a human inspector?',
    input: 'Cutoff',
    options: [0.4, 0.7, 0.9],
    diagram: ['bars', 'risk', 'cutoff'],
    caption: 'Bruise probability and cutoff',
    steps: [
      [
        'logit = 1',
        'Start from a log-odds score of one for a possible bruise. The score stays fixed across inspections.',
      ],
      [
        'odds = 2.718281828 ** logit',
        'Raise Euler’s number to the score to convert log odds into odds.',
      ],
      [
        'risk = odds / (1 + odds)',
        'Divide by one plus the odds. This logistic transformation puts the probability between zero and one.',
      ],
      ['cutoff = @', 'Set the minimum probability required for a manual inspection.'],
      [
        'inspect = risk >= cutoff',
        'The comparison returns True only when this fruit clears the chosen threshold.',
      ],
    ],
    finish:
      'The fruit’s risk stayed near 73%. Raising the cutoff changes the decision without retraining the model.',
  },
  trees: {
    title: 'Which branch does a quiet subscriber take?',
    input: 'Active days',
    options: [1, 3, 6],
    diagram: ['fork', 'quiet', 'busy', 'risk'],
    caption: 'Three days splits the tree',
    steps: [
      [
        'days = @',
        'Count active days in the previous week. The cancellation outcome is still in the future.',
      ],
      ['quiet = 6 / 10', 'In the training data, six of ten customers below three days cancelled.'],
      ['busy = 1 / 10', 'Only one in ten customers in the other leaf cancelled.'],
      ['left = days < 3', 'Test one question at the root. Exactly three days takes the right branch.'],
      [
        'risk = quiet if left else busy',
        'Python selects one leaf estimate. It never averages the two branches.',
      ],
    ],
    finish:
      'This leaf predicts {risk} cancellation risk. Try three days and six. Can this shallow tree tell them apart?',
  },
  'gradient-boosting': {
    title: 'Can the next tree fix a dinner rush?',
    input: 'Step size',
    options: [0.25, 0.5, 1],
    diagram: ['trail', 'base', 'revised', 'orders'],
    caption: 'Dinner orders',
    steps: [
      ['orders = 50', 'The kitchen received fifty dinner orders on this training night.'],
      ['base = 30', 'The current ensemble had prepared for thirty.'],
      [
        'residual = orders - base',
        'For squared error, the next tree learns the missing part. Suppose its leaf predicts this residual exactly.',
      ],
      ['change = @ * residual', 'The learning rate scales how much of this tree to trust.'],
      [
        'revised = base + change',
        'Add the correction to the old prediction. Earlier trees keep their votes.',
      ],
    ],
    finish:
      'The ensemble now prepares for {revised} orders. A perfect fit to this rush might still overshoot an ordinary night.',
  },
  overfitting: {
    title: 'Should lunch prep include the tour bus?',
    input: 'Bus seats',
    options: [0, 10, 30],
    diagram: ['bars', 'train', 'test'],
    caption: 'Absolute error in lunches',
    steps: [
      ['extra = @', 'A bus brings {extra} extra customers on one training day. Normal demand is forty.'],
      ['seen = 40 + extra', 'Add the passengers to get the lunch count recorded yesterday.'],
      ['guess = seen', 'A memorizing model copies yesterday’s demand for every prediction.'],
      [
        'train = abs(seen - guess)',
        'On its only training example the model looks perfect. No meal is missing.',
      ],
      [
        'test = abs(40 - guess)',
        'Score it on a fresh day when the tour has left. The surprise has become a systematic overestimate.',
      ],
    ],
    finish:
      'The fresh-day miss is {test} meals. Compare the two errors before trusting a perfect training score.',
  },
  regularization: {
    title: 'How far can one noisy clue push rent?',
    input: 'Penalty',
    options: [0, 1, 4],
    diagram: ['trend', 'change'],
    caption: 'Rent gap by ridge penalty',
    steps: [
      [
        'raw = 100',
        'With one standardized feature, the least-squares fit adds $100 for every unit of transit access.',
      ],
      ['strength = @', 'Choose how much to penalize large squared weights. Zero leaves the fit alone.'],
      [
        'scale = 1 + strength',
        'For this toy feature the sum of squared inputs is one. Ridge adds the penalty to that denominator.',
      ],
      [
        'shrunk = raw / scale',
        'Divide the original coefficient by the larger denominator to shrink its magnitude.',
      ],
      [
        'change = 2 * shrunk',
        'Compare two homes two feature units apart. Multiply the new coefficient by their gap.',
      ],
    ],
    finish:
      'The model now assigns ${change} to that difference. Shrinkage reduces sensitivity but can hide a real effect too.',
  },
  'hyperparameter-search': {
    title: 'Which tree earns a test run?',
    input: 'Depth',
    options: [1, 2, 3],
    diagram: ['line', 'errors', 'index'],
    caption: 'Validation errors by depth',
    steps: [
      [
        'errors = [8, 3, 6]',
        'Train three depths on identical training rows. Count errors on a separate validation set.',
      ],
      ['depth = @', 'Select a candidate depth. Deeper trees can make more decisions per example.'],
      [
        'index = depth - 1',
        'Depth one lives at position zero. Subtract one to look up the right model.',
      ],
      [
        'chosen = errors[index]',
        'Read this tree’s validation mistakes. Keep the final test labels sealed.',
      ],
      [
        'regret = chosen - min(errors)',
        'Measure extra mistakes compared with the best candidate in this small search.',
      ],
    ],
    finish:
      'This choice costs {regret} extra validation errors. Freeze the winning depth before opening the test set.',
  },
  evaluation: {
    title: 'Is a quieter review queue cheaper?',
    input: 'Cutoff',
    options: [0.2, 0.5, 0.8],
    diagram: ['bars', 'false_cost', 'total'],
    caption: 'Review costs in dollars',
    steps: [
      [
        'cutoff = @',
        'Send scores at or above this threshold to review. This small validation set has three policies.',
      ],
      [
        'false = 8 if cutoff < 0.5 else 2',
        'Eight good cases trigger the low threshold. Only two do at either higher threshold.',
      ],
      [
        'miss = int(cutoff > 0.5)',
        'A real issue scores 0.6. Only the strictest policy misses it, turning True into one.',
      ],
      [
        'false_cost = 5 * false',
        'Multiply the number of false alarms by five dollars per wasted review.',
      ],
      [
        'total = false_cost + 30 * miss',
        'Add thirty dollars for each missed issue. Now different mistakes share the same unit.',
      ],
    ],
    finish:
      'The queue costs ${total}. Compare 0.5 and 0.8. The stricter rule gives up a catch without saving a false alarm.',
  },
  'conformal-prediction': {
    title: 'How wide is a delivery promise?',
    input: 'Coverage',
    options: [0.5, 0.6, 0.8],
    diagram: ['line', 'errors', 'index'],
    caption: 'Sorted calibration misses',
    steps: [
      [
        'errors = [1, 2, 4, 6, 9]',
        'Sort five absolute errors from a calibration set the model never trained on.',
      ],
      ['cover = @', 'Choose a target share of future deliveries to cover under exchangeable sampling.'],
      [
        'rank = -int(-(6 * cover) // 1)',
        'Round up six times the coverage. Six counts five calibration cases plus one future case.',
      ],
      [
        'index = rank - 1',
        'Convert the one-based rank to a zero-based list index. These settings keep the rank within five.',
      ],
      [
        'radius = errors[index]',
        'Use this error as the distance to add and subtract around a new prediction.',
      ],
    ],
    finish:
      'For a 30-minute estimate, allow {radius} minutes on either side. Higher coverage can require a much wider promise.',
  },
}
