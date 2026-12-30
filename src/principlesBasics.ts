// Runnable examples use only the Python standard library. Numbers in each
// transfer problem are intentionally different from the introductory figure.
export default {
  framing: {
    goals: [
      'Define a measurable outcome and an eligible group',
      'Connect a local improvement to the overall result',
    ],
    origin: 'What counts as one visit?',
    foundations: [
      'One shopper visits on Monday, returns on Friday and buys once. That’s one sale in two visits, or 50%. Count people instead and the only shopper bought something, or 100%. Pick the count that fits the decision. A welcome email reaches a person once. A new page can affect every visit.',
      'Write a counting rule before opening the data. For a visit, start the clock when the shop opens, end it after 30 minutes of inactivity, and count success if at least one payment clears during that visit. Two payments still count as one success. A delayed payment crossing that boundary exposes an assumption worth checking.',
    ],
    derivation: 'Rebuild a whole rate from two smaller ones',
    reasoning: [
      'Call all visits V. Of those, C reach checkout and B end in a sale. Assume for now that everyone who buys goes through checkout. The checkout team reports B divided by C. We call it a conditional rate because only visits that reached checkout qualify.',
      'Start with V visits. Multiplying by C/V leaves C checkouts. Multiplying again by B/C leaves B purchases. Dividing everything by V gives the rule below. No assumption of independence was needed. The groups simply had to nest, with at least one checkout.',
      'What if a one-click purchase bypasses checkout? Those buyers disappear from the second fraction. Count their visits separately and add their share of all visits, making sure a visit that used both paths contributes only once.',
    ],
    formula: 'Share of visits with a sale = (C / V) × (B / C) = B / V',
    application: 'Find the limiting step in a signup flow',
    setup:
      'A subscription team can improve either trial signup or paid conversion by two percentage points. The loop takes one pair of rates at a time, assigning the first to r and the second to u. Which change would you fund if both cost the same?',
    code: `visits, trials, paid = 5000, 1000, 150
reach = trials / visits
upgrade = paid / trials
for r, u in [(reach + .02, upgrade), (reach, upgrade + .02)]:
    print(round(visits * r * u))`,
    output: '165\n170',
    interpretation:
      'The same two percentage points produce five more subscribers when applied to upgrades. Treat this as a planning estimate. Lowering the barrier to a trial might attract people who are less likely to pay. Compare paid subscriptions per original visitor when you run the change.',
    exercise:
      'A service gets 800 signups from 4,000 visits. Next week visits double and signups rise to 1,200. Did the signup experience improve?',
    solution:
      'The observed rate fell from 800 / 4,000 = 20% to 1,200 / 8,000 = 15%. The extra traffic more than offset that drop. To evaluate the experience itself, compare similar visitors under both versions, ideally by random assignment during the same period.',
  },
  python: {
    goals: [
      'Normalize measurements before calculating a total',
      'Separate retries, conflicts and missing values',
    ],
    origin: 'A program needs a contract for each column',
    foundations: [
      'A receipt scanner can hand Python the string “1200”, the integer 1200 or an empty field. Adding two strings joins their characters. Adding two integers combines their quantities. Even after conversion to integers, you still need a unit. A type tells Python which operations it can perform. A unit tells you what the result means.',
      'Choose one representation at the boundary of your program. For whole cents, store integer cents so that repeated addition remains exact. Represent an absent amount with None. This keeps a genuine zero, such as a free replacement, distinguishable from a receipt you have yet to recover.',
      'Keep the original input alongside the cleaned result. If an audit finds a surprising total, you can trace each transformation to the source instead of guessing which rule changed the numbers.',
    ],
    derivation: 'Why cleaning order matters',
    reasoning: [
      'Imagine two messages for the same order, one reporting 9 dollars and another reporting 900 cents. Comparing the raw values suggests a conflict. Normalize first and both say 900 cents. A dictionary maps each order identifier to a single stored amount, so looking up the identifier tells you whether it appeared before.',
      'On a repeat, accept an identical amount and flag any disagreement for review. A rule that blindly keeps the last message would silently change the answer when events arrive out of order. If the business supports genuine updates, use an explicit version or event time to decide which record applies.',
      'After resolving identities, count how many distinct orders have a known amount. A report covering two of three orders leaves one unresolved, even when all the known values sum to zero.',
    ],
    formula: 'Coverage = distinct orders with a known amount / all distinct orders',
    application: 'Reconcile warehouse weights',
    setup:
      'A scale reports parcel weights in two units. The lookup [unit] picks a multiplier from a dictionary so each reading becomes grams. Change the weight of C from None to 0 and predict which of the three printed numbers will change.',
    code: `# Each row holds an ID, an amount and a unit.
rows = [('A', 2, 'kg'), ('A', 2000, 'g'),
        ('B', 0, 'g'), ('C', None, 'g')]
grams = {}
# The loop unpacks one row into three names at a time.
for key, value, unit in rows:
    factor = {'kg': 1000, 'g': 1}[unit]
    g = None if value is None else value * factor
    if key in grams and grams[key] != g:
        raise ValueError(key)
    grams[key] = g
# Keep every measured weight, including zero.
known = [g for g in grams.values() if g is not None]
print(sum(known), len(known), len(grams))`,
    output: '2000 2 3',
    interpretation:
      'Two records for parcel A collapse into one. Parcel B contributes zero grams but still counts toward coverage. The scale has reported 2,000 grams across two parcels. Wait for the last reading before quoting the shipment weight.',
    exercise:
      'Replace the second reading for A with 1,950 grams. What should the program report, and what happens if you reverse the two rows?',
    solution:
      'Both orders of arrival raise ValueError for A. The readings disagree by 50 grams. Resolve the conflict against the scale log or a documented correction before issuing a total.',
  },
  sql: {
    goals: [
      'Predict how many rows a join will produce',
      'Preserve totals across one-to-many relationships',
    ],
    origin: 'Make a promise about each row',
    foundations: [
      'Give a database table a precise description such as “one row per order” or “one row per item shipped.” This level of detail is its grain. A primary key identifies one row at that grain. An item table can carry the order identifier as a foreign key, a reference to the order it belongs to.',
      'To perform an inner join, take one order, find every item whose order identifier matches, and emit one pair for each match. Repeat for the next order. An order with no item emits no pairs. A left join keeps that order by creating one row with missing values on the item side.',
      'Before totaling a column, ask what a single value measures. Quantity belongs to an item. Shipping charged once for the whole order belongs to the order. The two measurements need different handling after a join.',
    ],
    derivation: 'Count the copies before summing',
    reasoning: [
      'Let an order have amount a and m matching items. Adding its amount after an inner join adds a to itself m times. Summing these contributions across orders shows exactly how the error depends on the item counts. A large order with many items can dominate the result twice over.',
      'The repair follows from the same count. Group the items by order identifier first. Each group now contributes one row, so every matched order contributes its amount once. A left join also retains orders still waiting for items. Count a nonmissing item key if you need zero items for an unmatched order.',
      'Removing duplicate amounts is unsafe. Two customers can pay identical prices. It is the order identifier that decides whether the same economic event appears twice.',
    ],
    formula: 'Inner join total = sum over orders of (amount × matching item count)',
    application: 'Count bookings without duplicating room charges',
    setup:
      'A hotel wants the total room fees and guest count for three stays. The Python list passed to Counter contains one stay ID per guest. Add another 2 to that list and predict which total should grow.',
    code: `# This SQL query can also run in SQLite.
query = """
WITH fees(stay, fee) AS (VALUES (1,80), (2,80), (3,40)),
     guests(stay) AS (VALUES (1), (1), (2)),
     counts AS (
        SELECT stay, COUNT(*) AS n FROM guests GROUP BY stay
     )
SELECT SUM(fee), SUM(COALESCE(n, 0))
FROM fees LEFT JOIN counts USING (stay)
"""

# Run the same steps in Python.
from collections import Counter
fees = {1: 80, 2: 80, 3: 40}
counts = Counter([1, 1, 2])
joined = [(fee, counts[stay]) for stay, fee in fees.items()]
print((sum(f for f, n in joined), sum(n for f, n in joined)))`,
    output: '(200, 3)',
    interpretation:
      'The query string names three temporary tables with WITH. Python runs the equivalent calculation below it. Counter groups guests by stay and counts each group. Looping over the fees corresponds to a left join on the stay number. Counter supplies zero for absent keys, just as COALESCE(n, 0) does in SQL. All three fees survive, including identical charges for different rooms.',
    exercise:
      'What fee total would a direct inner join to guests return? What about a direct left join?',
    solution:
      'The inner join produces two copies of 80 for stay 1, one 80 for stay 2 and nothing for stay 3, totaling 240. A left join adds the unmatched 40, reaching 280. Preserving unmatched rows and preventing duplication are separate requirements.',
  },
  exploration: {
    goals: [
      'Choose a summary that matches the cost of an error',
      'Measure how much one extreme observation matters',
    ],
    origin: 'What does a typical value have to do?',
    foundations: [
      'Imagine promising a single delivery time for every order tomorrow. One customer waits five minutes longer than promised. Another waits fifteen minutes less. To judge your promise, you need a rule for how much those errors matter. Two familiar averages appear naturally from two different rules.',
      'Absolute error counts every minute of discrepancy equally. Squared error gives extra influence to large discrepancies. Doubling a five-minute error doubles its absolute cost but quadruples its squared cost. Your choice changes which promise looks best, even on the very same trips.',
      'Keep the distribution visible too. Two routes can share a median of twelve minutes while one regularly takes an hour. A percentile names a position in the sorted observations, letting you describe the slow tail separately.',
    ],
    derivation: 'Why the middle and the balance point differ',
    reasoning: [
      'Move a proposed time one minute to the right without crossing any observations. Every trip to its left adds one minute of absolute error. Every trip to its right removes one. While more trips lie to the right, moving right helps. Once the counts balance, you have reached a median.',
      'For squared error, distance matters. Compare any proposed time with the mean. Expanding the squares produces a cross term involving the sum of the deviations from the mean. That sum is zero. What remains is the smallest total plus the number of trips times the squared distance from the mean.',
      'An extra 20 minutes on one of five trips increases the mean by four minutes. If that trip was already the longest, the middle trip stays in place. Investigate whether the delay was a real event before excluding it.',
    ],
    formula: 'Total squared error at t = error at the mean + n × (t − mean)²',
    application: 'Pick a default time for a print queue',
    setup:
      'A print shop wants a single estimate for five jobs. The expression map(abs, errors) removes the sign from each miss before adding them. Predict which estimate the longest job will pull closer to 18 minutes.',
    code: `from statistics import mean, median
times = [2, 3, 3, 4, 18]
for guess in [median(times), mean(times)]:
    errors = [x - guess for x in times]
    print(guess, sum(map(abs, errors)), sum(e*e for e in errors))`,
    output: '3 17 227\n6 24 182',
    interpretation:
      'The median gives the smaller total absolute miss, while the mean wins under squared error. Use the mean to estimate total machine time for a similar batch. Show a slow-job estimate too if users plan around deadlines.',
    exercise:
      'The 18-minute job is corrected to 8 minutes. Which estimates move, and how would you check whether the correction was justified?',
    solution:
      'The mean falls by 10 / 5 = 2 minutes to 4. The median remains 3. Check the timestamps and the job type. A genuine long print belongs in the operating history even if it is unusual.',
  },
  vectors: {
    goals: [
      'Read a vector as an ordered list of measurements',
      'Predict how changing a feature affects a score',
    ],
    origin: 'Why measurements need named positions',
    foundations: [
      'A product has many properties at once. Listing them in a fixed order gives a vector. The entries are called coordinates. A length-two vector could describe quality and cost, or height and width. The numbers alone cannot tell you which interpretation is right. Record the order and units as part of the model.',
      'A weight converts one unit of a measurement into units of a shared score. That makes it possible to combine measurements with different meanings. A negative weight encodes a penalty. A zero weight means the score ignores that coordinate when you change it alone.',
      'A matrix is a rectangular table of numbers. Put one product per row and one feature per column. Multiplying that matrix by the weight vector applies the same scoring rule to every row. Each row needs exactly as many entries as there are weights.',
    ],
    derivation: 'Why two different inputs can tie',
    reasoning: [
      'Write the feature vector as x and the weight vector as w. Give x a small change d. Each product in the new score expands into an old contribution plus a change. Adding across coordinates shows that the score changes by the dot product of d with w, regardless of the starting product.',
      'With weights [2, −1], moving by [1, 2] adds two points of quality credit and loses two points to cost. Every move in this direction leaves the score unchanged. Geometrically that direction is perpendicular to the weights. Projecting many measurements onto one score discards these distinctions.',
      'Units matter just as much as direction. If cost changes from dollars to cents, the numerical input becomes one hundred times as large. Divide its weight by one hundred to preserve each contribution.',
    ],
    formula: 'Score change = d · w = d₁w₁ + d₂w₂ + …',
    application: 'Rank candidate delivery routes',
    setup:
      'A courier scores each route by kilometers and minutes. The zip function pairs each measurement with its weight, and strict=True checks that both lists have the same length. Change the distance weight from −2 to −1 and predict which route will win.',
    code: `weights = [-2, -1]
routes = [[5, 12], [7, 8], [4, 10]]
for distance, minutes in routes:
    row = [distance, minutes]
    print(sum(x*w for x, w in zip(row, weights, strict=True)))`,
    output: '-22\n-22\n-18',
    interpretation:
      'The last route wins because its score is highest. The first two tie because the extra two kilometers cost exactly the four minutes saved. Python 3.10 and later can check matching vector lengths with strict=True.',
    exercise:
      'Switch the time feature from minutes to seconds. Then find a route that ties the last one while traveling one kilometer farther.',
    solution:
      'The new time weight is −1/60 per second. Five kilometers costs ten points, leaving eight points for time. A route of five kilometers and 480 seconds scores −18.',
  },
  calculus: {
    goals: [
      'Derive an instantaneous rate from finite changes',
      'Check a slope before trusting an optimization step',
    ],
    origin: 'Zoom in until a curve looks straight',
    foundations: [
      'On a graph, slope compares a vertical change with a horizontal change. A road that rises four meters over twenty horizontal meters has an average slope of 0.2. A winding hill can have the same average while containing a steep climb and a flat section. To describe the grade here, shorten the interval around here.',
      'Call the horizontal move h. For every nonzero h, calculate the change in output divided by h. If those ratios approach the same number from both directions as h shrinks toward zero, that number is the derivative. We never have to divide by zero.',
      'In a model, the horizontal coordinate might be a weight and the height might be prediction error. The slope has units of error per unit of weight. Its sign suggests which direction will locally reduce error.',
    ],
    derivation: 'Where the factor of two comes from',
    reasoning: [
      'For price p and demand 10 − p, revenue R is 10p − p². Raising price by h changes the linear part by 10h. The square changes by 2ph + h² because both factors in p × p change together. Subtracting the latter from the former gives the total change.',
      'Divide by h and get 10 − 2p − h. As h shrinks the final term vanishes. At p = 4 the derivative is 2, so a rise of 0.1 predicts a gain of about 0.2. The exact gain is 0.19. The missing 0.01 is the discarded square.',
      'A zero derivative only identifies a flat tangent. Here the slope decreases as price increases, crossing from positive to negative, so the stationary point is a maximum. A bowl would have the reverse crossing.',
    ],
    formula: 'R(p + h) − R(p) = (10 − 2p)h − h²',
    application: 'Check a model derivative numerically',
    setup:
      'A model predicts three times its weight and aims for 8. The numeric slope compares two nearby losses and divides their difference by the distance 2h between the weights. Set w to 3 and predict the sign of both slopes.',
    code: `def loss(w):
    return (3*w - 8)**2

w, h = 2, 0.001
numeric = (loss(w+h) - loss(w-h)) / (2*h)
analytic = 2 * (3*w - 8) * 3
print(round(numeric, 3), analytic)`,
    output: '-12.0 -12',
    interpretation:
      'The final factor of three converts a change in weight into a change in prediction. This multiplication of successive rates is the chain rule. Checking both sides of the point catches a missing factor before training.',
    exercise:
      'A teammate says the derivative is −4 at weight 2. What did they differentiate, and what would increasing the weight by 0.01 do?',
    solution:
      'They found the derivative with respect to the prediction, missing the factor of three. The full slope predicts a drop of 0.12. The exact loss goes from 4 to 1.97² = 3.8809, a drop of 0.1191.',
  },
  pca: {
    goals: [
      'Project a centered observation onto a unit axis',
      'Quantify information lost by compression',
    ],
    origin: 'A smaller description of a moving point',
    foundations: [
      'Suppose two sensors respond to the same vibration. Most of the time their readings rise and fall together. If you plot pairs of readings, the cloud stretches along a narrow band. Keeping both numbers describes the position along that band and the smaller drift across it.',
      'To keep just one number, choose a reference point and a direction. Use the training average of each sensor as the reference. Subtracting these averages is called centering. The new origin sits at the middle of the cloud, so the direction can describe variation rather than the distance to an arbitrary zero.',
      'Make the direction a unit vector, meaning it has length one. Otherwise multiplying the direction by ten would multiply all measured distances by ten and make an unchanged direction appear to explain more variation.',
    ],
    derivation: 'Which direction loses the least?',
    reasoning: [
      'Start at the center. Walk a distance t along a line with unit direction u. The point on the line is tu. Which t gets us closest to the dot x? Draw the shortest line back to the dot. It meets our line at a right angle.',
      'Call the distance along the line to that meeting point p = x · u. Walk one step past it. The squared error grows by 1². Walk two steps past it and it grows by 2². In general, the extra cost is (t − p)².',
      'Here is the same argument in symbols. Expand ‖x − tu‖² to get ‖x‖² − 2tp + t². Add and subtract p². The result is ‖x‖² − p² + (t − p)². Only the last term changes as you walk, and it reaches zero at t = p.',
      'The saved point and the leftover error form perpendicular sides of a right triangle. Their squared lengths sum to the original squared length. Across the whole dataset, that original total is fixed. Keeping the greatest sum of squared projections therefore loses the least squared distance.',
      'PCA chooses the best direction for this training cloud. If one sensor uses millimeters and another kilometers, the first may dominate. Decide whether equal relative changes deserve equal influence before scaling. Learn the center, scales and directions only from training data.',
    ],
    formula: 'Reconstruction = training mean + (x · u)u, where x is centered',
    application: 'Inspect a reading that compression hides',
    setup:
      'Two sensors share a single stored coordinate. Multiplying a one-element list by two repeats that element to make the two components of the diagonal direction. Try the point [12, 24] and predict which sensor will be reconstructed too high.',
    code: `from math import sqrt
center = [10, 20]
point = [14, 22]
u = [1/sqrt(2)] * 2
x = [a-b for a, b in zip(point, center)]
t = sum(a*b for a, b in zip(x, u))
restored = [m+t*v for m, v in zip(center, u)]
print(round(t, 2), [round(v, 2) for v in restored])`,
    output: '4.24 [13.0, 23.0]',
    interpretation:
      'A diagonal axis was supplied here so you can inspect projection separately from fitting. The restored point misses by one unit on each sensor. Keep the residuals if disagreement between the sensors could signal a fault.',
    exercise:
      'Would [13, 23] have the same saved coordinate as [14, 22]? Which reading is easier to reconstruct?',
    solution:
      'Both centered pairs sum to six, so both project to 6 / √2. The first point is exactly on the line. The second loses a squared distance of 1² + 1² = 2.',
  },
  'gradient-descent': {
    goals: [
      'Turn a local slope into a parameter update',
      'Distinguish harmless overshoot from divergence',
    ],
    origin: 'Let the error tell you which way to move',
    foundations: [
      'Training adjusts numbers inside a model so its predictions fit examples. A loss turns each prediction and target into a penalty. Averaging the penalties gives one height for each possible setting of the model. Searching for low loss is like finding a low point on this landscape.',
      'Change one weight a little while holding the others fixed. The derivative tells you the rate at which loss changes along that coordinate. Put one such derivative per weight into a vector. That vector is the gradient. A positive component means a small decrease in the corresponding weight should help.',
      'For a short move, the predicted change in loss is the dot product of the gradient and the move. Choose the move to be a negative multiple of the gradient. The dot product becomes a negative sum of squares, predicting a decrease whenever the gradient is nonzero and the multiplier is positive.',
    ],
    derivation: 'Calculate the speed limit of a simple update',
    reasoning: [
      'For the loss w², the gradient is 2w. Subtract the learning rate η times that gradient. Factoring out w leaves a multiplier of 1 − 2η. Each step multiplies the previous distance to zero by the absolute value of this number.',
      'A rate of 0.25 halves the distance each step. At 0.75 the distance still halves but the sign flips. At exactly 1 the weight bounces between two equally bad points. Above 1 the distance grows. The direction was locally correct, yet a long step outran the useful approximation.',
      'These limits belong to this particular bowl. Multiplying the loss by ten makes every gradient ten times larger. Divide the learning rate by ten to preserve the same updates.',
    ],
    formula: 'Next weight = w − η × 2w = (1 − 2η)w',
    application: 'Diagnose a training trace',
    setup:
      'Three training runs start from the same weight. The operator -= subtracts a step from the old weight, and append records the new weight in order. Which learning rate will make the magnitude grow?',
    code: `for rate in [0.25, 0.75, 1.25]:
    w = 4.0
    trace = []
    for _ in range(3):
        w -= rate * 2 * w
        trace.append(round(w, 3))
    print(trace)`,
    output: '[2.0, 1.0, 0.5]\n[-2.0, 1.0, -0.5]\n[-6.0, 9.0, -13.5]',
    interpretation:
      'The first two runs have identical losses at every step. Track the loss alongside the weights so you can tell when alternating signs are harmless. In the third run, shorten the step before changing the model.',
    exercise:
      'For a loss of 3w², what rate takes any starting weight straight to zero? What happens at twice that rate?',
    solution:
      'The gradient is 6w. Set 1 − 6η to zero to get η = 1/6. Doubling it gives a multiplier of −1. Any nonzero starting point will oscillate without reducing loss.',
  },
  bayes: {
    goals: [
      'Translate conditional probabilities into counts',
      'Recalculate the meaning of an alert when prevalence changes',
    ],
    origin: 'Two questions with the same numerator',
    foundations: [
      'Picture a table with one row per inspected part. One column says whether the part was actually defective. Another says whether the scanner flagged it. Cover the scanner column and keep only defective parts. Uncover the flags and count them. This fraction measures sensitivity, the chance of a flag among defects.',
      'Now restore all rows and keep only flagged parts. Count how many actually have a defect. This fraction measures precision. The same defective, flagged parts sit on top of both fractions. What changed is the pool you drew from.',
      'A scanner can catch nearly every defect while overwhelming inspectors with good parts. To predict that workload you also need the false positive rate, the fraction of good parts that trigger a flag, and the fraction defective before any scan.',
    ],
    derivation: 'Update the odds with evidence',
    reasoning: [
      'Let p be the initial probability of a defect. The odds of a defect are p divided by 1 − p, the ratio of defective to good parts. A prevalence of 1% means one defect for every 99 good parts.',
      'Among the flagged parts, the defective count shrinks by a factor of 0.95 and the good count shrinks by a factor of 0.05. Their ratio therefore multiplies by 0.95 / 0.05 = 19. The new odds are 19 to 99. To return to a probability, divide 19 by the combined 118.',
      'What if both rates were equal? Their ratio would be one. Seeing a flag would teach you nothing about a defect. A useful flag changes the relative abundance of the two groups.',
    ],
    formula: 'Updated odds = initial odds × sensitivity / false positive rate',
    application: 'Plan the review queue for a spam filter',
    setup:
      'Two inboxes each receive 10,000 messages. The last line prints the queue size and uses round with a second argument of 1 to keep one decimal place in the spam percentage. Predict what happens to both numbers if the mistaken flag rate rises from 2% to 4%.',
    code: `for spam in [100, 2000]:
    genuine = 10000 - spam
    caught = round(.90 * spam)
    mistaken = round(.02 * genuine)
    flags = caught + mistaken
    print(flags, round(100 * caught / flags, 1))`,
    output: '288 31.2\n1960 91.8',
    interpretation:
      'For these two inboxes we assumed the same class-specific filter behavior. The first review queue contains mostly genuine messages. The second contains mostly spam. Estimate local prevalence before reusing an automatic deletion policy.',
    exercise:
      'A second tool also flags a message. Can you multiply the updated odds by the same evidence ratio again?',
    solution:
      'Only if its flag has that likelihood ratio within the already flagged population. Two identical tools produce identical answers, so the second flag adds no evidence. Measure the second tool separately among messages that passed the first screen.',
  },
  sampling: {
    goals: [
      'Derive the uncertainty of a sample percentage',
      'Separate sampling noise from a biased recruitment process',
    ],
    origin: 'Why a sample result wiggles',
    foundations: [
      'Imagine a population in which each person has a fixed yes or no answer. The population share saying yes is p. Choose one person at random and write a one for yes and a zero for no. The average value over many independent draws approaches p, even though no individual can answer with a fraction.',
      'Repeat the whole survey with different random samples of equal size. The reported percentages form their own distribution. Its standard deviation, a measure of typical distance from the center, is called the standard error of the estimate.',
      'A survey can be precise about the wrong group. Asking every visitor to the gym about exercise will tell you a lot about gym visitors. The small spread you get from a large sample does little to represent everyone who stayed home.',
    ],
    derivation: 'Why four times the data halves the noise',
    reasoning: [
      'A yes differs from the expected value by 1 − p and a no differs by −p. Square each deviation and average using its probability. The result, called variance, is p(1 − p)² + (1 − p)p². Factoring simplifies this to p(1 − p).',
      'Add n independent answers. Their variances add because knowing one answer does not systematically change the others. The count has variance n × p(1 − p). Divide the count by n to get a proportion. Each deviation now shrinks by n, so its square shrinks by n².',
      'That leaves variance p(1 − p) / n. Take a square root to return to the original units. Household members often share habits, so treating ten people in one household as ten independent observations can understate the uncertainty.',
    ],
    formula: 'Standard error of an independent sample share = √[p(1 − p) / n]',
    application: 'Budget for a product survey',
    setup:
      'A research team wants a polling margin of five points or two and a half points. The ceil function rounds a fractional sample size up to the next whole person. Guess how many times larger the second survey must be.',
    code: `from math import ceil, sqrt
for margin in [.05, .025]:
    n = ceil(.25 * (1.96 / margin)**2)
    print(n, round(100 * sqrt(.25 / n), 2))`,
    output: '385 2.55\n1537 1.28',
    interpretation:
      'A share near one half gives the largest variance. For planning under a large-sample normal approximation, about 1.96 standard errors give a 95% margin. Budget for these many completed independent responses. Invitations that go unanswered may introduce additional bias.',
    exercise:
      'A survey reports 20% support from 400 independent responses. Estimate its standard error using the observed fraction. How many responses would halve it if support stays near 20%?',
    solution:
      'The estimated variance is 0.2 × 0.8 / 400 = 0.0004. Its square root is 0.02, or two percentage points. Raising the sample to 1,600 cuts that to one point.',
  },
  hypotheses: {
    goals: [
      'Measure a result against a specified null model',
      'Distinguish evidence of a difference from a useful effect',
    ],
    origin: 'Make chance a claim you can check',
    foundations: [
      'Suppose your usual route took longer than a shortcut on three mornings. Traffic lights, weather and the time you left could explain that pattern. A statistical test starts by spelling out a world in which the underlying mean saving is zero. This reference claim is the null hypothesis.',
      'The claim alone cannot generate an expected range of outcomes. We also need a model of how the trips were selected and how variable their differences are. Independent matched comparisons could pair routes by day and departure time. Repeated readings on the same jammed road can move together.',
      'Decide in advance what would surprise you. If a slower route matters too, include both tails. Pick a false alarm budget for the full testing plan. At a 5% level, a correctly calibrated continuous test will reject about one in twenty times over repeated trials under its null.',
    ],
    derivation: 'Put the effect on a noise scale',
    reasoning: [
      'Subtract the reference mean from the measured saving. Then divide by its standard error. This standardization gives a distance in units of typical sampling fluctuation. A two-minute saving with a standard error of four minutes is only half a unit away. A precise clock and enough independent comparisons can make the same saving much more striking.',
      'When this standardized result follows a standard normal distribution under the null, the area beyond its absolute value gives one tail. Symmetry doubles that area for a two-sided test. Small samples with estimated variability may need a heavier-tailed reference such as Student’s t.',
      'Power is the probability of detecting a particular real effect. Reducing the standard error makes a fixed effect stand out more clearly. A large p-value from a noisy trial can leave important improvements and harms entirely plausible.',
    ],
    formula: 'z = (measured effect − reference effect) / standard error',
    application: 'Evaluate a rendering speedup',
    setup:
      'Two tests of a graphics update report the same saving in milliseconds. Taking abs(z) measures distance from zero in either direction for a two-sided test. Change one saving to -8 and predict which printed value will switch sign.',
    code: `from math import erfc, sqrt
for saving, se in [(8, 4), (8, 10)]:
    z = saving / se
    p = erfc(abs(z) / sqrt(2))
    print(round(z, 2), round(p, 4))`,
    output: '2.0 0.0455\n0.8 0.4237',
    interpretation:
      'The function erfc evaluates the two normal tails after the indicated rescaling. Both tests observed eight milliseconds saved. The evidence differs because the measurement noise differs. Neither estimate alone shows the speedup clears a ten-millisecond release target.',
    exercise:
      'If 20 independent changes truly have no effect, what is the chance of at least one result below 0.05?',
    solution:
      'The chance of no false alarm is 0.95 raised to the twentieth power, about 36%. Its complement is about 64%. Preselect the main comparison or account for multiple testing before acting on the most exciting result.',
  },
  experiments: {
    goals: [
      'Design a comparison that respects the assignment unit',
      'Estimate an absolute lift and its uncertainty',
    ],
    origin: 'Build two versions of the same audience',
    foundations: [
      'To learn whether a checkout causes more purchases, imagine running the same visit twice, changing only the checkout. We can observe just one of these possible outcomes. Random assignment gets around the missing comparison by making both groups comparable on average, including on traits we never recorded.',
      'If people return, assign by person and keep the assignment stable. Otherwise a shopper might learn from one version and buy using another. Count one outcome per person during a prespecified window. The unit you randomize determines which observations can reasonably be treated as independent.',
      'Analyze people in the group they were assigned to, including anyone who failed to load a slow variant. Excluding these failures would remove part of the very effect you need to measure.',
    ],
    derivation: 'How two uncertainties combine',
    reasoning: [
      'Let a and b be the observed purchase fractions in the old and new groups. The difference b − a counts extra purchases per assigned person. Divide by a only if you want the improvement relative to the old rate. Going from 10% to 12% is a gain of two percentage points and a relative lift of 20%.',
      'For each arm, estimate sampling variance by multiplying its rate by one minus that rate and dividing by its size. With independent groups, variances add even when we subtract rates. A high estimate in the second group or a low one in the first can both enlarge the measured gap.',
      'Take the square root for a standard error. For large independent samples, a rough 95% interval extends 1.96 standard errors on either side. The procedure covers the true difference about 95% of the time across repeated experiments under its assumptions.',
    ],
    formula: 'SE of lift ≈ √[a(1 − a) / nₐ + b(1 − b) / nᵦ]',
    application: 'Decide whether to ship a tutorial',
    setup:
      'A tutorial trial assigns 4,000 learners to each version. The loop prints the lower and upper bounds of the lift, multiplying each by 100 to show percentage points. Try 1,400 completions in the new group and predict whether the lower bound will clear two points.',
    code: `from math import sqrt
n = 4000
a, b = 1200/n, 1320/n
se = sqrt((a*(1-a) + b*(1-b))/n)
for edge in [b-a-1.96*se, b-a+1.96*se]:
    print(round(100 * edge, 2))`,
    output: '0.97\n5.03',
    interpretation:
      'The interval for extra completions runs from roughly one to five percentage points. If a rollout needs at least two points to pay for ongoing support, the estimate still leaves a costly possibility open. Compare the interval with that requirement.',
    exercise:
      'Suppose both arms become four times larger while their rates stay fixed. Would the lower endpoint now clear two percentage points?',
    solution:
      'The margin halves from about 2.03 points to 1.02 points. Subtracting that from three gives roughly 1.98 points, still just below two. Plan sample size before starting or use a valid sequential design.',
  },
  causality: {
    goals: [
      'Identify a shared cause of exposure and outcome',
      'Reweight group comparisons to a chosen population',
    ],
    origin: 'Prediction and intervention answer different questions',
    foundations: [
      'An umbrella is a useful clue that the pavement may be wet. Handing a pedestrian an umbrella on a clear day is unlikely to wet the street. The rain caused both observations. That distinction matters whenever a prediction is about to become a policy.',
      'For each customer, imagine two outcomes during the same week, one if offered a coupon and one without it. The difference is that person’s causal effect. We see only one outcome. To estimate an average effect, we need other customers whose outcomes provide a credible substitute for the missing one.',
      'Sketch which facts were known before assignment. Prior loyalty may influence both targeting and purchases. Opening the coupon email happens later. Restricting analysis to people who opened it selects on behavior the intervention itself may have changed.',
    ],
    derivation: 'Give both groups the same composition',
    reasoning: [
      'Divide customers into groups using a preexisting trait. Inside each group subtract the untreated purchase rate from the treated rate. If the comparison is fair within groups, these differences estimate group-specific effects. Then decide whose experience you want to describe.',
      'For a target audience that is 60% loyal and 40% new, imagine 100 future visitors. An improvement of two percentage points for loyal customers contributes 60 × 0.02 = 1.2 extra purchases. A five-point improvement for new customers contributes two more. Together that is 3.2 purchases per hundred.',
      'This reasoning needs comparable treated and untreated cases in each group and no remaining hidden causes of assignment and outcome after adjustment. If every loyal shopper received the coupon, the missing untreated rate cannot be learned by simply changing the weights.',
    ],
    formula: 'Target effect = sum of (target group share × within-group rate difference)',
    application: 'Target a training program',
    setup:
      'A school needs a mentoring estimate for two different student populations. The loop pairs each group share w with its completion rates a and b, starting with experienced students. Predict which population will benefit more.',
    code: `# Each pair gives completion with and without mentoring.
rates = [(.86, .84), (.55, .45)]
for experienced in [.8, .2]:
    mix = [experienced, 1-experienced]
    gain = sum(w*(a-b) for w, (a, b) in zip(mix, rates))
    print(round(100 * gain, 1))`,
    output: '3.6\n8.4',
    interpretation:
      'Mentoring helps beginners more in these assumed rates. A program evaluated on experienced learners can understate the expected gain at a beginner school. Check whether the mentoring itself and the within-group conditions would stay comparable after transfer.',
    exercise:
      'Managers nominate only highly motivated beginners for mentoring. Would adjusting for experience alone justify the estimated gain?',
    solution:
      'Motivation can influence both nomination and completion inside the beginner group. The untreated beginners may be poor substitutes. Randomize invitations among eligible beginners or collect credible pre-program motivation measures and examine overlap before relying on adjustment.',
  },
  'linear-regression': {
    goals: ['Fit a line from paired measurements', 'Interpret a slope in the original units'],
    origin: 'What would the best horizontal line predict?',
    foundations: [
      'Suppose a printer takes a few minutes to warm up and then a few seconds per page. Before measuring any jobs, sketch the relationship. You expect some time even at zero pages, then a roughly steady increase. A straight line makes both assumptions explicit and lets data tell you the two amounts.',
      'Start with an even simpler model. Without the page count, you must give every job the same prediction. The mean time minimizes the sum of squared errors. Slide a guess away from the mean by d and each squared error picks up a d² term. The terms proportional to d cancel because deviations from the mean sum to zero.',
      'Now permit the line to tilt. A bad vertical position would leave a nonzero average error, which you could always improve by shifting the entire line. The best line must therefore pass through the point whose coordinates are the two sample means.',
    ],
    derivation: 'Turn a tilt into a number',
    reasoning: [
      'Subtract the sample means from page counts and times. Call the resulting values u and v. The line now predicts w times u, where w is minutes per page. For one job, expanding its squared error gives v² − 2wuv + w²u².',
      'Add over jobs and take the slope of this total with respect to w. The first term disappears, the middle contributes −2 times the sum of uv and the last contributes 2w times the sum of u². Set the result to zero and divide to find w. Recover the intercept by subtracting w times the mean page count from the mean time.',
      'If every job had ten pages, all u values would be zero. Infinitely many lines could hit the same average there. To estimate the time per extra page you need actual variation in job size.',
    ],
    formula: 'Slope = Σ(u × v) / Σ(u²) for centered inputs u and outcomes v',
    application: 'Budget time for a print queue',
    setup:
      'A printer logs the pages and minutes for three jobs. The cross calculation multiplies each job’s deviations from the two averages, then adds those products. Raise the last time from 8 to 10 and predict how the forecast for 25 pages will move.',
    code: `from statistics import mean
pages = [10, 20, 30]
minutes = [4, 5, 8]
x, y = mean(pages), mean(minutes)
cross = sum((p-x)*(t-y) for p, t in zip(pages, minutes))
w = cross / sum((p-x)**2 for p in pages)
b = y - w*x
print(w, round(b, 2), round(b + w*25, 2))`,
    output: '0.2 1.67 6.67',
    interpretation:
      'The fitted line adds 12 seconds per page. A 25-page job should take about six minutes and forty seconds. The estimated setup time comes from extending the line beyond the measurements. Time some very short jobs before treating it as a measured warm-up delay.',
    exercise:
      'A new checkout procedure adds a constant minute to every job. What happens to the slope, intercept and residuals after refitting?',
    solution:
      'The mean time rises by one minute, leaving every centered time unchanged. The slope remains 0.2 and the intercept rises to about 2.67. Predictions and observations rise together so the residuals stay exactly the same.',
  },
  'logistic-regression': {
    goals: ['Convert a probability to odds and back', 'Explain a weight as a multiplier of odds'],
    origin: 'Why adding the same probability breaks down',
    foundations: [
      'Imagine a learner attempting a tricky question. Perhaps each successful practice round helps. Adding ten percentage points per round sounds reasonable until a learner starts at 95%. A binary outcome needs a model whose estimates always stay between zero and one.',
      'Take a room of people with similar practice histories. If 20 solve the question and 80 miss it, the estimated probability of success is 20 out of 100. The odds compare successes directly with failures, giving 20 to 80 or 0.25. Even odds correspond to a probability of one half.',
      'Multiplying odds by a positive factor always leaves them valid. A logarithm turns multiplication into addition. We can therefore use a straight line for log odds and let each extra practice round add the same amount on that scale.',
    ],
    derivation: 'Unpack the S-shaped curve',
    reasoning: [
      'Call the probability p and the linear score z. If z is the natural logarithm of p divided by (1 − p), exponentiating both sides gives eᶻ = p / (1 − p). Multiply across to get eᶻ − peᶻ = p. Gathering the two terms containing p gives p = eᶻ / (1 + eᶻ).',
      'A weight of ln(2) doubles the odds each round. Starting at 0.25 odds, one round reaches 0.5 odds, or one success per two failures. Probability rises from 20% to about 33%. Starting at 90%, doubling the odds from 9 to 18 only gets us to about 95%.',
      'How do we choose weights? Each success contributes its predicted p to the likelihood of the observed answers and each failure contributes 1 − p. Assuming independent examples, multiply those values. Maximizing their summed logarithms gives the same ordering while avoiding extremely tiny products.',
    ],
    formula: 'Probability = odds / (1 + odds), with odds = exp(intercept + weight × input)',
    application: 'Estimate the chance of a correct answer',
    setup:
      'A quiz model starts with odds of one correct answer to four incorrect answers. The exp function undoes the natural logarithm, so adding log(2) doubles the odds. Add 4 to the list and predict whether a fourth round would double the probability too.',
    code: `from math import exp, log
intercept = log(0.25)
weight = log(2)
for rounds in [0, 1, 2, 3]:
    odds = exp(intercept + weight*rounds)
    print(rounds, round(odds/(1+odds), 3))`,
    output: '0 0.2\n1 0.333\n2 0.5\n3 0.667',
    interpretation:
      'Under these assumed weights, two rounds reach even odds. Check real learners with similar scores to see whether about half succeed. A relationship between voluntary practice and success alone cannot tell you how much assigning extra practice would help.',
    exercise:
      'A fitted model gives 75% success. Changing one feature subtracts ln(3) from its score. What probability should it report now?',
    solution:
      'The starting odds are 0.75 divided by 0.25, which is three. Subtracting ln(3) divides the odds by three, leaving even odds and a 50% probability.',
  },
  trees: {
    goals: [
      'Calculate the improvement from a candidate split',
      'Find a pattern that a greedy first split can miss',
    ],
    origin: 'What can one yes-or-no question buy?',
    foundations: [
      'A repair shop wants to predict whether a bicycle will be ready today. A mechanic could ask whether parts are in stock, then ask about queue length only for repairs that have parts. A decision tree records that sequence. Each internal node asks a question and each terminal node, called a leaf, holds a prediction.',
      'Follow the answers for one bicycle. Only records that took the same path contribute to its leaf estimate. With seven same-day repairs out of ten, the raw estimate is 70%. A smaller leaf might better match this bicycle, yet one unusual repair would then have more influence.',
      'To grow a tree, try questions on the available measurements. For a numeric feature, sort its distinct values. Every threshold inside the same gap sends the training records to exactly the same children, so trying one threshold per gap is enough.',
    ],
    derivation: 'Measure how much the answers differ',
    reasoning: [
      'Let p be the same-day fraction in a node. Two independent draws from that node disagree in either order, giving p(1 − p) + (1 − p)p. This is the binary Gini impurity. A pure group scores zero and an even mixture scores one half.',
      'Let a be the fraction of bicycles going left. Call the child success rates L and R. The parent rate is aL + (1 − a)R. Subtract the weighted child impurities from the parent impurity. The terms linear in the rates cancel. Expanding the remaining squares gives twice a times (1 − a) times the squared gap between rates.',
      'An even split with rates 0.9 and 0.3 earns 0.18. Move just a tenth of bicycles left with the same rates and the gain falls to 0.0648. The tree values separation that affects many cases.',
    ],
    formula: 'Binary Gini gain = 2 × a × (1 − a) × (L − R)²',
    application: 'Choose the first queue-length question',
    setup:
      'A repair shop records a 1 when a job finishes the same day and a 0 otherwise. The condition x <= k keeps only the outcomes of jobs with at most k others ahead. Which cutoff would you choose if the job with two ahead also finished that day?',
    code: `# Jobs ahead, then same-day outcome
rows = [(0,1), (1,1), (2,0), (3,1), (4,0), (5,0)]
for k in [1, 2, 3]:
    left = [y for x, y in rows if x <= k]
    right = [y for x, y in rows if x > k]
    a = len(left)/len(rows)
    gap = sum(left)/len(left) - sum(right)/len(right)
    print(k, round(2*a*(1-a)*gap**2, 3))`,
    output: '1 0.25\n2 0.056\n3 0.25',
    interpretation:
      'Thresholds of one and three tie. One isolates two certain-looking successes and the other isolates two failures. Compare the resulting trees on future repair days before promising a pickup time.',
    exercise:
      'Two independent switches are equally likely to be on or off. A light glows only if exactly one switch is on. What gain does either switch earn at the root?',
    solution:
      'Each first answer still leaves a 50% chance of light, so the rate gap and gain are zero. A second question about the other switch predicts perfectly. A greedy algorithm requiring immediate improvement would stop too early.',
  },
  'gradient-boosting': {
    goals: [
      'Derive the training target for a correction tree',
      'Calculate a leaf update and the next residuals',
    ],
    origin: 'What should the second model learn?',
    foundations: [
      'Suppose a weather station predicts the same temperature every hour. Its best constant prediction under squared error is the training mean. The forecast might be consistently low at noon and high at night. Those mistakes have structure. A small tree can learn to recognize it from the hour.',
      'Collect one signed mistake for each observation. A positive value asks for a warmer prediction and a negative value asks for a cooler one. Give the tree the original inputs and these new targets. It has to find groups where many observations would benefit from a similar adjustment.',
      'Once this tree joins the forecast, yesterday’s training targets are obsolete. Recalculate mistakes from the combined forecast before growing another tree. That dependency explains why the training rounds run in sequence.',
    ],
    derivation: 'Why the gradient points to a residual',
    reasoning: [
      'For observed temperature y and forecast F, write the loss as half of (y − F)². Expand it to y²/2 − yF + F²/2. Its derivative with respect to the forecast is F − y. Moving downhill reverses the sign, giving the familiar residual y − F.',
      'A tree can only output one correction per leaf. For residuals 4, 2 and −3, the constant minimizing their squared deviations is the mean, 1. Taking half that correction changes the residuals to 3.5, 1.5 and −3.5. One prediction gets worse while total squared error falls from 29 to 26.75.',
      'The same recipe extends beyond squared error. Absolute error has a slope of magnitude one away from zero. Its negative gradient supplies a direction regardless of mistake size, so a miss by forty degrees no longer asks for forty times the step of a one-degree miss.',
    ],
    formula: 'Next forecast = current forecast + learning rate × tree fitted to negative gradients',
    application: 'Train a day and night correction',
    setup:
      'A weather model starts with one forecast for two night readings and two day readings. The numbers in each group are positions in the list, starting at zero. Change the step multiplier from 0.5 to 1 and predict whether every error will disappear.',
    code: `from statistics import mean
actual = [10, 14, 22, 26]
forecast = [mean(actual)] * 4
for group in [[0, 1], [2, 3]]:
    step = mean(actual[i] - forecast[i] for i in group)
    for i in group:
        forecast[i] += 0.5 * step
print(forecast)
print([y-f for y, f in zip(actual, forecast)])`,
    output: '[15.0, 15.0, 21.0, 21.0]\n[-5.0, -1.0, 1.0, 5.0]',
    interpretation:
      'The two groups start six degrees below and above the global mean. Each moves three degrees toward its own mean. For real forecasts, choose the number of trees by checking later days for improvement after each round.',
    exercise:
      'Keep the same two leaves and the same learning rate. Where will the forecasts land after a second round? Can repetition alone fit every observation?',
    solution:
      'Average residuals are now −3 and 3. Adding half gives 13.5 and 22.5. Further rounds approach 12 and 24. Distinguishing examples inside each group requires different splits or additional features.',
  },
  overfitting: {
    goals: [
      'Separate unstable predictions from systematic error',
      'Choose a validation split that mimics future use',
    ],
    origin: 'Train the same algorithm in several worlds',
    foundations: [
      'Imagine fitting a model to predict how long a bus takes to reach your stop. You have one month of observations. A second version of the same month would contain different roadworks, late passengers and weather. Even with the same training instructions, the fitted model would change.',
      'Hold the input fixed at a rainy Tuesday morning. Train on many imagined months and write down each prediction for this morning. The spread across predictions measures how sensitive the learning process is to the sample. We call the average squared distance from their mean the model variance at this input.',
      'Now imagine repeating the journey itself. The average travel time across those trips is the target under squared error. The distance between the average prediction and this target measures systematic bias. Individual journeys still vary even if you know the average perfectly.',
    ],
    derivation: 'Account for each minute of squared error',
    reasoning: [
      'Call the true average m, the average fitted prediction q and one fitted prediction f. Write the prediction error against a fresh trip y as (f − q) + (q − m) + (m − y). These pieces represent model fluctuation, bias and trip noise.',
      'Square the sum. The cross terms vanish on average because each fluctuation has mean zero and the new trip is independent of the training sample at this input. The remaining three squares add. Reusing a training journey would break that independence.',
      'If two equally likely training sets predict 8 and 12 minutes against a true mean of 10, the bias is zero and the variance is four squared minutes. A fixed prediction of 11 has squared bias one and zero variance. With equal trip noise, the biased forecast wins.',
    ],
    formula: 'Expected squared test error = bias² + model variance + outcome noise variance',
    application: 'Check whether flexibility pays for itself',
    setup:
      'Two travel models predict the same trip after training on three possible datasets. The function pvariance measures the average squared distance of each model’s guesses from its own mean. Predict whether doubling the shared noise will change which model wins.',
    code: `from statistics import mean, pvariance
target = 15
noise = 4
for guesses in [[16, 17, 18], [10, 15, 20]]:
    bias = mean(guesses) - target
    risk = bias**2 + pvariance(guesses) + noise
    print(round(risk, 2))`,
    output: '8.67\n20.67',
    interpretation:
      'The second model lands on the true average across refits, yet jumps sharply between them. These imagined refits are equally likely, so the code averages over all three. In practice, evaluate several rolling time windows with each validation period strictly later than its training data.',
    exercise:
      'Collecting more data halves the second model’s variance. Does it now beat the first if everything else stays fixed?',
    solution:
      'Its variance drops from 16.67 to about 8.33. Adding four for trip noise gives 12.33, still above 8.67. It needs variance below roughly 4.67 to pull ahead.',
  },
  regularization: {
    goals: ['Derive two ways to shrink a fitted weight', 'Explain why feature units change a penalty'],
    origin: 'Put a price on following a weak pattern',
    foundations: [
      'You are predicting electricity use from outdoor temperature and a dozen related weather readings. A pair of similar sensors can support large weights with opposite signs. Their effects cancel on familiar days. A small disagreement between sensors on a new day can send the forecast far off course.',
      'Regularization adds a cost for large weights to the training objective. When several models explain the training data similarly well, this cost favors a less extreme set of coefficients. The strength λ controls how much extra training error you will accept to keep weights small.',
      'Units matter immediately. Expressing a distance in meters instead of kilometers divides its weight by a thousand for the same prediction. To make penalties comparable, subtract each training mean and divide by its training standard deviation. Save those numbers for future inputs. Usually the intercept stays unpenalized.',
    ],
    derivation: 'Why one penalty can switch a feature off',
    reasoning: [
      'Take one centered feature with mean square one and center the target too. Call the best unpenalized weight b. Expanding half the mean squared error gives a quadratic in the weight w. Its slope is w − b because the feature’s mean square is one. Up to a constant the loss is (w − b)²/2.',
      'Ridge adds λw²/2. Its slope contribution is λw. Setting the combined slope w − b + λw to zero gives b divided by (1 + λ). Every nonzero b shrinks smoothly but remains nonzero for finite λ.',
      'Lasso adds λ times the absolute value of w. Above zero its slope contribution is λ, giving w = b − λ. Below zero it contributes −λ, giving w = b + λ. If neither answer lies on its assumed side, the minimum is at the corner, zero.',
    ],
    formula:
      'For one standardized feature, ridge gives b / (1 + λ) and lasso gives sign(b) × max(|b| − λ, 0)',
    application: 'Compare two independent sensor fits',
    setup:
      'Two sensor readings enter separate models with different fitted weights. The max operation keeps the shrunken magnitude at or above zero before the sign is restored. Try a strength of 0.2 and predict how many weights will remain nonzero.',
    code: `strength = 0.5
for b in [-0.3, 1.8]:
    ridge = b / (1 + strength)
    sign = 1 if b > 0 else -1
    lasso = sign * max(abs(b) - strength, 0)
    print(round(ridge, 2), round(lasso, 2))`,
    output: '-0.2 0\n1.2 1.3',
    interpretation:
      'In these separate fits the weaker sensor disappears under lasso. With correlated sensors, the optimal weights depend on one another. Fit them jointly and validate the resulting forecasts before dropping a sensor.',
    exercise:
      'A standardized feature has b = −2. What value of λ makes ridge halve the weight? What value first makes lasso discard it?',
    solution:
      'For ridge, −2 divided by (1 + λ) equals −1 when λ is one. Lasso reaches zero when its threshold equals the magnitude of b, so λ must reach two.',
  },
  'hyperparameter-search': {
    goals: [
      'Compare settings on identical validation folds',
      'Explain why the winning score can be too optimistic',
    ],
    origin: 'What is the search actually learning?',
    foundations: [
      'A depth limit of two lets a tree ask at most two questions along any path. Setting the limit to five lets it carve the data into smaller groups. The training algorithm still picks the questions. A second process, the search, picks a depth limit by comparing performance on examples the trees did not see during training.',
      'One lucky group of validation examples can favor a particular depth. In three-fold cross-validation we divide the development data into three groups, called folds. Train on two groups, predict the third, then rotate the held-out group. Every example gets one prediction from a model trained without it.',
      'Run the same rotation for every setting. Fit preprocessing, including missing-value replacements, inside each training fold. Keep repeated observations of the same customer together if the goal is to predict for new customers. For forecasting, train only on the past and validate on the next period.',
    ],
    derivation: 'How the winner gets a head start',
    reasoning: [
      'Imagine two equally good settings. Each has true error 10, but a noisy validation estimate independently gives either 9 or 11 with equal probability. Each estimate is fair on average. What happens if we report only the lower one?',
      'The four equally likely pairs are (9, 9), (9, 11), (11, 9) and (11, 11). Three winners score 9 and just one scores 11. Their average is 9.5. Selecting the winner has selected some favorable noise along with it.',
      'Settings tested on the same folds tend to have related errors, so the exact bias varies. The underlying problem remains. Reserve test data before searching. Once you choose a setting, fit it on all development data and evaluate that frozen choice on the test data.',
    ],
    formula: 'Expected winning error = (9 + 9 + 9 + 11) / 4 = 9.5',
    application: 'Compare depths across unequal folds',
    setup:
      'Two tree depths compete on three validation groups. Calling mistakes.items() gives each depth and its list of error counts together. Predict which depth would win if the smallest group had just one fewer mistake at depth five.',
    code: `sizes = [20, 20, 10]
mistakes = {2: [2, 3, 2], 5: [1, 2, 4]}
for depth, errors in mistakes.items():
    rates = [e / n for e, n in zip(errors, sizes)]
    print(depth, round(sum(rates) / len(rates), 3),
          sum(errors) / sum(sizes))`,
    output: '2 0.15 0.14\n5 0.183 0.14',
    interpretation:
      'Giving every fold equal weight favors the shallower tree. Giving each example equal weight yields a tie at seven mistakes out of fifty. If the folds are stores and each store matters equally, the first comparison makes sense. If every transaction matters equally, use the second. Decide before seeing the scores.',
    exercise:
      'You can afford 25 fits. Each candidate runs on three folds and you need one final fit. How many candidates can you try? Could you double the number of choices for both depth and learning rate in a two-by-two grid?',
    solution:
      'Set aside one fit. The remaining 24 allow eight candidates. Doubling both axes yields four times four, or sixteen candidates, requiring 49 fits including the final one. You could sample eight distinct combinations from the larger grid.',
  },
  evaluation: {
    goals: [
      'Calculate precision and recall from case counts',
      'Choose a review cutoff under a capacity limit',
    ],
    origin: 'Who enters the denominator?',
    foundations: [
      'Draw a table with two rows, flagged and unflagged. Give it two columns, real problem and harmless case. Once an audit tells us the truth, each case has exactly one place in the table. The 24 flags contain 16 real problems, called true positives, and 8 false positives.',
      'The other 76 cases contain 3 missed problems, called false negatives, and 73 true negatives. Precision asks how many reviewed cases were real problems, so it is 16 / 24, about 67%. Recall asks how many real problems the team caught, so it is 16 / 19, about 84%.',
      'Both fractions count the same 16 successes. A reviewer worried about wasted work cares about the first denominator. A customer facing a missed problem cares about the second. You need some way to discover unflagged problems to estimate recall. Audit a random sample of unflagged cases if full inspection is impractical.',
    ],
    derivation: 'What is one more review worth?',
    reasoning: [
      'Suppose the score p estimates the probability of a problem. Among many cases scored near 0.2, about one in five should really be a problem. This agreement between scores and observed rates is called calibration. Check it on held-out cases before treating a score as a probability.',
      'Assume correct decisions cost nothing. Reviewing costs $5 only when the case is harmless, which happens with probability 1 − p. Skipping costs $30 only when the problem is real, which happens with probability p. Weight each mistake by its chance to get the two expected costs.',
      'Review if 5 × (1 − p) is below 30p. Expanding gives 5 − 5p < 30p, or 5 < 35p. Divide both sides by 35. If too many cases qualify, take the highest probabilities first because the expected savings grow with p.',
    ],
    formula: 'Expected savings per review = 35p − 5. Review pays off above p = 1/7.',
    application: 'Fill two review slots',
    setup:
      'Four cases compete for two review slots. The code sorts pairs by expected savings from highest to lowest, then keeps the first few pairs up to the slot limit. Increase slots to 4 and predict how many cases the team will actually review.',
    code: `scores = [0.08, 0.25, 0.9, 0.4]
slots = 2
savings = [(35 * p - 5, i) for i, p in enumerate(scores)]
for gain, case in sorted(savings, reverse=True)[:slots]:
    if gain > 0:
        print(case, round(gain, 2))`,
    output: '2 26.5\n3 9.0',
    interpretation:
      'Counting from zero, cases 2 and 3 save an expected $35.50 together. A third slot could save another $3.75 on case 1. Case 0 would cost more to review than to skip under these assumptions. Track actual results over many batches to check the estimates.',
    exercise:
      'A new reviewer charges $5 for every inspection, including true positives. A missed problem still costs $30. What cutoff makes inspection worthwhile now?',
    solution:
      'Every inspection costs $5 for certain. Skipping still costs 30p on average. Set 5 = 30p to find the tie at p = 1/6. Cases above that probability justify inspection, subject to capacity.',
  },
}
