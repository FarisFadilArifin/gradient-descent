import type { Investigation } from './investigation.ts'

export default {
  framing: {
    question: 'Can both stores improve while the company rate falls?',
    bridge:
      'Return to the original 10,000 visits. Of those, 1,920 ended in a purchase. The West store had 7,000 visits and 1,680 successes. East had 3,000 visits and 240 successes. This week each store raises its own rate by two percentage points. Should the company expect 200 extra successful visits?',
    design:
      'Keep 10,000 visits and the improved local rates fixed. Move traffic between stores. Compare the result with the rate we would report if each store still supplied last week’s share of visits. That second calculation is called standardization.',
    axis: 'West’s share of visits (%)',
    series: ['New mix', 'Last week’s mix'],
    unit: '%',
    code: `visits = [7000, 3000]
buyers = [1680, 240]
total = sum(visits)
old = [b / n for b, n in zip(buyers, visits)]
new = [rate + 0.02 for rate in old]

def conversion(west, rates):
    east = total - west
    sales = west * rates[0] + east * rates[1]
    return round(100 * sales / total, 2)
assert conversion(visits[0], old) == 19.2

for share in [20, 30, 40, 50, 57.5, 60, 70, 80]:
    west = total * share / 100
    print(share, conversion(west, new), conversion(visits[0], new))`,
    trace: [
      'zip pairs each store’s successful visits with its total visits. West goes from 1,680 / 7,000 = 24% to 26%. East goes from 8% to 10%.',
      'The function computes a weighted average. Multiply each rate by its visits, add the two counts and divide by total visits. The assert line stops the script if it cannot reproduce the original 19.2%.',
      'Pass the same new rates to both calculations. The second call always uses 7,000 West visits. That isolates the effect of changing the mix.',
    ],
    finding:
      'At 40% West, the shops deliver 1,040 + 600 = 1,640 purchases, or 16.4%. Keeping the old mix gives 21.2%. Moving 3,000 visits from a 26% store to a 10% store costs 480 expected sales, more than erasing the 200 gained locally. Exactly 57.5% West would recover 19.2%.',
    limit:
      'This reversal is called Simpson’s paradox. The arithmetic alone cannot tell us what caused it. More traffic might slow a store down. Recalculate within comparable hours and traffic sources. If local gains disappear inside those groups, the store split hid another change in mix.',
    challenge:
      'Last week A supplied 75% of visits. This week rates are 12% in A and 4% in B, with equal traffic. What percentage would you report using last week’s mix?',
    answer: 10,
    trap: 8,
    hint: 'An ordinary average gives each store half the visits. Which week’s shares does the question ask you to hold fixed?',
    solution:
      'Out of 100 visits, assign 75 to A and 25 to B. Expected purchases are 9 + 1 = 10, giving 10%. The current mix gives 8%, a different planning question.',
  },
  python: {
    question: 'Can a different arrival order change yesterday’s revenue?',
    bridge:
      'A’s $12 receipt returns as 1,200 cents. B’s original 800 cents now competes with a 900-cent message. C has a missing amount and D is a genuine zero. There is no version number. Can you defend a subtotal when a network retry changes which message arrives last?',
    design:
      'Replay the same six events starting at each possible row and wrap around at the end. Compare keeping the last value with accepting only IDs that have a single agreed amount. Leave missing or disputed orders for review.',
    axis: 'Starting row',
    series: ['Last value wins', 'Agreed amounts'],
    unit: 'cents',
    code: `log = [('A', 12, 'usd'), ('B', 800, 'cent'),
       ('C', None, 'cent'), ('A', 1200, 'cent'),
       ('B', 900, 'cent'), ('D', 0, 'cent')]
factor = {'usd': 100, 'cent': 1}

def audit(rows):
    last, seen = {}, {}
    for key, amount, unit in rows:
        cents = None if amount is None else amount * factor[unit]
        last[key] = cents
        seen.setdefault(key, set()).add(cents)
    agreed = [next(iter(s)) for s in seen.values()
              if len(s) == 1 and None not in s]
    assert len(agreed) == 2 and 0 in agreed
    return sum(v for v in last.values() if v is not None), sum(agreed)

for start in range(len(log)):
    replay = log[start:] + log[:start]
    print(start + 1, *audit(replay))`,
    trace: [
      'Use one integer unit before comparing prices. A’s two messages now agree because 12 × 100 = 1,200. None still means unknown.',
      'setdefault gives each order a set of distinct amounts. next(iter(s)) takes one element. We only use it when the set has one known value. The assertion checks that two orders qualify, including the free order. Update that check if you change which orders qualify.',
      'Start at row 3. The last two events are now the original rows 1 and 2, so 800 replaces 900 for B. The set still contains both.',
    ],
    finding:
      'Keeping the last value switches between 2,100 and 2,000 cents. The agreed subtotal stays at 1,200 across all six replays. A and D provide coverage of 2 / 4 even though only A adds money. B needs a conflict decision and C needs a price.',
    limit:
      'Six rotations cover only a fraction of the possible orderings. Try all 720 with itertools.permutations. A single change in the agreed subtotal would refute order independence. A consistently wrong unit would survive that test, so also reconcile with receipts.',
    challenge:
      'In cents, P reports 400 twice, Q reports 100 then 120, R reports 0 and S reports None. What is the subtotal in cents using only agreed orders?',
    answer: 400,
    trap: 520,
    hint: 'A later arrival does not establish which version is valid. Check how many different values Q supplied.',
    solution:
      'P contributes 400 once. Q is disputed and S is unknown. R contributes zero and still counts toward coverage. The agreed subtotal is 400 cents across two orders.',
  },
  sql: {
    question: 'Why can two correct joins multiply a refund?',
    bridge:
      'Our $30 order has two refunds, $2 and $3. Each item matches the order and each refund also matches it. A report needs one row per order, even for another $30 order with one item and a $10 order still awaiting its first item.',
    design:
      'Use an in-memory SQLite database. Vary only the first order’s item count. Compare the net dollars from two direct left joins with a query that groups each child table by order first. Adding items does not change a single payment or refund.',
    axis: 'Items on first order',
    series: ['Direct joins', 'Grouped first'],
    unit: 'USD',
    code: `import sqlite3
db = sqlite3.connect(':memory:')
db.executescript("""
CREATE TABLE orders(id INTEGER PRIMARY KEY, paid INT);
CREATE TABLE items(id INT);
CREATE TABLE refunds(id INT, amount INT);
INSERT INTO orders VALUES (1,30),(2,30),(3,10);
INSERT INTO refunds VALUES (1,2),(1,3);
""")

direct = """
SELECT SUM(paid - COALESCE(amount, 0))
FROM orders LEFT JOIN items USING(id)
LEFT JOIN refunds USING(id)
"""
grouped = """
WITH counts AS (SELECT id, COUNT(*) AS n FROM items GROUP BY id),
     totals AS (SELECT id, SUM(amount) AS amt FROM refunds GROUP BY id)
SELECT SUM(paid - COALESCE(amt, 0)), COUNT(*), SUM(COALESCE(n, 0))
FROM orders LEFT JOIN counts USING(id)
LEFT JOIN totals USING(id)
"""

for n in range(1, 7):
    db.execute("DELETE FROM items")
    db.executemany("INSERT INTO items VALUES (?)", [(1,)] * n + [(2,)])
    net, rows, units = db.execute(grouped).fetchone()
    assert rows == 3 and units == n + 1
    print(n, db.execute(direct).fetchone()[0], net)`,
    trace: [
      'The id column always refers to the order. It must be unique in orders. Items and refunds can repeat it. Each item row represents a separate item, even when the rows look identical.',
      'USING(id) pairs rows with the same order ID. For one item, the direct sum already includes $28 and $27 for order 1. WITH names two grouped tables so the order gets one $5 deduction instead. COALESCE turns an absent deduction into zero.',
      'Rebuild only items. Check both the three output orders before aggregation and the total item count. A correct dollar total by coincidence could hide a dropped order.',
    ],
    finding:
      'With two items and two refunds, order 1 generates four pairs. Its reported net becomes 2 × (28 + 27) = $110. The other orders add $40, giving $150 instead of $65. SUM(DISTINCT paid) would merge two separate $30 orders.',
    limit:
      'Try inserting a second copy of the $2 refund. Even the grouped total falls. Our table has no refund ID, so we cannot tell a retry from a second genuine $2 refund. Add a transaction ID and check for conflicting amounts before grouping.',
    challenge:
      'A single $50 order has three items and two refunds of $4 and $6. What net amount in dollars does the direct query report?',
    answer: 270,
    trap: 40,
    hint: 'The actual amount owed and the value returned by the flawed query differ. Write one pair for every item and refund.',
    solution:
      'Each item contributes (50 − 4) + (50 − 6) = 90. Three items give $270. The correct $40 needs one order and one grouped refund total.',
  },
  exploration: {
    question: 'When is the slowest delivery the cheapest promise?',
    bridge:
      'The trip times remain 10, 12, 14 and 84 minutes. Promise 13 minutes and the typical absolute error looks good. But if a late delivery costs compensation and an early arrival costs a smaller amount of waiting, a minute on either side has different consequences.',
    design:
      'Charge one point for each minute early. Raise the price of a late minute from one to six points. Compare the median promise with the best whole-minute promise found by checking every time between the fastest and slowest delivery.',
    axis: 'Cost per late minute',
    series: ['Median promise', 'Lowest cost'],
    unit: 'points',
    code: `from statistics import median
times = [10, 12, 14, 84]
offers = range(min(times), max(times) + 1)
typical = median(times)

def cost(offer, late_fee):
    total = 0
    for t in times:
        early = max(offer - t, 0)
        late = max(t - offer, 0)
        total += early + late_fee * late
    return total

for fee in range(1, 7):
    best = min(offers, key=lambda t: cost(t, fee))
    print(fee, cost(typical, fee), cost(best, fee))`,
    trace: [
      'The two central times average to 13. A promise earlier than 10 makes every delivery late. Moving closer helps every trip until you enter the observed range.',
      'At a 14-minute promise, early minutes total 4 + 2 = 6. The 84-minute trip adds 70 late minutes. Only one of the two max expressions can be positive on a trip.',
      'The key function ranks offers by their cost. Python keeps the first minimum, so a tie picks the earliest acceptable promise.',
    ],
    finding:
      'At four points per late minute, the median costs 4 + 4 × 72 = 292. A promise of 84 costs 74 + 72 + 70 = 216. Between 14 and 84 each added minute hurts three early arrivals but saves four points on the late one. At a fee of three, every promise in that interval ties.',
    limit:
      'One detour controls this result. Fit the promise on past trips and compare both costs on fresh days. If long delays rarely recur or customers abandon long quotes, the 84-minute policy can lose. Include abandoned orders in the next test.',
    challenge:
      'Three trips take 5, 8 and 20 minutes. Early minutes cost one point and late minutes cost three. Which whole-minute promise minimizes total cost?',
    answer: 20,
    trap: 8,
    hint: 'Just above the middle time, compare how many early minutes you add with the price of one late minute you remove.',
    solution:
      'Moving from 8 toward 20 costs two early points and saves three late points per minute. Beyond 20 every minute hurts all three trips. Promise 20 minutes.',
  },
  vectors: {
    question: 'Can two precise scores leave the product almost unknown?',
    bridge:
      'Return to the original product. Express both quality 3 and cost 4 as ratings. The score 2 × 3 − 4 = 2 also fits quality 4 and cost 6. A second reviewer uses a slightly different cost weight. Can their two scores identify the original pair?',
    design:
      'Keep the first reviewer exact. Make reviewer two charge a little less for cost and add a fixed reporting error of +0.02 to that score. Vary the gap between cost weights. Measure the absolute error in each recovered feature, both on the same rating scale.',
    axis: 'Cost weight gap',
    series: ['Quality error', 'Cost error'],
    unit: 'rating points',
    code: `quality, cost = 3, 4
def score(q, c, gap):
    return 2 * q + (-1 + gap) * c
first = score(quality, cost, 0)
assert first == score(4, 6, 0)

def recover(a, b, gap):
    if gap == 0:
        raise ValueError('Same rule twice')
    c = (b - a) / gap
    q = (a + c) / 2
    return q, c

for gap in [0.01, 0.02, 0.04, 0.05, 0.1, 0.2]:
    second = score(quality, cost, gap) + 0.02
    q, c = recover(first, second, gap)
    print(gap, round(abs(q - quality), 4), round(abs(c - cost), 4))`,
    trace: [
      'Moving by [1, 2] changes the first score by 2 × 1 − 2 = 0. The first reviewer cannot distinguish products along that direction.',
      'Subtract the two scores. Both contain twice the quality, so only gap × cost survives before reporting error. Divide by the gap, then solve the first equation for quality.',
      'With gap 0.01 the second score should read 2.04. Reporting 2.06 instead reconstructs cost 6 and quality 4. That wrong product still matches the first score perfectly.',
    ],
    finding:
      'At gap 0.01 a score error of 0.02 creates a two-point cost error. Widen the gap to 0.2 and the error shrinks to 0.1. A unique solution can be extremely sensitive to small errors. This sensitivity is called poor conditioning.',
    limit:
      'Only one reviewer made an error here. Add the same offset to both scores and it cancels from their difference, protecting cost. Before adding a measurement to a real ranking system, check whether its errors move with the existing measurement.',
    challenge:
      'Two scores are 3q − c and 3q − 0.95c. If only the second is reported 0.15 too high, by how many rating points is the reconstructed cost too high?',
    answer: 3,
    trap: 0.15,
    hint: 'The error is in score units. How many units of score difference does one extra point of cost produce?',
    solution:
      'Subtracting the scores leaves 0.05c. The error in c is 0.15 / 0.05 = 3. Changing the shared quality weight cannot fix this amplification.',
  },
  calculus: {
    question: 'How can a slope check converge to a slope that does not exist?',
    bridge:
      'Our ticket model predicts six buyers at $4. Now the venue has exactly six seats. A price cut can attract more customers without creating any extra sales. Does the revenue curve still have a single slope at $4?',
    design:
      'Keep demand at ten minus price. Cap sales at six and approach $4 from opposite sides. Divide each revenue change by the matching price change. Both calculations describe the effect of a price increase, one just below $4 and one just above it.',
    axis: 'Price step ($)',
    series: ['From below', 'From above'],
    unit: 'slope',
    code: `seats = 6
price = 4
def revenue(p):
    sales = min(seats, max(0, 10 - p))
    return p * sales

def slopes(p, h):
    middle = revenue(p)
    left = (middle - revenue(p - h)) / h
    right = (revenue(p + h) - middle) / h
    return left, right

for step in [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2]:
    left, right = slopes(price, step)
    print(step, round(left, 5), round(right, 5))`,
    trace: [
      'At $3 the venue still sells only six tickets. Revenue is $18. At $4 the sixth seat fills exactly and revenue is $24.',
      'The left slope for a $1 step is (24 − 18) / 1 = 6. To the right, $5 brings five buyers and $25. That slope is only 1.',
      'Shrink the step. Below the cap transition revenue grows as 6p. Above it, the revenue change is 2h − h², so dividing by h gives 2 − h.',
    ],
    finding:
      'At a one-cent step the slopes are 6 and 1.99. A centered check takes their average, 3.995. Shrinking the step makes the average approach 4 even though neither side approaches 4. At the corner there is no unique derivative.',
    limit:
      'The limit assumes fractional expected demand. Real ticket counts jump. Try raising capacity to seven while keeping price at $4. For steps below $1 both sides should now approach 2. Persistent disagreement there would point to a different issue.',
    challenge:
      'Demand is still 10 − p, but capacity falls to five. At price $5, what number does the centered difference approach as the step shrinks?',
    answer: 2.5,
    trap: 0,
    hint: 'Zero is the slope of the unconstrained revenue curve here. Which formula describes the half-step below $5?',
    solution:
      'Below $5 the slope is 5 from selling five seats. Above $5 the right slope approaches 10 − 2 × 5 = 0. The centered limit is (5 + 0) / 2 = 2.5. The kink remains.',
  },
  pca: {
    question: 'Can perfect training reconstruction erase a sensor fault?',
    bridge:
      'The two sensors usually read [3, 2]. In training they move together, so our diagonal axis keeps every change. Imagine a wiring fault that adds the same amount to sensor one as it subtracts from sensor two. Would a perfect compression test detect the risk?',
    design:
      'Add a common rise of one unit to each sensor. Increase the fault amplitude in opposite directions. Compress each reading to one number and reconstruct it. Compare the sum of squared errors when keeping the shared direction and when keeping the perpendicular direction.',
    axis: 'Fault amplitude',
    series: ['Keep shared rise', 'Keep difference'],
    unit: 'squared units',
    code: `from math import sqrt
center = (3, 2)
u = 1 / sqrt(2)
shared, difference = (u, u), (u, -u)

def reconstruct(point, axis):
    centered = [x - m for x, m in zip(point, center)]
    code = sum(v * a for v, a in zip(centered, axis))
    return [m + code * a for m, a in zip(center, axis)]
def error(point, axis):
    prediction = reconstruct(point, axis)
    return round(sum((x - y)**2 for x, y in zip(point, prediction)), 6)

for fault in [0, 0.5, 1, 1.5, 2, 2.5, 3]:
    reading = (4 + fault, 3 - fault)
    assert error(reading, shared) == error(reading, (-u, -u))
    print(fault, error(reading, shared), error(reading, difference))`,
    trace: [
      'Each diagonal has length one because its two squared coordinates sum to one. The directions have zero dot product, so a movement along one is invisible to the other.',
      'At fault 2 the reading is [6, 1]. Center it to get [3, −1]. The shared code is (3 − 1) / √2 = √2. Decoding adds [1, 1] back to the center.',
      'Flip the shared axis. Its code flips sign too, preserving the reconstruction. The assertion checks that the error is unchanged for every fault.',
    ],
    finding:
      'The shared reconstruction stays [4, 3]. At fault 2 it misses by [2, −2], costing 8 squared units. The other axis loses only the common [1, 1], costing 2. The curves tie at amplitude 1. The best direction depends on what variation the deployment data contains.',
    limit:
      'A large residual could also indicate harmless calibration drift. Keep the reconstruction error alongside the code. Test labeled faults and drift at the same amplitudes. If both trigger equally, this statistic detects disagreement without identifying its cause.',
    challenge:
      'The training mean is [2, 4]. Project [6, 4] onto the shared unit diagonal after centering. What is the reconstructed second sensor reading?',
    answer: 6,
    trap: 2,
    hint: 'The reconstruction in centered coordinates still needs to return to the sensor’s original units and origin.',
    solution:
      'The centered reading [4, 0] projects to [2, 2]. Restore the mean to obtain [4, 6]. The answer is 6 even though the raw second sensor was unchanged.',
  },
  'gradient-descent': {
    question: 'Can six good updates hide an exploding weight?',
    bridge:
      'The original loss w² starts at w = 2. Add a second weight v with a tiny starting error of 0.001, but a much steeper penalty of 15v². At first the original weight dominates the visible loss. Watch what happens after it starts to settle.',
    design:
      'Compare a shared learning rate of 0.1 with a second run that divides only the v step by 15. Hold the starting point and loss fixed. Use exact gradients throughout so a reversal cannot be blamed on noisy batches.',
    axis: 'Updates completed',
    series: ['Shared rate', 'Scaled step'],
    unit: 'loss',
    code: `rate = 0.1
start = (2.0, 0.001)
def loss(pair):
    w, v = pair
    return w*w + 15*v*v

def update(pair, divisor):
    w, v = pair
    grad_w, grad_v = 2*w, 30*v
    return w - rate*grad_w, v - rate*grad_v/divisor

shared = scaled = start
for step in range(11):
    print(step, round(loss(shared), 7), round(loss(scaled), 7))
    shared = update(shared, 1)
    scaled = update(scaled, 15)`,
    trace: [
      'Initially the steep direction contributes only 15 × 0.001² = 0.000015. Looking at a rounded total of 4.00 can hide it altogether.',
      'A shared update multiplies w by 1 − 0.1 × 2 = 0.8 and v by 1 − 0.1 × 30 = −2. The second error reverses sign and doubles in size.',
      'Print before updating so row zero is a genuine baseline. Dividing the second step by 15 makes its multiplier 0.8 as well.',
    ],
    finding:
      'The shared loss falls for six updates, then rises. By step 10, v has grown from 0.001 to 1.024. Its penalty alone is 15.72864. The scaled run has total loss below 0.047. A shrinking total over a short window can conceal an unstable direction.',
    limit:
      'The axes here line up exactly with the steep and shallow directions. Add a term involving w × v and recompute both gradients. Scaling coordinates separately may then leave an unstable combination. Inspect the trajectory as well as the final loss.',
    challenge:
      'A loss is w² + 10v². Start v at 0.5 and use a shared rate of 0.15. What is the absolute value of v after three updates?',
    answer: 4,
    trap: 1,
    hint: 'One step multiplies v by a fixed factor. Apply that factor once per update before taking the magnitude.',
    solution:
      'The v derivative is 20v. Each step multiplies v by 1 − 0.15 × 20 = −2. The sequence is 0.5, −1, 2, −4. Its final magnitude is 4.',
  },
  bayes: {
    question: 'When does a second red light stop being convincing?',
    bridge:
      'Our factory scanner flags 95% of defective parts and 5% of good ones. Only 1% of parts are defective. A second scanner has identical performance on its own. If both flash red, how likely is a real defect?',
    design:
      'Sometimes scanner two copies scanner one. Otherwise it makes a fresh decision independently given the part’s true condition. Change only the copying probability. Compare the expected fraction defective among double flags to the fraction among first flags.',
    axis: 'Chance of copying (%)',
    series: ['Both flags', 'First flag'],
    unit: '%',
    code: `defects, good = 100, 9900
hit, false_alarm = 0.95, 0.05
def precision(true_flags, false_flags):
    return 100 * true_flags / (true_flags + false_flags)
single = precision(defects * hit, good * false_alarm)

def twice(rate, copy):
    given_first = copy + (1 - copy) * rate
    return rate * given_first
assert twice(hit, 1) == hit

for pct in [0, 5, 10, 20, 30, 50, 75, 100]:
    copy = pct / 100
    double = precision(defects * twice(hit, copy),
                       good * twice(false_alarm, copy))
    print(pct, round(double, 3), round(single, 3))`,
    trace: [
      'One scan sends an expected 95 defective parts and 495 good ones to review. The chance of a true defect given a flag is 95 / 590.',
      'Among good parts flagged once, a 20% copy chance makes a second flag 0.2 + 0.8 × 0.05 = 0.24 likely. Multiply by the first flag rate to get the joint probability.',
      'Compute the two expected counts separately before taking their ratio. They can be fractional because these are long-run averages over repeated batches.',
    ],
    finding:
      'Independent checks raise precision from 16.102% to 78.478%. Even 20% copying pulls it below half, to 43.429%. The second scanner still flags just 5% of all good parts, but it now repeats many more of the first scanner’s mistakes.',
    limit:
      'Shared lighting or surface scratches could correlate errors without literal copying. Have an independent inspector label a random sample, including unflagged parts. Compare the second scanner’s false alarm rate on good parts with and without a first flag. Equal rates would weaken this explanation.',
    challenge:
      'A batch has 200 defects and 800 good parts. A scanner flags half the defects and one eighth of the good parts. Its result is copied into a second column. What percentage of parts with two flags are defective?',
    answer: 50,
    trap: 80,
    hint: 'Squaring the rates treats the second column as a fresh independent measurement. Which records actually leave the flagged group when you require both columns?',
    solution:
      'Both columns identify the same 100 defective and 100 good parts. Precision stays at 100 / 200 = 50%. An independent second scan would be a different experiment.',
  },
  sampling: {
    question: 'Can a 95% interval miss the truth three times out of four?',
    bridge:
      'The survey assumes every response brings a new independent opinion. Now the log contains exactly 1,000 responses, but each person repeats one answer several times. The support rate is still 50%. How much confidence should we place in those rows?',
    design:
      'An interval covers the truth when the observed share plus or minus its margin includes 50%. Count how often that happens across all possible polls. Use the known benchmark to set the margin at 1.96 × 0.5 / √n. Try rows and then distinct people for n.',
    axis: 'Replies per person',
    series: ['Count rows', 'Count people'],
    unit: '%',
    code: `from math import comb, sqrt
rows = 1000
def half_width(n):
    return 1.96 * 0.5 / sqrt(n)

def coverage(people, n):
    ways = 0
    for yes in range(people + 1):
        if abs(yes / people - 0.5) <= half_width(n):
            ways += comb(people, yes)
    return round(100 * (ways / 2**people), 3)

for repeats in [1, 2, 4, 5, 10, 20, 25, 50, 100]:
    people = rows // repeats
    assert people * repeats == rows
    print(repeats, coverage(people, rows), coverage(people, people))`,
    trace: [
      'The row-based interval always extends about 3.1 percentage points on either side of the observed share. A person repeating an answer 100 times still makes just one independent choice.',
      'With ten people, 2¹⁰ equally likely answer patterns exist. The function comb counts how many patterns contain each possible number of supporters. Sum the counts whose intervals include 50%.',
      'Keep every person’s answers together. Only the interval width changes between the two calculations. Equal repeat counts make the person share and the row share identical.',
    ],
    finding:
      'At 100 replies each, the row-based interval covers only when exactly five of ten people agree. That gives 252 / 1,024 = 24.609%. Counting people covers 97.852%. Only whole numbers of supporters can occur, so coverage changes in jumps around the nominal 95%.',
    limit:
      'Real people sometimes change their answers. Resample whole people with their replies, then compare the spread with a resample of individual rows. Similar spreads would weaken the case for strong within-person dependence. Unequal repeat counts also change whose opinions get more weight.',
    challenge:
      'There are 400 rows from 25 independent voters. Each repeats the same answer 16 times. At 50% support, what is the standard error in percentage points?',
    answer: 10,
    trap: 2.5,
    hint: 'Every extra copy of one response moves with its original. Count independent votes before applying the square root.',
    solution:
      'Use 50 / √25 = 10 percentage points. Using all 400 rows gives 2.5, understating the true standard error by a factor of four.',
    source: [
      'CDC · Clusters and variance estimation',
      'https://wwwn.cdc.gov/nchs/nhanes/tutorials/varianceestimation.aspx',
    ],
  },
  hypotheses: {
    question: 'Why can a well-powered study fail the decision it was built for?',
    bridge:
      'The proposed route saves two minutes. A new dispatch system costs the equivalent of 1.5 minutes per trip. A study might be excellent at detecting any saving and weak at showing that the saving covers the cost.',
    design:
      'Assume independent normal savings with true mean 2 and known standard deviation 10 minutes. Vary the planned trip count. For each threshold, compute power here as the probability that the lower end of a two-sided 95% interval exceeds that threshold.',
    axis: 'Trips per study',
    series: ['Above zero', 'Above 1.5 min'],
    unit: '%',
    code: `from math import erfc, sqrt
truth, spread = 2, 10
def upper_tail(z):
    return 0.5 * erfc(z / sqrt(2))

def power(n, hurdle):
    se = spread / sqrt(n)
    needed = hurdle + 1.96 * se
    z = (needed - truth) / se
    return round(100 * upper_tail(z), 3)

for n in [25, 100, 225, 400, 625, 900, 1600, 2500]:
    print(n, power(n, 0), power(n, 1.5))`,
    trace: [
      'The sample mean varies around 2. The upper-tail function gives the fraction of a standard normal curve above a cutoff. At zero it returns one half by symmetry.',
      'With 400 trips, the standard error is 10 / 20 = 0.5. Clearing a 1.5-minute hurdle requires an observed average above 1.5 + 1.96 × 0.5 = 2.48.',
      'Measure that cutoff from the assumed true mean. It sits (2.48 − 2) / 0.5 = 0.96 standard errors above it. The upper tail gives the chance of passing.',
    ],
    finding:
      'With 400 trips the study clears zero about 97.93% of the time but clears the cost only about 16.85% of the time. The gap from truth to hurdle shrank from 2 to 0.5 minutes. Matching the original power takes one quarter of the standard error. Since error scales as 1/√n, that takes 16 × 400 = 6,400 independent trips.',
    limit:
      'The two-minute effect is a planning assumption. Change truth to 1.5 and rerun. The second curve should stay near 2.5% at every sample size. A larger study cannot create a margin that does not exist.',
    challenge:
      'A study reports a 95% interval using estimate ± 1.96 × standard error. The standard error is 0.5 minute and the minimum useful saving is 3 minutes. At what observed average saving does the lower endpoint exactly touch the minimum?',
    answer: 3.98,
    trap: 0.98,
    hint: 'The half-width measures the distance from an estimate to its lower endpoint. Where must the endpoint land?',
    solution:
      'Solve estimate − 1.96 × 0.5 = 3. The average must reach 3.98 minutes to touch the hurdle, and exceed that to clear it.',
  },
  experiments: {
    question: 'Can sending more shoppers to the redesign weaken the evidence?',
    bridge:
      'The checkout trial showed 10% conversion on the original and 12% on the redesign. For a larger trial the team can enroll 16,000 visitors. They want most visitors to enjoy the redesign while still proving it clears a one-point launch hurdle.',
    design:
      'Keep the total fixed. Use the same 10% and 12% rates for planning, with independent visitors assigned to exactly one arm. Compare the projected lower end of an approximate 95% interval under each allocation with an even split. Report lift in percentage points.',
    axis: 'Assigned to redesign (%)',
    series: ['Proposed split', 'Even split'],
    unit: 'points',
    code: `from math import sqrt
total = 16000
old, new = 0.10, 0.12
def variance(rate, n):
    return rate * (1 - rate) / n

def lower(share):
    treated = round(total * share / 100)
    control = total - treated
    se = sqrt(variance(old, control) + variance(new, treated))
    return round(100 * (new - old - 1.96 * se), 4)

for share in [10, 20, 30, 40, 50, 52, 60, 70, 80, 90]:
    print(share, lower(share), lower(50))`,
    trace: [
      'A yes-or-no outcome with rate p has variance p(1 − p). Averaging independent responses divides this by the number in that arm. The redesign starts with slightly higher variance.',
      'At 90% allocation the control group shrinks to 1,600. Its contribution is 0.09 / 1,600. Compare this with 0.1056 / 14,400 from the redesign arm.',
      'Subtract 1.96 standard errors from the same two-point lift every time. Holding the lift fixed makes changes in the interval entirely about allocation.',
    ],
    finding:
      'The lower endpoint drops from 1.0308 points at an even split to 0.4371 at 90% treatment. The extra precision on the redesign cannot offset the shrinking control. Allocating 52% to treatment performs slightly better than half because its outcomes vary a little more.',
    limit:
      'These are projected intervals at fixed rates. Actual conversion fluctuates. Simulate fresh binary outcomes under each allocation and compare how often the bound clears one point. If shoppers share households, repeat with household-level assignment and uncertainty.',
    challenge:
      'A randomized test has 900 controls converting at 10% and 400 treated visitors converting at 20%. Using separate arm variances, what is the variance of the lift in squared percentage points?',
    answer: 5,
    trap: 0.0005,
    hint: 'A fraction becomes a percentage by multiplying by 100. What happens to that multiplier when you square the units?',
    solution:
      'The two variances add to 0.09 / 900 + 0.16 / 400 = 0.0005 in squared fractions. Multiply by 100² to get 5 squared percentage points. The standard error is √5 points.',
  },
  causality: {
    question: 'How can a randomized coupon look harmful when it changes no purchases?',
    bridge:
      'Random assignment solves the original problem of loyal shoppers receiving more coupons. Now imagine that the coupon attracts curious newcomers to the offer page without changing their purchases. Could filtering to clickers introduce bias again?',
    design:
      'Each arm has 500 loyal and 500 new shoppers. Loyal shoppers always click and buy at 30%. New shoppers buy at 10%. Assume buying is independent of clicking within each group. Only newcomers’ click rates change.',
    axis: 'New shoppers clicking with coupon (%)',
    series: ['All assigned lift', 'Clickers’ lift'],
    unit: 'points',
    code: `loyal = new = 500
loyal_rate, new_rate = 0.30, 0.10
control_click = 0.20

def conversion(fraction):
    kept_new = new * fraction
    purchases = loyal * loyal_rate + kept_new * new_rate
    return 100 * purchases / (loyal + kept_new)
def lift(control, coupon):
    return round(conversion(coupon) - conversion(control), 3)

for pct in [20, 30, 40, 50, 60, 70, 80, 90, 100]:
    everyone = lift(1, 1)
    clickers = lift(control_click, pct / 100)
    print(pct, everyone, clickers)`,
    trace: [
      'Both assigned arms expect 150 loyal purchases and 50 new ones. In control, only 20% of the newcomers click. That leaves 100 newcomers in the filtered sample.',
      'Compute the expected conversion rate among everyone retained. In the control clickers, 150 + 10 expected purchases divided by 600 shoppers gives 26.667%.',
      'Use a retention fraction of one for both groups when reporting all assigned shoppers. For the second comparison, keep only clickers and vary how many newcomers the coupon brings in.',
    ],
    finding:
      'At 100% clicking in the coupon group, its 20% rate looks 6.667 points worse than control among clickers. The assigned comparison stays at zero. Draw coupon → click ← loyalty → purchase. Click is a collider, a shared outcome of two causes. Selecting on it links assignment to loyalty.',
    limit:
      'If clicking also changes purchase behavior, this construction no longer describes the store. Compare loyalty shares before and after filtering, then measure purchases for everyone assigned. A persistent lift in the full randomized population would challenge the no-effect explanation.',
    challenge:
      'Each arm has 100 regulars and 100 newcomers, buying at 40% and 10% respectively. Only regulars click in control. With a coupon everyone clicks. What is coupon minus control conversion among clickers in percentage points?',
    answer: -15,
    trap: 0,
    hint: 'The assigned groups are balanced. Count which shoppers remain in each denominator after the filter.',
    solution:
      'Control clickers convert at 40 / 100 = 40%. Coupon clickers convert at (40 + 10) / 200 = 25%. The selected difference is 25 − 40 = −15 points, despite zero change across all assigned shoppers.',
    source: ['Catalogue of Bias · Collider bias', 'https://catalogofbias.org/biases/collider-bias/'],
  },
} satisfies Record<string, Investigation>
