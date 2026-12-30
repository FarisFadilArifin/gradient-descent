import { plot, fmt, type Experiment } from './experiments.ts'

type Study = {
  id: string
  area: string
  topic: string
  chapter: string
  title: string
  setup: string
  choices: string[]
  key: number
  reason: string
  formula: string
  mechanism: string
  limit: string
  prompt: string
  check: string
  paper: string
  experiment?: Experiment
}
import { caseCatalog } from './caseCatalog.ts'
const logistic = (s: number) => 1 / (1 + Math.exp(-s))
const degrees = (x: number) => (Math.PI * x) / 180
const mass = (n: number) => Math.exp(4) / (Math.exp(4) + n)
const tokenCount = (k: number) => 196 * 4 ** k + 1

const iou = (d: number) => (100 - d) / (100 + d)
const pi = (x: number) => Math.exp(-0.5 * x * x)
const topP = (x: number) => [50, 75, 90, 97, 100].findIndex((t) => t >= x) + 1

export const studies: Study[] = [
  {
    ...caseCatalog['resnet'],
    setup:
      'Train a plain network and a residual network. Freeze both. Bypass one same-width middle transformation in each. You keep the shortcut, reconnect the tensors and do no further training. What should you expect?',
    choices: [
      'Both must fall to chance',
      'The residual model often loses less',
      'The residual model cannot change',
    ],
    key: 1,
    reason:
      'A residual block already has a route carrying its input to the next block. You removed an update from that route. In the plain model you replaced a learned transformation with a new identity mapping. Neither outcome is guaranteed.',
    formula: 'Plain  F(x) → x        Residual  x + F(x) → x',
    mechanism:
      'Picture two features, [3, 1]. A plain layer that swaps them gives [1, 3]. A downstream classifier that reads the larger coordinate switches its answer when you bypass that swap. A residual update of [−0.2, 0.2] gives [2.8, 1.2]. Removing it keeps the winner. The two disturbances are x − F(x) and −F(x), with different learned functions in the two models.',
    limit:
      'Suppose the incoming scores are [0.49, 0.51]. Even a small update of [0.02, −0.02] flips the winner. A large update can also be harmless if it points along a direction the classifier ignores. Measure changes relative to the decision margin, the gap between the winning score and its closest rival.',
    prompt:
      'What if the block halves the resolution and doubles the channels? Can you return the original input?',
    check:
      'No. Preserve the projection S(x) that changes the shape. The intervention is S(x) + F(x) → S(x), keeping any activation after the addition. Deleting the whole stage would test a different hypothesis and might make the next layer impossible to run.',
    paper: '1605.06431',
  },
  {
    ...caseCatalog['gqa'],
    setup:
      'A decoder has 32 query heads. Replace its 32 key and value heads with eight shared groups of the same head width. Keep sequence length, precision and layer count fixed. What happens to the raw key–value cache?',
    choices: ['It halves', 'It stays the same', 'It shrinks to a quarter'],
    key: 2,
    reason:
      'Four questions can look up the same records. The queries can still ask different questions, but only eight sets of keys and values need to persist.',
    formula: 'Cache bytes = 2 × layers × tokens × KV heads × head width × bytes per element',
    mechanism:
      'Each token leaves a key for matching and a value to retrieve at every layer. With 32 layers, width 128, two bytes per number and 8 KV heads, one token occupies 131,072 bytes. Multiply by 8,192 tokens and divide by 2³⁰ for 1 GiB at batch size one.',
    limit:
      'Each query still scores the eligible keys. The storage ratio cannot predict a fourfold speedup. Measure occupancy, cache traffic and decode latency separately. Converting a trained model to shared heads can also change quality.',
    prompt: 'What if four independent requests each hold an 8,192-token context?',
    check:
      'With no shared prefixes the eight-head cache grows to 4 GiB. Quantization and allocator padding can change actual device usage.',
    paper: '2305.13245',
    experiment: plot(
      'Spend the cache budget',
      'Increase the context in units of 1,024 tokens. At what point does each design fill 4 GiB for a single sequence?',
      'Context (× 1,024 tokens)',
      [1, 32, 1, 8],
      [
        ['32 KV heads (GiB)', (x) => x / 2],
        ['8 KV heads (GiB)', (x) => x / 8],
      ],
      (x) =>
        x * 1024 +
        ' tokens require ' +
        x / 2 +
        ' GiB or ' +
        x / 8 +
        ' GiB. Both still have 32 query heads.',
    ),
  },
  {
    ...caseCatalog['patches'],
    setup:
      'A vision transformer reads non-overlapping 16 × 16 patches from a 224 × 224 image. Halve both patch dimensions. Roughly how much larger is the full attention score matrix?',
    choices: ['4 times', '16 times', '2 times'],
    key: 1,
    reason:
      'Twice as many rows and twice as many columns give four times as many tokens. Every token now has four times as many partners.',
    formula: 'N = (height / patch) × (width / patch) + 1       scores per head = N²',
    mechanism:
      'Flatten each patch and project its color values into one token. A separate classification token makes 197 positions at patch size 16 and 785 at size 8. The matrix grows from 38,809 to 616,225 entries. The extra token explains the small departure from exactly 16×.',
    limit:
      'A finer grid may help localize tiny objects. The total network also includes projections and per-token feed-forward layers. Their work grows differently. Tiled kernels can avoid writing the full matrix to memory.',
    prompt: 'Would doubling image width alone cause the same jump?',
    check:
      'It approximately doubles the tokens, giving roughly four times as many pairs. Check the treatment of incomplete patches if the dimensions do not divide evenly.',
    paper: '2010.11929',
    experiment: plot(
      'Count pairs, not just pixels',
      'Start at 16 pixels per side. Each step halves the side length again. Compare multiples of the original token count and pair count.',
      'Number of halvings',
      [0, 3, 1, 1],
      [
        ['Token multiple', (x) => tokenCount(x) / 197],
        ['Pair multiple', (x) => (tokenCount(x) / 197) ** 2],
      ],
      (x) =>
        'At ' +
        16 / 2 ** x +
        ' pixels per patch side, there are ' +
        tokenCount(x) +
        ' tokens and ' +
        tokenCount(x) ** 2 +
        ' score entries per head.',
    ),
  },
  {
    ...caseCatalog['guidance'],
    setup:
      'One coordinate of an unconditional noise prediction is 0.3. With a prompt it becomes 0.5. A sampler uses guidance scale 5, with scale 1 defined as the conditional model. What prediction is used?',
    choices: ['1.3', '0.5', '0.4'],
    key: 0,
    reason:
      'The sampler extrapolates the difference between predictions. A scale larger than one pushes past the conditional prediction.',
    formula: 'guided = unconditional + scale × (conditional − unconditional)',
    mechanism:
      'Compare both predictions for the very same noisy image and time. Their difference estimates the part associated with the prompt. Here the update is 5 × 0.2. Adding 0.3 gives 1.3. Repeated extrapolation during denoising can strengthen the requested feature and exaggerate errors.',
    limit:
      'A stronger effect can reduce diversity or create artifacts. Hold the initial noise fixed to compare scales, then repeat across seeds. The formula here mixes noise predictions. Check how a particular sampler defines zero and one.',
    prompt: 'If the two branches agree exactly, can a higher scale help?',
    check:
      'The difference is zero, so every scale returns the same value at that step. Differences may reappear later in the trajectory.',
    paper: '2207.12598',
    experiment: plot(
      'Extrapolate one coordinate',
      'Move past scale one. The conditional prediction is fixed. Observe how far the sampler goes beyond it.',
      'Guidance scale',
      [0, 10, 0.1, 5],
      [
        ['Guided noise', (x) => 0.3 + 0.2 * x],
        ['Conditional noise', () => 0.5],
      ],
      (x) =>
        '0.3 + ' +
        x +
        ' × 0.2 = ' +
        fmt(0.3 + 0.2 * x) +
        '. ' +
        (x > 1
          ? 'The result lies beyond both predictions.'
          : 'The result stays between the two predictions.'),
    ),
  },
  {
    ...caseCatalog['rope'],
    setup:
      'Hold the unrotated query and key fixed. Standard rotary embeddings turn each pair of coordinates by a fixed angle per token. Shift both positions forward by 500. What happens to their dot product in exact arithmetic?',
    choices: ['It grows', 'It becomes zero', 'It stays the same'],
    key: 2,
    reason:
      'Both arrows turn through the same additional angle. Their lengths and the angle between them stay fixed.',
    formula: '(Rₘ q)ᵀ(Rₙ k) = qᵀ Rₙ₋ₘ k',
    mechanism:
      'A rotation preserves distances. Moving the first rotation across a dot product applies its transpose, which undoes that rotation. Only the difference n − m survives. In one plane, start with two identical unit vectors. A three-position gap at 30° per position gives cos(90°) = 0.',
    limit:
      'This argument freezes the vectors before rotation. Adding a real prefix can change earlier hidden states, the mask and the competing keys. It does not prove that an entire model generalizes to arbitrary lengths.',
    prompt: 'Why can a cached key go stale after reindexing the prompt?',
    check:
      'If its old rotation stays cached while the query uses a new coordinate system, their relative angle changes. Keep offsets consistent or recompute the affected states.',
    paper: '2104.09864',
    experiment: plot(
      'Rotate one arrow or both',
      'Begin with a 60° gap. Add the same rotation to both arrows, then compare against turning just the key.',
      'Extra angle (°)',
      [0, 360, 5, 90],
      [
        ['Both shifted', () => 0.5],
        ['Key only', (x) => Math.cos(degrees(60 + x))],
      ],
      (x) =>
        'With only the key shifted the angle becomes ' +
        (60 + x) +
        '°. Cosine gives ' +
        fmt(Math.cos(degrees(60 + x))) +
        '. The shared shift keeps the gap at 60°.',
    ),
  },
  {
    ...caseCatalog['batchnorm'],
    setup:
      'A channel has four readings. Your image always contributes 2. You replace the other three. Batch normalization is still using current batch statistics. Can the sign of your normalized reading change?',
    choices: [
      'Yes, when the mean crosses 2',
      'No, only weights matter',
      'Only if the variance is negative',
    ],
    key: 0,
    reason:
      'The channel first subtracts a mean estimated from its companions. That mean can land on either side of the same value.',
    formula: 'z = (x − mean) / √(variance + ε)',
    mechanism:
      'With [2, 0, 0, 0] the mean is 0.5 and variance is 0.75. With [2, 4, 4, 4] the mean is 3.5 and variance is still 0.75. Before any learned scale or shift, the normalized reading flips from about +1.73 to −1.73. A following ReLU can turn the feature off.',
    limit:
      'Typical inference uses frozen running statistics. Test a fixed image with different companions in evaluation mode and check whether running statistics are enabled. Disabling gradients alone does not switch modes. Convolutional batch normalization also pools spatial positions.',
    prompt: 'Could a frozen model still fail after a camera change?',
    check:
      'Yes. Frozen statistics make a reading independent of its neighbors, but the camera may shift the channel distribution away from its training mean.',
    paper: '1502.03167',
    experiment: plot(
      'Move the companions',
      'Hold one reading at 2. Change three identical companions together. Compare to a frozen mean of 1 and variance of 1. Use ε = 0.01.',
      'Companion reading',
      [0, 4, 0.05, 1],
      [
        ['Batch normalized', (x) => (0.75 * (2 - x)) / Math.sqrt(0.1875 * (2 - x) ** 2 + 0.01)],
        ['Frozen statistics', () => 1 / Math.sqrt(1.01)],
      ],
      (x) =>
        'Mean = ' +
        fmt((2 + 3 * x) / 4) +
        '. The centered feature is ' +
        fmt(0.75 * (2 - x)) +
        '. A positive denominator cannot reverse that sign.',
    ),
  },
  {
    ...caseCatalog['aliasing'],
    setup:
      'A stripe pattern repeats [1, 0] across an image. A stride-two sampler keeps positions 0, 2, 4 and so on. Shift the image one pixel with circular wrapping. What happens to the sampled row?',
    choices: ['Its average stays 0.5', 'Every one becomes zero', 'It shifts one output pixel'],
    key: 1,
    reason:
      'All sampled locations share one parity. A single shift swaps the parity you see, so the entire pattern can disappear.',
    formula: 'Raw y[j] = x[2j]       Smoothed y[j] = (x[2j] + x[2j+1]) / 2',
    mechanism:
      'Before sampling, the two phases contain identical counts of dark and light pixels. Keeping every other value makes both phases look constant, but at opposite brightnesses. This is aliasing. Averaging neighbors suppresses that rapidly alternating signal before information is discarded.',
    limit:
      'The average also removes evidence that stripes exist. For texture recognition, learn a local contrast feature before pooling, or keep a finer grid. Real filters and image boundaries complicate shift behavior.',
    prompt: 'What happens for a two-pixel shift?',
    check:
      'Here the pattern repeats exactly. For a general unbounded row, a shift by two input pixels simply shifts the stride-two output by one location.',
    paper: '1904.11486',
    experiment: plot(
      'Mix the two phases',
      'The first phase reads 1 and the second reads 0. Mix in some of the neighboring pixel before retaining every second sample.',
      'Neighbor weight (%)',
      [0, 100, 1, 0],
      [
        ['Original', (x) => 1 - x / 100],
        ['Shifted', (x) => x / 100],
      ],
      (x) =>
        'The difference is ' +
        fmt(Math.abs(1 - (2 * x) / 100)) +
        '. Equal weights cancel this particular oscillation.',
    ),
  },
  {
    ...caseCatalog['lora'],
    setup:
      'A frozen matrix gains an update BA. Matrix A starts random and B starts at zero. Which adapter matrix can receive a nonzero task gradient on the first backward pass?',
    choices: ['Only A', 'Only B', 'Neither'],
    key: 1,
    reason:
      'B blocks the path back to A. But B itself sees the nonzero activations produced by A, so it can start learning.',
    formula: '∂L/∂B = G Aᵀ       ∂L/∂A = Bᵀ G',
    mechanism:
      'Here G is the gradient with respect to the effective weight. Each entry of BA is a sum of products. Differentiating a product with respect to one factor leaves the other factor. For a scalar illustration, take A = 2, B = 0 and G = 3. The update starts at zero but the two gradients are 6 and 0.',
    limit:
      'After an optimizer step B can carry gradient to A. If both factors start at zero, neither receives a task gradient. Inspect gradients separately from weight decay and check the adapter scale.',
    prompt: 'Can a rank-four update change all entries in a 100 × 100 matrix?',
    check:
      'Yes. A dense outer product can already change every entry at rank one. Rank limits independent directions, not how many entries can move.',
    paper: '2106.09685',
    experiment: plot(
      'Unblock the gradient',
      'In a scalar slice, hold the upstream gradient at 3 and A at 2. Move B away from zero.',
      'B',
      [-2, 2, 0.05, 0],
      [
        ['Gradient of A', (x) => 3 * x],
        ['Gradient of B', () => 6],
      ],
      (x) =>
        'The forward update is ' +
        fmt(2 * x) +
        '. The gradient reaching A is 3 × ' +
        x +
        ' = ' +
        fmt(3 * x) +
        '.',
    ),
  },
  {
    ...caseCatalog['flash'],
    setup:
      'Two tiles have local maximum scores of 2 and 5. Each has a softmax normalizer of 2 after subtracting its own maximum. Can you simply average their local outputs?',
    choices: ['Yes, both totals are 2', 'No, their scales differ', 'Only with a causal mask'],
    key: 1,
    reason:
      'Local softmax throws away the scale of each group. Recover their relative masses by moving both groups to the same maximum before merging.',
    formula: 'Z = Z₁ exp(m₁ − m) + Z₂ exp(m₂ − m)      m = max(m₁, m₂)',
    mechanism:
      'The first tile contributes 2 exp(−3) and the second contributes 2. If their local outputs are 0 and 1, the merged output is about 0.953. The same factors rescale both the weighted sum of values and the denominator. Repeat this merge for each tile.',
    limit:
      'The result matches dense attention in real arithmetic, up to rounding in practice. Tiling reduces memory traffic. Computing every eligible score still takes quadratic work for full self-attention.',
    prompt: 'Why subtract the maximum at all?',
    check:
      'It keeps every exponential at most one. The common factor cancels when dividing by the sum. A fully masked row needs special handling because it has no finite maximum.',
    paper: '2205.14135',
    experiment: plot(
      'Merge two tiles',
      'The local outputs are 0 and 1. Both local sums are 2. Change the second maximum relative to the first.',
      'Difference in maxima',
      [-6, 6, 0.1, 3],
      [
        ['Merged output', logistic],
        ['Simple mean', () => 0.5],
      ],
      (x) =>
        'The second tile has ' +
        fmt(Math.exp(x)) +
        ' times the mass of the first. Its share is ' +
        fmt(logistic(x)) +
        '.',
    ),
  },
  {
    ...caseCatalog['nms'],
    setup:
      'Two overlapping cars receive accurate boxes with scores 0.97 and 0.96. Their intersection over union is 0.6. Greedy same-class suppression discards overlaps above 0.5. What survives?',
    choices: ['Both cars', 'Neither car', 'Only the higher score'],
    key: 2,
    reason:
      'The rule assumes heavy overlap signals duplicate detections. It has no direct knowledge that the boxes belong to different cars.',
    formula: 'IoU = intersection area / (area A + area B − intersection area)',
    mechanism:
      'Sort candidates by confidence, accept the first and compare the rest with that accepted box. If each area is 100 and the shared area is 75, the union is 125. The ratio 75/125 exceeds the cutoff. Even a nearly perfect second confidence cannot rescue that box.',
    limit:
      'Raising the cutoff can protect crowded scenes and admit more duplicates elsewhere. Compare recall before and after suppression by crowd density. Soft-NMS instead reduces competing scores according to overlap.',
    prompt: 'Does a higher confidence threshold recover the second car?',
    check:
      'No. It can only remove candidates here. Inspect the boxes before suppression and tune the overlap rule separately.',
    paper: '1704.04503',
    experiment: plot(
      'Separate two equal boxes',
      'Two boxes are each 100 pixels wide at the same height and vertical position. Shift one horizontally. Suppress only above the cutoff.',
      'Horizontal shift (px)',
      [0, 100, 1, 25],
      [
        ['Overlap (IoU)', iou],
        ['Cutoff', () => 0.5],
      ],
      (x) =>
        'Intersection width ' +
        (100 - x) +
        ', union width ' +
        (100 + x) +
        '. ' +
        (iou(x) > 0.5 ? 'The second box is removed.' : 'Both boxes survive.'),
    ),
  },
  {
    ...caseCatalog['moe'],
    setup:
      'A top-one router sends 64 tokens across four experts. Each expert can process 16 tokens. One gets 40 requests. Unserved requests skip the expert update. How many must miss that update at minimum?',
    choices: ['24', '0', '40'],
    key: 0,
    reason:
      'Capacity is local. The busy expert can process 16 of its 40 requests. Spare slots on another expert are useless unless the routing rule lets them take overflow.',
    formula: 'Unserved tokens = Σ max(0, requests to expert − local capacity)',
    mechanism:
      'In a [40, 8, 8, 8] split, each quiet expert has eight free slots. Demand and total capacity both equal 64, but only 16 + 8 + 8 + 8 = 40 requests are served. With a residual path, overflow tokens can continue without that expert’s update.',
    limit:
      'Other implementations reroute or process all tokens with variable workloads. Measure the per-expert load histogram and overflow before blaming model size. Extra capacity can trade memory for fewer skipped updates.',
    prompt: 'Would doubling every local capacity eliminate overflow for this split?',
    check:
      'No. The busiest expert would still have eight more requests than slots. Improving the routing balance can be cheaper.',
    paper: '2101.03961',
    experiment: plot(
      'Overload a single expert',
      'Spread remaining requests evenly across three other experts. Compare fixed capacities of 16 and 24.',
      'Requests to expert one',
      [16, 64, 1, 40],
      [
        ['Skipped at 16', (x) => x - 16],
        ['Skipped at 24', (x) => Math.max(0, x - 24)],
      ],
      (x) =>
        'The busiest expert gets ' +
        x +
        ' of 64 requests. At capacity 16, ' +
        (x - 16) +
        ' updates are skipped despite ' +
        (x - 16) +
        ' unused slots elsewhere.',
    ),
  },
  {
    ...caseCatalog['clip'],
    setup:
      'An image and its caption score 4 after scaling. One distractor scores 0. You keep both scores fixed but add 99 more distractors scoring 0. What happens to the caption’s probability?',
    choices: ['It stays fixed', 'It falls below 50%', 'It increases'],
    key: 1,
    reason:
      'Softmax divides by the total mass of all candidates. Many weak competitors can outweigh one strong match without changing which caption ranks first.',
    formula: 'P(match) = exp(4) / (exp(4) + N exp(0))',
    mechanism:
      'The caption contributes about 54.6 units. With one competitor the fraction is 98.2%. With 100 competitors it becomes 35.3%. Zero-shot classification compares text and image embeddings in a shared space. Its normalized score depends on which descriptions you supply.',
    limit:
      'Using this number as a fixed probability across different label sets is risky. Keep prompts and class lists consistent for calibration. Some nominal distractors may describe the image equally well.',
    prompt: 'What if you duplicate the winning caption exactly once?',
    check:
      'The two copies tie. Each receives less than half of the total when other candidates remain. Their combined share grows because you counted the same evidence twice.',
    paper: '2103.00020',
    experiment: plot(
      'Expand the label list',
      'A score gap of four is held fixed. Add equally weak competing prompts. Find the point where the winner falls below one half.',
      'Competing prompts',
      [1, 150, 1, 100],
      [
        ['Winner share (%)', (x) => 100 * mass(x)],
        ['Half', () => 50],
      ],
      (x) => '54.6 / (54.6 + ' + x + ') ≈ ' + fmt(100 * mass(x)) + '%. Rank is still one.',
    ),
  },
  {
    ...caseCatalog['dpo'],
    setup:
      'Two answers start with probabilities 0.4 and 0.2 under the reference model. The policy now assigns 0.3 and 0.1. The first is preferred. Does the pairwise DPO objective improve relative to initialization?',
    choices: ['No, the winner lost mass', 'It is unchanged', 'Yes, its relative odds grew'],
    key: 2,
    reason:
      'The winner-to-loser ratio rises from two to three. The pairwise loss rewards that relative change, even when both individual probabilities decrease.',
    formula: 'margin = β × ln[(Pwin / Plose) / (Rwin / Rlose)]',
    mechanism:
      'P comes from the updated policy and R from a frozen reference, for the same prompt and complete responses. With β = 1 the margin is ln(1.5). A sigmoid converts this to 0.6, up from 0.5. The negative log of that preference score falls from 0.693 to 0.511.',
    limit:
      'The preference score compares this pair. It does not certify absolute answer quality or factuality. Track held-out preferences, individual log probabilities and task performance.',
    prompt: 'What if both original probabilities are halved?',
    check:
      'The ratio stays at two. This pair supplies the same loss even though other responses absorbed half the original probability mass.',
    paper: '2305.18290',
    experiment: plot(
      'Keep the winner fixed',
      'Hold the preferred probability at 30% and the reference odds at two. Vary the rejected probability with β = 1.',
      'Rejected probability (%)',
      [1, 60, 1, 10],
      [
        ['Preference score (%)', (x) => 3000 / (30 + 2 * x)],
        ['Original score (%)', () => 50],
      ],
      (x) =>
        'Updated odds = 30 / ' +
        x +
        ' = ' +
        fmt(30 / x) +
        '. ' +
        (x < 15
          ? 'The pairwise loss improves.'
          : x === 15
            ? 'The margin is zero.'
            : 'The pairwise loss gets worse.'),
    ),
  },
  {
    ...caseCatalog['sampling'],
    setup:
      'The next-token distribution is [50%, 25%, 15%, 7%, 3%]. Keep the smallest ranked prefix reaching at least p. Move p from 50% to 51%. What changes?',
    choices: ['One token becomes two', 'All five stay eligible', 'The ranking reverses'],
    key: 0,
    reason:
      'The first token alone just meets 50%. At 51% the whole second token enters the set. The sampler then normalizes the retained probabilities.',
    formula: 'P′(i) = P(i) / retained mass     for retained tokens',
    mechanism:
      'At the lower cutoff, the first token is certain. At the higher cutoff, the retained mass is 0.75. The first token now has probability 0.5 / 0.75 = 2/3 and the second has 1/3. The original model scores did not move.',
    limit:
      'Apply temperature before top-p in this example. Changing the order can change membership. Implementations may enforce a minimum number of candidates or use a different tie convention.',
    prompt: 'Can top-p = 90% ever sample the fourth token here?',
    check:
      'The first three reach 90% exactly, so the fourth stays out under this rule. At 91% it enters with probability 7/97.',
    paper: '1904.09751',
    experiment: plot(
      'Cross the cutoff',
      'Watch the leading token’s post-filter probability at 50%, 75% and 90%.',
      'Top-p (%)',
      [1, 100, 1, 51],
      [
        ['Leader after (%)', (x) => 5000 / [50, 75, 90, 97, 100][topP(x) - 1]],
        ['Leader before (%)', () => 50],
      ],
      (x) =>
        topP(x) +
        ' eligible out of five. The retained mass is ' +
        [50, 75, 90, 97, 100][topP(x) - 1] +
        '%.',
    ),
  },
  {
    ...caseCatalog['stochastic-depth'],
    setup:
      'A block outputs x + bF(x)/p during training. A coin b is one with probability p. Take x = −1, F(x) = 1 and p = 0.5. Compare the mean after ReLU with deterministic evaluation.',
    choices: ['Both are zero', 'Training averages 0.5, evaluation gives 0', 'Both are 0.5'],
    key: 1,
    reason:
      'The rescaling preserves the expected sum before the activation. Clipping negative numbers changes the average afterward.',
    formula: 'E[ReLU(z)] can differ from ReLU(E[z])',
    mechanism:
      'Bypassing gives −1, which becomes zero. Keeping the branch gives −1 + 1/0.5 = 1, which stays one. Averaging the two yields 0.5. At evaluation, the unscaled branch gives −1 + 1 = 0.',
    limit:
      'This uses inverted scaling during training. The original stochastic-depth convention scales the branch at test time instead. Specify the convention and mask granularity before comparing implementations. Random training bypasses and deleting a trained block are different interventions.',
    prompt: 'What if every possible sum were positive?',
    check:
      'ReLU would act as the identity on all of them. In this isolated step the expected activations would then match.',
    paper: '1603.09382',
    experiment: plot(
      'Vary the survival rate',
      'Use the same x and update. Change how often the branch runs during training.',
      'Survival probability (%)',
      [10, 100, 1, 50],
      [
        ['Mean after ReLU', (x) => 1 - x / 100],
        ['Evaluation', () => 0],
      ],
      (x) =>
        'The surviving value is ' +
        fmt(100 / x - 1) +
        '. Multiply by ' +
        x +
        '% to get ' +
        fmt(1 - x / 100) +
        '.',
    ),
  },
  {
    ...caseCatalog['seg-gate'],
    setup:
      'Two feature channels each have value 2. The classifier gives them weights +1 and −1. An attention gate leaves the first alone and scales the second by 0.25. Can the target probability increase?',
    choices: ['No, a gate only shrinks', 'Only with a bias', 'Yes, it suppresses opposing evidence'],
    key: 2,
    reason:
      'Feature magnitude and class evidence carry different signs. Shrinking a negatively weighted feature increases the sum seen by the classifier.',
    formula: 'logit = 2 × 1 − 2 × gate     probability = sigmoid(logit)',
    mechanism:
      'The ungated logit is zero and its probability is one half. With the second gate at 0.25, the negative contribution falls to −0.5. The logit rises to 1.5 and the probability to about 0.818. A bright gate alone cannot identify the direction of the effect.',
    limit:
      'This freezes the readout and other features. Real CBAM gates depend on the input and a following layer can mix channels again. To test a causal claim, intervene at a named activation and compare the resulting target score on held-out examples.',
    prompt: 'Could the same intervention lower another class score?',
    check:
      'Yes. A class with a positive coefficient on that second feature loses evidence when the feature shrinks.',
    paper: '1807.06521',
    experiment: plot(
      'Reverse the readout',
      'Scale the same second feature for two opposite binary logits. Both start tied when the gate is one.',
      'Second channel gate',
      [0, 1, 0.01, 0.25],
      [
        ['Class A (%)', (x) => 100 * logistic(2 - 2 * x)],
        ['Class B (%)', (x) => 100 * logistic(2 * x - 2)],
      ],
      (x) =>
        'Target logit = 2 − ' +
        fmt(2 * x) +
        ' = ' +
        fmt(2 - 2 * x) +
        '. Opposite readout signs turn one intervention into opposite changes.',
    ),
  },
  {
    ...caseCatalog['latent'],
    setup:
      'For every input the encoder returns exactly the same standard normal distribution as the prior. A powerful autoregressive decoder still predicts the training sequences well from earlier tokens. What does a fresh latent sample reveal about its input?',
    choices: ['Nothing about that specific input', 'Only sequence length', 'All the missing details'],
    key: 0,
    reason:
      'Every input generates the same distribution over codes. The decoder can learn from the previous tokens while ignoring the latent channel. This failure mode is called posterior collapse.',
    formula: 'KL(N(μ, 1) ∥ N(0, 1)) = μ² / 2',
    mechanism:
      'Consider two inputs with unit-variance posteriors centered at +μ and −μ. At μ = 0 the distributions coincide. Seeing z = 1 tells you no more than the prior odds. With equal prior odds and μ = 1 the likelihood ratio at z = 1 is exp(2), favoring the positive input.',
    limit:
      'A nonzero average KL alone cannot guarantee useful encoding. Both inputs could share the same shifted posterior. Shuffle latent codes across a batch while holding the other decoder inputs fixed and measure the reconstruction change.',
    prompt: 'What happens if both inputs use N(2, 1)?',
    check:
      'Each pays a KL cost of 2 relative to the prior. The likelihood ratio is still one everywhere, so the sample cannot identify the input.',
    paper: '1312.6114',
    experiment: plot(
      'Read the same sample',
      'Observe z = 1 under two unit-variance posteriors centered at opposite means. Compare probability densities at that point.',
      'Mean separation (half)',
      [0, 3, 0.05, 1],
      [
        ['Positive mean', (x) => pi(1 - x) / Math.sqrt(2 * Math.PI)],
        ['Negative mean', (x) => pi(1 + x) / Math.sqrt(2 * Math.PI)],
      ],
      (x) =>
        'The density ratio is exp(2 × ' +
        x +
        ') = ' +
        fmt(Math.exp(2 * x)) +
        '. These heights are densities, not probabilities of an exact point.',
    ),
  },
  {
    ...caseCatalog['ctc'],
    setup:
      'A speech recognizer uses connectionist temporal classification (CTC). It emits one character or blank per frame. After compressing audio to four frames, can it produce the four letters of “book”?',
    choices: ['Yes, one frame per letter', 'No, it needs at least five', 'Only if the o scores tie'],
    key: 1,
    reason:
      'CTC first merges adjacent repeated labels, then removes blanks. The two o labels need a separating blank or they collapse into one.',
    formula: 'Minimum frames = target length + number of adjacent identical pairs',
    mechanism:
      'Read b, o, o, k from left to right. Merging repeats gives b, o, k. Instead use b, o, blank, o, k. The two o labels survive merging, then removing the blank gives book. Several valid frame alignments can represent the same word. CTC training sums their probabilities.',
    limit:
      'No optimizer can recover the missing frame. Reduce the encoder stride, provide more frames or revisit the units. A vocabulary containing oo as one token changes the count.',
    prompt: 'How many frames does “aaa” require?',
    check:
      'Three letter frames and two blank separators make five. Nonconsecutive repeats like the two a characters in “aba” do not need extra blanks.',
    paper: 'https://www.cs.toronto.edu/~graves/icml_2006.pdf',
    experiment: plot(
      'Count feasible alignments',
      'Compare book with boat. Both have four letters. Each extra frame can extend a run or add a blank.',
      'Output frames',
      [3, 10, 1, 4],
      [
        ['Paths for book', (x) => paths(x, 1)],
        ['Paths for boat', (x) => paths(x, 0)],
      ],
      (x) =>
        'There are ' +
        paths(x, 1) +
        ' valid paths for book. After mandatory frames, distribute extras among four letter runs and five blank spaces. At five frames book has only one legal path.',
    ),
  },
  {
    ...caseCatalog['smoothing'],
    setup:
      'Two connected nodes start with scalar features 1 and −1. At every step each keeps 75% of its own feature and takes 25% from the other. Both updates use the previous step. After ten layers, how much of the original gap remains?',
    choices: ['Around 75%', 'Exactly half', 'Less than 0.1%'],
    key: 2,
    reason:
      'The nodes move toward each other simultaneously. Each step halves the difference, leaving just 1/1,024 of the original gap after ten steps.',
    formula: 'a′ − b′ = (0.75a + 0.25b) − (0.75b + 0.25a) = 0.5(a − b)',
    mechanism:
      'The mean is unchanged because the two new values still sum to a + b. The contrast shrinks because neighboring information enters with opposite sign in the difference. Repetition preserves the shared component and removes what distinguishes the nodes.',
    limit:
      'This is a two-node linear example. Learned transformations, graph structure, skip connections and normalization change the dynamics. Measure node distances and class separation by depth. A small distance alone cannot prove classification failure.',
    prompt: 'Does raising the neighbor weight to 100% make both nodes identical immediately?',
    check:
      'They exchange features at every step. The gap changes sign with its magnitude intact. A neighbor weight of 50% would average them into the same value immediately.',
    paper: '1801.07606',
    experiment: plot(
      'Watch contrast decay',
      'Compare a 25% neighbor weight with a 10% neighbor weight. Both nodes update together.',
      'Message-passing layers',
      [0, 12, 1, 5],
      [
        ['Gap at 25%', (x) => 2 * 0.5 ** x],
        ['Gap at 10%', (x) => 2 * 0.8 ** x],
      ],
      (x) =>
        'With a 25% neighbor weight, ' +
        fmt(100 * 0.5 ** x) +
        '% of the original separation remains. With 10%, ' +
        fmt(100 * 0.8 ** x) +
        '% remains.',
    ),
  },
  {
    ...caseCatalog['double-q'],
    setup:
      'Two actions both have true value zero. Each estimate independently adds +2 or −2 with equal probability. A Q-learning target uses the larger estimate. What is the expected maximum?',
    choices: ['+1', '0', '+2'],
    key: 0,
    reason:
      'Three of four equally likely pairs have a positive maximum. Only the pair (−2, −2) gives a negative maximum. The average is one.',
    formula: 'E[max(Q₁, Q₂)] = (2 + 2 + 2 − 2) / 4 = 1',
    mechanism:
      'Selection favors positive noise. If another estimator with independent, zero-mean errors evaluates the chosen action, it has no reason to repeat that favorable error. Its expected estimate for this example is zero. In Double DQN the online network selects the action and a target network evaluates it.',
    limit:
      'Real estimators can share data and weights. Their errors need not be independent. Double estimation can still be biased, and choosing a weak action can introduce underestimation. This case isolates the next-state value before multiplying by the discount.',
    prompt: 'What if the estimators make exactly the same errors?',
    check:
      'Selection and evaluation use identical numbers, so the bias is back. A separate variable name cannot decorrelate the estimates.',
    paper: '1509.06461',
    experiment: plot(
      'Increase the estimation noise',
      'Each action gets an error of plus or minus the selected size. Compare the expected estimates for shared selection and evaluation versus independent evaluation.',
      'Absolute error',
      [0, 5, 0.1, 2],
      [
        ['Same estimator', (x) => x / 2],
        ['Independent evaluator', () => 0],
      ],
      (x) =>
        'Three positive maxima and one negative maximum give ' +
        fmt(x / 2) +
        '. An independent evaluation cancels the positive and negative errors in expectation.',
    ),
  },
]

function paths(frames: number, repeats: number) {
  const extra = frames - 4 - repeats
  if (extra < 0) return 0
  let n = 1
  for (let k = 1; k <= 8; k++) n = (n * (extra + k)) / k
  return Math.round(n)
}
