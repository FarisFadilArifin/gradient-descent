import type { Investigation } from './investigation.ts'

export default {
  'neural-networks': {
    question: 'Can identical classifiers learn at different speeds?',
    bridge:
      'Return to the dent detector. Set the moisture weight to +1 and both readings to 0.5. The hidden input is 2 × 0.5 + 0.5 − 0.5 = 1. Two models agree on every package. Will they still agree after learning from one damaged box?',
    design:
      'Insert a positive gain a before the ReLU and set the outgoing weight b to 2/a. Keep the input calculation and the final bias fixed. Train only a and b with one gradient step of size 0.1. Compare the predicted damage probability on this box before and after the update.',
    axis: 'Hidden gain a',
    series: ['Before learning', 'After one step'],
    unit: '%',
    code: `from math import exp
x = 2 * 0.5 + 0.5 - 0.5
def predict(a, b):
    score = b * max(0, a * x) - 1
    return 1 / (1 + exp(-score))

def train(a, b):
    p = predict(a, b)
    # Target is 1. The gate is open on this box.
    slope = p - 1
    da = slope * b * x
    db = slope * a * x
    return a - 0.1 * da, b - 0.1 * db

for a in [0.25, 0.5, 1, 2, 4]:
    b = 2 / a
    before = predict(a, b)
    after = predict(*train(a, b))
    print(a, round(100 * before, 3), round(100 * after, 3))`,
    trace: [
      'For positive a, clipping ax at zero gives a times the clipped x. Multiplying by 2/a cancels the gain even for a closed gate.',
      'For a damaged box the loss is −ln p. Its slope against the score is p − 1. With b fixed at 8 and x = 1, increasing a by 0.01 raises the score by 0.08. This derivative assumes ax is positive. If you edit x so the gate closes, both parameter gradients must be zero.',
      'Compute both slopes at the old weights, then replace both together. Updating a before calculating the slope for b changes the experiment.',
    ],
    finding:
      'All start at 73.106%. Gain 1 reaches 75.693%, while gain 0.25 reaches 93.845%. A large b magnifies both the gradient into a and the effect of that update on the score. To first order the score increases by 0.1 × (1 − p) × (a² + b²).',
    limit:
      'A bigger jump on this box could damage calibration elsewhere. Train each scaling on identical batches and compare loss on untouched packages. If the ordering reverses, first-step speed is a poor selection rule.',
    challenge:
      'A second box has hidden input x = 3. Set a = 0.5 and b = 4. With the gate open, how much does the raw score rise if a alone increases by 0.1?',
    answer: 1.2,
    trap: 0.3,
    hint: 'You calculated the change inside the hidden unit. Which weight still multiplies it?',
    solution:
      'The hidden value rises by 3 × 0.1 = 0.3. The outgoing weight multiplies this by 4, so the score rises by 1.2. The probability change also depends on the starting score.',
    source: [
      'Dinh et al. · Sharp Minima Can Generalize For Deep Nets',
      'https://arxiv.org/abs/1703.04933',
    ],
  },
  activations: {
    question: 'Can two neurons with nonzero slopes still block a gradient?',
    bridge:
      'Reset the fan ceiling to 25°C. The controller subtracts the response above 25 from the response above 20. Both switches have a flat negative side. A leaky ReLU lets one tenth of a negative input through. Will replacing both switches make the fan sensitive to temperature everywhere?',
    design:
      'Keep the two thresholds and the five-degree span fixed. At each temperature estimate the change in fan command per additional degree. Use a tiny step in both directions to measure local slope. Skip exact corners where left and right slopes disagree.',
    axis: 'Temperature (°C)',
    series: ['ReLU slope', 'Leaky slope'],
    unit: 'per °C',
    code: `def command(t, leak):
    def bend(z):
        return max(z, leak * z)
    return (bend(t - 20) - bend(t - 25)) / 5

def slope(t, leak):
    step = 0.001
    high = command(t + step, leak)
    low = command(t - step, leak)
    return round((high - low) / (2 * step), 5)

for t in [16, 19, 21, 22, 24, 26, 29]:
    print(t, slope(t, 0), slope(t, 0.1))`,
    trace: [
      'At 19 degrees the leaky branches return −0.1 and −0.6. Their difference produces a command of 0.1 even below the first threshold.',
      'The two temperatures are 0.002 degrees apart. Divide the output difference by this full distance to estimate a derivative.',
      'Leak 0 recovers the original controller. Evaluate both functions at identical temperatures so crossing a threshold cannot explain a difference between them.',
    ],
    finding:
      'At 19°C both command slopes are zero. Each leaky branch is moving, but 0.1 − 0.1 cancels. At 22°C the leaky slope is (1 − 0.1) / 5 = 0.18, or 18 percentage points per degree, versus 20 originally. Above 25°C both positive slopes cancel too. A flat output can hide active internal paths.',
    limit:
      'The cancellation depends on equal branch weights. Multiply only the second branch by 0.8 and check the cool region again. A remaining zero slope there would contradict the explanation for the leaky controller.',
    challenge:
      'Use a leak of 0.2 in both branches and divide by 8 for thresholds 10 and 18. At 14 degrees, what is the command slope per degree?',
    answer: 0.1,
    trap: 0.125,
    hint: 'The second branch is below its threshold but still responds. Subtract its slope before dividing by the span.',
    solution:
      'The first slope is 1 and the second is 0.2. Their difference divided by 8 is 0.1 per degree. The fan also has a nonzero minimum command, which matters for real controls.',
  },
  backpropagation: {
    question: 'Can a perfectly correct zero gradient hide a large error?',
    bridge:
      'The calibration example used one weight on several observations. Now reuse one weight twice inside a single prediction. A recurrent network can reuse a weight hundreds of times, so forgetting even one path can change the proposed update.',
    design:
      'Feed 1 through two multiplications. The first gives w, the second multiplies it by w − 2. The target is zero. Compare a numerical derivative of half the squared prediction with a broken backward pass that treats the second factor as a constant.',
    axis: 'Shared weight w',
    series: ['Numerical check', 'Missing path'],
    unit: 'loss slope',
    code: `def predict(w):
    return w * (w - 2)
def loss(w):
    return predict(w)**2 / 2

def gradients(w):
    left = predict(w) * (w - 2)
    right = predict(w) * w
    h = 0.00001
    numeric = (loss(w + h) - loss(w - h)) / (2 * h)
    assert abs(left + right - numeric) < 1e-7
    return round(numeric, 5), left

for w in [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]:
    print(w, *gradients(w))`,
    trace: [
      'A product changes when either factor moves. At w = 1, the prediction is −1. The loss is 0.5, above the attainable minimum of zero.',
      'Move the shared number in both places for the numerical check. Changing just one occurrence would accidentally test the same bug as the incomplete backward pass.',
      'Check the whole sweep. At w = 0 and 2 even a broken implementation passes because the loss slope against the prediction is already zero.',
    ],
    finding:
      'At w = 1 the paths contribute +1 and −1. Their sum vanishes at a local maximum. Write the prediction as (w − 1)² − 1. Moving slightly either way brings it closer to zero. At 1.5 the true slope is −0.75 while the incomplete slope is +0.375. A small step against that broken gradient would climb uphill.',
    limit:
      'A derivative check validates the implemented loss. It cannot tell whether the target is correct. For a trained model, perturb several shared entries, freeze random masks and repeat at multiple step sizes before blaming a mismatch on a missing path.',
    challenge:
      'Change the prediction to w(w − 4) and keep the target zero and half-squared loss. At w = 3, what is the total derivative of loss with respect to w?',
    answer: -6,
    trap: 3,
    hint: 'You followed the first factor only. A change to w also changes the factor inside parentheses.',
    solution:
      'The prediction is −3. Its two slopes are −1 and 3. Multiply their sum by −3 to get −6. A small positive weight update should reduce loss.',
  },
  optimizers: {
    question: 'Why does reversing the same four examples move a weight the other way?',
    bridge:
      'The earlier optimizer chased one quadratic bowl. Now four examples each have their own preferred weight. Averaging all four gradients at w = 0 gives zero. Could an optimizer still leave that point after seeing each example once?',
    design:
      'Each target y contributes (w − y)² / 2. Start at zero. Take a gradient step after every example, then reverse the order and repeat at the same learning rate. The control accumulates gradients at one frozen weight and updates once.',
    axis: 'Learning rate',
    series: ['Positive first', 'Negative first'],
    unit: 'final weight',
    code: `targets = [1, 1, -1, -1]
def accumulated(w, rate):
    g = sum(w - y for y in targets) / len(targets)
    return w - rate * g

def sequential(order, rate):
    w = 0
    for y in order:
        w -= rate * (w - y)
    return round(w, 6)

for rate in [0, 0.1, 0.25, 0.5, 0.75, 1]:
    assert accumulated(0, rate) == 0
    print(rate, sequential(targets, rate),
          sequential(targets[::-1], rate))`,
    trace: [
      'One accumulated step uses four gradients evaluated at the same w. Two contribute −1 and two contribute +1. Their average cancels exactly.',
      'Rewrite each sequential step as (1 − rate) × w + rate × y. At rate 0.5, two positive examples move w from 0 to 0.5 to 0.75.',
      'Copy the list in reverse with [::-1]. Reinitialize the weight for each run so the comparison measures only example order.',
    ],
    finding:
      'At rate 0.5, the negative examples pull 0.75 to −0.125 and then −0.5625. Reverse the sequence and the result is +0.5625. Every later update halves each earlier contribution. At rate 1 only the final target survives.',
    limit:
      'To test accumulation in Adam, compare one full-batch step to one step after accumulating sample-weighted gradients. Match initial optimizer state, disable dropout and batch-dependent normalization, and clip once after accumulation. If they still differ beyond rounding, inspect the loss reduction and update counter.',
    challenge:
      'Start at w = 0. Use targets +2 then −2 with a learning rate of 0.25 and the same half-squared loss. What is w after two separate updates?',
    answer: -0.125,
    trap: 0,
    hint: 'The two targets balance at the initial weight. What weight does the second example actually see?',
    solution:
      'The first step gives 0.5. The second gradient is 0.5 − (−2) = 2.5, so w becomes 0.5 − 0.25 × 2.5 = −0.125.',
  },
  convolution: {
    question: 'Can a one-pixel shift erase a perfectly sharp edge?',
    bridge:
      'The fabric detector compared pixels two places apart. Try the shorter filter [−1, 1] to isolate a seam in one response. A camera moves the seam by one pixel between frames. Has the fabric changed, or has the detector sampled a different part of its response?',
    design:
      'Hold contrast at 4. Move the seam along a strip while keeping it away from either boundary. Take every second response starting at index zero. Compare the sum of retained responses with and without a short smoothing filter before subsampling.',
    axis: 'First bright pixel (index)',
    series: ['Stride two', 'Smooth then stride'],
    unit: 'response sum',
    code: `def edge(at):
    strip = [1 if i < at else 5 for i in range(16)]
    return [b - a for a, b in zip(strip, strip[1:])]

def smooth(values):
    padded = [0] + values + [0]
    return [(a + 2*b + c) / 4 for a, b, c in
            zip(padded, padded[1:], padded[2:])]

for at in range(3, 13):
    response = edge(at)
    assert sum(response) == 4
    print(at, sum(response[::2]), sum(smooth(response)[::2]))`,
    trace: [
      'If the first bright pixel is 3, the pair at indices 2 and 3 gives 5 − 1 = 4. Every other pair has equal values.',
      'Spread the isolated response into [1, 2, 1]. The coefficients add to one, preserving the full sum here. Padding keeps the index of the center aligned.',
      'The slice [::2] keeps only even indices. Smooth the dense response first. Once a stride has discarded the only nonzero entry, averaging the survivors cannot restore it.',
    ],
    finding:
      'Move the edge from pixel 3 to 4. The raw sum falls from 4 to 0. The smoothed sum stays at 2 because the sampler keeps either the center or both neighbors. This is a small example of reducing aliasing, where fine detail masquerades as a different pattern after subsampling.',
    limit:
      'Equal totals do not imply identical maps. Try two nearby seams of opposite sign and compare localization as well as total response. If they blur together, the gain in stability may cost the detail needed for segmentation.',
    challenge:
      'Use an edge from intensity 8 down to 2. The first dark pixel is index 6. What signed sum survives the same smoothing and even-index sampling?',
    answer: -3,
    trap: 0,
    hint: 'The raw response lands between retained indices. Smoothing has already sent part of it to both neighbors.',
    solution:
      'The response at index 5 is −6. Indices 4 and 6 each receive one quarter of it. The sampled sum is −1.5 − 1.5 = −3. Its sign tells you the edge direction.',
    source: [
      'Zhang · Making Convolutional Networks Shift-Invariant Again',
      'https://arxiv.org/abs/1904.11486',
    ],
  },
  'word-vectors': {
    question: 'Can every search result stay fixed while two word vectors drift apart?',
    bridge:
      'You ranked a general article [3, 4] and a specific article [2, 0] against a query. Now imagine upgrading a search engine that trains separate encoders for queries and documents. Two versions return the same scores. Can you safely replace just one encoder?',
    design:
      'Multiply the first query coordinate by a positive scale. In the new document index divide that coordinate by the same scale. Keep the second coordinates unchanged. For query [1, −0.5], track the general article’s dot product minus the specific article’s. Positive means the general article wins.',
    axis: 'Query scale',
    series: ['Rebuilt index', 'Old index'],
    unit: 'score gap',
    code: `query = (1, -0.5)
general, specific = (3, 4), (2, 0)
def dot(q, d):
    return sum(a*b for a, b in zip(q, d))

def gap(scale, rebuild):
    q = (query[0] * scale, query[1])
    def encode(d):
        return (d[0] / scale, d[1]) if rebuild else d
    return dot(q, encode(general)) - dot(q, encode(specific))

for scale in [0.5, 1, 1.5, 2, 2.5, 3, 4]:
    print(scale, round(gap(scale, True), 6), gap(scale, False))`,
    trace: [
      'The original query gives the general article 3 − 2 = 1 and the specific article 2. The gap starts at −1.',
      'The paired transformation cancels inside every dot product. At scale 2 the new query starts with 2 and the general article starts with 1.5. Their product is still 3.',
      'The old index never receives the inverse correction. Hold the query version fixed within each comparison to isolate the cost of stale document vectors.',
    ],
    finding:
      'The rebuilt index keeps the gap at −1. With the old index the gap is scale − 2, so the scores tie at 2 and reverse as soon as the scale exceeds 2. Even in the rebuilt index, the squared distance between articles falls from 1² + 4² = 17 at scale 1 to 0.5² + 4² = 16.25 at scale 2.',
    limit:
      'This argument relies on raw dot products. Normalize both vectors to length one and repeat. If the paired scores change, the different length corrections have broken the cancellation. Version the document index with its query encoder and scoring rule.',
    challenge:
      'A query [2, 1] is changed to [6, 1]. To preserve every dot product using the same compensation rule, what should the first coordinate of document [12, 5] become?',
    answer: 4,
    trap: 36,
    hint: 'Increasing both coordinates multiplies their product twice. Which transformation undoes the query scaling?',
    solution:
      'The query coordinate tripled. Divide 12 by 3 to obtain 4. Both versions give 24 + 5 = 29. Matching dimensions alone would never catch the stale version.',
  },
  recurrent: {
    question: 'Can the same recurrent weight make gradients grow and vanish?',
    bridge:
      'In the traffic counter, a pulse leaves a hidden state. A different question matters for learning. Would changing the pulse by a hair still change the final state? A model can remember that something happened while forgetting almost every detail of its size.',
    design:
      'Set the recurrent weight to 1.2. Compare a first reading of zero with a first reading of one, followed by silence. Measure sensitivity, the derivative of the last hidden value with respect to that first reading. Check the analytic answer by perturbing the reading.',
    axis: 'Quiet steps',
    series: ['Zero start', 'Unit pulse'],
    unit: 'sensitivity',
    code: `from math import tanh
def run(x, steps):
    state = tanh(x)
    slope = 1 - state**2
    for _ in range(steps):
        state = tanh(1.2 * state)
        slope *= 1.2 * (1 - state**2)
    return state, slope

def checked(x, steps):
    h = 1e-6
    change = run(x+h, steps)[0] - run(x-h, steps)[0]
    slope = run(x, steps)[1]
    assert abs(slope - change/(2*h)) < 1e-6
    return round(slope, 6)

for steps in range(9):
    print(steps, checked(0, steps), checked(1, steps))`,
    trace: [
      'The slope of tanh at an input is one minus its squared output. Multiply the current sensitivity by this factor and by 1.2 at every recurrent step.',
      'Change only the first reading in two copies of the same sequence. Divide the final difference by twice the perturbation to check the entire chain at once.',
      'Include step zero. Even before recurrence starts, the unit pulse has passed through a saturating function and retains only about 0.42 of the input slope.',
    ],
    finding:
      'After eight quiet steps the zero state stays exactly zero, but its sensitivity is 1.2⁸ ≈ 4.300. The unit pulse still leaves a state near 0.662, yet sensitivity has dropped to 0.012089. The curved part of tanh repeatedly cancels the gain from the weight.',
    limit:
      'These are local derivatives on two paths. Try finite pulses of different sizes. If a larger pulse grows less than the local prediction, it has moved into a flatter region. Gradient clipping caps a large gradient but cannot restore a tiny derivative.',
    challenge:
      'A recurrent update uses weight 2. At a step where the new hidden state is 0.8, what factor multiplies the incoming sensitivity?',
    answer: 0.72,
    trap: 2,
    hint: 'The weight describes the linear operation only. The output value lets you recover the local slope of tanh.',
    solution:
      'Multiply 2 by (1 − 0.8²) = 0.36 to get 0.72. Despite the large recurrent weight, this step attenuates perturbations.',
    source: [
      'Pascanu et al. · On the difficulty of training recurrent neural networks',
      'https://arxiv.org/abs/1211.5063',
    ],
  },
  lstm: {
    question: 'Can two forget gates average the same value but retain different memories?',
    bridge:
      'The forecast model multiplied an old event by the same retention fraction every day. Real forget gates change with the input. If a dashboard reports a mean gate value, how much does that tell you about an event from 100 steps ago?',
    design:
      'Begin with a cell value of one, disable all new writes and measure the remaining fraction after 100 steps. Compare a constant gate with a schedule containing one bad step. Adjust the other 99 steps so the two schedules have the same arithmetic mean.',
    axis: 'Weakest gate (%)',
    series: ['Constant gate', 'One weak step'],
    unit: '% retained',
    code: `from math import prod
steps = 100
steady = 0.5**(1 / steps)
baseline = [steady] * steps

def schedule(weak):
    other = (steps * steady - weak) / (steps - 1)
    assert 0 < other <= 1
    gates = [weak] + [other] * (steps - 1)
    assert abs(sum(gates) - sum(baseline)) < 1e-10
    return gates

for weak in [32, 40, 50, 60, 70, 80, 90, 99]:
    variable = schedule(weak / 100)
    print(weak, round(100 * prod(baseline), 5),
          round(100 * prod(variable), 5))`,
    trace: [
      'Set the gate f by solving f¹⁰⁰ = 0.5. The hundredth root is about 0.99309. A gate of 0.5 would halve the memory on every single step.',
      'Subtract the weak gate from the total gate budget and share the remainder equally. The assertion prevents a supposedly compensating gate from exceeding one.',
      'Multiplication follows the direct path through the cell. Use the cell itself for measurement. Applying the output gate and tanh would mix retention with visibility.',
    ],
    finding:
      'The constant schedule keeps 50%. A single 50% gate leaves only 41.31% after the other 99 steps. At a fixed sum, equal positive factors maximize the product. For two gates m − d and m + d, the product is m² − d². Unevenness has a cost.',
    limit:
      'This isolates direct retention. In a trained LSTM the gates depend on previous hidden values and the cell receives new writes. Move the weak step before versus after a new write. A difference reveals that the signal being retained changed along the way.',
    challenge:
      'A cell starts at 2. With no writes, it passes gates 0.5 then 0.9. What is its final cell value, before the output gate?',
    answer: 0.9,
    trap: 0.98,
    hint: 'Applying the average gate twice hides the unevenness. Use the actual order of multiplications.',
    solution:
      'The first gate leaves 1 and the second leaves 0.9. Replacing both by 0.7 would overestimate retention. To monitor the direct path, sum log gate values over the relevant window.',
  },
  'audio-convolution': {
    question: 'How can tomorrow’s noise trigger a detector today?',
    bridge:
      'The pulse detector only subtracts a sample from two ticks ago. Its filter never looks ahead. The audio team now rescales each recording so quiet microphones and loud microphones have comparable levels. Check whether an earlier prediction still depends only on the past.',
    design:
      'Fix samples 0 through 2 at [0, 0, 2]. Change only sample 3. Compute the response at time 2 after dividing by root mean square amplitude, the square root of average squared signal. Compare scaling by the whole recording with scaling by the prefix available at time 2.',
    axis: 'Future amplitude',
    series: ['Full recording', 'Prefix only'],
    unit: 'response',
    code: `from math import sqrt
def rms(samples):
    power = sum(x*x for x in samples) / len(samples)
    return sqrt(power) if power else 1

def response(samples, t, live):
    visible = samples[:t+1] if live else samples
    scale = rms(visible)
    return (samples[t] - samples[t-2]) / scale

for future in [0, 1, 2, 3, 4, 6, 8]:
    clip = [0, 0, 2, future]
    print(future, round(response(clip, 2, False), 5),
          round(response(clip, 2, True), 5))`,
    trace: [
      'Squaring counts positive and negative excursions equally. If every sample is zero, using scale one keeps a silent clip silent without dividing by zero.',
      'Both taps share the scale computed at prediction time. This models a system that rescales the current raw window immediately before filtering.',
      'Appending 0 gives a full-record scale of √(4/4) = 1. Appending 4 raises it to √(20/4) = √5. The two taps themselves never change.',
    ],
    finding:
      'The full-record response drops from 2 to 0.89443 as the future sample goes from 0 to 4. A trigger at 1 would switch off. The prefix response stays at √3 ≈ 1.73205. The leak enters through the denominator before the causal kernel runs.',
    limit:
      'Full-record scaling can be legitimate for classifying an already completed recording. For streaming, replay identical prefixes with many different endings and compare every earlier score. If differences persist with prefix scaling, inspect padding and later pooling windows.',
    challenge:
      'A four-sample clip is [0, 0, 3, 4]. Divide the difference at time 2 by full-record RMS. What response results?',
    answer: 1.2,
    trap: 0.6,
    hint: 'The square root of total energy is a length. RMS first divides the energy by the number of samples.',
    solution:
      'The scale is √((9 + 16) / 4) = 2.5. Divide the change of 3 by 2.5 to get 1.2. The 4 contributed despite occurring after the prediction.',
    source: [
      'van den Oord et al. · WaveNet and causal convolutions',
      'https://arxiv.org/abs/1609.03499',
    ],
  },
  autoencoders: {
    question: 'Can a perfect reconstruction be the least familiar observation?',
    bridge:
      'The two-sensor encoder stores their mean m and reconstructs [m, m]. A calibration team knows healthy pairs tend to sit near [10, 10]. One sensor fault creates disagreement. Another moves both readings together. Would one alarm catch both?',
    design:
      'Move the pair equally far in two directions. At distance setting d compare [10 + d, 10 + d] with [10 + d, 10 − d]. Both have mean squared distance d² from the healthy center. Measure how much of that distance survives as reconstruction error.',
    axis: 'Change per sensor',
    series: ['Move together', 'Move apart'],
    unit: 'squared error',
    code: `def encode(pair):
    return sum(pair) / 2
def decode(code):
    return [code, code]

def residual(pair):
    m = encode(pair)
    error = sum((x-y)**2 for x, y in zip(pair, decode(m))) / 2
    distance = sum((x-10)**2 for x in pair) / 2
    assert error + (m-10)**2 == distance
    return error

for d in [0, 1, 2, 3, 4, 5, 6]:
    coupled = [10+d, 10+d]
    opposite = [10+d, 10-d]
    print(d, residual(coupled), residual(opposite))`,
    trace: [
      'The decoder can generate any point on the diagonal. With no limit on m that line extends well beyond the healthy examples.',
      'Write each deviation from 10 as (x − m) + (m − 10). In the sum of squares the cross terms vanish because deviations from m add to zero.',
      'At d = 3 the equal readings are [13, 13] and the opposed readings are [13, 7]. Matching distance prevents one fault from simply being larger.',
    ],
    finding:
      'At d = 6 the two errors are 0 and 36. A common disagreement of one unit can thus score higher than a rare shift of six. The other 36 units of squared distance in the coupled case sit entirely in the code, invisible to reconstruction error.',
    limit:
      'Combine a reconstruction score with a measure of how unusual the code is among healthy examples. Calibrate each on separate healthy data. Compare detection at a fixed false-alarm rate. If simultaneous shifts are routine, a code alarm may only add false positives.',
    challenge:
      'For [16, 12], reconstruct both readings from their mean. What part of the mean squared distance from [10, 10] is invisible to reconstruction error, in squared units?',
    answer: 16,
    trap: 4,
    hint: 'You found the disagreement left after reconstruction. Which part traveled through the code intact?',
    solution:
      'The code is 14, so the shared shift contributes (14 − 10)² = 16. Residual error contributes 4. Together they recover the full distance of 20.',
  },
  variational: {
    question: 'Can equal KL penalties buy completely different amounts of information?',
    bridge:
      'The Gaussian encoder pays for moving its mean away from zero. Suppose a handwriting model pays the same price for every example. Does that mean its latent variable can distinguish the two digits we care about?',
    design:
      'Use equally likely labels −1 and +1. Both encoders return a Gaussian with standard deviation one. The first sets the mean to label × m. The second always sets it to +m. Predict the label from the sign of one sample and calculate expected accuracy exactly.',
    axis: 'Mean magnitude m',
    series: ['Label-dependent', 'Same for both'],
    unit: '% correct',
    code: `from statistics import NormalDist
def means(m, tied):
    return (m if tied else -m, m)
def kl(mu):
    return mu**2 / 2

def accuracy(pair):
    negative, positive = pair
    hit_neg = NormalDist(negative, 1).cdf(0)
    hit_pos = 1 - NormalDist(positive, 1).cdf(0)
    return round(100 * (hit_neg + hit_pos) / 2, 4)

for m in [0, 0.5, 1, 1.5, 2, 2.5, 3]:
    a, b = means(m, False), means(m, True)
    assert list(map(kl, a)) == list(map(kl, b))
    print(m, accuracy(a), accuracy(b))`,
    trace: [
      'With variance one the variance terms cancel in the earlier KL formula. Squaring the mean erases its sign, so both encoders pay m² / 2 per example.',
      'The cumulative distribution function gives the chance of landing below zero. That is a correct guess for the negative label. Use the complementary probability for the positive label.',
      'Check the cost for each label separately. This rules out one encoder spending its entire budget on the easier digit.',
    ],
    finding:
      'At m = 1 both pay 0.5 in natural-log units. Accuracy is 84.1345% versus 50%. The second encoder spends its budget moving both distributions together. Its sample has the same distribution for either label, so even a more flexible decoder cannot recover the missing distinction.',
    limit:
      'A failed sign test alone cannot establish independence in a trained model. A label could change variance instead of mean. Compare a classifier using absolute values on unseen samples against shuffled labels. Success would refute a claim that the representation contains no label information.',
    challenge:
      'Two labels are equally likely. Their encoders both return a Gaussian of mean 2 and standard deviation 1. What is the best possible classification accuracy in percent using only the sample?',
    answer: 50,
    trap: 100,
    hint: 'A sample far from the prior center can still be equally likely under both labels.',
    solution:
      'Both likelihoods are identical, so observing the sample leaves the original 50/50 odds unchanged. The KL cost of 2 for each label says nothing about which label generated the sample.',
  },
  diffusion: {
    question: 'What if the denoiser predicts a rotated coordinate instead of noise?',
    bridge:
      'Recovering a clean pixel from predicted noise required division by the remaining signal a. That becomes fragile near zero. Keep the noisy pixel xₜ = ax₀ + bε but ask the network for the complementary coordinate v = aε − bx₀. This target is called velocity.',
    design:
      'Set a² + b² = 1. Fix the clean pixel at 0.7 and noise at 0.4. Give each prediction the same additive error of 0.05 in its own target units. Compare the resulting absolute errors in clean-pixel units as the signal fades.',
    axis: 'Signal coefficient a',
    series: ['Predict noise', 'Predict velocity'],
    unit: 'absolute error',
    code: `from math import sqrt
clean, noise = 0.7, 0.4
def rotate(a, b):
    return a*clean + b*noise, a*noise - b*clean

def recover(a, error):
    b = sqrt(1 - a*a)
    noisy, v = rotate(a, b)
    by_noise = (noisy - b*(noise + error)) / a
    by_velocity = a*noisy - b*(v + error)
    return abs(by_noise - clean), abs(by_velocity - clean)

for a in [0.1, 0.2, 0.4, 0.6, 0.8, 0.9]:
    assert max(recover(a, 0)) < 1e-12
    first, second = recover(a, 0.05)
    print(a, round(first, 6), round(second, 6))`,
    trace: [
      'The two coefficient pairs [a, b] and [−b, a] have length one and dot product zero. Together they rotate the clean and noise coordinates without stretching them.',
      'Expand a times the noisy pixel minus b times velocity. The noise terms cancel, leaving (a² + b²)x₀ = x₀. This inverse needs no division.',
      'First confirm that both inverses recover the clean value with perfect predictions. Only then inject an error and compare the damage.',
    ],
    finding:
      'At a = 0.1 the errors are 0.497494 and 0.049749. The noise error is multiplied by b/a while velocity error is multiplied by b, giving a tenfold difference. This measures sensitivity of the inverse calculation.',
    limit:
      'The targets may differ in learnability. Train equally sized models on the same noisy examples and report clean error by noise level. A velocity predictor with more than ten times the target error at a = 0.1 would lose the apparent advantage there. As a wiring check, feed each exact target through its own inverse before scoring the models.',
    challenge:
      'At a = 0.6 and b = 0.8 the velocity estimate is 0.09 too high. What is the absolute clean-pixel error?',
    answer: 0.072,
    trap: 0.12,
    hint: 'The division by a belongs to noise prediction. Inspect the coefficient multiplying v in the other inverse.',
    solution:
      'The estimate shifts by −0.8 × 0.09 = −0.072, giving absolute error 0.072. Evaluate both predictors in the same clean units before comparing.',
    source: [
      'Salimans and Ho · Progressive Distillation, appendix D',
      'https://arxiv.org/pdf/2202.00512#page=14',
    ],
  },
  'graph-networks': {
    question: 'Can adding a road erase a delay signal faster?',
    bridge:
      'On the route map, more rounds let a delay reach more stops. A dispatcher also needs to know which end of the route is delayed. A shortcut may help the first task and hurt the second.',
    design:
      'Start with delays [12, 0, 0]. Each stop keeps half its old delay and takes half the mean of its neighbors. Compare the line with a triangle formed by connecting the two endpoints. Track the absolute difference between the endpoints after every round.',
    axis: 'Message rounds',
    series: ['Line', 'Triangle'],
    unit: 'minutes apart',
    code: `line = [[1], [0, 2], [1]]
triangle = [[1, 2], [0, 2], [0, 1]]
def update(old, near):
    return sum(old[j] for j in near) / len(near)

def gap(graph, steps):
    h = [12, 0, 0]
    for _ in range(steps):
        h = [(h[i] + update(h, near)) / 2
             for i, near in enumerate(graph)]
    return round(abs(h[0] - h[2]), 6)

for steps in range(7):
    print(steps, gap(line, steps), gap(triangle, steps))`,
    trace: [
      'List neighbors explicitly. On the line both endpoints receive the same message from stop 1. On the triangle each endpoint also hears from the opposite end.',
      'Build the whole new list from the old one. Updating stops in place would let a later stop use a message from the next round.',
      'At round zero both gaps are 12. The line changes to [6, 3, 0] after one round. The triangle gives [6, 3, 3].',
    ],
    finding:
      'The line gap halves every round. In the triangle the middle contribution cancels when subtracting endpoints, and the opposite endpoint contributes a quarter of the old gap with reversed sign. Only a quarter remains. By round three the gaps are 1.5 and 0.1875. Repeated mixing can wash out useful distinctions.',
    limit:
      'A learned model can preserve earlier features. Add a direct copy of each original delay to the final representation and test delayed-stop classification. If performance still falls despite separable inputs, investigate the classifier or supervision before blaming mixing alone.',
    challenge:
      'On the same triangle, two endpoints begin 16 minutes apart. Keep half the current value and take half the neighbor mean for two rounds. How many minutes apart are they now?',
    answer: 1,
    trap: 4,
    hint: 'Halving would work if the endpoints heard identical messages. On this graph each also hears the other endpoint.',
    solution:
      'The gap multiplier is 1/2 − 1/4 = 1/4. Two rounds give 16 × 1/4 × 1/4 = 1. A fast connection can reduce local contrast.',
  },
  contrastive: {
    question: 'How can a better product match make the training loss worse?',
    bridge:
      'The product search example had eight rivals below the correct photo. Now a second seller lists the same product. Its image is treated as a negative even though a shopper would accept it. This is a false negative.',
    design:
      'Keep nine candidates and temperature 0.2. Score the designated positive at 0.8 and ordinary distractors at 0.4. Replace distractors with duplicates scoring 0.8. Compare the loss of demanding one particular listing with the loss of accepting any listing of the product.',
    axis: 'Duplicate listings',
    series: ['One ID accepted', 'Any match accepted'],
    unit: 'loss',
    code: `from math import exp, log
def candidates(copies):
    return [0.8] * (1 + copies) + [0.4] * (8 - copies)

def losses(copies):
    scores = candidates(copies)
    mass = [exp((s - max(scores)) / 0.2) for s in scores]
    total = sum(mass)
    one = mass[0] / total
    any_match = sum(mass[:1+copies]) / total
    return -log(one), -log(any_match)

for copies in range(9):
    single, group = losses(copies)
    print(copies, round(single, 5), round(group, 5))`,
    trace: [
      'The denominator always has nine terms, but its value changes. Each duplicate replaces a low-scoring distractor and increases the number of valid answers by one.',
      'Subtracting the maximum rescales all masses equally. A duplicate contributes 1 and a distractor contributes exp(−2) ≈ 0.1353. Add valid masses before taking the logarithm to score the event that any match wins.',
      'Start with no duplicates, when both objectives agree. End with nine identical scores, where a correct product is certain but a particular listing is hard to identify.',
    ],
    finding:
      'With one duplicate the single-ID loss rises from 0.73366 to 1.08091. Accepting either match cuts 1.08091 by ln 2 to about 0.388. With eight duplicates the single-ID loss reaches ln 9 ≈ 2.197 while product loss reaches zero. The labels decide whether identical embeddings count as failures.',
    limit:
      'Accepting any match can reward concentrating on just one valid photo. Train with verified product IDs and evaluate on unseen products. Report both exact-listing and product retrieval. If both degrade after removing false negatives, investigate weaker distractors or incorrect group labels.',
    challenge:
      'Three equally scored copies of the correct product compete with one equally scored wrong item. What percentage of the softmax probability belongs to the correct product?',
    answer: 75,
    trap: 25,
    hint: 'One listing gets that fraction. How many different listings satisfy the shopper?',
    solution:
      'All four scores carry equal mass. The three acceptable copies together receive 3/4 = 75%. A single-ID metric would miss two of those successes.',
    source: ['Chuang et al. · Debiased Contrastive Learning', 'https://arxiv.org/abs/2007.00224'],
  },
  'policy-gradient': {
    question: 'Why can an accurate reward forecast be a noisy baseline?',
    bridge:
      'The robot earns four for the short route and two for the long one. With equally likely routes, subtracting three made both gradient samples agree. If the robot now takes the short route 90% of the time, should you subtract the expected reward of 3.8?',
    design:
      'Vary the probability p of taking the short route. Compare the expected reward baseline with one that reverses the probability weights. Both are fixed before the action is drawn. Enumerate both outcomes to measure the exact variance of the gradient with respect to the short-route logit.',
    axis: 'Short-route probability (%)',
    series: ['Mean reward', 'Reversed weights'],
    unit: 'gradient variance',
    code: `def samples(p, base):
    short = (4 - base) * (1 - p)
    long = (2 - base) * (-p)
    return short, long

def variance(p, base):
    a, b = samples(p, base)
    mean = p*a + (1-p)*b
    assert abs(mean - 2*p*(1-p)) < 1e-12
    return p*(a-mean)**2 + (1-p)*(b-mean)**2

for percent in range(10, 100, 10):
    p = percent / 100
    usual = 4*p + 2*(1-p)
    reverse = 4*(1-p) + 2*p
    print(percent, round(variance(p, usual), 6),
          round(variance(p, reverse), 6))`,
    trace: [
      'For p = 0.9 the two log-probability slopes are +0.1 and −0.9. The rare action multiplies a reward error by a much larger magnitude.',
      'Weight squared deviations by how often each action occurs. The assertion checks that the expected gradient stays at 2p(1 − p). In an autodiff implementation, detach the baseline inside the policy loss. Differentiating through it would introduce an extra term.',
      'Solve (4 − b)(1 − p) = (2 − b)(−p) for b. The answer is 4(1 − p) + 2p. Making both outcomes identical leaves zero variance.',
    ],
    finding:
      'At 90%, subtracting 3.8 gives samples 0.02 and 1.62, with variance 0.2304. Subtracting 2.2 gives 0.18 every time. The rare action carries a larger slope, so a baseline chosen to stabilize the gradient gives its reward more weight.',
    limit:
      'This exact cancellation uses two deterministic rewards and one scalar logit. Add independent reward noise and rerun. Residual variance is expected. As a failure test, subtract the selected action’s actual reward. Every sample becomes zero and the mean assertion fails.',
    challenge:
      'Change the rewards to 8 for short and 3 for long. Short has probability 0.8. What action-independent baseline makes the two logit-gradient samples equal?',
    answer: 4,
    trap: 7,
    hint: 'That is the expected reward. The rare long action has the larger log-probability slope in magnitude.',
    solution:
      'Reverse the weights to obtain 8 × 0.2 + 3 × 0.8 = 4. Both (8 − 4) × 0.2 and (3 − 4) × (−0.8) give 0.8. The mean gradient is preserved.',
  },
} satisfies Record<string, Investigation>
