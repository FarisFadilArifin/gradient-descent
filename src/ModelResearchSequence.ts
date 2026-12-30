import { number as n, sigmoid, paper, type Probe } from './ModelResearchSpec.ts'

export const sequenceResearch: Record<string, Probe> = {
  rnn: {
    title: 'Can a stable recurrence amplify a gradient?',
    setup:
      'Both recurrent matrices have eigenvalues 0.8. In one model, the first state also receives twice the previous second state. Start with a unit gradient on the final first state.',
    control: 'Steps backward',
    range: [0, 30, 1, 5],
    discrete: true,
    metric: 'Gradient norm',
    labels: ['Independent coordinates', 'Coupled coordinates'],
    values: (t) => [0.8 ** t, Math.hypot(0.8 ** t, 2 * t * 0.8 ** (t - 1))],
    explain: (t, a, b) =>
      'Coupling gives a norm of ' +
      n(b) +
      '. ' +
      (b > 1
        ? 'The gradient has grown even though both eigenvalues are below one.'
        : 'The transient growth eventually gives way to exponential decay.'),
    derive:
      'For an upper triangular matrix with diagonal 0.8 and upper entry 2, there are t possible steps at which the signal can cross coordinates. The transposed power sends [1, 0] to [0.8ᵗ, 2t × 0.8ᵗ⁻¹].',
    check:
      'Compare unit gradients seeded on each coordinate. Record the largest singular value of the matrix power as well as its eigenvalues. In a nonlinear network, repeat with the actual sequence of local Jacobians.',
  },
  lstm: {
    title: 'When does the forget gate underestimate the full gradient?',
    setup:
      'At stored state c = 0.8, the output is h = 0.75 tanh(c). Feed h back into the next forget gate. Adjust its bias to keep the gate at 0.85 while varying the feedback weight.',
    control: 'Feedback weight',
    range: [-12, 12, 0.5, 6],
    metric: 'Derivative of the next state with respect to c',
    labels: ['Gate treated as fixed', 'Through the gate'],
    values: (w) => [0.85, 0.85 + 0.8 * 0.85 * 0.15 * w * 0.75 * (1 - Math.tanh(0.8) ** 2)],
    explain: (w, a, b) =>
      'The stored value is unchanged in every run. The extra gradient path contributes ' +
      n(b - a) +
      '. ' +
      (b > 1 ? 'A small perturbation now grows locally.' : 'The perturbation still shrinks locally.'),
    derive:
      'The update is c′ = f(c)c + 0.1, with f = sigmoid(wh + bias). At the reference point set bias = ln(0.85/0.15) − wh. The product rule gives f + c f(1 − f)w × 0.75(1 − tanh²(c)).',
    check:
      'Compute the bias once at 0.8, then hold it fixed while perturbing c by ±0.0001. Recomputing the bias after each perturbation cancels the extra path. In a full cell the input and candidate gates may add more paths.',
  },
  gru: {
    title: 'Can moving reset change a prediction with the same weights?',
    setup:
      'The previous state is [1, 2]. A recurrent projection swaps the coordinates. The first reset gate is 0.2. Move the second gate while the update gate retains half the old state.',
    control: 'Second reset gate',
    range: [0, 1, 0.025, 0.8],
    metric: 'First output coordinate',
    labels: ['Reset before projection', 'Reset after projection'],
    values: (r) => [0.5 + 0.5 * Math.tanh(2 * r), 0.5 + 0.5 * Math.tanh(0.4)],
    explain: (r, a, b) =>
      Math.abs(r - 0.2) < 1e-7
        ? 'Equal reset values commute with the swap.'
        : 'The two implementations differ by ' +
          n(Math.abs(a - b)) +
          '. The first coordinate is controlled by a different gate in each order.',
    derive:
      'Resetting first gives W(r ⊙ h). Resetting last gives r ⊙ Wh. For the swap these first coordinates are 2r₂ and 2r₁. Apply tanh to form the candidate, then average it with the previous first coordinate.',
    check:
      'When porting weights, compare a single time step with unequal reset gates, a nondiagonal recurrent matrix and zero biases. Then add recurrent biases separately. Matching dimensions and gate names alone cannot establish equivalence.',
  },
  wavenet: {
    title: 'What is the memory cost of avoiding redundant audio work?',
    setup:
      'Use a causal stack with two taps, 32 channels and dilation 1, 2, 4 and so on. Compare saving just the history each layer needs with allocating the longest delay to every layer.',
    control: 'Layers',
    range: [1, 12, 1, 9],
    discrete: true,
    metric: 'History storage in KiB, one stream',
    labels: ['Per-layer buffers', 'Uniform buffers'],
    values: (l) => [(2 ** l - 1) / 16, (l * 2 ** (l - 1)) / 16],
    explain: (l, a, b) =>
      'The largest delay is ' +
      2 ** (l - 1) +
      ' samples. Separate circular buffers save ' +
      n(b - a) +
      ' KiB. Each layer can fetch one delayed vector instead of replaying the past.',
    derive:
      'Each layer caches d previous vectors for dilation d. A vector contains 32 half-precision values, or 64 bytes. The geometric series of delays sums to 2ᴸ − 1. Uniform allocation reserves L × 2ᴸ⁻¹ vectors.',
    check:
      'Compare incremental output with a full causal pass on the same audio, including the zero-padded beginning. Test exactly when each buffer wraps. Reading after overwriting the oldest entry shifts the effective delay.',
  },
  mamba: {
    title: 'Can you summarize a sequence chunk and still reverse its order?',
    setup:
      'Start at zero. Chunk A pulls the state toward +1 for a variable duration. Chunk B halves the current state and subtracts 0.5. Compare the two orders.',
    control: 'Duration of A',
    range: [0, 5, 0.1, 1],
    metric: 'Final scalar state',
    labels: ['A then B', 'B then A'],
    values: (t) => [-0.5 * Math.exp(-t), 1 - 1.5 * Math.exp(-t)],
    explain: (t, a, b) =>
      'The same two updates end ' +
      n(b - a) +
      ' apart. A parallel scan can regroup consecutive chunks, but it must preserve their order.',
    derive:
      'Write a chunk as (a, b) acting by ah + b. A has coefficients (exp(−t), 1 − exp(−t)). Applying A then B yields (aᴮaᴬ, aᴮbᴬ + bᴮ). This operation is associative because it composes functions. It is generally noncommutative.',
    check:
      'Precompute the input-dependent coefficients and compare a serial recurrence with several chunk sizes. Pass the final state of one chunk into the next. Separate rounding differences from the large discontinuity caused by resetting at chunk boundaries.',
  },
  word2vec: {
    title: 'How does the noise distribution move a word vector’s target?',
    setup:
      'For a particular center word, a rare context occurs in 2% of its pairs. The corpus has just two contexts with frequencies 1% and 99%. Draw five negatives per pair and vary the exponent on the frequencies.',
    control: 'Noise exponent',
    range: [0, 1.5, 0.05, 0.75],
    metric: 'Optimal unconstrained dot product',
    labels: ['Frequency noise', 'Power-law noise'],
    values: (t) => [Math.log(0.02 / 0.05), Math.log((0.02 * (1 + 99 ** t)) / 5)],
    explain: (t, a, b) =>
      'The sampler draws the rare context ' +
      n(100 / (1 + 99 ** t)) +
      '% of the time. ' +
      (b < 0
        ? 'Negatives outweigh observed pairs, so the optimum is negative.'
        : 'The target has crossed zero despite identical observed pairs.'),
    derive:
      'For score s, maximize p log σ(s) + 5q log σ(−s). Setting the derivative to zero gives s = ln(p / 5q). Normalizing the two powered frequencies gives q = 1 / (1 + 99ᵗ). A finite embedding shares coordinates across many such scores.',
    check:
      'Fit a single scalar first. Then constrain several scores to share a low-dimensional embedding. Estimate the actual sampler distribution from draws before blaming the optimizer for a mismatch.',
    reference: [
      'Levy & Goldberg · Implicit matrix factorization',
      'https://proceedings.neurips.cc/paper_files/paper/2014/hash/b78666971ceae55a8e87efb7cbfd9ad4-Abstract.html',
    ],
  },
  transformer: {
    title: 'When does a sharper match make attention harder to train?',
    setup:
      'Two keys have a raw score gap equal to the square root of the head width. Measure how much the first attention share changes when its raw score increases slightly.',
    control: 'Head width',
    range: [1, 144, 1, 16],
    metric: 'Derivative with respect to the raw dot product',
    labels: ['Without scaling', 'Divide by √width'],
    values: (d) => {
      const p = sigmoid(Math.sqrt(d)),
        q = sigmoid(1)
      return [p * (1 - p), (q * (1 - q)) / Math.sqrt(d)]
    },
    explain: (d, a, b) =>
      'The winning share reaches ' +
      n(100 * sigmoid(Math.sqrt(d))) +
      '% without scaling. ' +
      (b > a
        ? 'Saturation now costs more gradient than the scaling factor.'
        : 'The two derivatives still have similar scale.'),
    derive:
      'For two scores the first share is σ(gap). Its derivative is p(1 − p). Dividing scores by √d keeps this example’s effective gap at 1 but also introduces the chain-rule factor 1/√d.',
    check:
      'Hold query and key variances fixed across widths. Inspect score variance, entropy and gradient norms before training. Correlated coordinates or normalized projections can invalidate the usual independent-coordinate variance argument.',
  },
  bert: {
    title: 'What does dynamic masking change after many passes?',
    setup:
      'Consider a passage of 100 eligible tokens. Select each independently with probability 0.15 per pass. Either reuse the first selection or draw a new mask on every pass.',
    control: 'Passes through the passage',
    range: [1, 30, 1, 8],
    metric: 'Expected distinct prediction targets',
    labels: ['One fixed mask', 'Resampled masks'],
    values: (t) => [15, 100 * (1 - 0.85 ** t)],
    explain: (t, a, b) =>
      'Both methods average ' +
      15 * t +
      ' prediction events. Resampling reaches about ' +
      n(b - a) +
      ' more distinct positions without increasing that budget.',
    derive:
      'A token avoids selection with probability 0.85ᵗ. Subtract from one and sum over tokens. This counts loss targets, including selected positions left unchanged by the corruption rule. A finite bank of precomputed masks is a third design.',
    check:
      'Fix optimizer updates and the number of target positions. Compare on the same held-out corruption patterns. Track mask coverage separately from validation loss, since new targets do not guarantee better transfer.',
    reference: paper('1907.11692', 'Liu et al. · RoBERTa masking study'),
  },
  gpt: {
    title: 'Can two correct loss calculations produce different updates?',
    setup:
      'One microbatch has 10 valid next-token targets with mean loss 3. A second has more valid targets with mean loss 1. Compare averaging their means with averaging over tokens.',
    control: 'Targets in the second batch',
    range: [10, 200, 5, 90],
    metric: 'Training loss in nats',
    labels: ['Equal batch weights', 'Equal token weights'],
    values: (t) => [2, (30 + t) / (10 + t)],
    explain: (t, a, b) =>
      'The shorter batch contributes 50% in one objective and ' +
      n(1000 / (t + 10)) +
      '% in the other. The losses differ by ' +
      n(a - b) +
      ' despite identical predictions.',
    derive:
      'Each mean has already divided by its own number of valid labels. Multiply back by that count to recover a sum, then divide the total by all valid targets. Count labels after causal shifting and ignoring padding.',
    check:
      'Disable dropout and compare the accumulated gradients with one concatenated batch using the same attention boundaries. Under distributed training account for whether the communication step sums or averages worker gradients.',
  },
  llama: {
    title: 'Does sliding an entire prompt change a rotary attention score?',
    setup:
      'Use one pair of coordinates with identical unit query and key before rotation. They sit three tokens apart. Shift both positions together, then simulate a cache bug that leaves the key at its old position.',
    control: 'Position offset',
    range: [0, 24, 1, 7],
    metric: 'Unscaled query–key dot product',
    labels: ['Both positions updated', 'Stale key position'],
    values: (s) => [Math.cos(0.75), Math.cos((3 + s) * 0.25)],
    explain: (s, a, b) =>
      'The intended angle stays at 0.75 radians. The stale cache changes it to ' +
      n(0.25 * (3 + s)) +
      ' radians, moving the score by ' +
      n(b - a) +
      '.',
    derive:
      'Each position advances by 0.25 radians. The dot product of two rotated unit vectors is cos(θquery − θkey). A common offset cancels. This example isolates one frequency pair with a fixed frequency schedule.',
    check:
      'Compare cached and full-prefix logits with identical position IDs. Then shift both positions, including cached keys. Evicting old tokens also changes the visible context, so keep the allowed key set fixed in this test.',
    reference: paper('2104.09864', 'Su et al. · Rotary position embeddings'),
  },
  moe: {
    title: 'Can experts sit idle while tokens overflow?',
    setup:
      'Route 128 tokens to four experts. The busiest expert gets the selected count, and the rest split evenly. Compare buffers with 32 or 40 slots per expert. A token cannot switch experts after routing.',
    control: 'Tokens sent to expert one',
    range: [32, 128, 3, 65],
    discrete: true,
    metric: 'Tokens missing their expert computation',
    labels: ['32 slots each', '40 slots each'],
    values: (k) => [k - 32, Math.max(0, k - 40)],
    explain: (k, a, b) =>
      'The larger allocation reserves 160 slots in total. ' +
      (b
        ? 'Even with ' + (32 + b) + ' unused slots, ' + b + ' routed tokens cannot fit.'
        : 'All routed tokens fit this time.'),
    derive:
      'Overflow is the sum of max(assigned − capacity, 0) over experts. Here only the first can overflow. A capacity factor of 1.25 gives 1.25 × 128 / 4 = 40 slots per expert. A skipped branch may still have a residual path.',
    check:
      'Log requested and accepted counts separately. A perfectly flat histogram after clipping can conceal unequal demand. Compare dropped-token rate and latency at the same routing scores before changing a load-balancing penalty.',
    reference: paper('2101.03961', 'Fedus et al. · Switch Transformers'),
  },
}
