import type { Investigation } from './investigation.ts'

export default {
  'first-lab': {
    question: 'Can a perfect training score hide a worse rule?',
    bridge:
      'A curve helped on our two arcs. What if the training set contains a wrong label? Build a tiny model where you can name exactly which new dots pay for fitting that mistake.',
    design:
      'Line up ten dots on a ruler. Dots 0 through 4 are blue, the rest teal. Dot 2 was marked teal by mistake. Predict by taking a vote among the closest k training dots. Count misses on the training set and on clean dots a tenth of a unit to the right. Odd k avoids ties.',
    axis: 'Neighbors consulted',
    series: ['Training mistakes', 'New-dot mistakes'],
    unit: 'dots',
    code: `train = [(x, x >= 5 or x == 2) for x in range(10)]
test = [(x + 0.1, x >= 5) for x in range(10)]

def mistakes(rows, k):
    wrong = 0
    for x, label in rows:
        near = sorted(train, key=lambda item: abs(item[0] - x))[:k]
        teal = sum(color for _, color in near) > k / 2
        wrong += teal != label
    return wrong

for k in [1, 3, 5, 7, 9]:
    print(k, mistakes(train, k), mistakes(test, k))`,
    trace: [
      'Each pair stores a location and a yes-or-no answer. At 2 the training answer is True. At 2.1 the clean answer is False.',
      'Sort by distance. For 2.1 the closest positions are 2, 3 and 1. Only one votes teal, so the group predicts blue.',
      'Run the same rule against each set of labels. When scoring training dots we deliberately let each point vote for itself.',
    ],
    finding:
      'With one neighbor the model copies every training label, including the error. It misses 2.1. With three neighbors the two correct neighbors outvote that mistake. The clean score improves while the training score gets worse. With nine neighbors even the leftmost dot collects five teal votes.',
    limit:
      'These test points lie close to the training locations. Try shifting them by 0.4, then move the wrong label next to the boundary. If a majority erases a genuine small group, smoothing has gone too far.',
    challenge:
      'Five neighbors vote blue, teal, teal, teal, blue in order of distance. The new dot is blue. How many mistakes do the three rules k = 1, 3 and 5 make altogether?',
    answer: 2,
    trap: 3,
    hint: 'The nearest neighbor votes blue. Count incorrect rules instead of teal votes.',
    solution:
      'The first rule is correct. Teal wins 2 of 3 and 3 of 5, so the other two rules miss. More neighbors help only when nearby labels carry useful information.',
  },
  'linear-regression': {
    question: 'Which bad measurement can rotate the whole line?',
    bridge:
      'Return to the print queue. A five-minute delay on one order is a vertical error. Why should the page count of that particular order determine how much every future estimate changes?',
    design:
      'Start with exact times of 4, 6 and 8 minutes for 10, 20 and 30 pages. Add a fourth job with a five-minute delay. Move only its page count. Refit the line and estimate the time for a separate 40-page job. The clean rule always predicts 10 minutes.',
    axis: 'Pages in delayed job',
    series: ['Clean rule', 'Refitted line'],
    unit: 'minutes',
    code: `from statistics import mean
clean = [(10, 4), (20, 6), (30, 8)]
def time(pages):
    return 2 + 0.2 * pages

def predict(rows, pages):
    x = mean(p for p, _ in rows)
    y = mean(t for _, t in rows)
    cross = sum((p-x)*(t-y) for p, t in rows)
    spread = sum((p-x)**2 for p, _ in rows)
    return y + (pages-x) * cross / spread

for p in [5, 10, 20, 30, 40, 60, 100]:
    rows = clean + [(p, time(p) + 5)]
    print(p, time(40), round(predict(rows, 40), 4))`,
    trace: [
      'The clean relation adds one minute per five pages. At 20 pages the delayed row becomes (20, 11).',
      'A centered input of zero contributes nothing to the slope numerator. With the delayed row at 20 the mean time shifts by 5/4 minutes while the slope remains 0.2.',
      'Rebuild the dataset from the clean rows each time. Appending in place would confound the location of the mistake with the number of mistakes.',
    ],
    finding:
      'With 20 delayed pages the new forecast is 11.25 minutes. At 40 pages it is 13.5. At 100 it comes back down. A distant point has leverage over the line, yet the impact at a fixed test location also depends on distance to that location. The input spread in the slope denominator grows quadratically.',
    limit:
      'A distant point that lies on the clean line causes no rotation. Remove the extra five minutes to check. On real orders, compare fits leaving out one row at a time and inspect the source records before discarding an unusual job.',
    challenge:
      'Fit a line with an intercept through (1, 2), (2, 9), (3, 6) by least squares. What does it predict at x = 4? Round to two decimals.',
    answer: 9.67,
    trap: 8,
    hint: 'The middle point leaves the slope alone but shifts the mean outcome. The fitted line passes through both means.',
    solution:
      'Mean x is 2. Mean y is 17/3. The slope is (6 − 2)/2 = 2, so the forecast is 17/3 + 2 × (4 − 2) = 9.67. Fitting only the endpoints misses the shift.',
  },
  'logistic-regression': {
    question: 'Why does a classifier keep learning after its last mistake?',
    bridge:
      'The practice-round model doubled the odds with each extra round. Now fit the multiplier itself. If the decisions are already perfect, what tells the optimizer to move?',
    design:
      'Four inputs are −2, −1, 1 and 2. Only positive inputs have label 1. Start both slopes at 0.5 with zero intercept. Compare mean log loss alone with the same loss plus 0.1 times the squared slope. Plot the learned slopes after identical numbers of updates.',
    axis: 'Updates',
    series: ['Unpenalized', 'With penalty'],
    unit: 'slope',
    code: `from math import exp
data = [(-2, 0), (-1, 0), (1, 1), (2, 1)]

def step(w, penalty):
    def residual(x, y):
        return 1 / (1 + exp(-w*x)) - y
    slope = sum(residual(x,y)*x for x,y in data) / len(data)
    return w - 0.5 * (slope + penalty*w)

a = b = 0.5
for n in range(201):
    if n in [0, 1, 2, 5, 10, 25, 50, 100, 200]:
        print(n, round(a, 5), round(b, 5))
    a, b = step(a, 0), step(b, 0.2)`,
    trace: [
      'Both slopes put all four cases on the correct side of zero. An input of 1 gives probability 1/(1 + exp(−0.5)) ≈ 0.622.',
      'The loss slope for one row is (p − y)x. At x = 1 it is about −0.378. At x = −1 both signs reverse inside the product, giving another negative contribution.',
      'Subtract half the average slope. Differentiating 0.1w² adds 0.2w to that slope. Print before updating so the first row really is the starting point.',
    ],
    finding:
      'All four decisions stay correct. For any finite positive weight, increasing it pushes every probability closer to its true label. The unpenalized loss therefore has no finite minimum here. The penalty eventually balances that push. Its slope can settle even while the loss gradient alone is nonzero.',
    limit:
      'Try adding (1, 0) alongside (1, 1). Now increasing the weight hurts one row. If the unpenalized fit still appears to diverge, inspect the gradient signs. This demonstration assumes separable data and a fixed intercept.',
    challenge:
      'A slope of ln 3 multiplies the odds by 3 per extra round. Starting at 50% probability, what percentage do you expect after two extra rounds?',
    answer: 90,
    trap: 75,
    hint: '75% corresponds to one multiplication of the initial odds. Apply the same factor once more.',
    solution:
      'Initial odds are 1. Two steps multiply them by 9. Convert back with 9/(1+9) = 90%. The second probability gain is smaller than the first.',
    source: ['Soudry et al. · Gradient descent on separable data', 'https://arxiv.org/abs/1710.10345'],
  },
  trees: {
    question: 'Can two useless splits make a perfect tree?',
    bridge:
      'Our queue tree chose a question by the immediate drop in impurity. Suppose two switches trigger a fault only when they disagree. Testing either switch alone may look worthless.',
    design:
      'Generate all four switch combinations. Flip a controlled fraction of the fault labels in every combination. Compare average leaf impurity after a split on A with the impurity after a second split on B inside each branch. The second tree deliberately accepts a zero-gain first move.',
    axis: 'Labels flipped per group (%)',
    series: ['Ask A', 'Ask A then B'],
    unit: 'Gini impurity',
    code: `pairs = [(a, b) for a in (0, 1) for b in (0, 1)]
def gini(labels):
    p = sum(labels) / len(labels)
    return 2*p*(1-p)

def impurity(rows, depth):
    groups = {}
    for switches, fault in rows:
        groups.setdefault(switches[:depth], []).append(fault)
    return sum(len(g)*gini(g) for g in groups.values()) / len(rows)

for noise in [0, 10, 20, 30, 40, 50]:
    rows = [((a,b), (a != b) != (i < noise))
            for a,b in pairs for i in range(100)]
    print(noise, round(impurity(rows, 1), 3), round(impurity(rows, 2), 3))`,
    trace: [
      'A fault is True for (0,1) and (1,0). At the root two of four are positive, giving 2 × 0.5 × 0.5 = 0.5 impurity.',
      'Group by a prefix of the switch pair. Weight the impurity of each group by its size so a small pure leaf cannot dominate the score.',
      'The second comparison flips the Boolean label exactly when the row number is below the noise setting. Every group gets the same corruption fraction.',
    ],
    finding:
      'With clean labels each A branch is still half faulty. Its gain is zero, but B then makes every leaf pure. At 20% noise each final leaf has impurity 2 × 0.2 × 0.8 = 0.32. A strictly positive first-split requirement would miss the interaction entirely.',
    limit:
      'Checking both questions in advance costs more and can fit spurious patterns. Compare shallow trees with and without an explicit disagreement feature on fresh switch pairs. If the improvement vanishes on new labels, a neat training partition was insufficient evidence.',
    challenge:
      'A node has 4 positives out of 8. One child has 2 positives out of 2, the other has 2 out of 6. What is the Gini gain, to three decimals?',
    answer: 0.167,
    trap: 0.278,
    hint: 'The children are unequal. Weight the larger child by 6/8 before subtracting.',
    solution:
      'The root costs 0.5. The weighted cost is (2/8) × 0 + (6/8) × (4/9) = 1/3. The gain is 1/6, about 0.167.',
  },
  'gradient-boosting': {
    question: 'Can a new tree undo the previous tree’s progress?',
    bridge:
      'The day and night example added half a correction. Suppose a tree is forced to share one correction across two observations. How much of their error can it ever remove?',
    design:
      'Inside one fixed leaf the outcomes are 10 and 14. Both predictions start at 8. Refit the average residual every round. Compare learning rates 0.5 and 2.2 on the same rows and track mean squared error.',
    axis: 'Trees added',
    series: ['Rate 0.5', 'Rate 2.2'],
    unit: 'mean squared error',
    code: `from statistics import mean
actual = [10, 14]
def mse(f):
    return mean((y-f)**2 for y in actual)

def update(f, rate):
    correction = mean(y-f for y in actual)
    return f + rate*correction

slow = fast = 8
for n in range(7):
    print(n, round(mse(slow), 5), round(mse(fast), 5))
    slow = update(slow, 0.5)
    fast = update(fast, 2.2)`,
    trace: [
      'The first errors are 2 and 6. Their mean square is (4 + 36)/2 = 20.',
      'A constant prediction f has mean squared error 4 + (12 − f)². The first term is variation within the leaf. The shared correction only attacks the second.',
      'After each tree the distance to 12 is multiplied by 1 − rate. Track the two forecasts separately so each tree fits its own residuals.',
    ],
    finding:
      'At rate 0.5 the first prediction becomes 10 and loss falls to 8. At 2.2 it becomes 16.8 and loss rises to 27.04. Crossing the target is harmless if the distance shrinks. Here its magnitude grows by a factor of 1.2. Neither path can drive the loss below 4 with this partition.',
    limit:
      'Allow the next tree to separate the two observations. The floor of 4 disappears. The rate bound derived here depends on a fixed leaf and squared loss, so verify it before applying it to another objective.',
    challenge:
      'One leaf predicts 6 for outcomes 8 and 16. Fit the mean residual twice at rate 0.5. What is the shared prediction after the second correction?',
    answer: 10.5,
    trap: 12,
    hint: 'Refit the correction after the first update. The old residual is too large on the second round.',
    solution:
      'Mean outcome is 12. Move from 6 to 9. The fresh mean residual is 3, so the next prediction is 9 + 1.5 = 10.5.',
  },
  overfitting: {
    question: 'Can training loss exceed test loss on identical inputs?',
    bridge:
      'A flexible model can memorize observations. But before diagnosing a suspicious train–test gap, check whether the two scores even measure the same computation.',
    design:
      'One hidden unit perfectly predicts a demand of 12. During training we randomly switch it off with probability p. When it stays on we divide by 1 − p to preserve the mean prediction. Compare expected squared error with evaluation on the exact same example and the unit always on.',
    axis: 'Drop probability (%)',
    series: ['Training mode', 'Evaluation mode'],
    unit: 'squared orders',
    code: `y = 12
def squared(pred):
    return (pred - y)**2

def training(p):
    kept = y / (1-p)
    assert abs((1-p)*kept - y) < 1e-8
    return p*squared(0) + (1-p)*squared(kept)

for percent in [0, 10, 20, 30, 40, 50, 60, 70]:
    print(percent, round(training(percent/100), 4), squared(y))`,
    trace: [
      'First freeze the parameter and the label. Loss is zero when the unit contributes 12.',
      'At 25% dropout we get 0 one quarter of the time and 16 otherwise. Their weighted mean is 12. Average the losses separately to retain the cost of variation.',
      'Enumerate both outcomes at each setting. This gives exact expectations without a random seed. Never set p to 1 because the rescaling would divide by zero.',
    ],
    finding:
      'At 50% dropout the prediction is either 0 or 24. Both miss by 12, giving a loss of 144 even though the average prediction is perfect. Squaring before averaging adds the prediction variance. A lower validation loss can arise entirely from turning off training noise.',
    limit:
      'Score the same frozen model on both splits in evaluation mode with identical preprocessing. If a gap persists, investigate easier validation examples, duplicate records or a distribution change. This toy isolates one reason for a gap and says nothing about which split is representative.',
    challenge:
      'A unit predicts 9 in evaluation mode and the label is 9. Drop it one quarter of the time and rescale kept predictions. What is its expected training squared error?',
    answer: 27,
    trap: 0,
    hint: 'The mean prediction is right. Square each possible error before averaging.',
    solution: 'The kept prediction is 12. The average cost is 0.25 × 81 + 0.75 × 9 = 27.',
  },
  regularization: {
    question: 'Can copying a sensor weaken ridge regression?',
    bridge:
      'The earlier formula shrank one coefficient. If we duplicate its input, the model can now split its work across two coefficients. Nothing about the measured world has changed.',
    design:
      'Use one centered feature with mean square 1 and unpenalized slope 3. Give the model m exact copies. Keep the penalty strength at 1. Compare the total fitted slope for ridge and lasso under half mean squared error.',
    axis: 'Copies including original',
    series: ['Ridge total', 'Lasso total'],
    unit: 'slope',
    code: `signal = 3
strength = 1
def ridge(m):
    return [signal / (m + strength)] * m

def lasso(m):
    total = max(signal-strength, 0)
    return [total/m] * m

for copies in [1, 2, 3, 4, 6, 8, 12]:
    print(copies, round(sum(ridge(copies)), 5), round(sum(lasso(copies)), 5))`,
    trace: [
      'Let the total weight be s. Of all splits with that sum, sharing equally minimizes the squared penalty. The sum of squares is m(s/m)² = s²/m.',
      'For nonnegative weights the sum of absolute values stays s. Any nonnegative split works for lasso. Equal sharing is one solution among many.',
      'Ridge minimizes (s − 3)²/2 + s²/(2m). Set its slope s − 3 + s/m to zero. The code divides the resulting total by m and then checks the sum.',
    ],
    finding:
      'Going from one copy to two moves the ridge slope from 1.5 to 2. Lasso stays at 2. A third copy raises ridge to 2.25 without adding information. Standardizing each column alone cannot remove this effect because the copies already have the same scale.',
    limit:
      'Multiply the ridge strength by m and check whether the old predictions return. For noisy copies, fit on one split and compare on held-out records. A second measurement can contain new signal, so the exact-copy calculation may no longer predict the result.',
    challenge:
      'Four identical columns split a total weight of 6 equally. What is the sum of the four squared weights before multiplying by any penalty strength?',
    answer: 9,
    trap: 36,
    hint: 'Squaring the sum includes cross terms. Ridge squares each coefficient separately.',
    solution:
      'Each column takes 1.5. The sum of squares is 4 × 2.25 = 9, a quarter of the single-column cost.',
  },
  'hyperparameter-search': {
    question: 'How many trials count as genuinely new chances to win?',
    bridge:
      'We saw how a lucky setting wins on validation data. That calculation assumed independent trials. What happens when the search logs the same model under several names?',
    design:
      'Every candidate has true error 10. Its validation error is either 9 or 11, equally likely. Enumerate all possible sequences of independent evaluations. Compare choosing the smallest error with rerecording one identical validation run many times.',
    axis: 'Rows on leaderboard',
    series: ['Independent trials', 'Repeated trial'],
    unit: 'expected winning error',
    code: `from itertools import product
from statistics import mean
errors = [9, 11]

def winner(n):
    outcomes = product(errors, repeat=n)
    return mean(min(row) for row in outcomes)

for n in range(1, 9):
    same = mean(min([v]*n) for v in errors)
    print(n, winner(n), same)`,
    trace: [
      'A fresh trial averages (9 + 11)/2 = 10. Each observed error is an unbiased estimate before selection.',
      'For two trials the pairs are (9,9), (9,11), (11,9) and (11,11). Three minima are 9. The expected minimum is 9.5.',
      'A duplicated result has the same minimum as the original. Enumerating independent sequences costs 2ⁿ rows, so keep n small or use the formula.',
    ],
    finding:
      'Only the all-11 sequence forces the winner above 9. Its probability is 2⁻ⁿ. Expected winning error becomes 9 + 2 × 2⁻ⁿ. The apparent gain from searching is entirely noise. Repeated entries add no new chances to get lucky.',
    limit:
      'Real candidates share folds and make correlated errors. Freeze the entire search procedure and repeat it inside each training fold of an outer evaluation. If the winner improves on untouched outer data, selection noise alone cannot explain a persistent gain.',
    challenge:
      'Three independent candidates each score 6 or 10 with equal probability. What is the expected minimum?',
    answer: 6.5,
    trap: 8,
    hint: 'Eight is the expectation before selecting a winner. Find the probability that all three score 10.',
    solution: 'All three score 10 with probability 1/8. Otherwise 6 wins. The mean is 6 + 4/8 = 6.5.',
    source: [
      'Cawley and Talbot · Overfitting in model selection',
      'https://www.jmlr.org/papers/v11/cawley10a.html',
    ],
  },
  evaluation: {
    question: 'Can a perfect ranking waste every review slot?',
    bridge:
      'Our review queue assumes a score of 0.25 means about one issue in four. A model can order customers correctly while badly misstating those chances.',
    design:
      'Keep the true issue probabilities at 0.08, 0.25, 0.90 and 0.40. Raise every displayed score to the same positive power. Compare the expected savings of acting on those scores with acting on the original chances. Allow up to two reviews. A false alarm costs $5 and an unreviewed issue costs $30.',
    axis: 'Power applied to scores',
    series: ['Use displayed scores', 'Use true chances'],
    unit: 'expected dollars saved',
    code: `truth = [0.08, 0.25, 0.90, 0.40]
def saving(p):
    return 30*p - 5*(1-p)

def policy(scores):
    order = sorted(range(len(scores)), key=scores.__getitem__, reverse=True)
    return sum(saving(truth[i]) for i in order[:2] if saving(scores[i]) > 0)

for power in [0.5, 1, 2, 3, 6, 12, 20]:
    scores = [p**power for p in truth]
    print(power, round(policy(scores), 3), round(policy(truth), 3))`,
    trace: [
      'An issue saves 30 when reviewed. A clean case costs 5. Set 35p − 5 equal to zero for the break-even probability of 1/7.',
      'Order by displayed score and apply the cutoff. Evaluate the chosen actions using their true risks. Using the distorted scores again would let the model grade itself.',
      'Positive powers preserve the order. At power 3 the second case in the ranking drops from 0.40 to 0.064, below the review cutoff.',
    ],
    finding:
      'At power 1 the queue saves $35.50 in expectation. At power 3 it leaves one slot empty and saves $26.50. At 20 even 0.9²⁰ falls below 1/7. The order never changed. A fixed top-two policy would have picked the same pair throughout.',
    limit:
      'Actual probabilities are unknown in practice. Compare observed issue rates within score bands on fresh, representative cases. If unreviewed outcomes are missing, a random audit sample can expose errors hidden by the current policy.',
    challenge:
      'With one slot and the same costs, calibrated probabilities are 0.6, 0.5 and 0.1. How many dollars of expected savings can you earn?',
    answer: 16,
    trap: 28.5,
    hint: 'Only one review fits. Add the gains of selected cases only.',
    solution:
      'Review the 0.6 case. Expected savings are 30 × 0.6 − 5 × 0.4 = $16. The 0.5 case has positive value but must wait.',
  },
  attention: {
    question: 'Can removing the most attended token change nothing?',
    bridge:
      'The previous calculation separated a source’s share from the value it carries. Now test a stronger claim. If the largest weight identifies the most important token, deleting that token should move the answer most.',
    design:
      'Give three sources unnormalized attention masses 6, 3 and 1. The second and third send 0 and 8. Sweep the value sent by the first. Remove either the first or the last source, renormalize the survivors and measure the absolute change from the full output.',
    axis: 'First source value',
    series: ['Remove largest weight', 'Remove smallest weight'],
    unit: 'absolute change',
    code: `mass = [6, 3, 1]
def read(values, drop=None):
    keep = [i for i in range(3) if i != drop]
    total = sum(mass[i] for i in keep)
    return sum(mass[i]*values[i] for i in keep) / total

def effect(values, index):
    return abs(read(values) - read(values, index))

for value in [0, 1, 2, 3, 4, 5, 6]:
    v = [value, 0, 8]
    print(value, round(effect(v, 0), 5), round(effect(v, 2), 5))`,
    trace: [
      'Divide each mass by the sum over surviving positions. Deleting the first token leaves a weighted mean of (3 × 0 + 1 × 8)/4 = 2.',
      'Compute the full and reduced outputs on the very same values. Absolute change measures size while discarding direction.',
      'Sweep the first value without changing the keys. This intervention is possible when we can manipulate values separately.',
    ],
    finding:
      'At value 2 the first token takes 60% of attention and has zero deletion effect. It sends exactly what the others already average. Removing the 10% token changes the output from 2 to 12/9. In general, removal changes the mean by the removed weight times the gap between its value and the survivors’ mean.',
    limit:
      'We intervene inside one head. Deleting a word from the input also changes positions and potentially every later key. Compare both interventions on the same sentences and measure the final logit as well as the head output before making a claim about token importance.',
    challenge:
      'Attention weights are 0.5, 0.3 and 0.2. Values are 2, 4 and 9. Remove the first source. What is the new output?',
    answer: 6,
    trap: 3,
    hint: 'The surviving weights sum to 0.5. Redistribute the missing mass before mixing.',
    solution:
      'The surviving numerator is 0.3 × 4 + 0.2 × 9 = 3. Divide by 0.5 to get 6. Zeroing the first value alone would give 3.',
    source: ['Jain and Wallace · Attention is not Explanation', 'https://arxiv.org/abs/1902.10186'],
  },
  'attention-in-context': {
    question: 'Can a future word leak through an earlier layer?',
    bridge:
      'A mask can protect a single lookup. A stack has a second route for information. The earlier word you are allowed to read may have already seen the answer.',
    design:
      'Three positions start with values 2, 4 and a variable future signal. Set all attention scores to zero so each visible position gets an equal share. At position 2 compare two stacked causal layers against a stack where only the second layer is causal. Omit residuals to isolate the route.',
    axis: 'Value at position 3',
    series: ['Both masked', 'Only last masked'],
    unit: 'output at position 2',
    code: `from statistics import mean
def layer(values, causal):
    return [mean(values[:i+1] if causal else values)
            for i in range(len(values))]

def read(future, protect):
    initial = [2, 4, future]
    hidden = layer(initial, protect)
    return layer(hidden, True)[1]

for v in [-6, -3, 0, 3, 6, 9, 12]:
    print(v, read(v, True), read(v, False))`,
    trace: [
      'Zero scores produce equal masses of exp(0) = 1. A causal row at index i averages the first i + 1 values, including itself.',
      'In the safe stack the first two hidden states become 2 and 3. The final second row averages them to 2.5.',
      'Change just the suffix. The earlier output should remain invariant for any legal suffix, even when the final answer looks sensible.',
    ],
    finding:
      'With a future value of 9, the exposed first layer writes (2 + 4 + 9)/3 = 5 into every row. The second layer faithfully reads only the first two rows and still returns 5. Every increase of 3 in the suffix adds 1 to that result. Inspecting the final attention map alone misses this path.',
    limit:
      'Compare every prefix state after each block in evaluation mode. The first differing block narrows the search to its attention, normalization or other cross-position operations. One unchanged suffix pair could be a coincidence. Test several replacements.',
    challenge:
      'The starting values are 1, 7 and 16. All scores are zero. The first layer reads every position and the second is causal. What does the second row of layer two output?',
    answer: 8,
    trap: 4,
    hint: 'Four averages only the original prefix. The final layer sees the updated vectors.',
    solution:
      'Layer one writes (1 + 7 + 16)/3 = 8 at every position. Averaging the first two eights still gives 8.',
    source: ['Vaswani et al. · Attention Is All You Need', 'https://arxiv.org/abs/1706.03762'],
  },
  retrieval: {
    question: 'Can a shorter passage make a supported answer impossible?',
    bridge:
      'Skipping repeated facts helped pack the manual. Now a single passage can support two claims. Should we still accept every new fact in rank order?',
    design:
      'Four passages compete for a token budget. A supports camera details, B supports battery life, C covers both, and D gives warranty terms. Compare a rank-first policy that skips duplicates with exhaustive subset search. Score the number of distinct claims supported. Count each passage once.',
    axis: 'Available tokens',
    series: ['Rank first', 'Best subset'],
    unit: 'supported claims',
    code: `from itertools import combinations
docs = [('A', 40, {'camera'}), ('B', 40, {'battery'}),
        ('C', 60, {'camera','battery'}), ('D', 30, {'warranty'})]
def facts(pack):
    return set().union(*(row[2] for row in pack))

def rank(budget):
    known = set()
    for name, size, covers in docs:
        if size <= budget and covers - known:
            known.update(covers)
            budget -= size
    return len(known)

packs = [p for n in range(len(docs)+1) for p in combinations(docs,n)]
for limit in [30, 40, 60, 70, 80, 90, 100, 110]:
    best = max(len(facts(p)) for p in packs if sum(d[1] for d in p) <= limit)
    print(limit, rank(limit), best)`,
    trace: [
      'Sets collapse repeated claims. A and B together cover the same two facts as C but cost 20 more tokens.',
      'The rank-first policy spends 40 on A whenever possible. It never goes back to exchange a chosen passage for a more compact combination.',
      'Four passages have 16 possible subsets including the empty one. Enumerate them all for a reference answer that does not depend on rank.',
    ],
    finding:
      'At 90 tokens, taking A and B leaves 10. Warranty must be withheld. Choosing C and D uses exactly 90 and supports all three facts. At 110 the simple policy catches up. A high ranking for an individually helpful short passage can crowd out a more efficient pair.',
    limit:
      'This oracle knows the facts in advance. Real retrieval must estimate overlap, and exhaustive search doubles its work with each new passage. Ask a reader to verify each claim against its cited source. A larger fact count may still hide contradictions.',
    challenge:
      'A 100-token budget holds A (50, price), B (60, price and date) and C (40, returns) as candidates. How many more distinct claims can the best subset support than rank-first selection in that order?',
    answer: 1,
    trap: 3,
    hint: 'Three is the total for the strongest pair. Subtract the coverage already achieved by the greedy policy.',
    solution:
      'A and C cover two claims. B and C fit exactly and cover three. The improvement is one additional claim.',
  },
  clustering: {
    question: 'Can copying a coordinate move a pickup point?',
    bridge:
      'The pickup locations were means of the homes assigned to them. Now work on a street grid and repeat one coordinate in the distance calculation. Will the same homes still share a pickup point?',
    design:
      'Start with centers at (0,0) and (4,4). The disputed home is (1,4). Compare ordinary squared distance with distance counting the horizontal coordinate m times. Refit both centers until membership stabilizes. Plot the horizontal coordinate of the left center.',
    axis: 'Horizontal copies',
    series: ['Ordinary fit', 'Repeated coordinate'],
    unit: 'blocks east',
    code: `from statistics import mean
homes = [(0,0), (0,1), (1,4), (4,3), (4,4)]
def distance(a,b,m):
    return m*(a[0]-b[0])**2 + (a[1]-b[1])**2

def fit(m):
    centers = [homes[0], homes[-1]]
    for _ in range(20):
        groups = [[], []]
        for x in homes:
            j = min(range(2), key=lambda i: distance(x,centers[i],m))
            groups[j].append(x)
        new = [tuple(map(mean, zip(*g))) for g in groups]
        if new == centers:
            return new
        centers = new
    raise ValueError("No stable partition")

for copies in range(1, 7):
    print(copies, fit(1)[0][0], round(fit(copies)[0][0], 4))`,
    trace: [
      'Repeating a feature m times adds the same squared difference m times. For the disputed home the initial costs are m + 16 and 9m.',
      'Assign to the closer center, breaking ties toward index 0. Average each coordinate separately. These two groups stay nonempty for the specified starts.',
      'Use the same starting centers for each fit. Otherwise a change of initialization could be mistaken for a change of geometry.',
    ],
    finding:
      'One copy sends (1,4) right because 17 exceeds 9. With two copies the distances tie at 18. The tie rule sends it left, shifting that center from x = 0 to x = 1/3. At three copies the left choice wins outright. Redundant data changed the cost of a horizontal mistake.',
    limit:
      'Reverse the initial order and inspect the tie at two copies. Repeat from multiple starts to separate local optima from feature weighting. Before deploying, compare actual travel time. Squared grid distance may reward a different partition.',
    challenge:
      'A home is at (2,3). A center is at (0,1). With three copies of x and one of y, what is the weighted squared distance?',
    answer: 16,
    trap: 40,
    hint: 'Copy the squared difference three times. Multiplying x by three before squaring gives nine copies.',
    solution:
      'Each difference is 2. The cost is 3 × 4 + 4 = 16. Scaling x by √3 gives the same geometry.',
  },
  forecast: {
    question: 'How much is tomorrow’s forecast borrowing from late reports?',
    bridge:
      'A weekly lag worked in the café replay. But a sale can happen on Friday and enter the ledger the following Monday. A timestamp alone tells us little about what the forecaster knew.',
    design:
      'Build five weeks of daily orders with a weekly pattern and a steady rise of seven orders per week. Forecast the last two weeks. Compare a replay using the final ledger with one that respects a reporting delay. For each day, use the most recent available observation from that weekday.',
    axis: 'Extra days of delay',
    series: ['Final ledger', 'Available at cutoff'],
    unit: 'mean absolute error',
    code: `from statistics import mean
week = [50, 48, 52, 51, 60, 95, 90]
sales = [week[t % 7] + 7*(t//7) for t in range(35)]

def predict(t, delay):
    latest = t - 1 - delay
    previous = t - 7
    while previous > latest:
        previous -= 7
    assert previous >= 0
    return sales[previous]

def error(delay):
    return mean(abs(sales[t]-predict(t,delay)) for t in range(21,35))
for days in [0, 3, 6, 7, 8, 13, 14]:
    print(days, error(0), error(days))`,
    trace: [
      'Index 0 is the first Monday. Adding seven days preserves the weekday and adds seven orders.',
      'Predict day 21 before it opens. With a delay of six the latest available index is 14. With seven it is 13, so the latest eligible Monday is day 7.',
      'Replay the same fourteen targets for every delay. The first three weeks supply history and never enter the score.',
    ],
    finding:
      'The error stays at 7 through six extra days, then jumps to 14. At fourteen days it reaches 21. A one-day reporting change can cost an entire week of useful history. The final ledger hides both jumps.',
    limit:
      'Replace the rising trend with a constant weekly pattern. Stale reports should then cost nothing here. For actual sales, log both event and arrival times, replay real cutoffs and test that editing an unavailable record leaves the prediction unchanged.',
    challenge:
      'Forecast day 35. The latest published day is 26. Use the same weekday rule and sales rising by 7 per week. How many orders below actual will the forecast be?',
    answer: 14,
    trap: 7,
    hint: 'Day 28 has the right weekday but is unpublished. Step back another week.',
    solution:
      'Day 21 is the freshest matching weekday. It is two weeks behind day 35, leaving a gap of 2 × 7 = 14 orders.',
  },
  pipelines: {
    question: 'How much of a monitoring alarm belongs to the model?',
    bridge:
      'Our support queue had 600 routine and 400 urgent tickets. We expected 130 errors but saw 160. Could a shift in the ticket mix explain the entire change since launch?',
    design:
      'At launch, urgent tickets were 20% of traffic. Routine and urgent error rates were 5% and 25%. Today they are 8% and 28%. Move the urgent share while holding each pair of rates fixed. Compare expected errors per 1,000 tickets under the old and new rates.',
    axis: 'Urgent traffic (%)',
    series: ['Launch rates', 'Current rates'],
    unit: 'errors per 1,000',
    code: `old = [0.05, 0.25]
now = [0.08, 0.28]
def count(urgent, rates):
    return (1000-urgent)*rates[0] + urgent*rates[1]

base = count(200, old)
def split(n):
    mix = count(n, old) - base
    within = count(n, now) - count(n, old)
    return mix, within

for share in range(0, 101, 10):
    mix, within = split(share*10)
    print(share, round(base+mix), round(base+mix+within))`,
    trace: [
      'At launch 800 × 0.05 + 200 × 0.25 = 90 errors. Keep the volume constant so counts are comparable.',
      'First reweight the old rates. Then switch rates at the new mix. Adding these two differences cancels the intermediate scenario.',
      'Each percentage point corresponds to ten tickets. At 40% urgent, the old rates predict 130 errors and current rates predict 160.',
    ],
    finding:
      'The increase of 70 splits into 40 from traffic composition and 30 from higher within-group error. The vertical gap stays constant because both groups deteriorated by the same three points. The graph alone cannot tell us why.',
    limit:
      'Raise just the urgent error rate. Repeat the decomposition in reverse order, changing rates first. The pieces can then differ even though the total agrees. Inspect raw requests and frozen model outputs to distinguish a feature bug from changes in the labels.',
    challenge:
      'At 1,000 tickets, urgency rises from 10% to 30%. Old rates are 4% routine and 24% urgent. Today there are 115 errors. How many errors above the old-rate prediction at today’s mix remain?',
    answer: 15,
    trap: 55,
    hint: 'That is the total change since launch. First let the urgent share rise while the rates stay fixed.',
    solution:
      'At current volume the old rates predict 700 × 0.04 + 300 × 0.24 = 100. The remaining excess is 15 errors.',
  },
  decisions: {
    question: 'When should a reminder team leave its budget unused?',
    bridge:
      'The reminder calculation used extra attendance to price an intervention. The next question is who should get it. High risk can mean a severe obstacle that a simple text cannot remove.',
    design:
      'Three groups of 100 have baseline attendance of 30%, 60% and 90%. A randomized pilot estimates gains of 1, 12 and 4 percentage points. A visit is worth $25. Compare texting the highest-risk group with choosing the most responsive group or sending nothing. Vary only the cost per text.',
    axis: 'Cost per text ($)',
    series: ['Highest risk', 'Best gain or abstain'],
    unit: 'net dollars',
    code: `groups = [(30, 1), (60, 12), (90, 4)]
def net(group, cost):
    baseline, extra = group
    return 25*extra - 100*cost

risk = min(groups, key=lambda g:g[0])
def choose(cost):
    return max([0] + [net(g,cost) for g in groups])

for cost in [0, 0.25, 0.5, 1, 2, 3, 4]:
    print(cost, net(risk,cost), choose(cost))`,
    trace: [
      'With 100 recipients each percentage point of lift gives one extra visit. Charge for every text, including texts to people who would attend anyway.',
      'Lower baseline attendance means higher risk. The alternative compares each net gain to the zero dollars earned by doing nothing.',
      'At $1 per message the first group returns $25 − $100. The second brings in $300 − $100. Both policies have the same capacity.',
    ],
    finding:
      'At $1 the two policies differ by $275. At $3 even the most responsive group only breaks even. Above that price, sending nothing wins. Sorting by likely absence would be enough only if the value of treatment tracked that risk.',
    limit:
      'Small randomized groups can exaggerate the largest observed gain. Reserve a fresh randomized comparison of the selected rule against the current policy. If the plausible range of incremental gain crosses zero, report that uncertainty before committing the full budget.',
    challenge:
      'Texting 200 people costs $1.50 each. Each extra visit is worth $25. What attendance lift in percentage points exactly breaks even?',
    answer: 6,
    trap: 12,
    hint: 'Twelve is the number of extra visits required. Convert it to a percentage of the 200 recipients.',
    solution:
      'Total cost is $300, so 12 extra visits pay for the campaign. A lift of 12/200 = 6 percentage points breaks even.',
  },
} satisfies Record<string, Investigation>
