import { number as n, sigmoid, paper, type Probe } from './ModelResearchSpec.ts'

function coverage(depth: number, shifted: boolean) {
  let tokens = new Set([7])
  // Walk the layered attention graph backwards from the query. At odd
  // zero-based layers the window origin is shifted by half its width.
  for (let layer = depth - 1; layer >= 0; layer--) {
    const offset = shifted && layer % 2 ? 2 : 0
    const neighbors = new Set<number>()
    for (const t of tokens) {
      const left = Math.floor((t - offset) / 4) * 4 + offset
      for (let i = left; i < left + 4; i++) if (i >= 0 && i < 16) neighbors.add(i)
    }
    tokens = neighbors
  }
  return tokens.size
}

export const visionResearch: Record<string, Probe> = {
  lenet: {
    title: 'Why does a stronger pooling weight sometimes give a weaker gradient?',
    setup:
      'Four pixels all equal 0.5. Sum them, multiply by a learned gain, then apply tanh. Compare the sensitivity to one pixel when the neuron is centered and when it is already strongly activated.',
    control: 'Pooling gain',
    range: [0, 3, 0.05, 1],
    metric: 'Derivative with respect to one pixel',
    labels: ['Without bias', 'Bias fixed at −2'],
    values: (g) => [g * (1 - Math.tanh(2 * g) ** 2), g * (1 - Math.tanh(2 * g - 2) ** 2)],
    explain: (g, a, b) =>
      'The two slopes are ' +
      n(a) +
      ' and ' +
      n(b) +
      '. ' +
      (g > 1
        ? 'The first output is near its upper limit. A larger gain now leaves little room for change.'
        : 'The bias changes where the group sits on the activation curve. Try a gain above 1.'),
    derive:
      'For z = gain × sum + bias, the chain rule gives gain × (1 − tanh²(z)). The gain appears twice, directly in the multiplier and indirectly in z. This example uses ordinary tanh to isolate that effect.',
    check:
      'Perturb one pixel by ±0.001 and divide the difference in outputs by 0.002. Repeat for several biases. If your implementation averages the block, include the extra factor of ¼ in the derivative.',
  },
  alexnet: {
    title: 'How can the first stride turn a stripe into a solid patch?',
    setup:
      'Sample a repeating four-pixel stripe at stride four. Shift the stripe by one pixel at a time. Compare taking one sample with averaging four adjacent samples first.',
    control: 'Image shift in pixels',
    range: [0, 12, 1, 2],
    discrete: true,
    metric: 'Mean sampled brightness',
    labels: ['Direct sampling', 'After low-pass filter'],
    values: (s) => [[1, 0.5, 0, 0.5][s % 4], 0.5],
    explain: (s, a) =>
      'Every sample hits phase ' +
      (s % 4) +
      ' of the stripe. The entire sampled image reads ' +
      n(a) +
      '. A full-period average stays at 0.5.',
    derive:
      'The signal is 0.5 + 0.5 cos(πi/2). At i = 4k + shift the term 2πk disappears inside cosine. A high spatial frequency now looks constant. This is aliasing.',
    check:
      'Translate each validation image by one pixel with identical border handling. Measure class flips and clean accuracy with and without blur before decimation. A box filter cancels this frequency exactly but can erase useful fine detail.',
    reference: paper('1904.11486', 'Zhang · Anti-aliased downsampling'),
  },
  vgg: {
    title: 'Do all pixels in a receptive field matter equally?',
    setup:
      'Compare three uniform 3-tap layers with one uniform 7-tap layer along an image row. Both can see seven pixels. Which input moves the center output most?',
    control: 'Offset from the center',
    range: [-3, 3, 1, 0],
    discrete: true,
    metric: 'Output change per unit input change',
    labels: ['Three layers', 'One wide layer'],
    values: (x) => [[1, 3, 6, 7, 6, 3, 1][x + 3] / 27, 1 / 7],
    explain: (x, a) =>
      'At offset ' +
      x +
      ', ' +
      Math.round(27 * a) +
      ' of 27 paths contribute. ' +
      (a > 1 / 7
        ? 'Near the center several routes reinforce each other.'
        : 'The outer pixels have fewer routes into the result.'),
    derive:
      'Expanding (1 + t + t²)³ counts all ways to combine the three offsets. Divide the coefficients by 27 because each tap contributes a factor of ⅓. With separable square filters the two axes multiply.',
    check:
      'Backpropagate from one center activation to the input. Average absolute gradients across images. Compare the measured footprint with the full 7 × 7 support. Learned signs and ReLU gates can cancel or remove paths.',
  },
  inception: {
    title: 'Can two branches have matching shapes but disagree about location?',
    setup:
      'A single bright pixel moves along a row. Both branches return an output at index 4. One averages pixels 3–5. A second averages pixels 4–5 after asymmetric padding at the far end.',
    control: 'Bright pixel index',
    range: [1, 7, 1, 3],
    discrete: true,
    metric: 'Response at output index 4',
    labels: ['Centered width 3', 'Right-padded width 2'],
    values: (i) => [i >= 3 && i <= 5 ? 1 / 3 : 0, i === 4 || i === 5 ? 0.5 : 0],
    explain: (i, a, b) =>
      'One branch reads ' +
      n(a) +
      ' and the other ' +
      n(b) +
      '. Their window centers are 4 and 4.5, even though the output indices match.',
    derive:
      'A stride-one width-k window starts at i minus left padding. Its center is i − padding + (k − 1)/2. Concatenating the channels preserves this half-pixel mismatch. The even-width branch is a deliberate modification.',
    check:
      'Run an impulse sweep across both dimensions before joining branches. Compare response centroids using uniform filters, then change the side of the asymmetric padding. Separate coordinate shifts from effects of learned kernels.',
    reference: paper('1603.07285', 'Dumoulin & Visin · Convolution arithmetic'),
  },
  resnet: {
    title: 'When does a shortcut still lose the gradient?',
    setup:
      'Follow one signal direction through 12 blocks. In each block the learned branch has slope s. Compare an identity shortcut with a shortcut that multiplies the signal by 0.9. Leave nonlinearities off.',
    control: 'Branch slope s',
    range: [-1.2, 0.1, 0.025, -0.25],
    metric: 'Magnitude of the gradient after 12 blocks',
    labels: ['Identity path', 'Scaled path'],
    values: (s) => [Math.abs(1 + s) ** 12, Math.abs(0.9 + s) ** 12],
    explain: (s, a) =>
      Math.abs(s + 1) < 1e-8
        ? 'The learned slope exactly cancels the identity. No gradient crosses even one block.'
        : 'Each identity block passes a factor of ' +
          n(1 + s) +
          '. Across the stack that leaves ' +
          n(a) +
          ' times the original gradient.',
    derive:
      'For y = x + F(x), the Jacobian is I + J of F. Along a shared eigenvector the product becomes (1 + s)¹². General blocks can rotate directions, so multiplying separate eigenvalues would give the wrong answer.',
    check:
      'Record the gradient norm on both sides of each addition, with and without its following activation. Compare bypassing a branch with cutting the shortcut. Exclude shape-changing blocks or preserve their projection explicitly.',
    reference: paper('1512.03385', 'He et al. · Deep residual learning'),
  },
  densenet: {
    title: 'How much memory can concatenation quietly duplicate?',
    setup:
      'A dense block starts with 32 channels. Each layer adds 16 channels at 32 × 32 resolution. Compare retaining every concatenated input with storing each feature map once for recomputation.',
    control: 'Layers in the block',
    range: [1, 32, 1, 16],
    metric: 'Retained feature storage in MiB',
    labels: ['All input copies', 'Unique maps'],
    values: (l) => [(l * 32 + 8 * l * (l - 1)) / 512, (32 + 16 * l) / 512],
    explain: (l, a, b) =>
      'The last layer reads ' +
      (32 + 16 * (l - 1)) +
      ' channels. Copies of earlier inputs alone use ' +
      n(a) +
      ' MiB versus ' +
      n(b) +
      ' MiB for all unique maps including the final output.',
    derive:
      'A half-precision map takes 32 × 32 × 2 bytes, or 1/512 MiB. Copied inputs form an arithmetic series. The comparison counts two different storage categories, excluding gradients, weights and temporary workspaces.',
    check:
      'Profile peak allocated memory and step time as depth doubles. Inspect which tensors autograd saves. Rebuilding concatenations during backward can save memory at the cost of extra reads and computation.',
  },
  mobilenet: {
    title: 'What can a single depthwise filter never represent?',
    setup:
      'For one input channel, two output filters need orthogonal spatial patterns with strengths 1 and s. Compare keeping one spatial basis vector with keeping both.',
    control: 'Strength of second pattern',
    range: [0, 2, 0.05, 0.6],
    metric: 'Unrecoverable squared energy (%)',
    labels: ['Multiplier 1', 'Multiplier 2'],
    values: (s) => [(100 * Math.min(1, s * s)) / (1 + s * s), 0],
    explain: (s, a) =>
      'The best single pattern discards ' +
      n(a) +
      '% of the energy. ' +
      (s === 1
        ? 'The patterns are equally strong, so either one loses half.'
        : s > 1
          ? 'It now preserves the second pattern.'
          : 'It preserves the first pattern.'),
    derive:
      'Stack the two flattened kernels as rows. With one depthwise kernel, every row is a scalar multiple of the same vector, so rank is at most one. The singular values are 1 and s. Dropping the smaller one loses its square.',
    check:
      'Reshape trained kernels separately for each input channel and inspect their singular spectra. Compare rank-one and rank-two reconstructions before fine-tuning. Response error also depends on which image patches actually occur.',
  },
  efficientnet: {
    title: 'Does width really cost its square in an inverted bottleneck?',
    setup:
      'Hold spatial area and expansion ratio fixed. Compare the true multiply count of a simplified block with a quadratic estimate. Start at eight channels and expand by six.',
    control: 'Input and output channels',
    range: [4, 64, 2, 32],
    metric: 'Work relative to eight channels',
    labels: ['Two projections + depthwise', 'Quadratic estimate'],
    values: (c) => [(2 * c * c + 9 * c) / (2 * 64 + 72), (c / 8) ** 2],
    explain: (c, a, b) =>
      'The depthwise filter contributes ' +
      n(900 / (2 * c + 9)) +
      '% of the work. ' +
      (a > b
        ? 'At narrow widths that linear term matters more.'
        : a < b
          ? 'At wide widths the quadratic term dominates.'
          : 'Both estimates start at the same reference.'),
    derive:
      'At one pixel each 1 × 1 projection costs 6C² multiplies. The 3 × 3 depthwise step costs 54C. Divide their sum by the same expression at C = 8. Exclude squeeze gates, normalization and memory traffic.',
    check:
      'Measure throughput and peak memory at the same batch size, resolution and precision. Round widths to supported hardware multiples. An arithmetic estimate cannot predict kernel launch overhead or memory bandwidth.',
  },
  convnext: {
    title: 'Can a distant bright patch rescale this pixel?',
    setup:
      'The target pixel has channels [2, 0]. A distant pixel has [x, 0]. Compare channel-wise LayerNorm at the target with training BatchNorm across the two sites in channel one.',
    control: 'Distant feature x',
    range: [-2, 6, 0.1, 2.1],
    metric: 'Target feature after normalization',
    labels: ['LayerNorm', 'BatchNorm'],
    values: (x) => [1 / Math.sqrt(1.00001), (2 - x) / 2 / Math.sqrt(((2 - x) / 2) ** 2 + 0.00001)],
    explain: (x, a, b) =>
      'The first output stays near ' +
      n(a) +
      '. The second is ' +
      n(b) +
      ' because its mean is ' +
      n((x + 2) / 2) +
      '. Try setting x to 2.',
    derive:
      'Subtract the group mean and divide by √(variance + 0.00001), using population variance and unit affine scale. With two sites, near-zero variance makes the stabilizer important. In evaluation mode, stored BatchNorm statistics change this comparison.',
    check:
      'Change one spatial position while freezing the other. Check that the LayerNorm reduction axis is channels only. Passing a channels-first tensor to a last-axis normalization can silently normalize width when the dimensions coincide.',
  },
  cbam: {
    title: 'Why can one pixel dominate a channel update?',
    setup:
      'One location has a unique peak of 1. The other 15 locations are zero. Use a scalar positive weight w for both descriptor paths. Compare the gate derivative for the peak and one background pixel.',
    control: 'Shared descriptor weight',
    range: [0, 9, 0.1, 1],
    metric: 'Gate sensitivity per input pixel',
    labels: ['Unique maximum', 'Background pixel'],
    values: (w) => {
      const g = sigmoid((17 * w) / 16),
        d = (w * g * (1 - g)) / 16
      return [17 * d, d]
    },
    explain: (w, a, b) =>
      w === 0
        ? 'Both paths are disconnected at zero weight.'
        : 'The peak gets 17 times the local gradient of a background pixel. Both can still be tiny when the sigmoid saturates. Here they are ' +
          n(a) +
          ' and ' +
          n(b) +
          '.',
    derive:
      'The logit is w × (mean + maximum). Every pixel contributes 1/16 through the mean. Only the unique maximum contributes another 1. Multiply by the sigmoid derivative. This isolates the gate before it multiplies the feature map.',
    check:
      'Use symmetric finite differences on a unique peak. Then create a tie. The maximum is no longer differentiable there, so the library’s tie-breaking rule matters. Inspect the full feature gradient separately because it also includes a direct path.',
  },
  vit: {
    title: 'Can higher resolution dilute an unchanged attention match?',
    setup:
      'One patch has a score four above every distractor. Add distractors without changing those scores. Compare the original model with a log-count correction calibrated at 16 distractors.',
    control: 'Other patches',
    range: [16, 400, 4, 160],
    metric: 'Attention on the original patch (%)',
    labels: ['Fixed score gap', 'Adjusted gap'],
    values: (k) => [100 / (1 + k * Math.exp(-4)), 100 / (1 + 16 * Math.exp(-4))],
    explain: (k) =>
      'Keeping the same share requires adding ' +
      n(Math.log(k / 16)) +
      ' to the target score. Every added patch contributes to the denominator.',
    derive:
      'With K equal distractors the target receives 1 / (1 + K exp(−gap)). Holding the share fixed requires the gap to grow by ln(K/16). The correction assumes we already know which patch is relevant.',
    check:
      'Duplicate background tokens after position encoding and freeze the query. Compare target attention with the output vector distance. Then resize real images separately, where content and position vectors also change.',
  },
  swin: {
    title: 'How many layers connect opposite windows?',
    setup:
      'Use a row of 16 tokens in windows of four. Starting at token 7, trace which inputs can reach it. Shift every second layer by two, with wraparound pairs masked.',
    control: 'Attention layers',
    range: [0, 9, 1, 2],
    discrete: true,
    metric: 'Reachable input tokens',
    labels: ['Fixed windows', 'Alternating shifts'],
    values: (l) => [coverage(l, false), coverage(l, true)],
    explain: (l, a, b) =>
      l === 0
        ? 'Before attention the token sees only itself.'
        : 'Shifting adds ' +
          (b - a) +
          ' reachable tokens. This counts possible routes. A trained attention weight on a route can still be tiny.',
    derive:
      'Walk backward one layer at a time. Replace each reachable token with the entire window containing it, then take the union. Clip shifted windows at the ends. Without a shift, repeatedly taking the same union cannot cross the first boundary.',
    check:
      'Set all allowed attention weights equal, inject a single nonzero token and inspect its support after each layer. Check boundary tokens first. Unmasked cyclic shifts can create false neighbors across opposite edges.',
  },
  yolo: {
    title: 'Do two overlapping detections survive suppression?',
    setup:
      'Two boxes score 0.9 and 0.8. Keep the first. Compare deleting its neighbor above 0.5 overlap with smoothly reducing that neighbor’s score using Gaussian Soft-NMS.',
    control: 'Box overlap (IoU)',
    range: [0, 1, 0.02, 0.56],
    discrete: true,
    metric: 'Remaining score for the second box',
    labels: ['Hard suppression', 'Soft suppression'],
    values: (u) => [u > 0.5 ? 0 : 0.8, 0.8 * Math.exp((-u * u) / 0.5)],
    explain: (u, a, b) =>
      'At a final cutoff of 0.3, hard suppression ' +
      (a >= 0.3 ? 'keeps' : 'drops') +
      ' the second box and soft suppression ' +
      (b >= 0.3 ? 'keeps' : 'drops') +
      ' it. Whether that helps depends on how many objects are present.',
    derive:
      'The hard rule sets the second score to zero if IoU exceeds 0.5. The soft rule multiplies it by exp(−IoU² / 0.5). With more boxes, reorder after updating scores. The next highest candidate can change.',
    check:
      'Use identical pre-suppression outputs. Split crowded scenes from isolated objects and compare missed neighbors against duplicate detections. Tune the final score cutoff on validation data for each method.',
    reference: paper('1704.04503', 'Bodla et al. · Soft-NMS'),
  },
  unet: {
    title: 'Which pixels get the strongest learning signal?',
    setup:
      'A 100-pixel mask starts with probability 0.1 everywhere. Vary the true object size. Compare the absolute logit gradient on one foreground pixel under two segmentation losses.',
    control: 'Foreground pixels',
    range: [1, 100, 1, 10],
    metric: 'Gradient magnitude per positive pixel',
    labels: ['Mean cross-entropy', 'Soft Dice loss'],
    values: (m) => [0.9 / 100, (2 * 0.09 * (10 + m - 0.1 * m)) / (10 + m) ** 2],
    explain: (m, a, b) =>
      'A positive pixel gets ' +
      n(b / a) +
      ' times the cross-entropy gradient under this Dice convention. Changing another pixel’s label changes the shared denominator.',
    derive:
      'Use Dice = 2Σpy / (Σp + Σy), without smoothing. Here the numerator is 0.2m and the denominator is 10 + m. Differentiate the quotient with respect to one positive probability and multiply by the sigmoid derivative 0.09.',
    check:
      'Perturb a single logit. Then compare per-image and batch-wide reduction when one target is empty. With an empty target this unsmoothed Dice numerator and its gradient vanish, even for false positives.',
  },
  sam: {
    title: 'When does an extra mask proposal actually help?',
    setup:
      'A click could mean a wheel or an entire bike. A single-mask system averages 0.70 IoU. A proposal set contains a 0.90 match and a 0.30 alternative for every image. Change how often its score ranks the best one first.',
    control: 'Correct rankings out of 100',
    range: [0, 100, 1, 60],
    metric: 'Mean selected IoU',
    labels: ['Single mask', 'Ranked proposals'],
    values: (k) => [0.7, 0.3 + 0.006 * k],
    explain: (k, a, b) =>
      'The best available IoU stays at 0.90. Ranking leaves ' +
      n(0.9 - b) +
      ' unused. ' +
      (b > a
        ? 'The selected proposals beat the baseline.'
        : 'At least 67 correct choices are needed to win.'),
    derive:
      'The selected mean is 0.90p + 0.30(1 − p). Solving for a mean above 0.70 gives p > ⅔. These hypothetical scores separate proposal quality from ranking quality.',
    check:
      'Freeze the image, prompts and target interpretation. Log the best overlap across proposals and the overlap of the highest-scored proposal. A large gap points to selection. Low best overlap points to the decoder or an ambiguous target.',
  },
}
