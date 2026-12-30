import type { DepthChallenge } from './depthChallenges'

// The examples isolate one assumption per experiment. They need no packages or data files.
export const depthApplied: Record<string, DepthChallenge> = {
  'neural-networks': {
    title: 'Can this network learn a minimum size?',
    setup:
      'A fruit sorter takes one positive weight x. Every hidden neuron multiplies x by a weight and clips negative results to zero (ReLU). There are no biases. The final score is a weighted sum of those neurons. A positive score means large.',
    question: [
      'Could a thousand such neurons give 120 g a negative score and 180 g a positive one?',
      'No, both scores must have the same sign or both be zero',
      'Yes, enough neurons can put the cutoff anywhere',
      'Scaling a positive input by 1.5 scales every hidden output by 1.5, including the zeros. The final score scales by the same factor. The decision can never change between those weights.',
    ],
    test: 'Try other hidden weights. Then use one neuron that passes x through and subtract 150 at the output. Which apples change sides?',
    takeaway:
      'A bias lets a decision move away from zero. Check the input range and the position of the cutoff before adding width.',
    python: `def score(x):
    hidden = [max(0, w*x) for w in (2, -1, 3)]
    return sum(w*v for w, v in zip((1, 5, -1), hidden))

for x in (120, 180):
    print(x, "no bias", score(x), "with cutoff", max(0, x)-150)`,
  },
  activations: {
    title: 'A confident mistake with a tiny correction',
    setup:
      'An alarm should fire. Its raw score is −10, so the sigmoid gives a probability p close to zero. Two training rules use the same sigmoid. One minimizes half the squared error, the other minimizes −ln(p).',
    question: [
      'Which loss sends the larger correction back to the raw score?',
      'The negative log loss',
      'The squared error because the guess is so far off',
      'The sigmoid slope is p(1 − p). Squared error sends (p − 1)p(1 − p), about −0.000045. For −ln(p), the factor −1/p cancels the tiny p, leaving p − 1, almost −1.',
    ],
    test: 'Move the score from −10 to 0 and then to 10. Compare the slopes when the model is wrong and when it is right.',
    takeaway:
      'The activation and the loss jointly determine the training signal. For binary prediction, a combined loss on raw scores also avoids taking the log of a rounded zero.',
    python: `from math import exp
for score in (-10, 0, 10):
    p = 1 / (1 + exp(-score))
    squared = (p-1)*p*(1-p)
    print(score, "squared", round(squared, 8), "log", round(p-1, 8))`,
  },
  optimizers: {
    title: 'The first Adam update hides a scale change',
    setup:
      'Two weights start with empty optimizer history. Their first gradients are 2 and 200. After bias correction, Adam’s first average is the gradient g and its first average of squares is g². It subtracts 0.01 × g / (√(g²) + 10⁻⁸).',
    question: [
      'How far do the two weights move?',
      'Both move about 0.01',
      'The second moves a hundred times farther',
      'The denominator is almost the absolute gradient. A positive gradient divided by its magnitude is 1. Plain gradient descent would instead subtract 0.02 and 2.',
    ],
    test: 'Try a negative gradient and one as small as 10⁻¹⁰. Check when the small constant in the denominator starts to matter.',
    takeaway:
      'Inspect both gradients and actual weight updates. Later Adam steps depend on past gradients, so the first-step shortcut no longer applies.',
    python: `from math import sqrt
for g in (2, 200, -2, 1e-10):
    adam = -0.01*g / (sqrt(g*g) + 1e-8)
    print(g, "Adam", round(adam, 8), "plain", -0.01*g)`,
  },
  'word-vectors': {
    title: 'Two search engines disagree on the best title',
    setup:
      'An “ocean” search uses query vector (1, 0). The book Waves has vector (2, 0) and Harbor has (3, 4). One engine scores with the dot product. The other uses cosine similarity, the dot product after dividing each vector by its length.',
    question: [
      'Which title can jump from second to first when the engine switches to cosine?',
      'Waves',
      'Harbor',
      'The raw scores are 2 and 3. Waves points exactly along the query and gets cosine 1. Harbor has length 5 and gets 3/5 = 0.6. Its larger size helped only in the first ranking.',
    ],
    test: 'Multiply both coordinates of Harbor by four. Compare its new raw score with its new cosine score.',
    takeaway:
      'Match the search rule to the training objective. Normalizing document vectors removes any information the model encoded in their length.',
    python: `from math import hypot
for title, x, y in [("Waves", 2, 0), ("Harbor", 3, 4), ("Harbor x4", 12, 16)]:
    dot = 1*x + 0*y
    print(title, "dot", dot, "cosine", dot/hypot(x, y))`,
  },
  recurrent: {
    title: 'A weight above one can still erase a signal',
    setup:
      'A memory cell gets no new input. Each hour it replaces h with tanh(1.5h). We want to know how much a tiny edit to the starting memory changes the result ten hours later.',
    question: [
      'Does the edit grow from every starting memory because 1.5 is greater than one?',
      'No, near a saturated state the edit can shrink',
      'Yes, it grows by exactly 1.5 each hour',
      'Each update multiplies sensitivity by 1.5 × (1 − new_h²). At zero the factor is 1.5. Near a new state of 0.86 it is about 0.39. The same cell can preserve a large memory while losing sensitivity to tiny edits.',
    ],
    test: 'Compare the product of local slopes with the effect of adding 0.000001 to the starting memory. Try 0, 0.1 and 0.9.',
    takeaway:
      'Trace the states actually visited. A recurrent weight alone cannot tell you how far a gradient will travel.',
    python: `from math import tanh
def run(h):
    slope = 1
    for _ in range(10):
        h = tanh(1.5*h)
        slope *= 1.5*(1-h*h)
    return h, slope

for start in (0, 0.1, 0.9):
    end, slope = run(start)
    observed = (run(start+1e-6)[0]-end)/1e-6
    print(start, round(end, 5), round(slope, 6), round(observed, 6))`,
  },
  'audio-convolution': {
    title: 'The microphone heard it, but the next layer missed it',
    setup:
      'A one-tap filter with weight 1 keeps every second sample starting at index 0. Compare silence [0, 0, 0, 0] with a repeating pulse [0, 2, 0, 2].',
    question: [
      'Can a later layer recover which clip produced the output?',
      'No, both outputs are [0, 0]',
      'Yes, the pulses are twice as high as the filter weight',
      'A stride of two skips every pulse. Shift the signal by one sample and the output becomes [2, 2]. This sampling effect can make a detector sensitive to the exact start time.',
    ],
    test: 'Average each pair before keeping one value. Compare the two pulse alignments. Then try [2, −2, 2, −2] to see what the average discards.',
    takeaway:
      'Test small time shifts before downsampling. A smoothing filter can reduce aliasing, but the right filter depends on which frequencies carry the signal.',
    python: `for clip in ([0,0,0,0], [0,2,0,2], [2,0,2,0], [2,-2,2,-2]):
    pairs = zip(clip[::2], clip[1::2])
    print(clip, "stride", clip[::2], "smoothed", [(a+b)/2 for a,b in pairs])`,
  },
  autoencoders: {
    title: 'An extreme reading that looks perfectly normal',
    setup:
      'A machine usually runs with two matching sensors between 4 and 6. An autoencoder stores their average and reconstructs both readings from it. Its alarm score is the sum of squared reconstruction errors.',
    question: [
      'Which reading gets the lower alarm score?',
      '[90, 90]',
      '[4, 6]',
      'The pair [90, 90] is reproduced exactly. The pair [4, 6] becomes [5, 5] and scores 2. Reconstruction measures disagreement here. It has no way to recognize an unusual shared level.',
    ],
    test: 'Move both sensors up together, then move one up and the other down. Track which change appears in the stored value and which appears in the error.',
    takeaway:
      'Test failures that follow the learned pattern as well as failures that break it. Check the range of the stored values alongside reconstruction error.',
    python: `for a, b in [(5, 5), (90, 90), (4, 6), (89, 91)]:
    code = (a+b)/2
    error = (a-code)**2 + (b-code)**2
    print((a,b), "stored", code, "error", error, "outside range", not 4 <= code <= 6)`,
  },
  variational: {
    title: 'When ignoring the input wins',
    setup:
      'A variational autoencoder pays reconstruction error plus β times a penalty for moving its code distribution away from a common reference. An informative encoder scores 0.1 error and 2 penalty. An encoder that always returns the reference scores 1 error and zero penalty.',
    question: [
      'Which encoder wins when β = 1?',
      'The encoder that ignores the input',
      'The encoder with the lower reconstruction error',
      'The totals are 2.1 and 1. The informative encoder wins only when 0.1 + 2β is below 1, which means β < 0.45. This toy trade-off can favor an uninformative code.',
    ],
    test: 'Try β on both sides of 0.45. With a trained model, shuffle codes between examples and check whether reconstruction changes.',
    takeaway:
      'If almost every input gets the same reference distribution and changing the code barely affects decoding, investigate posterior collapse. Track both terms separately.',
    python: `for beta in (0.1, 0.45, 1.0):
    useful = round(0.1 + 2*beta, 3)
    ignored = 1.0
    print(beta, "uses input", useful, "ignores input", ignored)`,
  },
  diffusion: {
    title: 'Can two noise steps be replaced by one?',
    setup:
      'Each step keeps 0.8 times the current signal and adds 0.6 times a fresh standard Gaussian noise sample. After two steps the clean signal has coefficient 0.64. The two independent noise samples have coefficients 0.48 and 0.6.',
    question: [
      'What coefficient on one fresh Gaussian sample gives the same noise distribution?',
      'About 0.768',
      '1.08',
      'Independent noise variances add. The total variance is 0.48² + 0.6² = 0.5904. Its square root gives the scale. Adding the coefficients directly would fit the case where both steps reused the same noise.',
    ],
    test: 'Run both versions and compare their spreads. Then reuse the first noise sample in the second step. The spread grows even though each individual sample has the same distribution.',
    takeaway:
      'Training can sample the noisy state for a chosen time directly. This matches the distribution at that time, without recreating a particular sequence of intermediate states.',
    python: `from random import Random
from statistics import pstdev
rng = Random(7)
pairs = [(rng.gauss(0,1), rng.gauss(0,1)) for _ in range(10000)]
scale = (0.48**2 + 0.6**2)**0.5
for samples in ([0.48*a + 0.6*b for a,b in pairs],
                [scale*a for a,b in pairs],
                [0.48*a + 0.6*a for a,b in pairs]):
    print(round(pstdev(samples), 3))`,
  },
  'graph-networks': {
    title: 'A single loop or two separate islands?',
    setup:
      'One transit map is a loop of six stations. Another has two separate triangular loops. Every station starts with value 1. Each round adds the two neighboring values to its own. The network sums all six final values to describe a map.',
    question: [
      'Will extra rounds eventually distinguish the two maps?',
      'No, they always give the same total',
      'Yes, once information can cross the larger loop',
      'Every station sees two identical neighbors on both maps. Its value triples in each round. The sum after k rounds is 6 × 3ᵏ in both cases, even though one map is disconnected.',
    ],
    test: 'Set just the first station to 1 and the rest to 0. Count how many stations receive a nonzero signal after three rounds. Check whether summing still hides that difference.',
    takeaway:
      'Inspect what the starting features, message rule and final summary can distinguish. If connectivity matters, test explicitly for it.',
    python: `def run(size, values):
    for _ in range(3):
        out = []
        for i, x in enumerate(values):
            base = i - i%size
            out.append(x + sum(values[base + (i+d)%size] for d in (-1,1)))
        values = out
    return values

for start in ([1]*6, [1,0,0,0,0,0]):
    for size in (6, 3):
        out = run(size, start)
        print(size, out, "total", sum(out), "reached", sum(x>0 for x in out))`,
  },
  contrastive: {
    title: 'A perfect score for learning the wrong clue',
    setup:
      'Every “go” in a training set comes from Mia. Every “stop” comes from Leo. For a recording of Mia saying “go”, the model can match another Mia clip by voice alone. Now record both people saying both words.',
    question: [
      'Which candidate exposes a model that learned only the speaker?',
      'Mia saying “stop” against Leo saying “go”',
      'Mia saying “go” against Leo saying “stop”',
      'The first pair puts the clues in conflict. Matching the speaker picks “stop”. Matching the command picks “go”. In the original pair both shortcuts give the same answer.',
    ],
    test: 'Compare the two simple rules below on both pairs. Add a third speaker who says both commands. Keep that speaker out of training.',
    takeaway:
      'Include positives that change the speaker and negatives that keep the speaker. A high match rate on the old split cannot tell which cue the encoder used.',
    python: `anchor = ("Mia", "go")
for options in [[("Mia","go"), ("Leo","stop")],
                [("Mia","stop"), ("Leo","go")]]:
    for i, rule in enumerate(("speaker", "word")):
        pick = max(options, key=lambda clip: clip[i] == anchor[i])
        print(rule, pick, "correct", pick[1] == anchor[1])`,
  },
  'policy-gradient': {
    title: 'A baseline that accidentally includes the answer',
    setup:
      'A robot picks left or right with equal probability. Left earns 2, right earns 0. To update the preference for left, multiply reward minus baseline by +0.5 for left or −0.5 for right. Average over two independent trips.',
    question: [
      'What happens if each trip uses the mean reward of both trips as its baseline?',
      'The expected update is cut in half',
      'The expected update stays the same',
      'With a fixed baseline of 1, every update is 0.5. With the batch mean, two matching choices give zero and two different choices give 0.5. Each case occurs half the time, so the mean falls to 0.25.',
    ],
    test: 'Use only the other trip’s reward as each baseline. The expected update returns to 0.5. Compare how much the estimates vary across the four possible pairs.',
    takeaway:
      'A baseline can reduce noise without biasing the estimate when it is independent of the action being scored, given the state. Including that very action in a tiny batch average breaks the condition.',
    python: `from itertools import product
from statistics import mean
for rule in ("fixed", "both", "other"):
    updates = []
    for r in product((0, 2), repeat=2):
        b = {"fixed": (1, 1), "both": (mean(r),)*2, "other": r[::-1]}[rule]
        updates.append(mean((x-y)*(0.5 if x else -0.5) for x,y in zip(r,b)))
    print(rule, updates, "mean", mean(updates))`,
  },
  'attention-in-context': {
    title: 'A causal mask can still miss word order',
    setup:
      'A single attention head reads “dogs chase cats” or “cats chase dogs” before the same final question token. Each word always supplies the same key and value. The final query sees all three words. No position information is added.',
    question: [
      'Can this final query tell who chased whom?',
      'No, it gets the same weighted sum',
      'Yes, the causal mask records which animal came first',
      'All three words are in the past for this query. Swapping two words moves each score together with its value. The sum stays the same. Earlier positions in a deeper decoder could already carry different context.',
    ],
    test: 'Give the first position an extra score of 1. Check the two outputs again. This simple position bias breaks the tie.',
    takeaway:
      'A mask controls which tokens can contribute. To test whether order matters, use paired sentences with the same words and opposite meanings.',
    python: `from math import exp
tokens = {"dogs": (1, 2), "chase": (0, 0), "cats": (1, -2)}
for bias in (0, 1):
    for words in ("dogs chase cats", "cats chase dogs"):
        pairs = [tokens[w] for w in words.split()]
        weights = [exp(score + bias*(i==0)) for i,(score,_) in enumerate(pairs)]
        out = sum(w*v for w,(_,v) in zip(weights, pairs))/sum(weights)
        print(bias, words, round(out, 3))`,
  },
  clustering: {
    title: 'When changing units changes the groups',
    setup:
      'Four pickup points form a rectangle. Their east coordinates are 0 or 2 kilometers and their north coordinates are 0 or 1 kilometer. Compare two k-means plans, grouping by east coordinate or by north coordinate. Score each by squared distances to group centers.',
    question: [
      'If only north is converted to meters, does the preferred plan change?',
      'Yes, grouping by north now wins',
      'No, the locations stayed put',
      'With both axes in kilometers, grouping by east costs 1 versus 4. Multiplying north by 1,000 multiplies its squared deviations by a million. The costs become 1,000,000 versus 4.',
    ],
    test: 'Convert both coordinates to meters. The original winner returns. Try multiplying just north by two to find the tie.',
    takeaway:
      'Euclidean distance encodes how much each coordinate matters. Choose units or weights that reflect the cost of getting a grouping wrong.',
    python: `from itertools import product
from statistics import mean
for east, north in [(2,1), (2,1000), (2000,1000), (2,2)]:
    points = list(product((0,east),(0,north)))
    for axis in (0,1):
        cost = 0
        for key in (0, (east,north)[axis]):
            group = [p[1-axis] for p in points if p[axis] == key]
            cost += sum((x-mean(group))**2 for x in group)
        print(east, north, "group by", ("east","north")[axis], cost)`,
  },
  pipelines: {
    title: 'One order, two predictions on the same server',
    setup:
      'A fraud model flags an order when its amount exceeds the average used for centering. Training used a fixed mean of $80. A new server recomputes the mean for every request batch. A $100 order arrives once beside $20 and once beside $200.',
    question: [
      'Will the new server give the $100 order the same decision both times?',
      'No, it flips from flagged to clear',
      'Yes, its amount and the model weights are fixed',
      'The batch means are $60 and $150. The centered amount switches from +40 to −50. With the fitted mean it stays at +20.',
    ],
    test: 'Send the order on its own, then put it beside different orders. Compare the centered values before looking at the final flags.',
    takeaway:
      'For a model meant to score each request independently, save fitted preprocessing with the model. Test the same example in several batches before release.',
    python: `from statistics import mean
for batch in ([100,20], [100,200], [100]):
    for source, center in [("fitted",80), ("batch",mean(batch))]:
        score = batch[0]-center
        print(batch, source, score, "flag", score > 0)`,
  },
  decisions: {
    title: 'A smaller lift can be the better investment',
    setup:
      'A shop can message 100 people in one of two groups. A randomized trial estimates 8 extra renewals in A and 5 in B per 100 messages. Each extra renewal contributes $3 in A or $8 in B. Messaging costs $10 per group.',
    question: [
      'Which group has the higher estimated net gain?',
      'B, with $30',
      'A, because it has three more extra renewals',
      'A brings in 8 × $3 − $10 = $14. B brings in 5 × $8 − $10 = $30. The value of an extra renewal changes the ranking.',
    ],
    test: 'Try an effect of just two extra renewals in B. Which group wins then? Find the effect in B that would tie A.',
    takeaway:
      'Compare expected incremental value under the actual budget. Check whether plausible uncertainty in the trial effects would change the decision.',
    python: `gain_a = 8*3 - 10
for extra_b in (2, 3, 5):
    gain_b = extra_b*8 - 10
    print("extra in B", extra_b, "A", gain_a, "B", gain_b)`,
  },
  'chess-engine': {
    title: 'The capture that removes two blockers',
    setup:
      'White’s king is on h5 and a white pawn is on g5. A black rook sits on a5. Black has just advanced a pawn from f7 to f5. The rest of rank five is empty. The special en passant capture would move the white pawn to f6 and remove the black pawn from f5.',
    question: [
      'May White play g5 takes f6 en passant?',
      'No, it exposes the king to the rook',
      'Yes, the pawn can capture on the usual diagonal',
      'Both f5 and g5 become empty. The rook then sees h5 across the whole rank. A move that leaves your king in check is illegal, even when the pawn’s movement is otherwise valid.',
    ],
    test: 'Check the rook’s line after moving just the white pawn. Then remove the captured pawn too. See why an incomplete board update accepts the move.',
    takeaway:
      'Test king safety on the fully updated board. Undoing this capture must restore a pawn on a different square from the landing square.',
    python: `# Check just the rook line a5 to h5 in this position.
board = {"a5":"r", "f5":"p", "g5":"P", "h5":"K"}
def exposed():
    return all(file+"5" not in board for file in "bcdefg")
print("before", exposed())
board["f6"] = board.pop("g5")
print("partial update", exposed())
del board["f5"]
print("full update", exposed())`,
  },
  'chess-evaluation': {
    title: 'A winning move gets a negative score',
    setup:
      'A search routine scores every position from the viewpoint of the player about to move. White can choose A, leaving Black two pawns behind, or B, leaving Black one pawn ahead. The returned child scores are −2 for A and +1 for B.',
    question: [
      'Which move should White prefer?',
      'A, worth +2 to White',
      'B, because +1 is greater than −2',
      'After White moves, Black is the player to move. A negative child score is good news for White. Negate both scores before comparing them at the parent.',
    ],
    test: 'Compare the move picked with and without the sign change. Then supply scores already measured from White’s viewpoint. Should you still negate them?',
    takeaway:
      'Write down whose advantage every score measures. A negamax search changes sign at each turn and expects a side-to-move evaluation.',
    python: `black = {"A": -2, "B": 1}
white = {move: -score for move,score in black.items()}
print("Black prefers", max(black, key=black.get))
print("White prefers", max(white, key=white.get))`,
  },
  'alpha-beta': {
    title: 'When a cached score is only a bound',
    setup:
      'White already has a move worth 5. Another position lets Black minimize White’s score. The first reply gives White 4, so the search stops. An unseen reply would give −6. Later White reaches this position again, with a fallback move worth 2.',
    question: [
      'Can the engine safely use the stored 4 to beat the fallback?',
      'No, 4 is only an upper bound',
      'Yes, the earlier cutoff proved the value was 4',
      'Black can hold White to at most 4. That settled the comparison with 5. It cannot settle the comparison with 2. Checking the other reply gives −6, so White should take 2.',
    ],
    test: 'Try fallback scores of 5, 2 and −8. Compare reusing 4 as exact with searching all replies whenever the bound leaves the choice open.',
    takeaway:
      'A search cache needs a depth and a bound type. Reuse a cutoff when the stored bound already settles the current comparison.',
    python: `replies = [4, -6]
upper = replies[0]
for fallback in (5, 2, -8):
    naive = max(fallback, upper)
    safe = fallback if upper <= fallback else max(fallback, min(replies))
    print(fallback, "treated as exact", naive, "safe", safe)`,
  },
  cbam: {
    title: 'Do the two gates commute?',
    setup:
      'Try a toy attention block on two locations [1, 3] in one channel. The channel gate multiplies both values by their mean divided by 4. The spatial gate multiplies each value by itself divided by 4. Each gate reads the values arriving at that step.',
    question: [
      'If we reverse the gates, do we get the same result?',
      'No, the second gate sees a different input',
      'Yes, multiplication works in either order',
      'Channel first gives [0.5, 1.5], then [0.0625, 0.5625]. Spatial first gives [0.25, 2.25], then [0.078125, 0.703125]. Fixed multipliers commute. These multipliers are recomputed.',
    ],
    test: 'Compute both sets of multipliers once from the original input. Apply the fixed multipliers in both orders, then compare with the recomputed versions.',
    takeaway:
      'CBAM learns its gates with richer operations. Its spatial gate reads the channel-refined features, so reversing the order changes what evidence it receives.',
    python: `from statistics import mean
x = [1, 3]
def channel(v):
    return [a*mean(v)/4 for a in v]
def spatial(v):
    return [a*a/4 for a in v]
print("channel first", spatial(channel(x)))
print("spatial first", channel(spatial(x)))
print("fixed", [a*(mean(x)/4)*(a/4) for a in x])
print("reversed fixed", [a*(a/4)*(mean(x)/4) for a in x])`,
  },
  unet: {
    title: 'The missing border pixel',
    setup:
      'A U-Net keeps a skip connection with 101 columns. The encoder pools pairs with stride two and drops incomplete pairs. The decoder doubles the number of columns. All other operations preserve width.',
    question: [
      'Can we stack the decoder output and the skip directly?',
      'No, their widths are 100 and 101',
      'Yes, doubling exactly undoes pooling',
      'Only 50 complete pairs fit. Doubling gives 100 columns. Stacking along channels requires equal spatial sizes, and the discarded last column may contain part of the object.',
    ],
    test: 'Put the only bright pixel at the right edge. Compare dropping the last column with padding on the right before pooling and cropping after decoding.',
    takeaway:
      'Check alignment with an edge marker on odd image sizes. Matching the array shapes alone cannot tell you whether a boundary shifted.',
    python: `row = [0]*100 + [1]
def decode(x):
    pooled = [max(a,b) for a,b in zip(x[::2], x[1::2])]
    return [v for v in pooled for _ in range(2)]
for x in (row, row+[0]):
    out = decode(x)[:len(row)]
    print("width", len(out), "last three", out[-3:])`,
  },
  'channel-attention': {
    title: 'Can we average two summaries before the gate?',
    setup:
      'A channel has mean 1 and maximum 5. A shared scoring rule gives f(x) = max(0, x − 3). Compare adding the two separate scores with scoring the average and doubling the result.',
    question: [
      'Which route sends a larger number to the sigmoid gate?',
      'Scoring the mean and maximum separately',
      'Both send the same number',
      'The separate scores are 0 and 2. Their sum is 2. The average is 3, exactly at the cutoff, so twice its score is 0. The final multipliers are about 0.88 and 0.50.',
    ],
    test: 'Remove the clipping step from f. Both routes now agree. Put it back and move the cutoff above and below the two summaries.',
    takeaway:
      'Sharing a network between two inputs saves parameters. It does not generally let you merge those inputs before a nonlinear operation.',
    python: `from math import exp
for f in (lambda x: max(0,x-3), lambda x: x-3):
    separate = f(1) + f(5)
    merged = 2*f((1+5)/2)
    print("scores", separate, merged)
    print("gates", [round(1/(1+exp(-v)), 3) for v in (separate, merged)])`,
  },
  'spatial-attention': {
    title: 'A bright stripe just out of reach',
    setup:
      'Freeze the feature map entering a spatial gate. A single centered 7 × 7 filter reads the channel summaries at each location. A stripe appears four columns to the right of the target pixel. No other values change.',
    question: [
      'Can this stripe change the target’s multiplier through that filter alone?',
      'No, the filter reaches only three columns each way',
      'Yes, four is less than seven',
      'The center takes one column. Three columns fit on each side. A second layer can relay information through an intermediate location, and an earlier feature extractor might already have seen the stripe.',
    ],
    test: 'Use a row of 13 pixels and a seven-tap averaging filter. Place the stripe at distance four. Compare one pass with two, then move it one column closer.',
    takeaway:
      'Distinguish the local window of the gate from the image region already encoded by the features it reads.',
    python: `def average(row):
    padded = [0]*3 + row + [0]*3
    return [sum(padded[i:i+7])/7 for i in range(len(row))]
for distance in (4, 3):
    row = [0]*13
    row[6+distance] = 1
    once = average(row)
    print(distance, "one pass", round(once[6], 4), "two", round(average(once)[6], 4))`,
  },
  recommender: {
    title: 'Lower rating error, worse movie night',
    setup:
      'A viewer gives three movies 5, 4 and 1 stars. Model A predicts 4.4, 4.5 and 1. Model B predicts 5, 3 and 2. The app shows only the movie with the highest predicted rating.',
    question: [
      'Which model has smaller mean absolute error but recommends the wrong favorite?',
      'Model A',
      'Model B',
      'A misses by 1.1 stars in total, versus 2 for B. Yet A puts the second movie first. B makes larger mistakes on lower choices and still picks the favorite.',
    ],
    test: 'Raise A’s prediction for the first movie to 4.6. The top choice flips. Now change only its last prediction to 3 and check which metric moves.',
    takeaway:
      'Measure what the viewer experiences. Rating error helps when displaying stars. A one-slot recommendation also needs a ranking check on unseen choices.',
    python: `ratings = [5,4,1]
for scores in ([4.4,4.5,1], [5,3,2], [4.6,4.5,1], [4.6,4.5,3]):
    error = sum(abs(x-y) for x,y in zip(scores,ratings))/len(ratings)
    pick = scores.index(max(scores))
    print(scores, "error", round(error,3), "chosen rating", ratings[pick])`,
  },
  'neighbor-scores': {
    title: 'When opposite reviewers agree about you',
    setup:
      'Your usual rating is 3. One neighbor has similarity +0.8 and rates a film 1 star above their own average. Another has similarity −0.8 and rates it 1 star below theirs. Your model uses both positive and negative similarities.',
    question: [
      'What happens if you divide the weighted sum by the sum of signed similarities?',
      'The denominator is zero even though both votes point up',
      'The votes cancel and give a safe prediction of 3',
      'Both products are +0.8. The signed weights sum to zero. Dividing by the sum of their magnitudes instead gives a lift of 1. With that convention, the predicted rating is 4.',
    ],
    test: 'Replace −0.8 with −0.79. A denominator close to zero makes the signed calculation explode. Check that the magnitude-based estimate stays within the range of the adjusted votes.',
    takeaway:
      'If negative similarities are meaningful, define how they reverse a vote and how the weights are normalized. Fall back to the baseline when all weights vanish.',
    python: `for weights in [(0.8,-0.8), (0.8,-0.79), (0,0)]:
    total = sum(w*d for w,d in zip(weights,(1,-1)))
    signed = sum(weights)
    mass = sum(abs(w) for w in weights)
    print("signed", round(3+total/signed, 2) if signed else "cannot divide by zero")
    print("absolute", 3+total/mass if mass else 3)`,
  },
  'anomaly-detection': {
    title: 'A spike that hides inside its own baseline',
    setup:
      'A monitor computes a z-score by subtracting the window mean and dividing by the population standard deviation. Its five readings are [0, 0, 0, 0, 10]. It includes the newest point when estimating both statistics and alerts above 3.',
    question: [
      'What if the spike rises from 10 to 10,000?',
      'It still scores 2',
      'It finally exceeds 3',
      'For a positive spike x, the mean is x/5 and the spread is 2x/5. The spike is 4x/5 above the mean. Dividing gives 2 every time. The point being tested also inflates its own baseline.',
    ],
    test: 'Try windows of 5, 10 and 11 readings with one spike. The score is the square root of the number of zeros. A score exactly equal to 3 still fails a strict greater-than test.',
    takeaway:
      'Score new readings against a separate healthy reference. Define what to do if the reference has zero spread, using a meaningful sensor tolerance.',
    python: `from statistics import mean, pstdev
for size in (5, 10, 11):
    for spike in (10, 10000):
        values = [0]*(size-1) + [spike]
        z = (spike-mean(values))/pstdev(values)
        print(size, spike, "score", round(z, 4), "alert", z > 3)`,
  },
  'alert-policy': {
    title: 'Nine correct alerts for one fault',
    setup:
      'One motor fault lasts nine minutes. Another lasts one minute. A detector flags every minute of the first fault and misses the second. There are no false alarms. A mechanic needs only one alert per fault.',
    question: [
      'What fraction of distinct faults did the detector catch?',
      '50%',
      '90%',
      'Nine of ten faulty minutes were detected, but all nine came from one incident. Only one of the two distinct faults was caught.',
    ],
    test: 'Compare a second detector that fires just once for each fault. Which wins by minute and which wins by incident? Then consider how late the first alert could arrive and still be useful.',
    takeaway:
      'Group repeated signals into incidents. Report coverage, delay to the first alert and repeated pages alongside the per-reading scores.',
    python: `faults = ["A"]*9 + ["B"]
for flags in ([1]*9+[0], [1]+[0]*8+[1]):
    caught = {fault for fault,flag in zip(faults,flags) if flag}
    print("minutes", sum(flags)/len(faults), "incidents", len(caught)/len(set(faults)))
    print("repeat pages", sum(flags)-len(caught))`,
  },
}
