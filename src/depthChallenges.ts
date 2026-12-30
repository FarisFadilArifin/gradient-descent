import type { Question } from './guideSpec'

export type DepthChallenge = {
  title: string
  setup: string
  question: Question
  test: string
  takeaway: string
  python?: string
}

// These are small, reproducible counterexamples. Each script runs independently
// in the course Python editor. No trained weights or downloaded data are needed.
export const depthChallenges: Record<string, DepthChallenge> = {
  sql: {
    title: 'When two wrong totals agree',
    setup:
      'Orders A and B are each worth $20. A has two items and B has one. Joining orders to items gives three rows worth $20 each. Someone replaces SUM(total) with SUM(DISTINCT total).',
    question: [
      'What does the replacement report?',
      '$20',
      '$40',
      'DISTINCT keeps a single copy of the value 20. Two different orders can have that price. The join overcounts at $60 and the attempted fix undercounts at $20.',
    ],
    test: 'Change the price of B to $21. The shortcut suddenly appears to work. Add another $21 order and it fails again.',
    takeaway:
      'Decide what one row must represent first. For revenue, recover one record per order ID and investigate conflicting prices before summing.',
    python: `prices = {"A": 20, "B": 20}
items = ["A", "A", "B"]
joined = [prices[key] for key in items]
print("Joined rows", sum(joined))
print("Distinct amounts", sum(set(joined)))
print("One per matching order", sum(prices[k] for k in set(items)))`,
  },
  pca: {
    title: 'Two sensors, two opposite answers',
    setup:
      'A centered reading is (3, 1). Two PCA programs return opposite unit directions, (0.8, 0.6) and (−0.8, −0.6). Each stores the dot product and reconstructs by multiplying that score by its own direction.',
    question: [
      'Which program has a lower reconstruction error?',
      'They tie',
      'The one with the positive score',
      'The scores are 3 and −3. Both recover (2.4, 1.8) because flipping both signs cancels. The squared error is 0.36 + 0.64 = 1.',
    ],
    test: 'Encode with the positive direction and decode with the negative one. Only one sign flips. The reconstruction now points the wrong way.',
    takeaway:
      'Check the reconstructed readings when comparing PCA implementations. Store the fitted directions alongside any saved scores.',
    python: `point = (3, 1)
for sign in (1, -1):
    axis = (0.8*sign, 0.6*sign)
    score = sum(x*u for x, u in zip(point, axis))
    recovered = [score*u for u in axis]
    error = sum((x-y)**2 for x, y in zip(point, recovered))
    print(round(score, 2), [round(y, 2) for y in recovered], round(error, 2))`,
  },
  'gradient-descent': {
    title: 'The valley looks safe until you step sideways',
    setup:
      'On a narrow valley, the error is x² + 10y². Each step subtracts the learning rate times the slope, (2x, 20y). Set the rate to 0.12. Training from (1, 0) looks stable.',
    question: [
      'What happens if the starting y changes to 0.01?',
      'The error eventually grows',
      'Both coordinates still shrink',
      'Each step multiplies x by 0.76 and y by −1.4. The y coordinate changes sides and grows by 40% each time. Starting exactly at zero hid this unstable direction.',
    ],
    test: 'Compare rates 0.12, 0.10 and 0.09. At 0.10 the y coordinate keeps changing sign at the same distance from zero. At 0.09 it shrinks.',
    takeaway:
      'A falling loss during the first few steps can hide a steep direction. Try a slight change to the starting point and plot enough steps to see the turn.',
    python: `for rate in (0.12, 0.10, 0.09):
    x, y = 1.0, 0.01
    for step in range(21):
        if step in (0, 5, 10, 20):
            print(rate, step, round(y, 5), round(x*x + 10*y*y, 5))
        x, y = x - rate*2*x, y - rate*20*y`,
  },
  bayes: {
    title: 'An unchanged detector starts wasting time',
    setup:
      'A detector catches 90% of faults and flags 1% of healthy parts. On a new production line, exactly 100 of every 10,000 parts are faulty. Use the expected counts.',
    question: [
      'Among flagged parts, how many are faulty?',
      'About 48%',
      'About 90%',
      'It catches 90 faults. It also flags 99 of the 9,900 healthy parts. Of the 189 alerts, only 90 are real. The 90% catch rate starts from a different group.',
    ],
    test: 'Raise the fault count to 1,000 while keeping both detector rates fixed. The share of useful alerts rises to about 91%.',
    takeaway:
      'Estimate how common the event is where the model will run before staffing a review queue.',
    python: `for faults in (100, 1000):
    caught = 0.90 * faults
    false = 0.01 * (10000 - faults)
    print(faults, "faults,", round(100 * caught / (caught + false), 1), "% useful")`,
  },
  causality: {
    title: 'A checkout wins on both devices and loses overall',
    setup:
      'The old checkout converts 10% on mobile and 40% on desktop. The new one gets 12% and 42%. Mobile accounts for 20% of old visits and 80% of new visits.',
    question: [
      'Which checkout has the higher overall conversion rate in these logs?',
      'Old, at 34%',
      'New, because it wins on both devices',
      'Old gets 0.2 × 10% + 0.8 × 40% = 34%. New gets 0.8 × 12% + 0.2 × 42% = 18%. The visitor mix pulls the totals in the opposite direction.',
    ],
    test: 'Give both versions a 50% mobile share. The comparison becomes 25% versus 27%. Repeat with 70% mobile on both.',
    takeaway:
      'Matching the device mix removes this particular imbalance. Other differences between visitors could remain, so a causal claim still needs a credible test design.',
    python: `def rate(mobile_share, mobile, desktop):
    return mobile_share*mobile + (1-mobile_share)*desktop

for old, new in [(0.2, 0.8), (0.5, 0.5)]:
    print(round(rate(old, 10, 40), 2), round(rate(new, 12, 42), 2))`,
  },
  'logistic-regression': {
    title: 'Same ranking, different promises',
    setup:
      'Out of ten subscribers, eight cancel. A model gives everyone an 80% cancellation probability. A second model gives everyone 99%. Both use a 50% cutoff.',
    question: [
      'Which gets the lower average log loss?',
      'The 80% model',
      'They tie because both get eight right',
      'For the two people who stay, the second model gives the true outcome only 1% probability. Those two large penalties raise its average loss to about 0.93, versus 0.50 for the first.',
    ],
    test: 'Change the number of cancellations to ten. Watch the more confident model win this time. Repeat over several groups before judging its probabilities.',
    takeaway:
      'A cutoff hides how confident a prediction was. If a decision depends on the actual probability, compare log loss and predicted rates against observed rates on fresh data.',
    python: `from math import log
cancelled = 8
for p in (0.8, 0.99):
    loss = -(cancelled*log(p) + (10-cancelled)*log(1-p))/10
    print(p, "accuracy", cancelled/10, "log loss", round(loss, 3))`,
  },
  'gradient-boosting': {
    title: 'Why a new tree can learn nothing',
    setup:
      'Four orders have remaining prediction errors of +4, −4, +4 and −4. A new tree predicts the mean error in each leaf. Its only split puts orders 1 and 2 together and orders 3 and 4 together.',
    question: [
      'How much does squared error fall after this tree?',
      'It stays at 64',
      'It drops to zero',
      'Each leaf contains one +4 and one −4. Its best constant correction is zero even though every prediction is wrong.',
    ],
    test: 'Change the grouping to put the two positive errors together and the two negative errors together. A full correction now eliminates the training error.',
    takeaway:
      'When adding more trees stops helping, check whether the available splits can distinguish the examples that need opposite corrections.',
    python: `errors = [4, -4, 4, -4]
for groups in ([0, 0, 1, 1], [0, 1, 0, 1]):
    remaining = []
    for leaf in (0, 1):
        rows = [e for e, g in zip(errors, groups) if g == leaf]
        correction = sum(rows) / len(rows)
        remaining.extend(e-correction for e in rows)
    print(groups, sum(e*e for e in remaining))`,
  },
  evaluation: {
    title: 'When a cheaper rule cannot run',
    setup:
      'Reviewers can inspect 25 cases per day. Each false alarm costs $5 and each missed issue costs $30. Rule A catches 20 issues, raises 10 false alarms and misses 2. Rule B catches 18, raises 5 false alarms and misses 4.',
    question: [
      'Which rule can you use unchanged under the hard limit?',
      'Rule B',
      'Rule A',
      'A costs $110 on paper but requires 30 reviews. B costs $145 and needs 23. Dropping five reviews from A changes its results, so its quoted cost no longer applies.',
    ],
    test: 'Raise capacity to 30. Both rules now fit and A costs less. To test a strict top-25 queue you would need the individual scores and outcomes.',
    takeaway:
      'Filter out infeasible choices before comparing costs. Replay the actual queue policy on held-out days, including how it breaks ties.',
    python: `limit = 25
for name, caught, false, missed in [("A", 20, 10, 2), ("B", 18, 5, 4)]:
    reviews = caught + false
    cost = 5*false + 30*missed
    print(name, "reviews", reviews, "cost", cost, "fits", reviews <= limit)`,
  },
  backpropagation: {
    title: 'One weight, two paths',
    setup:
      'A network reuses the same weight w on two branches. Its output is 2w + 3w. The target is 4 and the loss is half the squared difference. Start at w = 1.',
    question: [
      'What gradient should the shared weight receive?',
      '5',
      '3',
      'The output is 5, so the error is 1. The two uses send back 1 × 2 and 1 × 3. A shared parameter receives the sum of contributions from every use.',
    ],
    test: 'Replace 3w with −2w. The output is now zero at every w. The error stays large, yet the two gradient contributions cancel exactly.',
    takeaway:
      'A zero gradient can come from cancellation. Nudge the shared value in both directions to check whether the reported derivative agrees with the actual loss.',
    python: `a, b = 2, 3
def loss(w):
    return 0.5 * (a*w + b*w - 4)**2

w, eps = 1, 1e-5
error = (a+b)*w - 4
print("Branches", a*error, b*error)
print("Numerical check", round((loss(w+eps)-loss(w-eps))/(2*eps), 6))`,
  },
  convolution: {
    title: 'The filter finds a border that was never there',
    setup:
      'Every pixel in a 3 × 3 photo has brightness 100. At each of three rows the filter subtracts the left pixel from the right. Fill missing pixels outside the photo with zero.',
    question: [
      'At the middle of the left border, what is the signed response?',
      '+300',
      '0',
      'At the left border each row contributes 100 − 0. The filter sees an edge between the invented zeros and the image. At the center, both sides are 100 and the result is zero.',
    ],
    test: 'Replace each missing pixel with a copy of its closest neighbor. The false border disappears. Compare this with the butterfly scan, which only visits patches that fit.',
    takeaway:
      'Padding defines what the model sees beyond the image. Test constant images near the boundary before interpreting strong peaks as real structure.',
    python: `row = [100, 100, 100]
for padding in (0, 100):
    padded = [padding] + row + [padding]
    # The photo has three identical rows.
    responses = [3*(padded[i+2]-padded[i]) for i in range(3)]
    print("Outside brightness", padding, responses)`,
  },
  lstm: {
    title: 'Two forget gates with the same average',
    setup:
      'A cell starts with 1 unit of memory. Turn off new writes. Cell A keeps 70% twice. Cell B keeps 90% and then 50%. Both average 70% across these two steps.',
    question: [
      'Which cell retains more of the original signal?',
      'A, with 49%',
      'They tie at 49%',
      'Each gate acts on what survived the previous step. A keeps 0.7 × 0.7 = 0.49. B keeps 0.9 × 0.5 = 0.45. The arithmetic average loses the effect of a stronger interruption.',
    ],
    test: 'Reverse the order of the gates. Without new writes it makes no difference. Add a write of 1 after the first gate and reverse them again.',
    takeaway:
      'The product tracks the direct path from old memory when gate values are fixed. A later forget gate also shrinks earlier writes, which makes timing matter.',
    python: `for write in (0, 1):
    for gates in [(0.7, 0.7), (0.9, 0.5), (0.5, 0.9)]:
        cell = 1
        cell = gates[0]*cell + write
        cell = gates[1]*cell
        print("write", write, gates, round(cell, 3))`,
  },
  attention: {
    title: 'A small attention weight can dominate',
    setup:
      'A head assigns weights 0.9 and 0.1 to two words. On one output coordinate, their value vectors contain 1 and 30. Keep the weights fixed.',
    question: [
      'Which word contributes more to this coordinate?',
      'The second word',
      'The first word',
      'The contributions are 0.9 × 1 = 0.9 and 0.1 × 30 = 3. The larger attention weight goes to the smaller contribution here.',
    ],
    test: 'Set the second value to −9. The two contributions now cancel despite the unchanged attention map. Then zero each value separately.',
    takeaway:
      'An attention map describes mixing weights. For a specific output, inspect values and later transformations as well. Removing a word entirely can also change the weights.',
    python: `for second in (30, -9):
    parts = [0.9*1, 0.1*second]
    print("Contributions", parts, "sum", sum(parts))
    print("Without first", parts[1], "without second", parts[0])`,
  },
  transformers: {
    title: 'A future token slips through a zero',
    setup:
      'A decoder scores two positions at 0 and 2. The second position belongs to the future. A programmer replaces its score with 0 and then applies softmax. The two values are 4 and 40.',
    question: [
      'What does this faulty head return at the first position?',
      '22',
      '4',
      'The scores become [0, 0]. Softmax turns them into equal shares because exp(0) = 1. Half of 4 plus half of 40 gives 22. A correct causal mask assigns the future position zero probability.',
    ],
    test: 'Change only the future value to 400. A correctly masked earlier output stays 4. Try this on a full decoder in evaluation mode, comparing all earlier logits within numerical tolerance.',
    takeaway:
      'Exclude forbidden scores before normalizing. A zero score still earns weight. Keep at least one permitted key in each row of this example.',
    python: `from math import exp, inf
for future in (40, 400):
    for masked_score in (0, -inf):
        weights = [exp(0), exp(masked_score)]
        out = (weights[0]*4 + weights[1]*future)/sum(weights)
        print("Future", future, "masked score", masked_score, "output", out)`,
  },
  retrieval: {
    title: 'A better rank hides a missing answer',
    setup:
      'A warranty question needs two facts, duration and coverage. The first search returns a passage about duration, an irrelevant page, then coverage. The second search returns duration twice and then the irrelevant page.',
    question: [
      'Does the first relevant rank distinguish these systems?',
      'No, both rank a useful passage first',
      'Yes, the first search ranks higher',
      'Both earn reciprocal rank 1. Only the first set covers both required facts. Two mentions of duration do nothing to establish what is covered.',
    ],
    test: 'Cut the context budget from three passages to two. Now neither search provides the full answer. Count distinct supported facts after truncation.',
    takeaway:
      'Choose a retrieval score that tracks what the reader actually needs. Check answer completeness separately from whether the generator uses the supplied evidence.',
    python: `need = {"duration", "coverage"}
for hits in [["duration", "other", "coverage"], ["duration", "duration", "other"]]:
    rank = next(i for i, doc in enumerate(hits, 1) if doc in need)
    for k in (2, 3):
        facts = need.intersection(hits[:k])
        print("Budget", k, "reciprocal rank", 1/rank, "coverage", len(facts)/len(need))`,
  },
  forecast: {
    title: 'The rolling average knows too much',
    setup:
      'A bakery must predict Friday before it opens. Tuesday through Friday sales are 20, 20, 20 and 80. Two scripts calculate a three-day average. One window ends Thursday and the other ends Friday.',
    question: [
      'Which absolute error can you honestly report for this Friday forecast?',
      '60 loaves',
      '40 loaves',
      'The available days give a forecast of 20, so the error is 60. Including Friday gives 40 and shrinks the error to 40 by letting the answer influence the prediction.',
    ],
    test: 'Change only Friday sales. The prediction issued before opening must stay fixed. The faulty forecast moves as soon as the target changes.',
    takeaway:
      'For each feature, write down when it becomes available. Test the entire pipeline by changing future data and checking that past forecasts do not move.',
    python: `from statistics import mean
for friday in (80, 140):
    sales = [20, 20, 20, friday]
    legal = mean(sales[-4:-1])
    leaked = mean(sales[-3:])
    print("Friday", friday, "legal", legal, "leaked", leaked)
    print("Legal error", abs(friday-legal))`,
  },
  minimax: {
    title: 'A tempting move depends on a mistake',
    setup:
      'You have two moves. After move A, your opponent can leave you with +8 or −3. After move B, the choices leave you +1 or +2. Higher scores favor you.',
    question: [
      'Which move should you make if the opponent always chooses your worst outcome?',
      'B',
      'A',
      'A averages +2.5 but its worst reply leaves −3. B guarantees at least +1 in this tree. Taking the average would assume a particular distribution over replies.',
    ],
    test: 'Suppose both replies really are equally likely. Compare the move chosen by averaging with the move chosen by minimizing. They disagree even with identical leaf scores.',
    takeaway:
      'The choice of backup rule encodes a model of the other player. A guarantee at a fixed search depth still depends on how accurately the leaves represent the game.',
    python: `from statistics import mean
replies = {"A": [8, -3], "B": [1, 2]}
for rule in (min, mean):
    scores = {move: rule(values) for move, values in replies.items()}
    print(rule.__name__, scores, "choose", max(scores, key=scores.get))`,
  },
  'segmentation-training': {
    title: 'One big object hides a missed small one',
    setup:
      'An image model perfectly segments 99 foreground pixels in the first image. It misses the only foreground pixel in the second. There are no false positives. Dice is twice the overlap divided by the total predicted and true foreground counts.',
    question: [
      'What is the mean of the two per-image Dice scores?',
      '50%',
      'About 99.5%',
      'The image scores are 1 and 0. Averaging them gives 0.5. Pooling foreground counts first gives 198 / 199, about 99.5%. The large object dominates that second calculation.',
    ],
    test: 'Change the large object from 99 pixels to 999. The pooled score improves while the model still misses the entire small object.',
    takeaway:
      'Name the averaging rule with the score. Report performance by object size when tiny targets matter, and decide how empty masks should count.',
    python: `def dice(overlap, predicted, actual):
    return 2*overlap / (predicted+actual)

for size in (99, 999):
    big = dice(size, size, size)
    small = dice(0, 0, 1)
    print("Mean", (big+small)/2, "pooled", round(dice(size, size, size+1), 5))`,
  },
  ranking: {
    title: 'A recommender wins by shrinking its exam',
    setup:
      'The held-out favorite has a score of 0.8. In the full catalog, 99 other movies score higher. An evaluation samples ten alternatives, all below 0.8. There are no ties.',
    question: [
      'What is the favorite’s reciprocal rank in the full catalog?',
      '0.01',
      '1',
      'The movie is first among the sampled choices but 100th in the catalog. Reciprocal rank is 1 divided by the position. The change in score came from changing the candidates.',
    ],
    test: 'Add nine of the higher-scoring movies to the small test. Reciprocal rank falls to 0.1 without a single model weight changing.',
    takeaway:
      'Compare models on identical candidate sets. If deployment uses a retrieval stage, also count how often the desired item never reaches the ranker.',
    python: `favorite = 0.8
for high in (0, 9, 99):
    scores = [0.6]*10 + [0.9]*high
    rank = 1 + sum(score > favorite for score in scores)
    print("Higher scores", high, "rank", rank, "reciprocal rank", 1/rank)`,
  },
  mahalanobis: {
    title: 'The closer reading is stranger',
    setup:
      'After rotating two sensor axes, healthy variation has standard deviations 10 and 1. The coordinates now have zero correlation. Two readings relative to the healthy center are A = (8, 0) and B = (0, 2).',
    question: [
      'Which is farther from normal in Mahalanobis distance?',
      'B',
      'A',
      'A is 8 physical units away but only 0.8 standard deviations along its axis. B is 2 standard deviations along the quieter axis. The larger raw distance is less surprising here.',
    ],
    test: 'Increase the second standard deviation to 4. B becomes 0.5 standard deviations from the center and the order flips.',
    takeaway:
      'Inspect the variation learned from the reference period. An almost constant sensor can amplify tiny noise, so test distance stability before setting an alarm threshold.',
    python: `from math import hypot
for spread in (1, 4):
    for x, y in [(8, 0), (0, 2)]:
        distance = hypot(x/10, y/spread)
        print("Spread", spread, "point", (x, y), "distance", distance)`,
  },
  'model-gru': {
    title: 'Two reset gates that pass every scalar test',
    setup:
      'The old state is [2, 4]. Reset keeps [0.25, 0.75] of the two coordinates. The recurrent matrix swaps the coordinates. Ignore bias and stop before the nonlinear activation.',
    question: [
      'What reaches the activation if reset runs before the swap?',
      '[3, 0.5]',
      '[1, 1.5]',
      'Reset first gives [0.5, 3], which swaps to [3, 0.5]. Swapping first gives [4, 2], which reset turns into [1, 1.5]. A one-coordinate example cannot expose this mismatch.',
    ],
    test: 'Set both gates to 0.25. The mismatch disappears. In the passenger lab, switch the reset order for each seed. Forecast error falls for seeds 7 and 17 and rises for seed 37.',
    takeaway:
      'Matching one scalar result is weak evidence that a GRU port is correct. Check unequal gates and a matrix that mixes units. A better forecast on one run cannot establish equivalence.',
    python: `old = [2, 4]
gates = [0.25, 0.75]
def reset(state):
    return [x*r for x, r in zip(state, gates)]

print("Reset first", reset(old)[::-1])
print("Swap first", reset(old[::-1]))`,
  },
  'model-lstm': {
    title: 'The forget gate gives only part of the derivative',
    setup:
      'In a small cell, the next memory is 0.8 times the old memory plus a write. That write is 0.5 times the previous visible output, which equals 0.6 × tanh(old memory). Start at zero.',
    question: [
      'How much does the next memory change per tiny change in the old memory near zero?',
      'About 1.1',
      'About 0.8',
      'At zero the slope of tanh is 1. The direct path contributes 0.8. The route through the visible output adds 0.5 × 0.6 = 0.3. The combined slope exceeds 1 even with a forget gate below 1.',
    ],
    test: 'Hold the visible output at zero for both nudges. The measured slope falls to 0.8. In the passenger lab, compare the two derivative curves for seed 7 after one month.',
    takeaway:
      'Specify what stays fixed when measuring sensitivity. A local path through one gate cannot tell you how the entire sequence will respond.',
    python: `from math import tanh
for feedback in (True, False):
    def update(c):
        shown = 0.6*tanh(c) if feedback else 0
        return 0.8*c + 0.5*shown
    eps = 1e-5
    slope = (update(eps)-update(-eps))/(2*eps)
    print("Feedback", feedback, "slope", round(slope, 4))`,
  },
  'model-resnet': {
    title: 'Which part did you actually delete?',
    setup:
      'In the fruit lab, seed 7 scores 61.46% with all four shortcuts and 33.33% when their multipliers are zero. Consider one matching block before any final activation. Its input is 5 and the learned branch adds −1.',
    question: [
      'If you bypass this whole block, what reaches the next block?',
      '5',
      '−1',
      'The intact sum is 4. Bypassing the block sends the original 5 onward. Removing the shortcut alone leaves −1. The lab scaled shortcuts across four blocks, so it cannot tell us the cost of bypassing one block.',
    ],
    test: 'Set the learned branch to −8. A bypass now removes a large correction. To test a trained model, replace one shape-preserving block at a time with the identity and replay the same evaluation images.',
    takeaway:
      'A shortcut makes a bypass possible when the shapes match. Whether accuracy survives depends on what that block learned and how close each prediction is to a decision boundary.',
    python: `x = 5
for branch in (-1, -8):
    print("Intact", x + branch)
    print("Bypass block", x)
    print("Remove shortcut", branch)
    print("Change from bypass", abs(x - (x + branch)))`,
  },
  'model-cbam': {
    title: 'Which pixel gets two routes to the gate?',
    setup:
      'A simplified channel gate adds the mean and maximum of four pixel values, [1, 1, 1, 5], before applying a sigmoid. Nudge one pixel by 0.01 and inspect the sum before the sigmoid.',
    question: [
      'How much more does nudging the peak change the sum than nudging a low pixel?',
      'Five times as much',
      'Four times as much',
      'Either nudge raises the mean by 0.0025. Only the peak also raises the maximum by 0.01. Dividing 0.0125 by 0.0025 gives 5.',
    ],
    test: 'Tie two pixels at 5. Nudge one of them down, then up. The maximum responds differently on either side of the tie.',
    takeaway:
      'A unique maximum creates an extra path. In the trained fruit lab, learned weights and sigmoid saturation also affect sensitivity. The fivefold ratio belongs only to this toy gate.',
    python: `def score(p):
    return sum(p)/len(p) + max(p)

pixels = [1, 1, 1, 5]
for i in (0, 3):
    for delta in (-0.01, 0.01):
        changed = pixels.copy()
        changed[i] += delta
        print(i, delta, round(score(changed)-score(pixels), 5))`,
  },
  'model-transformer': {
    title: 'When scaling helps and when it costs sensitivity',
    setup:
      'A toy head compares a score s against zero. Its winning share is sigmoid(s). A scaled version uses sigmoid(s / 2). At s = 0 both give one half. Measure the change in share per unit of the original score.',
    question: [
      'Which version responds more strongly near zero?',
      'The unscaled version',
      'The scaled version',
      'The sigmoid slope at zero is 0.25. Passing half the original score into it halves the slope to 0.125. At larger gaps the unscaled sigmoid can be nearly flat.',
    ],
    test: 'Change the score from 0 to 8. The scaled derivative becomes larger in this two-key example. Compare with the trained eight-key lab, where the crossover can differ.',
    takeaway:
      'A softer distribution can still give a smaller gradient with respect to the original input. Include the scaling factor when tracing the derivative.',
    python: `from math import exp
for score in (0, 8):
    for divisor in (1, 2):
        p = 1/(1 + exp(-score/divisor))
        slope = p*(1-p)/divisor
        print(score, divisor, "share", round(p, 5), "slope", round(slope, 6))`,
  },
  'model-gpt': {
    title: 'A batch average overcharges short text',
    setup:
      'A validation run has two batches. Ten scored tokens average 1 unit of loss. Ninety scored tokens average 3 units. Padding contributes no scored tokens.',
    question: [
      'What is the loss per scored token across both batches?',
      '2.8',
      '2.0',
      'The batches contribute 10 and 270 units. Divide 280 by 100 tokens. Averaging 1 and 3 would count the short batch as half of the evidence.',
    ],
    test: 'Split the second batch into nine batches of ten tokens. The token-weighted loss stays fixed while the mean of batch means changes.',
    takeaway:
      'Accumulate total loss and the number of scored target tokens. A validation metric for the same text should survive changes in batching.',
    python: `for batches in ([(10, 1), (90, 3)], [(10, 1)] + [(10, 3)]*9):
    total = sum(n*loss for n, loss in batches)
    tokens = sum(n for n, loss in batches)
    print("Per token", total/tokens)
    print("Per batch", sum(loss for n, loss in batches)/len(batches))`,
  },
  'model-bert': {
    title: 'The error counter rises with no change in skill',
    setup:
      'Each pass independently masks each word with probability 0.25. On a masked word the model has a 40% chance of error, independent across passes in this example. Count words that have ever been missed.',
    question: [
      'After two passes, what fraction of words should have at least one recorded error?',
      '19%',
      '20%',
      'A given word has a 10% chance of a recorded error per pass. The probability of escaping both passes is 0.9 × 0.9 = 0.81. Simply adding the errors double-counts some words.',
    ],
    test: 'Try 16 passes. The fraction ever missed exceeds 80% while the error probability per masked word remains 40%. Real words vary in difficulty, so the trained curve can differ.',
    takeaway:
      'Track coverage separately from accuracy. More testing can uncover more distinct failures with no change to the model.',
    python: `for passes in (1, 2, 4, 8, 16):
    ever_seen = 1 - (1-0.25)**passes
    ever_missed = 1 - (1-0.25*0.40)**passes
    print(passes, "seen", round(ever_seen, 3), "missed", round(ever_missed, 3))`,
  },
  'model-vit': {
    title: 'The winning patch stays on top but loses influence',
    setup:
      'Before normalization a query gives its favorite patch a positive weight of 3. All other patches together weigh 2. Duplicate each competing patch so the competitors now weigh 4. Leave the winner alone.',
    question: [
      'Which change restores the winner’s original 60% attention share?',
      'Add log(2) to its score before exponentiation',
      'Double its score before exponentiation',
      'Adding log(2) doubles the weight from 3 to 6, giving 6 / (6 + 4) = 60%. Doubling the score would square its weight to 9.',
    ],
    test: 'Try 16 copies. In the trained fruit experiment, seed 7 starts near 8.66%. Repeating competitors 16 times drops it to about 0.59%. The log correction restores about 8.66%.',
    takeaway:
      'The normalization depends on how many alternatives compete. Copying identical keys isolates this effect. New patches from a higher-resolution photo may contain different evidence.',
    python: `from math import exp, log
for copies in (1, 2, 16):
    for bonus in (0, log(copies)):
        win = exp(log(3) + bonus)
        print(copies, "copies, winner share", round(win/(win+2*copies), 4))`,
  },
  'model-mobilenet': {
    title: 'A filter bank that one spatial pattern cannot express',
    setup:
      'Take one input channel and two outputs. The first output needs a two-pixel filter [1, 0]. The second needs [0, 1]. Use one depthwise filter followed by a linear pointwise mix, with no biases.',
    question: [
      'Can this pair of layers exactly produce both filters?',
      'No, one shared pattern is insufficient',
      'Yes, two output weights are enough',
      'Each output can only multiply the same spatial pattern by a single number. No multiple of [1, 0] can give [0, 1]. Two independent patterns can span both outputs.',
    ],
    test: 'Change the desired second filter to [2, 0]. One pattern now suffices. In the trained fruit lab, compare filter reconstruction error with one versus two patterns per color.',
    takeaway:
      'Depthwise separation restricts which filters a linear pair can represent. A small weight reconstruction error alone cannot predict the change in classification accuracy.',
    python: `def mix(patterns, weights):
    return [sum(v*w for v, w in zip(column, weights))
            for column in zip(*patterns)]

print("One pattern", mix([[1, 0]], [2]))
for weights in ([1, 0], [0, 1]):
    print("Two patterns", mix([[1, 0], [0, 1]], weights))`,
  },
  'model-llama': {
    title: 'A shifted query reads stale keys',
    setup:
      'Use two identical unit vectors. Rotate the query by 90° and the key by 0°. Their dot product is zero. Shift both positions forward by another 90°.',
    question: [
      'What happens to the dot product after this shared shift?',
      'It remains zero',
      'It becomes −1',
      'The dot product is the cosine of the angle difference. Both angles grow by the same amount, leaving a 90° gap. Moving only the query leaves a 180° gap and gives −1.',
    ],
    test: 'Try a common shift of 37°. Compare it with shifting only the query. In the rotary attention lab, inspect both curves at a shift of 32 positions.',
    takeaway:
      'Keep cached keys and new queries in a consistent position system. This example isolates a rotary pair with fixed frequencies and unchanged token content.',
    python: `from math import cos, radians
for shift in (0, 90, 37):
    query = 90 + shift
    shared = cos(radians(query - shift))
    stale = cos(radians(query - 0))
    print(shift, "shared", round(shared, 5), "stale", round(stale, 5))`,
  },
  'model-moe': {
    title: 'Empty slots and dropped tokens at the same time',
    setup:
      'Four experts each have 32 slots. A router sends 128 tokens to one expert each. Their loads are 60, 30, 20 and 18. Overflow is dropped and no rerouting is allowed.',
    question: [
      'How many tokens miss their expert?',
      '28',
      '0',
      'The first expert receives 60 requests and can handle only 32. The others have 2 + 12 + 14 = 28 empty slots, but those slots belong to different experts.',
    ],
    test: 'Keep total capacity fixed and change the loads to [32, 32, 32, 32]. Then move ten tokens from the last expert to the first.',
    takeaway:
      'Average utilization can hide a routing bottleneck. Measure the per-expert load distribution and how often assignments overflow.',
    python: `limit = 32
for loads in ([60, 30, 20, 18], [32, 32, 32, 32], [42, 32, 32, 22]):
    lost = sum(max(0, n-limit) for n in loads)
    unused = sum(max(0, limit-n) for n in loads)
    print(loads, "dropped", lost, "unused", unused)`,
  },
  'model-lenet': {
    title: 'A louder pooling unit can become less sensitive',
    setup:
      'A pooling unit averages four pixels and returns tanh(gain × mean). Every pixel is 1. Compare gain 1 with gain 4. We want to detect a tiny change in a single pixel.',
    question: [
      'Which gain gives the larger response to that tiny change?',
      'Gain 1',
      'Gain 4',
      'The output slope per pixel is gain × (1 − output²) / 4. At gain 1 this is about 0.105. At gain 4 the output is so close to its ceiling that the slope falls to about 0.00134.',
    ],
    test: 'Set the pixel mean to zero. Now gain 4 produces the larger slope. In the fruit lab, changing the bias also moves the input along the tanh curve.',
    takeaway:
      'Check the typical input range before increasing a gain. A nearly flat activation can erase the benefit of a larger multiplier.',
    python: `from math import tanh
for mean in (1, 0):
    for gain in (1, 4):
        out = tanh(gain * mean)
        slope = gain * (1-out**2) / 4
        print(mean, gain, round(out, 5), round(slope, 5))`,
  },
  'model-alexnet': {
    title: 'A one-pixel shift flips every reading',
    setup:
      'A striped feature map alternates 1 and 0 across a row of eight pixels. A stride-four sampler reads indices 0 and 4. Shift the whole row right by one pixel, wrapping the end around.',
    question: [
      'What happens to the two sampled values?',
      'Both change from 1 to 0',
      'One changes and one stays at 1',
      'Both sampled indices are even. A one-pixel shift puts a dark stripe at every even index. The object barely moved but the sampling pattern now misses every bright stripe.',
    ],
    test: 'Average four adjacent pixels before sampling. Both shifts now return 0.5 everywhere. Change the stripe pattern to see whether this exact equality survives.',
    takeaway:
      'Measure sensitivity to shifts smaller than the stride. Averaging can reduce it, but may also hide the fine texture you want to recognize.',
    python: `row = [1, 0]*4
for shift in (0, 1, 4):
    x = row[-shift:] + row[:-shift]
    pooled = [sum(x[i:i+4])/4 for i in (0, 4)]
    print(shift, "sample", x[::4], "average", pooled)`,
  },
  'model-vgg': {
    title: 'Seven reachable pixels with unequal influence',
    setup:
      'Use three one-dimensional filters of width 3, each with weights [1, 1, 1], stride one and no activation. One final output can see seven original pixels.',
    question: [
      'How many times stronger is the center pixel’s influence than the leftmost pixel’s?',
      'Seven times',
      'They are equal',
      'There is just one path from the outermost pixel. The center has seven paths, either staying in place three times or taking one left, one right and one stay in any of six orders.',
    ],
    test: 'Run one more layer and inspect the new influence pattern. Compare this symmetric example with horizontal and vertical measurements from the learned fruit filters.',
    takeaway:
      'The receptive field tells you which pixels can matter. The gradient tells you how a small change actually travels through the current network.',
    python: `paths = [1]
for layer in range(3):
    wider = [0]*(len(paths)+2)
    for i, count in enumerate(paths):
        for offset in range(3):
            wider[i+offset] += count
    paths = wider
    print(layer+1, paths)`,
  },
  'model-inception': {
    title: 'Two branches line up by shape only',
    setup:
      'Both branches produce a five-position row. At output index 2, a centered three-pixel average reads indices 1, 2 and 3. A two-pixel average padded on the right reads 2 and 3.',
    question: [
      'A bright dot appears at index 1. Which branch sees it at output index 2?',
      'Only the three-pixel branch',
      'Both branches',
      'The three-pixel window includes the dot, giving 1/3. The two-pixel window starts one step too far right. Its average is zero.',
    ],
    test: 'Move the dot across all five input positions. Then make the second branch read indices 1 and 2. Watch its response shift while the output length stays fixed.',
    takeaway:
      'Before joining parallel feature maps, check where their windows actually point. A single bright pixel is a useful alignment test.',
    python: `for dot in range(5):
    x = [int(i == dot) for i in range(5)]
    centered = sum(x[1:4])/3
    right = sum(x[2:4])/2
    print("Dot", dot, "responses", round(centered, 3), right)`,
  },
  'model-densenet': {
    title: 'Counting the same feature three times',
    setup:
      'A dense block starts with four feature maps. Each layer adds two more. Save a separate copy of the full input to each of the first three layers. Each map occupies 1 KiB.',
    question: [
      'How much space do those input copies take?',
      '18 KiB',
      '8 KiB',
      'The layers read 4, 6 and 8 maps. Copies use 4 + 6 + 8 = 18 KiB. Only eight distinct maps occur across those inputs, since every earlier feature is reused.',
    ],
    test: 'Double the number of layers to six. Compare the sum of all copied widths with the size of just the last input.',
    takeaway:
      'Count actual stored tensors separately from unique features. Real peak memory also depends on temporary buffers, gradients and whether intermediate values are recomputed.',
    python: `for layers in (3, 6):
    inputs = [4+2*i for i in range(layers)]
    print("Widths", inputs)
    print("Copies", sum(inputs), "KiB, unique", inputs[-1], "KiB")`,
  },
  'model-efficientnet': {
    title: 'Doubling width without quadrupling every weight',
    setup:
      'A small block applies one 3 × 3 spatial filter per channel, then mixes C input channels into C outputs with a 1 × 1 layer. Ignore biases. Increase C from 8 to 16.',
    question: [
      'How many convolution weights does the wider block have?',
      '400',
      '544',
      'At width 8 there are 9 × 8 + 8² = 136 weights. At 16 there are 9 × 16 + 16² = 400. Quadrupling 136 would scale the depthwise part too aggressively.',
    ],
    test: 'Try widths 64 and 128. The ratio moves closer to four as the channel-mixing term dominates.',
    takeaway:
      'Separate the parts that grow with width from those that grow with width squared. Image size can also change the number of operations without adding any weights.',
    python: `def weights(channels):
    return 9*channels + channels**2

for c in (8, 64):
    print(c, weights(c), weights(2*c), round(weights(2*c)/weights(c), 3))`,
  },
  'model-convnext': {
    title: 'Can a distant pixel change this normalized value?',
    setup:
      'At one pixel the two channels are [1, 3]. A distant pixel holds [2, 4]. Layer normalization at each pixel subtracts its own channel mean and divides by its channel standard deviation. Ignore the tiny stabilizer here.',
    question: [
      'If the distant pixel changes to [200, 4], what happens to the first normalized pixel?',
      'It stays [−1, 1]',
      'Both values shift downward',
      'The first pixel still has mean 2 and standard deviation 1 across its channels. No distant value participates in either statistic.',
    ],
    test: 'Compare with a normalization that calculates one mean per channel across spatial positions. Its first-channel mean changes from 1.5 to 100.5.',
    takeaway:
      'Check which axes a normalization reduces. Batch normalization using fixed running statistics at inference behaves differently from recomputing statistics on a live batch.',
    python: `from statistics import mean, pstdev
local = [1, 3]
for far in ([2, 4], [200, 4]):
    print("Local", [(x-mean(local))/pstdev(local) for x in local])
    print("Across positions", [mean(pair) for pair in zip(local, far)])`,
  },
  'model-swin': {
    title: 'How many layers until the corners can talk?',
    setup:
      'Four patches form a row. Regular windows mix [0, 1] and [2, 3]. Shifted windows mix [1, 2] and leave the endpoints alone. Alternate regular, shifted, regular. Every window mixes all its inputs at once.',
    question: [
      'When can patch 3 first influence patch 0?',
      'After layer 3',
      'After layer 2',
      'At layer 1, patch 3 reaches patch 2. At layer 2, patch 2 passes that information to patch 1. Only layer 3 brings patch 1 back into a window with patch 0.',
    ],
    test: 'Use the regular partition for all three layers. The signal never crosses the middle boundary.',
    takeaway:
      'Trace information one layer at a time. A path makes influence possible, but learned attention weights decide how much actually gets through.',
    python: `regular = [[0, 1], [2, 3]]
shifted = [[0], [1, 2], [3]]
reached = {3}
for windows in (regular, shifted, regular):
    reached = {i for group in windows if reached.intersection(group) for i in group}
    print(sorted(reached))`,
  },
  'model-yolo': {
    title: 'Two overlapping boxes, one missing detection',
    setup:
      'Two predictions score 0.9 and 0.8. Each box covers 100 pixels and they share 75 pixels. Hard suppression keeps the higher score and discards the lower one when overlap divided by union exceeds 0.5.',
    question: [
      'How many boxes survive?',
      'One',
      'Two',
      'The union has 100 + 100 − 75 = 125 pixels. Intersection over union is 75 / 125 = 0.6. The lower score is suppressed whether the boxes describe one object or two.',
    ],
    test: 'Raise the threshold to 0.7. Both survive. Check a duplicated prediction on one fruit, then two fruits partially covering each other.',
    takeaway:
      'The fruit lab uses one object per image. To choose a threshold for crowded scenes, also measure missed objects on labeled images with genuine overlap.',
    python: `shared = 75
iou = shared / (100 + 100 - shared)
for threshold in (0.5, 0.7):
    kept = [0.9] if iou > threshold else [0.9, 0.8]
    print("Overlap", iou, "limit", threshold, "kept", kept)`,
  },
  'model-unet': {
    title: 'Can a background pixel change the loss at a foreground pixel?',
    setup:
      'A two-pixel mask has one positive and one negative pixel. Their predicted foreground probabilities are p and q. Use soft Dice loss 1 − 2p / (1 + p + q). Keep p at 0.5.',
    question: [
      'If q rises from 0.1 to 0.9, does the loss slope with respect to p change?',
      'Yes, its magnitude shrinks',
      'No, p stayed fixed',
      'The shared denominator changes. The absolute slope is 2(1 + q) / (1 + p + q)². It falls from about 0.86 to 0.66. An independent per-pixel cross-entropy term does not couple the pixels this way.',
    ],
    test: 'Nudge only p up and down for each background probability. Compare the two differences. The trained mask lab measures slopes with respect to logits, which also include the sigmoid slope.',
    takeaway:
      'The loss determines how pixel errors interact during training. Keep the predicted mask fixed when comparing loss functions.',
    python: `def loss(p, q):
    return 1 - 2*p/(1+p+q)

p, eps = 0.5, 1e-5
for q in (0.1, 0.9):
    slope = (loss(p+eps, q)-loss(p-eps, q))/(2*eps)
    print(q, round(abs(slope), 4))`,
  },
  'model-sam': {
    title: 'The better mask was already there',
    setup:
      'Two proposed masks have true overlaps of 0.80 and 0.55 with a labeled object. A quality head predicts scores of 0.62 and 0.70. The system returns only the highest-scoring mask.',
    question: [
      'If you could fix the ranking without changing the masks, how much overlap could you gain?',
      '0.25',
      '0.08',
      'The head chooses the second mask and gets 0.55. The best available mask gets 0.80. Their gap is 0.25. The 0.08 gap is between predicted scores, not measured overlaps.',
    ],
    test: 'Subtract 0.1 from the second predicted score. The selected mask changes, while both masks and the best possible result stay fixed.',
    takeaway:
      'Measure both the best available proposal and the one the system picks. A wide gap points to ranking. Poor results even with perfect selection point to mask generation.',
    python: `actual = [0.80, 0.55]
for adjustment in (0, -0.1):
    scores = [0.62, 0.70+adjustment]
    chosen = max(range(2), key=scores.__getitem__)
    gap = max(actual)-actual[chosen]
    print("Selected overlap", actual[chosen], "room to improve", gap)`,
  },
  'model-rnn': {
    title: 'A weight above one, a shrinking gradient',
    setup:
      'A recurrent unit computes tanh(2 × previous state + input). Its current output is 0.99. The slope of tanh is 1 minus the square of its output.',
    question: [
      'How strongly does a tiny change in the previous state affect this output?',
      'About 0.04 times as much',
      'Twice as much',
      'The recurrent weight multiplies the slope of the activation. The product is 2 × (1 − 0.99²) = 0.0398. The activation is almost flat here.',
    ],
    test: 'Move the output back to zero. With the exact same weight the one-step slope becomes 2. Compare the numerical derivatives below.',
    takeaway:
      'Follow the slopes along the actual sequence. A weight alone cannot tell you whether a gradient will disappear or grow.',
    python: `from math import atanh, tanh
eps = 1e-5
for output in (0.99, 0):
    x = atanh(output)
    slope = (tanh(x+2*eps) - tanh(x-2*eps))/(2*eps)
    print("Output", output, "slope", round(slope, 5))`,
  },
  'model-wavenet': {
    title: 'A long history with holes in it',
    setup:
      'Three causal filters each read the current input and one older input. Their delays are 1, 2 and 8 samples. A path to the final output can use each delay once or skip it.',
    question: [
      'Can a change exactly six samples ago reach the output?',
      'No, there is a gap',
      'Yes, the oldest reachable sample is eleven steps back',
      'Using only the first two delays reaches offsets 0 to 3. Adding 8 reaches 8 to 11. Offsets 4 through 7 have no path even though they lie within the total span.',
    ],
    test: 'Replace delay 8 with 4. All offsets from 0 through 7 become reachable. The range is shorter but every position inside it can contribute.',
    takeaway:
      'Check the actual set of time offsets, especially when designing a small stack for periodic signals.',
    python: `for delays in [(1, 2, 8), (1, 2, 4)]:
    offsets = {0}
    for gap in delays:
        offsets = offsets | {i+gap for i in offsets}
    print(delays, sorted(offsets))`,
  },
  'model-mamba': {
    title: 'Can two chunks share one summary?',
    setup:
      'A simplified state model summarizes two chunks as updates. Chunk A maps memory h to 0.5h + 2. Chunk B maps h to 0.25h + 1. The initial memory is zero.',
    question: [
      'Will swapping the chunks preserve the final memory?',
      'No, the answers are 1.5 and 2.5',
      'Yes, the total decay is 0.125 both ways',
      'A then B gives 0.25 × 2 + 1. B then A gives 0.5 × 1 + 2. The decay products match, but the later chunk discounts the earlier write.',
    ],
    test: 'Run from an initial memory of 8. Both outputs gain exactly 1. Compare the order effect with the passenger lab, which freezes each month’s learned update.',
    takeaway:
      'You can group consecutive updates and combine them in order. A parallel scan relies on regrouping, without granting permission to reorder the sequence.',
    python: `def A(h):
    return 0.5*h + 2
def B(h):
    return 0.25*h + 1

for start in (0, 8):
    print("A then B", B(A(start)), "B then A", A(B(start)))`,
  },
  'model-word2vec': {
    title: 'A real neighbor can also be a negative sample',
    setup:
      'A toy skip-gram fit sees one target and context pair four times in the text. The same pair appears once among randomly sampled negatives. Imagine its score can be tuned independently.',
    question: [
      'Which sigmoid probability minimizes binary log loss on these five observations?',
      '0.8',
      '1.0',
      'The pair carries four positive labels and one negative label. Predicting 1 makes the negative example infinitely costly. The best constant probability is the observed fraction, 4 / 5.',
    ],
    test: 'Increase the negative count to four. The best probability becomes 0.5 without changing the text.',
    takeaway:
      'The score learns to distinguish observed pairs from the sampling process. A negative draw is weak evidence about whether two words can ever appear together.',
    python: `from math import log
for negatives in (1, 4):
    def cost(p):
        return -4*log(p) - negatives*log(1-p)
    best = min((i/100 for i in range(1, 100)), key=cost)
    print(negatives, "negative draws, best probability", best)`,
  },
  'model-vae': {
    title: 'A latent code moves even when the decoder ignores it',
    setup:
      'A simplified variational autoencoder stores a Gaussian code with mean 2 and variance 1. Its decoder ignores this coordinate. For a unit Gaussian prior, this coordinate contributes mean² / 2 to the loss.',
    question: [
      'With learning rate 0.1, where does one gradient step move the mean?',
      'To 1.8',
      'It stays at 2',
      'The reconstruction gradient is zero here. The prior penalty has derivative equal to the mean, so the new value is 2 − 0.1 × 2 = 1.8.',
    ],
    test: 'Turn the prior weight down to zero. Then repeat with a small weight and inspect several steps. In the fruit lab, compare both gradients at zero decoder gain.',
    takeaway:
      'Inspect reconstruction and prior gradients separately. A code can approach the prior even while its contribution to reconstruction stays negligible.',
    python: `for weight in (1, 0, 0.1):
    mean = 2.0
    for step in range(1, 11):
        mean -= 0.1*weight*mean
        if step in (1, 10):
            print("Weight", weight, "step", step, round(mean, 4))`,
  },
  'model-gan': {
    title: 'A confident discriminator starves one objective',
    setup:
      'A discriminator gives a generated image a 1% probability p of being real. Compare two generator losses, log(1 − p) and −log(p). Differentiate each with respect to the score before the sigmoid.',
    question: [
      'Which objective gives the larger gradient magnitude here?',
      '−log(p), by a factor of 99',
      'They are equal because both favor a higher p',
      'The derivatives are −p and −(1 − p). At p = 0.01 their magnitudes are 0.01 and 0.99. The direction agrees while the strength differs sharply.',
    ],
    test: 'Nudge the score in both directions to estimate each slope. Try p = 0.5, then p = 0.99. The larger gradient changes sides.',
    takeaway:
      'These are derivatives at the discriminator score. The signal reaching the generator also depends on how that score changes with the image and the generator weights.',
    python: `from math import log, exp
def sigmoid(x):
    return 1/(1+exp(-x))

eps = 1e-5
for p in (0.01, 0.5, 0.99):
    x = log(p/(1-p))
    for loss in (lambda z: log(1-sigmoid(z)), lambda z: -log(sigmoid(z))):
        slope = (loss(x+eps)-loss(x-eps))/(2*eps)
        print("p", p, "slope", round(slope, 4))`,
  },
  'model-diffusion': {
    title: 'A tiny noise error becomes a large image error',
    setup:
      'A noisy pixel is 0.1 × clean value + 0.995 × noise. To recover the clean value, subtract the predicted noise contribution and divide by 0.1. The predicted noise is 0.02 too high.',
    question: [
      'How far is the recovered pixel from the clean value?',
      'About 0.199 too low',
      'About 0.002 too low',
      'You subtract an extra 0.995 × 0.02 = 0.0199. Dividing by the small signal coefficient magnifies this error tenfold.',
    ],
    test: 'Replace the signal coefficient with 0.8 and use a noise coefficient of 0.6. Keep the same noise prediction error. The clean-value error shrinks to 0.015.',
    takeaway:
      'Compare errors in a common output space. The fruit lab matches prediction errors to isolate amplification. Comparing two learned training targets requires two independent fits.',
    python: `clean, noise = 0.7, -0.3
prediction = noise + 0.02
for signal, scale in [(0.1, 0.995), (0.8, 0.6)]:
    observed = signal*clean + scale*noise
    estimate = (observed - scale*prediction)/signal
    print("Signal", signal, "error", round(estimate-clean, 4))`,
  },
  'model-gcn': {
    title: 'Two connected nodes become indistinguishable',
    setup:
      'Two nodes start with values 1 and −1. Each node averages itself and its only neighbor. An alternative keeps 20% of its own original value and takes 80% of that common average at every round.',
    question: [
      'After ten rounds, what is the gap between the two values in the alternative?',
      '0.4',
      'Almost zero, because 0.2 is multiplied ten times',
      'The average stays zero by symmetry. Each round adds back 20% of the original values, giving +0.2 and −0.2. The original signal is supplied again each time.',
    ],
    test: 'Replace the original value in the update with the previous round’s value. The remaining gap then shrinks by a factor of five on every step.',
    takeaway:
      'Distinguish a connection to the starting features from a connection to the previous layer. Preserving differences can help, but only if those differences matter for the task.',
    python: `start = [1, -1]
for use_original in (True, False):
    h = start
    for _ in range(10):
        average = sum(h)/2
        source = start if use_original else h
        h = [0.8*average + 0.2*x for x in source]
    print("Original", use_original, "gap", h[0]-h[1])`,
  },
  'model-gat': {
    title: 'A query moves but the winning neighbor never changes',
    setup:
      'A graph attention head scores two neighbors with q + 1 and q + 3. It then multiplies any negative score by 0.2 and normalizes with softmax. Only the query q changes.',
    question: [
      'Can any value of q make the first neighbor win?',
      'No, the second always ranks higher',
      'Yes, a negative q reverses the ranking',
      'The query adds the same amount to both scores. The negative slope is still positive, so this transformation preserves their order. Softmax also preserves that order.',
    ],
    test: 'Try q = −5, −2 and 1. The shares can change without a change of winner. Replace addition with multiplication by q and try again.',
    takeaway:
      'A fixed ranking can coexist with changing attention strengths. To test whether a query can change who wins, hold the set of neighbors fixed.',
    python: `from math import exp
for q in (-5, -2, 1):
    scores = [q+1, q+3]
    weights = [exp(max(x, 0.2*x)) for x in scores]
    print("Query", q, "shares", [round(w/sum(weights), 3) for w in weights])`,
  },
  'model-simclr': {
    title: 'Cooling down can erase the easy examples',
    setup:
      'Two views of the same photo have similarity 0.8. One distractor has similarity 0.2. Divide the scores by temperature before softmax. For the correct pair, the gradient magnitude with respect to its original similarity is (1 − its share) / temperature.',
    question: [
      'What happens to this gradient when temperature drops from 1 to 0.1?',
      'It shrinks',
      'It grows tenfold',
      'The share rises from about 0.646 to 0.998. The remaining error falls so sharply that even after dividing by 0.1, the gradient falls from about 0.354 to 0.025.',
    ],
    test: 'Change the distractor similarity to 0.79. With nearly tied scores, the smaller temperature now increases the gradient magnitude.',
    takeaway:
      'Temperature changes which comparisons dominate training. Check how often close competitors are truly different examples before emphasizing them.',
    python: `from math import exp
for distractor in (0.2, 0.79):
    for temp in (1, 0.1):
        share = 1/(1+exp((distractor-0.8)/temp))
        gradient = (1-share)/temp
        print(distractor, temp, round(share, 4), round(gradient, 4))`,
  },
  'model-clip': {
    title: 'An apple caption gains a rival',
    setup:
      'Rows are apple and cherry photos. Columns are the words apple and cherry. The score table is [[3, 0], [0, 3]]. Raise only the cherry photo’s score for the word apple from 0 to 4.',
    question: [
      'Which direction now gets the apple query wrong?',
      'Word to photo',
      'Photo to word',
      'The apple photo still reads its original row [3, 0]. But the word apple now reads the column [3, 4]. It selects the cherry photo.',
    ],
    test: 'Change the upper-right score instead. This time the apple photo sees a stronger competing word while the apple caption’s column stays fixed.',
    takeaway:
      'Report retrieval quality in both directions. A correct image-to-text ranking does not ensure that a text query retrieves the correct image.',
    python: `for table in ([[3, 0], [0, 3]], [[3, 0], [4, 3]], [[3, 4], [0, 3]]):
    row = table[0]
    column = [r[0] for r in table]
    print("Apple photo picks apple", row[0] > row[1])
    print("Apple word picks apple", column[0] > column[1])`,
  },
}
