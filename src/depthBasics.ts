import type { DepthChallenge } from './depthChallenges'

export const depthBasics: Record<string, DepthChallenge> = {
  framing: {
    title: 'One shopper tries to pay four times',
    setup:
      'Nine shoppers each pay on their first try. The tenth gets three failures and then succeeds. The payment team counts attempts. The shop counts shoppers who eventually paid.',
    question: [
      'What success rate does the payment team report?',
      '10 out of 13, about 77%',
      '10 out of 10, exactly 100%',
      'The first nine shoppers made nine attempts. The last made four. All ten eventually paid, yet the payment service handled thirteen requests.',
    ],
    test: 'Give the last shopper nine failures before success. The shop still records ten sales. What happens to the success rate per attempt?',
    takeaway:
      'Choose the unit that answers the question. A shopper counts once when measuring completed checkouts. Each retry counts when measuring how reliably a payment request works.',
    python: `failures = [0] * 9 + [3]
# In this example everyone eventually pays.
paid = len(failures)
attempts = sum(n + 1 for n in failures)
print("Attempts", attempts)
print("Success per attempt", round(100 * paid / attempts, 1), "%")
print("Shoppers who paid", paid, "out of", len(failures))`,
  },
  python: {
    title: 'The total changes when the file is reversed',
    setup:
      'The shop exports A for $18, B for $12 and A again for $21. A Python dictionary keeps the last amount it sees for each ID. The rows have no timestamps.',
    question: [
      'The code reports $33. What happens if we read the rows in reverse?',
      'The total drops to $30',
      'It stays at $33 because the IDs are the same',
      'The last A is now $18. The dictionary silently overwrites $21. The file gives us no way to tell which amount was correct.',
    ],
    test: 'Replace $21 with $18. Both orders of the file should now give the same total and the conflict list should be empty.',
    takeaway:
      'Group amounts by ID before dropping duplicates. Investigate IDs with more than one amount. Only rely on the latest entry if the source records a trustworthy revision order.',
    python: `rows = [("A", 18), ("B", 12), ("A", 21)]
for batch in (rows, rows[::-1]):
    print("Last row wins", sum(dict(batch).values()))

amounts = {}
for key, price in rows:
    amounts.setdefault(key, set()).add(price)
print("Conflicts", [key for key in amounts if len(amounts[key]) > 1])`,
  },
  exploration: {
    title: 'A late delivery costs more than an early one',
    setup:
      'Five deliveries took 10, 15, 20, 25 and 80 minutes. For each minute a delivery arrives late, the shop loses 3 points. Each minute early costs 1 point. Compare promising 20 minutes with promising 25.',
    question: [
      'Which promise costs fewer points across these deliveries?',
      '25 minutes',
      '20 minutes, the median',
      'At 20 minutes, early deliveries cost 15 points and late ones cost 195. At 25 minutes the costs are 30 and 165. Waiting five extra minutes in the estimate saves 15 points overall.',
    ],
    test: 'Set the late cost to 1. The best promise moves to the median. Then change 80 to 180 with the late cost back at 3. Does the best promise move?',
    takeaway:
      'Equal costs on either side favor the median. When a late minute costs three times as much, the balance shifts to the 75th percentile. Here that is the fourth of five sorted waits.',
    python: `waits = [10, 15, 20, 25, 80]
late_cost = 3
def points(promise):
    return sum(late_cost * max(t - promise, 0) + max(promise - t, 0)
               for t in waits)

for promise in waits:
    print(promise, "minutes costs", points(promise))
print("Best whole minute", min(range(max(waits) + 1), key=points))`,
  },
  vectors: {
    title: 'A change of units reverses a recommendation',
    setup:
      'A product gets 2 points per quality star and loses 0.1 points per dollar. A has 5 stars and costs $30. B has 4 stars and costs $20. A wins by one point. The shop now sends prices in cents.',
    question: [
      'What price weight preserves the original scores?',
      '−0.001 per cent',
      '−10 per cent',
      'Each price number grew by a factor of 100. Dividing its weight by 100 keeps the product unchanged. A still gets 10 − 3 = 7 points and B gets 8 − 2 = 6.',
    ],
    test: 'Read the middle row of output. Keeping the old weight on cents makes price dominate, so B wins. The last row restores the ranking.',
    takeaway:
      'A vector of weights assumes an order and a unit for each input. Write a test that sends the same product in both units and compares its final score.',
    python: `products = [(5, 30), (4, 20)]
for scale, weight in [(1, -0.1), (100, -0.1), (100, -0.001)]:
    scores = [2 * stars + weight * scale * dollars
              for stars, dollars in products]
    print("Prices multiplied by", scale, "scores for A and B", scores)`,
  },
  calculus: {
    title: 'A positive slope can still lead to a bad price increase',
    setup:
      'At a ticket price p, expected sales are 100 − 10p. Revenue is p × (100 − 10p). At $4 the slope is +20, so a small price increase should help. The manager proposes a jump to $7.',
    question: [
      'Will revenue rise after this jump?',
      'No, it falls from $240 to $210',
      'Yes, the slope at $4 is positive',
      'The slope describes the neighborhood around $4. Revenue reaches $250 at $5 and then falls. The proposed jump goes past the peak and gives back more than it gained.',
    ],
    test: 'Compare the slope estimate with the actual change for jumps of $0.01, $1 and $3. The estimate misses by 10 times the jump squared.',
    takeaway:
      'A derivative gives a local prediction. Before taking a large step, check the new value directly or divide the step into smaller moves and measure the slope again.',
    python: `def revenue(p):
    return p * (100 - 10 * p)

price = 4
slope = 100 - 20 * price
for jump in [0.01, 1, 3]:
    change = revenue(price + jump) - revenue(price)
    print("Jump", jump, "estimated gain", slope * jump,
          "actual gain", round(change, 4))`,
  },
  sampling: {
    title: 'A thousand rows from a hundred people',
    setup:
      'A poll samples 100 people independently. A download error repeats every answer ten times. The estimated share stays at 50%. A calculator uses the row count n in the standard error formula √(0.5 × 0.5 ÷ n).',
    question: [
      'How much uncertainty remains after the copies appear?',
      'About 5 percentage points',
      'About 1.6 percentage points',
      'The 100 people made 100 independent choices. A duplicate tells us exactly what its original already said. Using 1,000 rows makes the estimate look over three times more precise.',
    ],
    test: 'Repeat each answer 100 times. Watch the row-based estimate shrink to 0.5 percentage points while the person-based estimate stays at 5.',
    takeaway:
      'Track which units were sampled independently. If people contribute several genuine observations, keep their observations together when resampling people to measure uncertainty.',
    python: `from math import sqrt

answers = [1] * 50 + [0] * 50
for copies in (1, 10, 100):
    rows = answers * copies
    p = sum(rows) / len(rows)
    for unit, n in [("rows", len(rows)), ("people", len(answers))]:
        print(copies, unit, round(100 * sqrt(p * (1-p) / n), 2), "points")`,
  },
  hypotheses: {
    title: 'Twenty chances to find a faster route',
    setup:
      'All 20 candidate routes are equally fast in reality. Each route gets an independent test that falsely declares a win 5% of the time. The app publishes any route that passes.',
    question: [
      'What is the chance the app publishes at least one false win?',
      'About 64%',
      'Exactly 5%',
      'Each test avoids a false win with probability 0.95. All twenty avoid one with probability 0.95²⁰, about 36%. The remaining 64% includes one or more false wins.',
    ],
    test: 'Try 1, 5, 20 and 100 routes. Then compare with dividing the 5% allowance by the number of tests. The second calculation assumes each test reaches its new allowance exactly.',
    takeaway:
      'Count every comparison you searched. Dividing the overall allowance among the tests controls the chance of any false win even if the tests are related. The exact multiplication here assumes independent tests.',
    python: `def any_win(tests, rate):
    return 1 - (1 - rate) ** tests

for n in [1, 5, 20, 100]:
    original = any_win(n, 0.05)
    adjusted = any_win(n, 0.05 / n)
    print(n, "routes", round(100 * original, 2), "% vs",
          round(100 * adjusted, 2), "%")`,
  },
  experiments: {
    title: 'Fewer checkout visits can look like a win',
    setup:
      'The shop randomly assigns 100 visitors to each checkout. In A, 80 reach payment and 40 buy. In B, 50 reach payment and 35 buy. The redesign changes the steps before payment.',
    question: [
      'Which version sold to a larger share of everyone assigned?',
      'A, with 40%',
      'B, with 70%',
      'B converts 35 of its 50 payment visitors, or 70%. It also loses more people before that step. Across the original groups, A sells to 40 of 100 and B to 35 of 100.',
    ],
    test: 'Keep the 35 purchases in B and lower its payment visitors to 40. The last step looks even better. The overall purchase rate stays the same.',
    takeaway:
      'Random assignment makes the original groups comparable on average. Filtering on a step affected by the redesign can break that comparison. Check uncertainty before calling the observed gap a reliable effect.',
    python: `groups = [("A", 100, 80, 40), ("B", 100, 50, 35)]
for version, assigned, reached, bought in groups:
    print(version, "of payment visitors", 100 * bought / reached, "%")
    print(version, "of everyone assigned", 100 * bought / assigned, "%")`,
  },
  'linear-regression': {
    title: 'A bad rent model has zero average error',
    setup:
      'Three flats of 40, 60 and 80 m² rent for $800, $1,200 and $1,600. A model predicts $1,200 for all three. A residual is the actual rent minus the prediction.',
    question: [
      'What is the average signed residual?',
      '$0',
      'About $267',
      'The residuals are −$400, $0 and +$400. Opposite errors cancel in the average. Taking the size of each error before averaging gives about $267.',
    ],
    test: 'Compare slopes of 0, 10 and 20 dollars per m². Each line goes through the middle flat. Watch how the average signed residual hides the improvement.',
    takeaway:
      'At an ordinary least-squares fit with a freely adjustable intercept, training residuals sum to zero. Plot them against size and check error magnitudes on new flats to see where the line fails.',
    python: `flats = [(40, 800), (60, 1200), (80, 1600)]
for slope in [0, 10, 20]:
    residuals = [rent - (1200 + slope * (size - 60))
                 for size, rent in flats]
    signed = sum(residuals) / len(flats)
    magnitude = sum(abs(r) for r in residuals) / len(flats)
    print(slope, residuals, "signed", signed, "absolute", round(magnitude, 2))`,
  },
  trees: {
    title: 'Two useless first questions can make a perfect tree',
    setup:
      'Four subscribers cover all combinations of a paid plan and a support ticket. In this tiny sample, someone cancels when exactly one of those two facts is true. A tree asks first whether the plan is paid.',
    question: [
      'How much does that first question reduce the uncertainty about cancellation?',
      'None. Each branch still has one cancellation out of two.',
      'It removes half the uncertainty because it halves the group size.',
      'The parent and both branches have the same 50% cancellation rate. Ask about the support ticket inside each branch and the four leaves each have a single answer.',
    ],
    test: 'Swap the two questions. The first split again looks useless. Then change the stopping rule to require a strictly positive improvement at every split. Would the tree ever ask its second question?',
    takeaway:
      'This pattern is called exclusive OR. A tree can represent it, yet a training rule that rejects all zero-gain splits can stop too soon. A combined feature can expose the interaction.',
    python: `rows = [(paid, ticket, int(paid != ticket))
        for paid in [0, 1] for ticket in [0, 1]]
for questions in [(0,), (1,), (0, 1)]:
    groups = {}
    for row in rows:
        key = tuple(row[i] for i in questions)
        groups.setdefault(key, []).append(row[2])
    print(questions, {key: sum(ys)/len(ys) for key, ys in groups.items()})`,
  },
  overfitting: {
    title: 'A perfect score on tomorrow’s lunch rush?',
    setup:
      'A café logs each hourly order count twice. One copy lands in training and the other in validation. A model memorizes the count for each date and hour. For an unfamiliar date it predicts the training average.',
    question: [
      'What does a perfect validation score establish here?',
      'The model can look up hours it already saw',
      'The model can predict the same hours on a future date',
      'The rows are separate, yet the underlying hours are identical. On a fresh date the lookup misses every time. The fallback prediction is all that remains.',
    ],
    test: 'Run the same validation counts under a new date. No lunch counts have changed. Why does the average miss jump from 0 to 10 orders?',
    takeaway:
      'Check for repeated events across partitions before changing model size. For a next-day forecast, hold back complete later dates and compare against a simple rule such as yesterday’s count at the same hour.',
    python: `train = {("Mon", 11): 20, ("Mon", 12): 40}
average = sum(train.values()) / len(train)
for day in ["Mon", "Tue"]:
    misses = []
    for hour, actual in [(11, 20), (12, 40)]:
        guess = train.get((day, hour), average)
        misses.append(abs(guess - actual))
    print(day, "mean miss", sum(misses) / len(misses))`,
  },
  regularization: {
    title: 'Copy a feature and pay half the penalty',
    setup:
      'A rent model gives floor area a weight of 6. A second model receives the same area twice and uses weights 3 and 3. Both start from the same base rent. The L2 penalty adds the squares of the weights.',
    question: [
      'Which model pays the smaller L2 penalty for the same predictions?',
      'The model with two copies',
      'They tie because their predictions match',
      'One weight costs 6² = 36. Two copies cost 3² + 3² = 18. Together the two copies still add 6 times the area to every prediction.',
    ],
    test: 'Split the weight evenly across six copies. Compare L2 with L1, which adds absolute weights. Why does only one penalty shrink in this example?',
    takeaway:
      'A penalty depends on how the inputs are represented. Audit duplicate columns and repeat validation after changing the feature set. Keeping the same penalty strength can change the fitted predictions.',
    python: `area = 50
for copies in [1, 2, 6]:
    weights = [6 / copies] * copies
    rent = 500 + sum(w * area for w in weights)
    l1 = sum(abs(w) for w in weights)
    l2 = sum(w**2 for w in weights)
    print(copies, "rent", rent, "L1", l1, "L2", l2)`,
  },
  'hyperparameter-search': {
    title: 'Four rates can miss almost the whole useful range',
    setup:
      'You can try four learning rates between 0.001 and 1, including the endpoints. A useful rate happens to lie between 0.005 and 0.02. Compare equal additions with multiplying by ten each time.',
    question: [
      'Which search puts a trial inside the useful interval?',
      'Multiplying by ten',
      'Equal additions',
      'Equal additions give 0.001, 0.334, 0.667 and 1. Multiplication gives 0.001, 0.01, 0.1 and 1. Only 0.01 lands in the interval.',
    ],
    test: 'Change the useful interval to 0.60 through 0.70. Now the evenly added rates win. What assumption did each design make about a meaningful change?',
    takeaway:
      'Use logarithmic spacing when a factor of ten is a meaningful change across the range. Use additive spacing when fixed differences matter. Compare the runs on validation data and reserve a fresh test for the chosen setting.',
    python: `low, high = 0.005, 0.02
add = [0.001 + i * (1 - 0.001) / 3 for i in range(4)]
multiply = [0.001 * 10**i for i in range(4)]
for rates in [add, multiply]:
    print("Trials", [round(r, 4) for r in rates])
    print("Inside", [r for r in rates if low <= r <= high])`,
  },
}
