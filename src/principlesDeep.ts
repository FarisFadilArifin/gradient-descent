import { decoderExample } from './decoderCode.ts'

export default {
  'neural-networks': {
    goals: ['Trace two inputs through a hidden unit', 'Distinguish a score from a probability'],
    origin: 'What can a number tell a classifier?',
    foundations: [
      'A classifier makes a choice among categories. Start with two buckets of labeled examples and a ruler. If every object in one bucket is longer than every object in the other, a single mark on the ruler separates them. Real objects overlap. We need a way to weigh several clues together.',
      'Give each clue its own ruler. Multiplying a reading by a weight converts it into points toward a shared score. Negative weights let a clue count against the prediction. A bias supplies the starting score before any clues arrive. Units matter. Change a length from meters to centimeters and its weight must shrink a hundredfold to preserve its contribution.',
      'A layer runs several such scoring rules in parallel. After a transformation called an activation, each result becomes a feature for the next layer. A hidden layer earns its name because training examples usually tell us the desired final answer while leaving those intermediate features unspecified.',
    ],
    derivation: 'From evidence to odds',
    formula: 'h = max(0, w₁x₁ + w₂x₂ + b)     p = 1 / (1 + exp(−z))',
    reasoning: [
      'Let x₁ and x₂ be two readings, w₁ and w₂ their weights and b the bias. With readings 0.8 and 0.5, weights 2 and −1 and bias −0.5, the sum is 0.6. Taking the larger of zero and that sum gives the hidden activation h. A second rule can combine hidden activations into a final score z.',
      'Suppose we want each additional point of z to multiply the odds by the same factor. Exponentiation does exactly that. With odds exp(z) to one, the positive share is exp(z) divided by exp(z) + 1. Dividing top and bottom by exp(z) gives the sigmoid formula above. Zero gives even odds. Verify predicted probabilities against actual frequencies on fresh examples before trusting them.',
    ],
    application: 'Score a package for manual inspection',
    setup:
      'A sorter reads dents and moisture for each parcel. The loop unpacks each pair into those readings, and max keeps the larger of zero and the weighted sum. Try (0.1, 0.8) and predict whether its probability passes 0.7.',
    code: `from math import exp
for dents, moisture in [(0.1, 0.2), (0.8, 0.2)]:
    damage = max(0, 2 * dents + moisture - 0.5)
    score = 2 * damage - 1
    print(round(damage, 2), round(1 / (1 + exp(-score)), 3))`,
    output: '0 0.269\n1.3 0.832',
    interpretation:
      'These hand-picked weights make a small dent harmless until the combined evidence crosses a threshold. A review cutoff of 0.7 sends only the second package to an inspector. In a trained sorter, use labeled examples to learn the weights and separate validation data to choose the cutoff.',
    exercise:
      'For moisture 0.2, how large must the dent reading be to give at least even odds of damage?',
    solution:
      'Even odds require a final score of at least zero, so damage must reach 0.5. Solve 2 × dents + 0.2 − 0.5 ≥ 0.5. The smallest dent reading is 0.4.',
  },
  activations: {
    goals: ['Construct a bounded response from two ReLUs', 'Identify where gradients can flow'],
    origin: 'Why stacking straight lines fails',
    foundations: [
      'Imagine a thermostat that should heat a room only below a comfortable temperature. A straight-line rule spends the same amount of extra energy for every degree the room cools, even when it is already warm. We want the response to change character at a particular temperature.',
      'Try two successive scoring rules. The first converts x to ax + b. The second multiplies that result by c and adds d. Expanding gives (ca)x + (cb + d), still one straight line. With many inputs, a sum of weighted sums still reduces to a weighted sum plus an offset.',
      'An activation changes the shape between those stages. A rectified linear unit keeps one side of a line and flattens the other. Each neuron can place its bend in a different location using its bias. The next layer combines the resulting pieces.',
    ],
    derivation: 'Two switches make a ramp with a ceiling',
    formula: 'r(x) = max(0, x)     y = r(x − 2) − r(x − 5)',
    reasoning: [
      'Read x as a demand signal and r as a ReLU. Below 2 both terms are zero. At 4 the first contributes 2 while the second remains zero. Above 5 both terms grow at one point per unit of x. Subtracting cancels their growth, leaving a constant 3. Two simple bends make a bounded response.',
      'A derivative measures how much the output moves per tiny change in the input. The three regions have slopes 0, 1 and 0. Exactly at a corner the two neighboring slopes disagree, so software chooses a convention for the backward pass. A leaky ReLU gives negative inputs a small slope, allowing a training signal even on the quiet side.',
    ],
    application: 'Cap a fan controller',
    setup:
      'A fan accepts a speed from zero to one. Each call to relu returns the positive part of its input, and dividing by 5 converts the difference into a speed fraction. Add 27 degrees and predict whether the fan speeds up again.',
    code: `def relu(x):
    return max(0, x)

for temp in [18, 22, 25, 30]:
    speed = (relu(temp - 20) - relu(temp - 25)) / 5
    print(temp, speed)`,
    output: '18 0.0\n22 0.4\n25 1.0\n30 1.0',
    interpretation:
      'The first unit turns on above 20 degrees. The second removes further increases above 25. Dividing by the five-degree interval gives a speed fraction. Probing both sides of each corner checks that the controller stays within its intended range.',
    exercise:
      'Move the upper corner to 28 degrees while keeping the lower one at 20. What output should 24 degrees produce?',
    solution:
      'Subtract the ReLU starting at 28 and divide by 8, the new width. At 24 the two units output 4 and 0. Their difference gives a speed fraction of 4 ÷ 8 = 0.5.',
  },
  backpropagation: {
    goals: [
      'Derive a gradient from local sensitivities',
      'Check a shared parameter by finite differences',
    ],
    origin: 'How much blame belongs to each weight?',
    foundations: [
      'Training needs a way to compare two versions of a model. A loss turns the gap between a prediction and its target into one number. For a numerical target, squaring the gap penalizes misses in either direction. Multiplying by one half simplifies the derivative without changing which prediction wins.',
      'Imagine nudging every weight separately and rerunning a large model each time. One million weights would require roughly one million extra predictions to estimate a single gradient, the list of slopes for all weights. Backpropagation reuses the calculations that connect each weight to the loss.',
      'During the forward pass we save intermediate quantities. During the backward pass we begin with the fact that the loss changes one for one with itself. Each operation passes sensitivity to its inputs. Multiplication by three triples the arriving sensitivity. Addition sends it to both inputs.',
    ],
    derivation: 'Multiply along a path, add across paths',
    formula: 'ŷ = wx     L = (ŷ − y)² / 2     ∂L/∂w = (ŷ − y)x',
    reasoning: [
      'Call the error e = ŷ − y, with y fixed. If the prediction increases by a small amount h, the loss changes by ((e + h)² − e²) / 2. Expanding gives eh + h²/2. Divide by h and let h shrink. The remaining slope is e.',
      'Changing the weight w by a small amount changes the prediction by x times that amount. The chain rule multiplies those two effects. If the same weight also affects a second prediction, both loss changes count. A sum of losses adds their gradients. A mean divides that sum by the number of examples.',
    ],
    application: 'Audit a shared calibration factor',
    setup:
      'Two calibration readings share a single weight. The expression inside sum computes one contribution per reading, while the check compares losses a tiny distance to either side. Try w = 2 and predict the sign of the gradient.',
    code: `samples = [(2, 4), (1, 5)]
def loss(w):
    return sum((w*x-y)**2 / 2 for x, y in samples)

w, h = 3, 1e-5
gradient = sum((w*x-y)*x for x, y in samples)
check = (loss(w+h) - loss(w-h)) / (2*h)
print(gradient, round(check, 5))
print(loss(w), round(loss(w - 0.1*gradient), 2))`,
    output: '2 2.0\n4.0 3.7',
    interpretation:
      'The first calibration pair contributes +4, the second −2. Their sum agrees with a numerical slope computed from two nearby evaluations. A small step against the gradient lowers total loss even though the second reading gets worse.',
    exercise:
      'Use the mean of these two losses instead. What gradient and learning rate give the same update?',
    solution:
      'The mean halves the gradient to 1. Double the learning rate to 0.2 so the weight still falls from 3 to 2.8. Check the loss reduction convention when reproducing training results.',
  },
  optimizers: {
    goals: ['Find a stable learning rate on a quadratic', 'Explain how update history affects a step'],
    origin: 'How far should a weight move?',
    foundations: [
      'The slope at your current position tells you which direction goes uphill. To descend, move the other way. An optimizer converts that local information into a proposed change to each parameter. The simplest rule multiplies the gradient by a positive learning rate and subtracts the result.',
      'A full training set can be expensive to process at every step. Stochastic gradient descent estimates the slope from a smaller collection called a minibatch. If examples are sampled uniformly, the average minibatch gradient estimates the full mean gradient. Its value can still swing widely between batches.',
      'Update rules differ in what they remember. Momentum smooths the direction over time. Adam also tracks squared gradients separately for each parameter. Dividing by a typical gradient magnitude can give small but consistent gradients a larger relative voice.',
    ],
    derivation: 'A step that jumps across the minimum',
    formula: 'L(w) = kw² / 2     wₙ₊₁ = (1 − ηk)wₙ',
    reasoning: [
      'Take a bowl centered at zero. The positive number k controls how steeply the sides rise. Its slope at weight w is kw. Subtracting learning rate η times this slope leaves (1 − ηk)w. Every step therefore multiplies the distance to the minimum by the absolute value of one number.',
      'With k = 4 and η = 0.1, the multiplier is 0.6. With η = 0.4 it becomes −0.6. The second path crosses zero every step but shrinks just as quickly. At η = 0.5 the weight flips sign forever. Convergence here requires 0 < ηk < 2. Momentum or changing curvature alters that calculation.',
    ],
    application: 'Inspect the first few updates',
    setup:
      'Test a training step on a weight that should settle at zero. The -= operator subtracts the whole expression on its right from the current weight. Add a rate of 0.5 and sketch the first three weights before running.',
    code: `for rate in [0.1, 0.4, 0.6]:
    w = 1
    path = []
    for _ in range(3):
        w -= rate * 4 * w
        path.append(round(w, 3))
    print(rate, path)`,
    output: '0.1 [0.6, 0.36, 0.216]\n0.4 [-0.6, 0.36, -0.216]\n0.6 [-1.4, 1.96, -2.744]',
    interpretation:
      'Track the weight alongside the loss. The first two runs have identical losses at every step, yet only one oscillates. The third run grows in magnitude. If that pattern appears early in training, rerun the same batches at a lower rate before changing the architecture.',
    exercise:
      'One coordinate has curvature 2 and another has curvature 20. What happens with a common learning rate of 0.15?',
    solution:
      'The first multiplier is 0.7 and the second is −2. The steep coordinate doubles in magnitude on every step. Both shrink when the common rate lies strictly between zero and 0.1.',
  },
  convolution: {
    goals: ['Derive a filter response from its weights', 'Predict output size and the effect of stride'],
    origin: 'Why reuse the same nine numbers?',
    foundations: [
      'A grayscale image is a grid of brightness readings. A single reading of 0.8 tells us a pixel is bright. It says little about whether that pixel belongs to a boundary. For that we need a comparison with nearby pixels. A small neighborhood gives us a unit of evidence we can inspect.',
      'One way to score a neighborhood is to multiply each brightness by a number in a matching grid and add the products. That grid of weights is a kernel. Positive entries reward brightness at their locations. Negative entries subtract it. A kernel whose entries sum to zero cancels any constant background.',
      'Imagine assigning a different kernel to every location. An edge seen in one corner would teach the other corner nothing. Sharing the weights lets training examples from many locations contribute to the same detector. Deep learning libraries generally slide the kernel as written, an operation mathematicians call cross-correlation. Mathematical convolution flips the kernel first, which would reverse the sign of this edge detector.',
    ],
    derivation: 'Count the places where a filter fits',
    formula: 'Output width = floor((W + 2P − K) / S) + 1',
    reasoning: [
      'Place a three-pixel window on a row of seven pixels. Its left edge can start at positions 0, 1, 2, 3 or 4. Moving two pixels per step, called stride 2, visits only 0, 2 and 4. Count the initial placement as well as the moves.',
      'For width W, padding P adds P positions at each end. Subtract kernel width K to get the distance the window can travel. Divide by stride S and round down to count complete moves. The same calculation applies vertically. With dilation, replace K by the span of the spaced samples.',
      'In a standard dense convolution, each filter sees every input channel. A 3 × 3 filter on a three-channel color image uses 27 weights and usually one bias. Eight such filters need 224 parameters whether the image is 32 or 320 pixels wide. The larger image still costs more computation because the filters visit more locations.',
    ],
    application: 'Find the seam in a strip of fabric',
    setup:
      'A scanner slides a three-pixel window along a fabric sample. The slice takes three readings starting at i, and zip pairs them with the filter weights. Change the first 5 to 1 to move the seam one pixel right and predict which scores move.',
    code: `strip = [1, 1, 1, 5, 5, 5, 5]
kernel = [-1, 0, 1]
for stride in [1, 2]:
    scores = []
    for i in range(0, len(strip)-2, stride):
        patch = strip[i:i+3]
        scores.append(sum(a*b for a, b in zip(patch, kernel)))
    print(stride, scores)`,
    output: '1 [0, 4, 4, 0, 0]\n2 [0, 4, 0]',
    interpretation:
      'Two overlapping windows straddle the same seam. The larger stride keeps one response and discards the other. If you need a precise location, retain the fine grid. A one-pixel shift of the input moves a stride-one response by one pixel away from borders. A coarser grid can change the response itself.',
    exercise:
      'A 5 × 5 image contains only ones. Apply the three-row edge detector with one pixel of zero padding and stride one. What happens along the middle row?',
    solution:
      'The output remains 5 × 5. At the left border the filter sees zeros on its left and ones on its right, giving +3. At the right border it gives −3. The middle entries vanish. Replicating the edge pixels would remove both artificial edges.',
  },
  'word-vectors': {
    goals: ['Compare dot product and cosine rankings', 'Explain how a training pair moves an embedding'],
    origin: 'Why a vocabulary index loses meaning',
    foundations: [
      'Give every word in a dictionary a number. Word 101 may happen to follow word 100 alphabetically, but subtracting those numbers tells us little about meaning. A safer starting representation gives each word its own switch. Exactly one switch is on. Multiplying two such lists entry by entry and summing gives zero for any two distinct words.',
      'Instead, keep a table with one row per vocabulary item and a small set of adjustable numbers per row. Looking up a word returns its row, called an embedding. Two words can now share part of a direction even when their spellings have nothing in common.',
      'Where does the geometry come from? Suppose a search phrase should match one book among several. Training raises the score of the matching pair relative to the alternatives. Books that need to match similar phrases may gradually acquire similar directions. What counts as a good neighbor depends on the pairs we reward.',
    ],
    derivation: 'Separate the angle from the length',
    formula: 'cosine(q, d) = (q · d) / (‖q‖ × ‖d‖)',
    reasoning: [
      'A dot product q · d sums the products of matching coordinates in a query q and document d. Doubling every document coordinate doubles the score even though the direction is unchanged. The length ‖d‖ is the square root of the sum of squared coordinates. Dividing each nonzero vector by its length removes this size effect.',
      'For a unit query [1, 0], the document [3, 4] scores 3 by dot product but 3/5 by cosine. The document [2, 0] scores 2 and 1 respectively. The metric reverses their order. Normalizing at search time can change a ranking that a model trained with raw dot products learned deliberately.',
    ],
    application: 'Compare two support articles',
    setup:
      'A help center ranks two articles against a query. The star in hypot(*doc) passes the two coordinates as separate arguments to compute length. Double both coordinates of the specific article and predict which ranking changes.',
    code: `from math import hypot
query = (1, 0)
for name, doc in [("general", (3, 4)), ("specific", (2, 0))]:
    dot = sum(a*b for a, b in zip(query, doc))
    cosine = dot / (hypot(*query) * hypot(*doc))
    print(name, dot, cosine)`,
    output: 'general 3 0.6\nspecific 2 1.0',
    interpretation:
      'Here one coordinate tracks the requested topic while the other reflects unrelated content. A broad article gets a larger raw score. Measure which metric places useful answers first on real queries. Handle empty or zero vectors separately because their direction is undefined.',
    exercise:
      'Keep the query fixed and increase a matching document by 0.1 times the query. How much does its dot product grow?',
    solution:
      'The change is q · (0.1q) = 0.1‖q‖². A unit query gains 0.1. A query of length two gains 0.4. This is why training steps that look identical in coordinates can have different effects on scores.',
  },
  recurrent: {
    goals: ['Unroll a recurrent update across time', 'Identify where a distant signal fades'],
    origin: 'What does the past need to leave behind?',
    foundations: [
      'Two lists of sales can contain the same numbers in different orders. A sum erases the distinction between a crowd arriving now and a crowd that left yesterday. Keeping every observation would preserve the order, but the list would grow with every hour.',
      'A recurrent model keeps a fixed-size summary. At each tick, an update rule reads the new input and the previous summary and writes a replacement. The same rule runs at every tick. That reuse lets a model process sequences of different lengths with the same number of trainable weights.',
      'For training, draw a separate copy of the update for each time step and connect them in order. This is called unrolling. The copies share their parameters. An error at the end can therefore affect earlier updates, and the contributions to each shared weight add together.',
    ],
    derivation: 'What a small change leaves three steps later',
    formula: 'hₜ = tanh(a hₜ₋₁ + xₜ)     ∂hₜ/∂hₜ₋₁ = a(1 − hₜ²)',
    reasoning: [
      'Let xₜ be the current reading, hₜ the new state and a the recurrent weight. Before the tanh transformation a change in old state is multiplied by a. The slope of tanh at its input is one minus the square of its output. Multiplying these slopes gives the local sensitivity.',
      'Near zero the tanh slope is close to one. With a = 0.8, a small disturbance keeps roughly 0.8³ = 0.512 of its size after three quiet steps. At a state of 0.95 the local factor drops to 0.8 × (1 − 0.95²) = 0.078. A bounded state can hide severe gradient loss.',
    ],
    application: 'Measure the memory of a traffic counter',
    setup:
      'A traffic counter records arrivals over four intervals. Each inner loop replaces the state with a new value, and the outer loop resets it for each history. Add [0, 1, 0, 0] and predict where its final state will fall between the others.',
    code: `from math import tanh
for readings in [[1, 0, 0, 0], [0, 0, 0, 1]]:
    state = 0
    for count in readings:
        state = tanh(0.8 * state + count)
    print(round(state, 3))`,
    output: '0.316\n0.762',
    interpretation:
      'Both windows contain one arrival, yet the more recent arrival produces a larger state. If predicting congestion requires an event from ten intervals ago, repeat this experiment at that delay. Compare the surviving signal with the variation caused by ordinary measurement noise.',
    exercise:
      'Stay near zero and choose a = 1.2. What happens to a tiny sensitivity after five steps? Does the hidden state grow without bound?',
    solution:
      'The linear approximation gives 1.2⁵ ≈ 2.49 times the original sensitivity. Tanh still confines the state between −1 and 1. Once the state moves near an extreme, the shrinking tanh slope can reverse the growth.',
  },
  lstm: {
    goals: ['Compute a memory update and its visible output', 'Estimate retention over a long delay'],
    origin: 'A memory with three independent controls',
    foundations: [
      'Keeping a running total is easy when each observation matters equally. A useful memory needs more flexibility. An announcement can replace an old plan, a quiet day can leave it intact, and a question can require reading it without changing what is stored.',
      'An LSTM carries a cell state, the stored numbers, and a hidden state, the numbers exposed to the next computation. For each stored number the model calculates three multipliers from the current input and previous hidden state. A sigmoid turns each multiplier into a fraction between zero and one.',
      'The forget gate scales what survives. The input gate controls how much of a proposed update enters. These fractions are independent, so a cell can retain old evidence and accumulate new evidence simultaneously. The output gate controls how much of the transformed cell is shown.',
    ],
    derivation: 'How small leaks accumulate',
    formula: 'cₜ = fₜcₜ₋₁ + iₜgₜ     hₜ = oₜ tanh(cₜ)',
    reasoning: [
      'Here c is stored memory, h is exposed output, g is a proposed value and f, i and o are the forget, input and output gates. With no new writes, substitute the previous update into the current one. After two steps, what remains of the initial cell is multiplied by f₁f₂.',
      'With a constant forget gate of 0.95, ten quiet steps preserve 0.95¹⁰ ≈ 60%. After a hundred, less than 1% remains. This product also describes the direct gradient path when gate values are held fixed. The full gradient includes paths through the gates because the previous hidden state helped set them.',
    ],
    application: 'Retain an event until a forecast is due',
    setup:
      'A forecast uses an event logged a month earlier. Each pass through range(30) multiplies the cell by the fraction kept for one day, and the underscore stands for an unused day number. Change 30 to 7 and predict which printed columns will change.',
    code: `from math import tanh
for keep in [0.95, 0.99]:
    cell = 1.0
    for day in range(30):
        cell *= keep
    for reveal in [0, 1]:
        print(keep, round(cell, 3), round(reveal*tanh(cell), 3))`,
    output: '0.95 0.215 0.0\n0.95 0.215 0.211\n0.99 0.74 0.0\n0.99 0.74 0.629',
    interpretation:
      'The two rows for each retention setting share the same memory. A closed output gate hides it. If a delayed prediction fails, inspect whether the model wrote the event, retained it and exposed it on the right day.',
    exercise: 'What constant retention fraction preserves half an event after 30 quiet days?',
    solution:
      'Solve f³⁰ = 0.5 by taking the thirtieth root. The result is about 0.9772. Calling 0.95 close to one overlooks how often the multiplication repeats.',
  },
  'audio-convolution': {
    goals: ['Translate sample positions into time', 'Choose an alignment for a streaming filter'],
    origin: 'How a recording becomes a sequence',
    foundations: [
      'A microphone converts changes in air pressure into a changing electrical signal. A digital recorder measures that signal at regular intervals. A sample rate of 16,000 per second puts neighboring measurements 1/16,000 second apart. A single amplitude tells us little about whether a sound has just begun.',
      'A temporal kernel is an ordered set of weights. Place it over consecutive samples, multiply corresponding entries and add. Slide the weights along the recording. A repeated local pattern then produces a similar response wherever it appears. A bank of kernels can measure different changes at the same instant.',
      'Training determines useful weights by adding up evidence from every position where a kernel was used. If rises repeatedly help predict a particular event, gradient updates can reinforce a filter that detects rises. We can examine a fixed difference filter to understand the operation before learning one.',
    ],
    derivation: 'Which instant does the answer belong to?',
    formula: 'y[t] = x[t] − x[t − 2]     sample spacing = 1 / sample rate',
    reasoning: [
      'In a live stream the newest available reading is x[t]. A three-sample filter with weights −1, 0 and 1 subtracts the oldest reading from that newest one. The endpoints are two intervals apart. At 16 kHz the span is 0.125 milliseconds. A block containing three samples occupies three sample slots, but the first and last timestamps differ by two slots.',
      'Attach the result to the middle timestamp and it estimates a centered change. That requires waiting one sample for the right endpoint. Attach it to the final timestamp and the computation is causal, meaning it uses only information already available. The number is identical, yet the reported event time differs.',
    ],
    application: 'Time a short pulse',
    setup:
      'An audio sensor samples a pulse 1,000 times per second. The condition if change prints a row only for a nonzero difference, with the timestamp converted to milliseconds. Double the sample rate and predict which column will change.',
    code: `signal = [0, 0, 1, 1, 1, 0, 0]
rate = 1000
for t in range(2, len(signal)):
    change = signal[t] - signal[t-2]
    if change:
        print(1000*t/rate, change)`,
    output: '2.0 1\n3.0 1\n5.0 -1\n6.0 -1',
    interpretation:
      'The pulse begins at 2 milliseconds and ends at 5. Each edge creates two adjacent responses because two windows straddle it. Counting each positive response as a separate event would double the onset count. Group consecutive detections before estimating the event rate.',
    exercise:
      'What happens to the difference filter on a signal that alternates +1 and −1 at every sample?',
    solution:
      'Two positions apart the values agree, so every response is zero despite rapid changes. A one-step difference would alternate by ±2. Test filters on more than one time scale.',
  },
  autoencoders: {
    goals: [
      'Find the least costly reconstruction of two readings',
      'Distinguish reconstruction error from rarity',
    ],
    origin: 'What can a model learn without labels?',
    foundations: [
      'Take a set of measurements collected while a machine was running normally. There are no fault labels. We can still pose a prediction problem by asking a model to reproduce each set of readings. The input itself supplies a target for every output coordinate.',
      'An encoder maps the readings to a smaller internal code. A decoder uses that code to reconstruct the input. Training changes both sets of weights to reduce reconstruction error. The restriction in the middle, called a bottleneck, forces choices about what information to preserve.',
      'What survives depends on the cost of mistakes. Squared error gives a coordinate measured in thousands enormous influence beside one measured in fractions. Scaling each sensor with statistics from the training period can prevent its units from deciding what the code remembers.',
    ],
    derivation: 'Why the average is the best shared value',
    formula: 'Loss = ((a − m)² + (b − m)²) / 2 = (m − μ)² + (a − b)² / 4',
    reasoning: [
      'Suppose the decoder must give both sensors the same reconstruction m. Let μ be their average. One reading sits half the difference above μ and the other half below. Expand the two squared errors around μ. The terms involving both the offset m − μ and the difference cancel because their signs oppose.',
      'The remaining first term is smallest at m = μ. The second term cannot be removed by this decoder. A gap of four units forces a minimum loss of four. A decoder with more freedom could fit a wider range of readings, including some faults we hoped would stand out.',
    ],
    application: 'Check two independent failure modes',
    setup:
      'Two machine sensors normally read close to 10. Each comparison in print produces True or False, and abs measures distance from 10 in either direction. Add the pair (8, 12) and predict whether a loss right at the threshold triggers an alarm.',
    code: `for a, b in [(9, 11), (7, 13), (80, 80)]:
    mean = (a + b) / 2
    loss = ((a - mean)**2 + (b - mean)**2) / 2
    print(loss, loss > 4, abs(mean - 10) > 5)`,
    output: '1.0 False False\n9.0 True False\n0.0 False True',
    interpretation:
      'The first alarm detects disagreement and the second checks a departure from the usual operating level. They flag different examples. Estimate useful thresholds from held-out normal periods and measure false alarms before asking an operator to investigate.',
    exercise:
      'Change the decoder to reconstruct [m, m + 2]. Which pairs now pass perfectly, and why might this help?',
    solution:
      'Any pair with b = a + 2 passes at m = a. A consistent two-unit calibration offset can now be represented exactly, although an extreme pair such as [80, 82] still needs a separate range check.',
  },
  variational: {
    goals: [
      'Trace a sample back to the encoder parameters',
      'Explain the cost of compressing a distribution',
    ],
    origin: 'Where should a new example come from?',
    foundations: [
      'An ordinary autoencoder may place one cluster of examples near zero and another far away. It learns to decode the codes it encounters. If we pick a random point between the clusters, the decoder may have had little practice there. Generating new examples requires a rule for choosing plausible codes.',
      'A variational autoencoder starts with a simple reference distribution called a prior. A common choice is a bell curve centered at zero with unit standard deviation. The encoder describes a separate distribution of possible codes for each input. Its mean locates the center and its standard deviation sets the spread.',
      'Training balances two pressures. Reconstructing the input rewards codes that carry useful distinctions. A penalty for departing from the prior limits how cheaply the encoder can separate every example into a tiny private region. Samples from the prior can then be passed directly to the decoder during generation.',
    ],
    derivation: 'The price of a very precise code',
    formula: 'z = μ + σε     KL = (μ² + σ² − 1 − ln(σ²)) / 2',
    reasoning: [
      'For one coordinate, ε is a draw from the standard bell curve, μ the encoder mean and σ a positive standard deviation. Holding ε fixed, a change in μ shifts z by the same amount. A change in σ shifts z by ε times that amount. This separates the random draw from the parameters that need gradients.',
      'At any code z, the density of a bell curve tells us how concentrated its samples are nearby. Compare the encoder density with the prior density by dividing them and taking a natural logarithm. The average of this log ratio over encoder samples is the Kullback–Leibler divergence, or KL.',
      'For these bell curves the log ratio is −ln(σ) + (z² − ε²) / 2. The first term reflects squeezing or widening the curve. The squared distances measure how far the code sits from each center in units of that curve’s spread. Now average. The mean of ε is zero and the mean of ε² is one, so expanding (μ + σε)² gives an average of μ² + σ². Substitution gives the KL formula. As σ approaches zero, the cost grows without bound.',
    ],
    application: 'Compare two coding strategies',
    setup:
      'An encoder can send a wider or narrower distribution of codes. The expression spread**2 squares the standard deviation, and log computes a natural logarithm. Add (0, 0.5) to isolate the cost of changing spread alone.',
    code: `from math import log
for mean, spread in [(0, 1), (1, 1), (1, 0.5)]:
    variance = spread**2
    cost = (mean**2 + variance - 1 - log(variance)) / 2
    print(round(cost, 3))`,
    output: '0.0\n0.5\n0.818',
    interpretation:
      'Moving the center one unit costs 0.5 in natural log units. Halving the spread adds about 0.318. Check whether that extra precision improves reconstruction enough to justify the cost. A powerful decoder can also learn to ignore the code if the penalty dominates.',
    exercise:
      'Reflect the last distribution around zero. What changes for the penalty and for a sample with ε = 1?',
    solution:
      'The squared mean stays one, so the cost stays about 0.818. The sample moves from 1.5 to −0.5. Equal penalties allow very different messages to reach the decoder.',
  },
  diffusion: {
    goals: ['Build a noisy sample at a chosen time', 'Measure how noise errors affect reconstruction'],
    origin: 'How could a model learn to undo damage?',
    foundations: [
      'Imagine adding static to a clean recording. If you keep the exact static track, subtraction can recover the original. If you throw it away, many recordings could explain the same noisy sound. To make a good guess you need to know what recordings usually sound like.',
      'During training we own the clean examples. We choose a time t, draw random noise ε and mix the two. We give a neural network the mixture and t, then compare its prediction with the noise we actually drew. A squared error penalty rewards the average noise consistent with that input and time. The exact random draw can remain unknowable.',
      'Why include time? A faint hiss early in the process could be part of the original. Near the end almost everything is static. A schedule specifies how much signal survives at each time, giving the model a clue about which interpretation to prefer.',
    ],
    derivation: 'Why the final trace of signal is fragile',
    formula: 'xₜ = a x₀ + b ε      x̂₀ − x₀ = (b / a)(ε − ε̂)',
    reasoning: [
      'Center the clean data x₀ and scale it to variance one. Draw independent noise with mean zero and variance one. Multiplying a variable by a multiplies its variance by a². Independence makes the cross term vanish, so choosing a² + b² = 1 keeps the mixture variance at one.',
      'Subtract b times the estimated noise ε̂ and divide by the surviving signal scale a. The error is now multiplied by b / a. At a = 0.6 and b = 0.8, a noise error of 0.15 becomes a signal error of 0.2. At zero signal the division is impossible.',
      'Generation starts with random noise. A sampler uses network predictions to move toward slightly cleaner states, sometimes injecting fresh randomness. Repeated predictions let the model revise details as structure emerges. One estimate of the clean signal can average several plausible outcomes together.',
    ],
    application: 'Check sensitivity at three noise levels',
    setup:
      'A denoiser estimates a noise sample of 0.4 as 0.35. The square root sets the noise scale so the squared scales add to one. Replace 0.35 with 0.45 and predict which reconstruction moves furthest from 0.7.',
    code: `from math import sqrt
for a in [0.9, 0.5, 0.1]:
    b = sqrt(1 - a*a)
    noisy = a*0.7 + b*0.4
    recovered = (noisy - b*0.35) / a
    print(a, round(recovered, 3))`,
    output: '0.9 0.724\n0.5 0.787\n0.1 1.197',
    interpretation:
      'The same 0.05 underestimate barely changes the first reconstruction and nearly doubles the last. Plot error separately by noise level when comparing two denoisers. An average can hide the part of the schedule where a sampler becomes unstable.',
    exercise:
      'At a = 0.28 and b = 0.96, how accurately must you predict noise to keep absolute signal error below 0.12?',
    solution:
      'Multiply the tolerance by a / b. The absolute noise error must be below 0.12 × 0.28 / 0.96 = 0.035. Overestimating noise by 0.04 would remove too much signal.',
  },
  'graph-networks': {
    goals: ['Trace a message across two edges', 'Choose between averaging and summing neighbors'],
    origin: 'What replaces the pixel grid?',
    foundations: [
      'A photo gives every interior pixel the same arrangement of neighbors. A rail map gives one station a single connection and another station seven. Putting stations in alphabetical order would make nearby rows in a table look related for an arbitrary reason.',
      'A graph stores objects as nodes and relationships as edges. Each node starts with a feature vector, perhaps passenger counts and delays. An edge can carry its own features such as travel time. Decide which direction information should flow. A delayed arrival can affect a departure even if the reverse journey never runs.',
      'In one message passing layer, each node receives information from its neighbors, combines it and updates its own features. A shared function can produce each message from the sender and edge. This lets a rule learned on one connection work on another, even on a network of a different size.',
    ],
    derivation: 'Why updates need an old copy of the graph',
    formula: 'next(i) = (1 − α) × current(i) + α × mean(current(j) for j in neighbors(i))',
    reasoning: [
      'For a simple layer, let each message be the sender’s reading. Sum incoming readings and divide by their count. Reordering the neighbors leaves this mean unchanged. If we relabel every node consistently, the output rows simply follow those labels. This property is called permutation equivariance.',
      'Let α be the share assigned to neighbors. Along a three-node chain with readings 8, 0, 0 and α = 0.5, the center becomes 2. The last node still hears zero. Updating the center in place before visiting the last node would pass a signal two hops in one layer, depending on the order of the loop.',
      'One more layer lets the last node hear the center. Repeated averaging eventually blurs differences across this connected chain. Learned layers can transform incoming features and keep a separate path for the node’s own features to preserve local information.',
    ],
    application: 'Follow a delay through a route map',
    setup:
      'Three stations share delay reports while a fourth is disconnected. The copy holds the previous round fixed, and enumerate gives each station index alongside its neighbors. Connect the fourth station to the third in both directions and predict its first update.',
    code: `links = [[1], [0, 2], [1], []]
delay = [12, 0, 0, 7]
for step in range(2):
    old = delay.copy()
    for i, near in enumerate(links):
        if near:
            message = sum(old[j] for j in near) / len(near)
            delay[i] = (old[i] + message) / 2
    print(delay)`,
    output: '[6.0, 3.0, 0.0, 7]\n[4.5, 3.0, 1.5, 7]',
    interpretation:
      'The third stop first reacts in round two. The isolated stop keeps its own estimate because it has no incoming messages. Match the layer count to the connections that could plausibly matter within your forecast window.',
    exercise:
      'Two depots receive trucks carrying five boxes each. One has two trucks and the other six. Can mean aggregation distinguish their incoming workloads?',
    solution:
      'Both means are five. Sums give ten and thirty boxes. For unloading time, sum the loads or include the number of trucks as a separate feature so the model can recover total volume.',
  },
  contrastive: {
    goals: ['Turn similarities into a matching loss', 'Predict the effect of adding more negatives'],
    origin: 'How do we score a pair of recordings?',
    foundations: [
      'A is the recording we start with, called the anchor. B says the same word, so it is the positive. C says a different word, so it is a negative. We choose these roles based on what we want the model to recognize.',
      'The encoder returns a list of numbers called a vector. Divide each nonzero vector by its length to draw an arrow of length one. Now the model can raise a similarity score only by changing direction. Making an arrow longer has no effect.',
      'Take A = (1, 0) and B = (0.8, 0.6). Multiply the matching coordinates and add them. This dot product is 1 × 0.8 + 0 × 0.6 = 0.8. For unit arrows it equals the cosine of the angle between them. Aligned arrows score 1, a right angle scores 0, and opposite arrows score −1.',
    ],
    derivation: 'From two voices to a crowded shortlist',
    formula: 'loss = −ln(p)      p = exp(s₊ / T) / Σⱼ exp(sⱼ / T)',
    reasoning: [
      'A similarity can be negative, so we cannot use it directly as a probability. Softmax divides each similarity sⱼ by a positive temperature T, then applies exp(x) = eˣ. This gives a positive weight even for a negative score. A larger score always gets a larger weight.',
      'Add the weights for every candidate, including the match. The symbol Σ means that sum. Divide the match’s weight by the sum to get its share p. Here s₊ is B’s similarity to A, and only B and C compete. A never votes for itself.',
      'Turn that share into a training penalty with the negative natural logarithm, −ln(p). At p = 1 the penalty is zero. At 0.5 it is 0.693. At 0.01 it jumps to 4.605. Lowering the temperature can make a wrong ranking even more costly.',
      'How does this train the encoder? For B, the slope of the loss with respect to its original score is (p − 1) / T. For C it is (1 − p) / T. With p ≈ 0.769 and T = 0.5, the slopes are −0.462 and +0.462. So raising B’s score or lowering C’s would reduce the loss. Backpropagation carries that signal into the encoder’s weights.',
      'The same rule works for photos. A shopper photographs a mug. Another view of that mug is the positive. Other mugs compete as negatives. Suppose the positive scores 0.8 and each rival scores 0.4. The lead is now 0.4 instead of the 0.6 in our voice example.',
      'Divide every weight by the match’s weight. The shares stay the same, and the match now weighs 1. Each rival weighs exp((0.4 − 0.8) / T). At T = 0.2, that is about 0.135. Eight rivals together weigh about 1.08, so the best photo gets less than half the vote.',
    ],
    application: 'Stress-test a product photo search',
    setup:
      'Keep the mug’s lead fixed at 0.4 and vary the number of rivals. Read each output row as rival count, match probability and loss. Then double the temperature from 0.2 to 0.4. Predict which way the probability will move before running it again.',
    code: `from math import exp, log
for rivals in [1, 8, 32]:
    p = 1 / (1 + rivals * exp(-0.4 / 0.2))
    print(rivals, round(p, 3), round(-log(p), 3))`,
    output: '1 0.881 0.127\n8 0.48 0.734\n32 0.188 1.673',
    interpretation:
      'The match ranks first every time, yet the loss grows as the catalog expands. Compare training losses with a fixed candidate count. Inspect the closest competitors for duplicate product IDs before teaching the encoder to push them apart.',
    exercise:
      'Two listings use identical photos of the same item. One counts as the match and the other as a negative. With only these candidates, can lowering temperature drive the loss to zero?',
    solution:
      'Identical vectors give equal scores at every positive temperature. Each gets half the probability, so loss stays at log(2) ≈ 0.693. Merge duplicate listings or allow both as positives if either would satisfy the search.',
  },
  'policy-gradient': {
    goals: [
      'Derive a two-action policy update',
      'Check whether a baseline changes the expected gradient',
    ],
    origin: 'What can we learn from the action we took?',
    foundations: [
      'Suppose you can show a visitor either a short tutorial or a long one. You observe how far the visitor gets after seeing one version. You never see what that same visitor would have done with the other. There is no label telling you the correct action for this visit.',
      'A policy assigns probabilities to available actions given the current situation. Sampling from those probabilities lets the system keep trying alternatives. A reward measures how well the outcome served the goal. In a multistep task the relevant outcome can include future rewards because an early choice changes later opportunities.',
      'Imagine repeating one situation many times. Let p be the probability of choosing the short tutorial. If the two actions have average rewards A and B, the long-run reward is pA + (1 − p)B. Increasing p helps exactly when A exceeds B. The problem is estimating that difference from partial observations.',
    ],
    derivation: 'How one sample estimates a difference',
    formula: 'sample gradient = (reward − baseline) × (indicator of short − p)',
    reasoning: [
      'Use a score z with p = sigmoid(z). Its slope is p(1 − p), so the slope of expected reward with respect to z is p(1 − p)(A − B). To maximize reward we move in the direction of this slope.',
      'The indicator equals one for short and zero for long. For short the sample multiplier is 1 − p, the derivative of log(p). For long it is −p, the derivative of log(1 − p). Weight these cases by their chances p and 1 − p. Their average contribution becomes p(1 − p) times the difference in mean rewards.',
      'Subtract the same baseline from both rewards and it cancels in that difference. At p = 0.75, even a positive reward of 2 on short gives a negative update if the baseline is 3. The sample gradient is −0.25. An individual draw can point the wrong way.',
    ],
    application: 'Compare update noise across baselines',
    setup:
      'A visitor sees a short or long tutorial with equal probability. The final expression in print weights each possible gradient by the chance of choosing that tutorial. Add a baseline of 5 and predict the signs of the first two columns.',
    code: `p = 0.5
for baseline in [0, 3]:
    short = (4 - baseline) * (1 - p)
    long = (2 - baseline) * (-p)
    print(short, long, p*short + (1-p)*long)`,
    output: '2.0 -1.0 0.5\n0.5 0.5 0.5',
    interpretation:
      'Both choices now suggest the same step with baseline three. Real rewards vary even for a fixed action. Estimate a typical return from the situation before choosing, then average several sampled updates to reduce noise.',
    exercise: 'What if we subtract four for short and two for long in this deterministic example?',
    solution:
      'Both differences become zero, erasing the true slope of 0.5. An action-dependent subtraction can bias this estimator because the two terms no longer cancel.',
  },
  attention: {
    goals: ['Compute a scaled attention score', 'Separate a token’s weight from its contribution'],
    origin: 'How does one position read from another?',
    foundations: [
      'Imagine a row of labeled folders. You have a question, each folder has a label and each contains a document. You could choose one folder, but early in training the labels might be poor. Giving every eligible folder a share lets small improvements in matching change the answer gradually.',
      'In attention, each token starts with a vector of features. Three learned linear maps make three different vectors from it. A query represents what the current position is looking for. A key represents what a source position advertises. A value carries the information it can actually send.',
      'A head is one set of these maps working together. A token can ask a question and also be a source for other positions. All positions share the same maps within that head. Training adjusts them through the loss on the final task, without needing someone to label a correct folder for every question.',
    ],
    derivation: 'Why divide by a square root?',
    formula: 'scoreⱼ = (q · kⱼ) / √d      output = Σⱼ softmax(score)ⱼ × vⱼ',
    reasoning: [
      'Multiply matching coordinates of query q and key kⱼ and add the products. The sum can grow simply because the vectors have more coordinates. As a rough model, assume independent, centered coordinates of variance one. Each product has variance one, so a sum of d such products has variance d and standard deviation √d.',
      'Dividing by √d keeps the typical scale comparable across widths. For four coordinates a dot product of 4 becomes 2. Against a competing score of 1, softmax gives the first source exp(2) / (exp(2) + exp(1)), about 0.73. Very large gaps drive this probability toward one, leaving little sensitivity to small score changes.',
      'Multiply every value vⱼ by its share and add coordinate by coordinate. A source that wins most of the weight can contribute very little to a particular output coordinate if its value there is close to zero.',
    ],
    application: 'Track what reaches one output coordinate',
    setup:
      'One head reads from two source positions. The list of parts pairs each weight with its value using zip, then divides by the total weight to normalize. Add [3, 3] and predict the sum of the two printed contributions.',
    code: `from math import exp, sqrt
scores = [4 / sqrt(4), 2 / sqrt(4)]
weights = [exp(s - max(scores)) for s in scores]
for values in [[0, 8], [2, 0]]:
    parts = [w*v/sum(weights) for w, v in zip(weights, values)]
    print([round(x, 3) for x in parts])`,
    output: '[0.0, 2.152]\n[1.462, 0.0]',
    interpretation:
      'The less favored source supplies the entire first answer. Inspect weighted values alongside attention weights when debugging a head. Subtracting the largest score keeps exponentials small and cancels out during normalization.',
    exercise:
      'Keep the same scores and give the first source value 1. Which second value makes the combined output zero?',
    solution:
      'The first weight is exp(1) times the second. A second value of −exp(1), about −2.718, cancels the first contribution exactly.',
  },
  'attention-in-context': {
    goals: [
      'Predict how a context change alters attention odds',
      'Test what evidence was visible at a position',
    ],
    origin: 'When does a word acquire its meaning?',
    foundations: [
      'Read “The crane was near the river.” You might picture a bird. Add “It lifted a steel beam” and a machine seems much likelier. A dictionary can list both senses, but a useful representation should change with the evidence in this particular sentence.',
      'A token’s initial embedding is a lookup in a table. In a transformer, one layer can collect clues from surrounding positions and write them into the next representation. A later layer makes its queries and keys from those updated features. Two occurrences of the same token can now seek different information.',
      'Which clues count depends on the task. A bidirectional encoder can use both sides of a sentence. A model trained to predict the next token must respect a boundary. At each position it can use that position and earlier ones. A later position can reinterpret a previous word even while the earlier representation stays unchanged.',
    ],
    derivation: 'Read the competition between two clues',
    formula: 'weight(A) / weight(B) = exp(score(A) − score(B))',
    reasoning: [
      'Each visible source gets its exponentiated score divided by the sum over all visible sources. Divide the weight of source A by the weight of source B. The shared denominator disappears. A score lead of one multiplies the odds by about 2.72, regardless of the other visible sources.',
      'If an extra source enters with a large score, both original weights may shrink sharply while their ratio stays fixed. To hide a future token, exclude its score from the denominator as well as the numerator. Multiplying its final weight by zero would leave the remaining weights short of one.',
      'For a controlled test, change one clue at a time and compare the same position and head. A shift in weights shows a change in routing. To assess the effect on the prediction, compare the final probabilities too. Other heads and later layers can compensate.',
    ],
    application: 'Catch a look-ahead bug in a sentence model',
    setup:
      'A sentence model should only read the first two clues. The slice ending at index 2 keeps two entries, so check whether slicing happens before or after the call to shares. Change the third score from 5 to 0 and predict which row stays fixed.',
    code: `from math import exp
def shares(scores):
    terms = [exp(s) for s in scores]
    return [round(t / sum(terms), 3) for t in terms]

scores = [2, 1, 5]
print(shares(scores[:2]))
print(shares(scores)[:2])`,
    output: '[0.731, 0.269]\n[0.047, 0.017]',
    interpretation:
      'The third clue lies in the future. Dropping it after normalization leaves only about 6.4% of the original mass. A prefix test should give the same answer when you change the unseen ending with evaluation randomness disabled.',
    exercise:
      'Two visible sources have equal scores of zero. A third visible source receives score log(2). How do their weights change?',
    solution:
      'Exponentiation gives 1, 1 and 2. Divide by four to get 0.25, 0.25 and 0.5. The original pair stays tied even though each now carries half its former weight.',
  },
  transformers: {
    goals: [
      'Trace one token through a decoder block',
      'Count the work saved by caching past keys and values',
    ],
    origin: 'How does a row of tokens become a prediction?',
    foundations: [
      'Start with a tokenizer, a rule for splitting a string into pieces and assigning each an integer ID. A lookup table turns each ID into a vector. The order matters. “Dog bites man” and “Man bites dog” share words. Position information, for example a vector added at each index, helps the model distinguish their roles.',
      'A decoder block alternates two operations. Masked attention gathers information across the allowed positions. A small feed-forward network transforms each position separately using the same weights everywhere. It can combine clues that arrived through different heads, such as the subject of a sentence and a clue about tense.',
      'In a common design, each operation first receives a normalized copy of its input, then adds its result back to the original vector. This residual connection gives information and gradients a direct route through many blocks. Every update has to match the width of the vector it joins.',
    ],
    derivation: 'Why training and generation have different costs',
    formula: 'visible query–key pairs for n positions = 1 + 2 + … + n = n(n + 1) / 2',
    reasoning: [
      'A final linear map produces one score per vocabulary entry. During training, a passage supplies many questions at once. For tokens A B C D, feed A B C with targets B C D. Each row’s softmax is scored against the next token. A causal mask prevents the row for A from reading its target B.',
      'The first query can use one key, the second two, and so on. Add this sequence to its reverse. Every pair sums to n + 1, giving n(n + 1) before dividing by two. At length 4 there are ten permitted pairs. A dense implementation may still compute all sixteen before masking.',
      'During generation the next input becomes known only after a token is selected. Earlier positions cannot see the new token, so their keys and values remain valid. Store them in a cache for each layer. The next query still has to compare against the growing history.',
    ],
    application: 'Build the decoder and catch a silent bug',
    setup:
      'Run both heads at “felt”, then change the clue and compare the scores at “a” with and without a causal mask.',
    ...decoderExample,
  },
  retrieval: {
    goals: [
      'Separate search failures from answer failures',
      'Fit complementary evidence into a context budget',
    ],
    origin: 'What must a model know to quote a manual?',
    foundations: [
      'Suppose someone asks whether a camera can record outdoors in winter. A useful answer needs both the camera’s operating range and the battery’s cold-weather limits. A fluent answer from memory could easily mix two models. We need a way to supply the exact passages for this model and edition.',
      'Split the manual into passages called chunks and keep their page numbers, headings and product IDs. A short chunk makes a narrow fact easy to find but can separate a table from its units. A long chunk keeps context at the cost of spending more of the model’s input allowance.',
      'A retriever ranks candidate chunks. Keyword search helps with exact part numbers. Vector search compares learned representations and may connect “freezing” to “minimum temperature”. A second model can read each shortlisted passage alongside the question to reorder the results. The generator then receives the question and selected evidence.',
    ],
    derivation: 'Why three relevant passages can still miss the answer',
    formula: 'fact coverage = distinct required facts supported / total required facts',
    reasoning: [
      'Before testing, write down the facts a complete answer needs. For each selected passage, mark which facts it supports. Combine these sets, counting each fact only once. Three paragraphs about camera temperature still cover just one of the two requirements. A passage-level relevance score can hide this duplication.',
      'Every passage costs tokens. Subtract space for instructions, the question and the reply from the available context. With 150 tokens left, two 70-token camera passages fit but leave no room for a 60-token battery passage. A shorter set of complementary excerpts can answer more.',
      'At evaluation time, human labels let us compute coverage. In use, we usually lack those labels. Grouping near-duplicates or searching separately for each part of the question can help. Even complete coverage leaves a separate test of whether the generated claims follow from their citations.',
    ],
    application: 'Replay two ways to pack the same manual',
    setup:
      'A camera assistant has room for 150 tokens of evidence. The set tracks distinct facts, and continue skips the current passage without spending any tokens on it. Try a budget of 130 and predict whether the two strategies now pick the same pages.',
    code: `parts = [("A", 70, "camera"), ("B", 70, "camera"),
         ("C", 60, "battery")]
for dedupe in [False, True]:
    left, facts, picked = 150, set(), []
    for page, cost, fact in parts:
        if cost > left or (dedupe and fact in facts):
            continue
        left -= cost
        picked.append(page)
        facts.add(fact)
    print(picked, len(facts) / 2, left)`,
    output: "['A', 'B'] 0.5 10\n['A', 'C'] 1.0 20",
    interpretation:
      'Skipping the repeat frees room for the battery limit. This replay uses known labels to estimate the potential benefit. Test any automatic duplicate filter against examples where two similar paragraphs contain different exceptions.',
    exercise:
      'A search returns both limits, but the battery passage belongs to an older model. What coverage should you report and what should the assistant say?',
    solution:
      'Only the camera limit is supported for the requested model, giving 1 / 2. Cite that limit and explain that battery operation remains unverified. Filter by model and edition before ranking again.',
  },
}
