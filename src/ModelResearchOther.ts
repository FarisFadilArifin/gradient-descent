import { number as n, sigmoid, paper, type Probe } from './ModelResearchSpec.ts'
const leaky = (x: number) => (x < 0 ? 0.2 * x : x)

export const otherResearch: Record<string, Probe> = {
  vae: {
    title: 'When does a decoder stop rewarding information in the code?',
    setup:
      'Encode a fixed input x = 2 with a Gaussian of mean m and unit variance. The decoder predicts a × z with unit observation variance. Vary the decoder slope a and solve for the best encoder mean.',
    control: 'Decoder slope a',
    range: [0, 3, 0.05, 0.4],
    metric: 'Optimal encoder mean',
    labels: ['KL weight 1', 'KL weight 4'],
    values: (a) => [(2 * a) / (a * a + 1), (2 * a) / (a * a + 4)],
    explain: (a, m) =>
      a === 0
        ? 'The decoder ignores its input. Matching the prior is optimal for both objectives.'
        : 'The first mean is ' +
          n(m) +
          '. Its decoded mean is ' +
          n(a * m) +
          '. A smaller latent value can still carry information when decoder gain is high.',
    derive:
      'Up to constants, expected loss is ½[(2 − am)² + a²] + βm²/2. The KL term uses a standard normal prior. Set the derivative to zero to obtain m = 2a / (a² + β). This optimizes one mean with the decoder held fixed.',
    check:
      'Shuffle latent codes across a batch without changing the decoder. Compare reconstruction error and per-dimension KL. A weak response to shuffling together with near-zero KL is evidence for collapse. A small mean alone is inconclusive.',
  },
  gan: {
    title: 'Which generator loss still learns from an obvious fake?',
    setup:
      'The discriminator gives a generated example a raw score s. Its probability of being real is sigmoid(s). Keep the discriminator fixed and compare the generator gradients through the same score.',
    control: 'Discriminator logit s',
    range: [-9, 6, 0.25, -4],
    metric: 'Absolute loss derivative with respect to s',
    labels: ['Minimax generator', 'Non-saturating generator'],
    values: (s) => [sigmoid(s), 1 - sigmoid(s)],
    explain: (s, a, b) =>
      'Both objectives push this score up. ' +
      (a < b
        ? 'The non-saturating signal is ' + n(b / a) + ' times larger here.'
        : a === b
          ? 'The two local magnitudes agree.'
          : 'The minimax signal is larger on this convincing example.'),
    derive:
      'Write p = sigmoid(s), so dp/ds = p(1 − p). Differentiating ln(1 − p) gives −p. Differentiating −ln(p) gives p − 1. These are gradients at the logit. Generator parameters also depend on the discriminator’s input Jacobian.',
    check:
      'Use the same sampled noise and frozen discriminator for both backward passes. Compare gradients at the logit, generated input and generator parameters. A strong logit gradient cannot rescue a discriminator that is locally flat in image space.',
  },
  diffusion: {
    title: 'How much can a tiny prediction error distort the clean estimate?',
    setup:
      'Write a noisy sample as xₜ = αx₀ + σε with α² + σ² = 1. Make the same absolute error of 0.05 in either a noise prediction or a velocity prediction. Vary the remaining signal α.',
    control: 'Signal coefficient α',
    range: [0.05, 1, 0.025, 0.25],
    metric: 'Absolute error in the recovered x₀',
    labels: ['Predict noise', 'Predict velocity'],
    values: (a) => {
      const s = Math.sqrt(1 - a * a)
      return [(0.05 * s) / a, 0.05 * s]
    },
    explain: (a, x, y) =>
      a === 1
        ? 'The observed sample is already clean, so neither prediction affects it.'
        : 'The noise error is amplified by a factor of ' +
          n(x / y) +
          ' relative to the velocity error. Actual trained models need not have equal errors.',
    derive:
      'Noise prediction uses x₀ = (xₜ − σε)/α. Define velocity v = αε − σx₀. Invert the two-coordinate rotation to get x₀ = αxₜ − σv. The corresponding absolute error multipliers are σ/α and σ.',
    check:
      'Use identical clean examples, timesteps and noise. Group clean-reconstruction error by signal-to-noise ratio. Hold clipping and schedule conventions fixed. Comparing raw prediction losses would mix units from different targets.',
    reference: paper('2202.00512', 'Salimans & Ho · Diffusion parameterizations'),
  },
  gcn: {
    title: 'What stops repeated graph averaging from erasing a difference?',
    setup:
      'Two nodes start at 1 and −1. Each keeps 75% of its value and takes 25% from the other. In a second run, replace 20% of every update with the original input.',
    control: 'Propagation steps',
    range: [0, 14, 1, 6],
    discrete: true,
    metric: 'Difference between node values',
    labels: ['Repeated averaging', 'Input reinjected'],
    values: (k) => [2 * 0.5 ** k, 2 / 3 + (4 / 3) * 0.4 ** k],
    explain: (k, a, b) =>
      'The ordinary difference is ' +
      n(a) +
      '. The second run approaches ⅔ because a fresh difference enters at every step.',
    derive:
      'Subtract the node updates. Plain propagation multiplies the difference by 0.75 − 0.25 = 0.5. With injection the recurrence becomes d′ = 0.4d + 0.4. Solving d′ = d gives ⅔. This example uses a fixed weighted graph with no learned transformation.',
    check:
      'Track feature distances and held-out predictions as depth grows. Control the graph normalization and trainable parameter count. Preserving an input difference can hurt if that difference is noise.',
    reference: paper('1810.05997', 'Klicpera et al. · Predict then propagate'),
  },
  gat: {
    title: 'Can the query reverse the ranking of two neighbors?',
    setup:
      'Two neighbors have scalar keys +1 and −1. Compare original additive graph attention with a two-coordinate scorer that prefers the key nearest the query. Vary only the query q.',
    control: 'Query value q',
    range: [-2, 2, 0.05, -1],
    metric: 'Attention on the +1 neighbor (%)',
    labels: ['Add then activate', 'Query-dependent distance'],
    values: (q) => [
      100 * sigmoid(leaky(q + 1) - leaky(q - 1)),
      100 * sigmoid(Math.abs(q + 1) - Math.abs(q - 1)),
    ],
    explain: (q, a, b) =>
      'The first scorer gives +1 a share of ' +
      n(a) +
      '%. Its confidence can change but its ranking cannot. ' +
      (b < 50
        ? 'The distance scorer now prefers −1.'
        : b === 50
          ? 'The distance scores tie.'
          : 'Both scorers currently favor +1.'),
    derive:
      'LeakyReLU with slope 0.2 preserves the ordering of q + k. The second scorer uses −|q − k|. It can be built by negating the sum of LeakyReLU(q − k) and LeakyReLU(k − q), then dividing by 0.8. Softmax preserves either ordering.',
    check:
      'Give two queries the same neighbor set but opposite correct choices. Inspect ranking before aggregating values. Use one original additive head with no query-dependent edge features. Additional layers can obscure this single-head limitation.',
    reference: paper('2105.14491', 'Brody et al. · Static and dynamic graph attention'),
  },
  simclr: {
    title: 'Can colder contrastive training weaken a useful update?',
    setup:
      'A positive pair has similarity 0.8. Of 31 negatives, 30 have similarity 0.1 and the last is either easy at 0.1 or hard at 0.85. Keep embeddings fixed and vary temperature.',
    control: 'Temperature',
    range: [0.05, 1, 0.01, 0.1],
    metric: 'Absolute gradient on positive similarity',
    labels: ['All easy negatives', 'One harder than positive'],
    values: (t) =>
      [0.1, 0.85].map((s) => {
        const z = 30 * Math.exp(-0.7 / t) + Math.exp((s - 0.8) / t)
        return z / ((1 + z) * t)
      }) as [number, number],
    explain: (t, a, b) =>
      'At this temperature the difficult batch produces ' +
      n(b / a) +
      ' times the gradient. In an easy batch, a nearly certain positive can outweigh the explicit 1 / temperature multiplier.',
    derive:
      'Divide all exponentials by the positive exponential. Let Z be the remaining sum over negatives. The positive share is 1 / (1 + Z). Differentiating its negative log gives magnitude (1 − share) / temperature.',
    check:
      'Measure the distribution of per-anchor gradient norms. Inspect the hardest negatives for mislabeled duplicate views. A larger gradient can push semantically identical examples apart, so compare retrieval quality too.',
  },
  clip: {
    title: 'Why train both directions of image–text retrieval?',
    setup:
      'A matching image and caption score 3. For that image, the wrong caption scores 0. A second image also matches the first caption with adjustable score s. Compare the two retrieval directions for the original pair.',
    control: 'Competing image logit s',
    range: [-3, 8, 0.25, 4],
    metric: 'Probability of matching the original pair (%)',
    labels: ['Image → caption', 'Caption → image'],
    values: (s) => [100 * sigmoid(3), 100 * sigmoid(3 - s)],
    explain: (s, a, b) =>
      'The image row stays at ' +
      n(a) +
      '%, while its caption column gives ' +
      n(b) +
      '%. ' +
      (s > 3
        ? 'The caption retrieves the wrong image first.'
        : 'Move the competing score past 3 to reverse the image ranking.'),
    derive:
      'For the score table [[3, 0], [s, 3]], normalize rows for image-to-text and columns for text-to-image. The positive pair contributes half the sum of its two negative log shares before averaging over pairs. These are scaled logits.',
    check:
      'Report retrieval metrics in both directions on the same candidate pool. If two images legitimately match the caption, repeat with both labeled relevant. A single-positive objective can penalize a valid description.',
  },
}
