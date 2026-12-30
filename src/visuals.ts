export const visuals = [
  {
    id: 'dilation',
    title: 'Dilated convolution',
    short: 'See farther with nine weights',
    link: 'convolution',
    lab: 'Convolution',
    paper: '1511.07122',
    control: 'Dilation rate',
    min: 1,
    max: 4,
    initial: 2,
    frames: [
      [
        'Start with',
        'nine samples.',
        'A filter reads a 3 × 3 patch. It multiplies each pixel by one weight and sums the products to produce one number.',
      ],
      [
        'Spread the samples',
        'farther apart.',
        'The large markers are sampled pixels. The smaller markers show the pixels skipped between them.',
      ],
      [
        'A wider window,',
        'the same cost per site.',
        'Only the nine lit pixels contribute to this output. The side length of the bounding square is one plus two gaps of size r.',
      ],
      [
        'Three layers can',
        'still leave holes.',
        'With stride one, stacking three identical rates adds their offsets. The footprint gets wider, but every reachable position stays a multiple of the rate away.',
      ],
    ],
    example:
      'A road segment may resemble a roof edge up close. A wider field can show that the line continues across several buildings. Keeping stride one also keeps nearby output pixels separate.',
    test: 'How can three layers cover a 15 × 15 area without gaps?',
    answer:
      'Use rates 1, 2 and 4. Along each axis, signed combinations of 1, 2 and 4 reach every integer from −7 to 7. With three rate-2 layers only seven distinct offsets are reachable per axis. Count positions away from image borders.',
  },
  {
    id: 'depthwise',
    title: 'Depthwise separable convolution',
    short: 'Build a smaller image model',
    link: 'convolution',
    lab: 'Convolution',
    paper: '1704.04861',
    control: 'Output channels',
    min: 8,
    max: 128,
    step: 8,
    initial: 64,
    frames: [
      [
        'A standard filter',
        'mixes everything.',
        'A standard convolution learns a separate 3 × 3 filter for every input and output pair. It adds the filtered inputs to make one output map.',
      ],
      [
        'First, filter',
        'each map separately.',
        'One 3 × 3 kernel travels across each of 32 input maps. No information crosses between maps in this depthwise step.',
      ],
      [
        'Then mix channels',
        'at one location.',
        'A pointwise filter takes a 32-number vector from a single coordinate. Each output channel learns a different weighted sum.',
      ],
      [
        'Count the weights',
        'you saved.',
        'Add the depthwise and pointwise counts. This comparison uses a depth multiplier of one and excludes biases.',
      ],
    ],
    example:
      'A phone camera must process each frame quickly. Separate spatial filtering from channel mixing, then measure latency at the same image resolution. Memory traffic and hardware support also matter.',
    test: 'When does splitting increase the weight count?',
    answer:
      'With one output channel, the ordinary filter has 9 × 32 = 288 weights. The split version uses 288 + 32 = 320. Separating the operations also restricts which full kernels a single block can represent.',
  },
  {
    id: 'normalization',
    title: 'Layer normalization',
    short: 'Find the axis that changes the answer',
    link: 'transformers',
    lab: 'Transformers',
    paper: '1607.06450',
    control: 'First feature of another token',
    min: 1,
    max: 25,
    initial: 7,
    frames: [
      [
        'Change one',
        'neighboring row.',
        'Each row is a token with four features. The target is the first value of the bottom row. Change the top-left number and watch the two normalizations.',
      ],
      [
        'Batch statistics',
        'look down a column.',
        'In this training example, each row is a separate example. The batch mean and variance for feature one depend on all four rows.',
      ],
      [
        'Layer statistics',
        'stay in one row.',
        'For the bottom token, average its four features and divide each centered value by the square root of population variance plus ε.',
      ],
      [
        'Each feature gets',
        'a scale and shift.',
        'After normalization, learn one scale γ and offset β per feature. This example sets γ to 2 and β to −0.5 for the first feature.',
      ],
    ],
    example:
      'In a language model, the final dimension is often the feature vector for one token. LayerNorm pools over that dimension independently at each token, so another sentence in the batch cannot change this normalization.',
    test: 'Does a different batch still change BatchNorm at inference?',
    answer:
      'Standard BatchNorm in evaluation mode uses stored running statistics. LayerNorm computes fresh statistics from the same row in either mode. Both can learn affine parameters. Adding ε keeps the constant-row case finite.',
  },
  {
    id: 'maps',
    title: 'What layers see',
    short: 'Follow a signal through a trained network',
    link: 'cbam',
    lab: 'Segmentation',
    paper: '1311.2901',
    control: 'Feature channel',
    min: 1,
    max: 8,
    initial: 3,
    frames: [
      [
        'Start with',
        'one noisy image.',
        'Our trained model must find the circular part among distractors. The same image goes through each stage below.',
      ],
      [
        'Early layers',
        'keep local detail.',
        'A small filter sees its neighborhood. Each bright cell is a strong activation in one of the four encoder maps.',
      ],
      [
        'Deeper cells',
        'collect context.',
        'Pooling and another convolution produce eight smaller maps. Change the channel to see different responses to the same input.',
      ],
      [
        'Cover a region.',
        'Did the mask change?',
        'We replace a patch around the part center with the image mean and run the same model again. Compare the two predicted masks against the same target.',
      ],
    ],
    example:
      'The images here come from the bundled U-Net trained on synthetic conveyor scenes. Brightness is scaled within each feature map. A bright response alone cannot establish what a channel represents.',
    test: 'How would you tell object evidence from a background shortcut?',
    answer:
      'Compare occluding the part, an equally large background patch and the distractor across many scenes. Use several fill strategies. A patch may create an unfamiliar edge that changes the model for an unrelated reason.',
  },
  {
    id: 'squeeze',
    title: 'Squeeze and excitation',
    short: 'Give each feature map a volume knob',
    link: 'channel-attention',
    lab: 'Channel attention',
    paper: '1709.01507',
    control: 'Input signal (%)',
    min: 0,
    max: 100,
    step: 5,
    initial: 80,
    frames: [
      [
        'Four maps,',
        'one image.',
        'In this small worked example the first map is a vertical stripe. Adjust its brightness. The other maps stay fixed.',
      ],
      [
        'Squeeze each map',
        'to one mean.',
        'Average all 64 locations in each map. A wide bright region contributes more to the mean than one isolated bright pixel.',
      ],
      [
        'Mix the means',
        'into four gates.',
        'A small network reduces the four numbers to two, applies ReLU, then expands back to four. Sigmoid puts each gate between zero and one.',
      ],
      [
        'One multiplier',
        'for the whole map.',
        'Every pixel in a channel receives its own channel’s gate. The gate changes with the input even though the network weights stay fixed.',
      ],
    ],
    example:
      'For a striped package, edge filters may be useful across the image. This toy block uses explicit weights. The first hidden value is ReLU(4m₁ − m₂), the second is ReLU(3m₃ − m₄). The first gate is sigmoid(3h₁ − h₂ − 1).',
    test: 'Can a channel gate locate a stripe?',
    answer:
      'Move a stripe inside the same map without changing the sum. The mean stays fixed, so the gate cannot detect the move. The feature map still preserves location. Spatial attention can assign separate scores to positions.',
  },
  {
    id: 'unet-path',
    title: 'U-Net and skip connections',
    short: 'Recover a boundary after pooling',
    link: 'unet',
    lab: 'U-Net',
    paper: '1505.04597',
    control: 'Mask threshold (%)',
    min: 5,
    max: 95,
    step: 5,
    initial: 50,
    frames: [
      [
        'A decision',
        'for every pixel.',
        'The network returns a probability at each of 1,024 locations. Bright areas indicate higher probability of a part.',
      ],
      [
        'Downsample',
        'to see more context.',
        'Four full-size feature maps are pooled. The bridge combines information into eight maps at half the width and height.',
      ],
      [
        'Bring detail back',
        'through the skip.',
        'Nearest upsampling copies each bridge cell into a 2 × 2 block. The decoder joins eight upsampled maps with four full-resolution maps saved earlier.',
      ],
      [
        'Measure the',
        'overlap.',
        'Compare the thresholded prediction with the reference label. Dice counts the intersection twice and divides by the sum of both mask sizes.',
      ],
    ],
    example:
      'A conveyor inspection camera needs the boundary of each part. The skip gives the decoder a path to fine detail that pooling may have discarded. Only the image enters the forward pass. The label is for training and evaluation.',
    test: 'Can high pixel accuracy hide a missing part?',
    answer:
      'Yes. If 95% of the pixels are background, an empty prediction reaches 95% accuracy. Its Dice score is zero for any nonempty target. Check missed pixels and extra pixels separately before choosing a cutoff.',
  },
  {
    id: 'attention-maps',
    title: 'CBAM attention',
    short: 'Separate which features from where',
    link: 'spatial-attention',
    lab: 'Spatial attention',
    paper: '1807.06521',
    control: 'Bridge channel',
    min: 1,
    max: 8,
    initial: 3,
    frames: [
      [
        'Which features',
        'matter here?',
        'At the bridge, eight channels describe the same scene. Each has 16 × 16 activations. Choose a channel to trace.',
      ],
      [
        'Two summaries',
        'per channel.',
        'The mean captures distributed signal. The maximum preserves a single strong response. The same small network processes both eight-number vectors.',
      ],
      [
        'One gate',
        'per channel.',
        'Add the two network outputs and apply sigmoid. The selected gate scales every cell of this channel. Other channels get different gates.',
      ],
      [
        'One gate',
        'per location.',
        'Pool across channels by mean and maximum. A 7 × 7 convolution reads the two maps and sigmoid produces one spatial multiplier shared across channels.',
      ],
    ],
    example:
      'At a conveyor pixel, the channel gate can lower an unhelpful texture response everywhere. The spatial gate can suppress a distractor at a particular location. The heatmap shows a learned multiplier, not the probability that a part is present.',
    test: 'Why does the spatial filter use 98 kernel weights?',
    answer:
      'Channel pooling leaves two planes regardless of the original channel count. A single 7 × 7 filter over them has 2 × 7 × 7 = 98 kernel weights. Bias or normalization parameters are separate. Compare against an independently trained plain model to test whether attention helps.',
  },
]
export function dilationFootprint(rate: number, layers: number) {
  const width = 1 + 2 * rate * layers
  const samples = (1 + 2 * layers) ** 2
  const includes = (x: number, y: number) =>
    Math.max(Math.abs(x), Math.abs(y)) <= rate * layers && x % rate === 0 && y % rate === 0
  return { width, samples, includes }
}
export function normalization(values: number[]) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length
  return {
    mean,
    sd: Math.sqrt(variance + 1e-5),
    z: values.map((v) => (v - mean) / Math.sqrt(variance + 1e-5)),
  }
}
export function separable(n: number) {
  const normal = 9 * 32 * n,
    split = 9 * 32 + 32 * n
  return { normal, split, ratio: normal / split }
}
export function excitation(level: number) {
  const maps = Array.from({ length: 4 }, (_, c) =>
    Array.from({ length: 64 }, (_, i) => {
      const x = i % 8,
        y = Math.floor(i / 8)
      return [
        x === 3 || x === 4 ? level / 100 : 0,
        y === 2 ? 0.85 : 0.04,
        Math.abs(x - y) <= 1 ? 0.72 : 0.04,
        (x + y) % 3 === 0 ? 0.65 : 0.05,
      ][c]
    }),
  )
  const means = maps.map((m) => m.reduce((s, v) => s + v, 0) / 64)
  const a = Math.max(0, 4 * means[0] - means[1]),
    b = Math.max(0, 3 * means[2] - means[3])
  const gates = [3 * a - b - 1, 2 * b - a, -2 * a + 2 * b, 1 - a - b].map((x) => 1 / (1 + Math.exp(-x)))
  return { maps, means, gates, a, b }
}
