import type { Guide, Stage } from './guideSpec'
import { extraVision } from './walkVisionVariants'
import {
  pair,
  camera,
  ringMap,
  mask,
  surface,
  coarse,
  patch,
  gates,
  blendPaths,
  tiles,
  base,
  move,
  track,
  arc,
  stack,
  frame,
  n,
  label,
  below,
  topView,
  blue,
  teal,
  cyan,
  orange,
  ice,
  type Vec,
  type World,
} from './walkVisionKit'

const channels = pair(
  'Channels',
  'Turn down the belt, keep the rim',
  (x) =>
    'A channel is a grid of responses to one pattern. Pretend the model keeps the whole rim channel and ' +
    x +
    '% of the belt channel. One multiplier changes an entire grid.',
  'Rim channel',
  ringMap,
  'Belt channel',
  (g, x, k) => surface(g, x, 'stripe', k / 100),
  ['Belt signal kept (%)', 0, 100, 5, 25],
)
const locations = (linked: boolean) =>
  pair(
    'Locations',
    'Suppress the reflection outside the part',
    (x) =>
      'The orange peak comes from a reflection. A spatial gate assigns one multiplier to each location. Try keeping ' +
      x +
      '% outside the part while leaving the center alone.',
    'Combined clues',
    (g, x, _, v) => surface(g, x, 'mixed', 1, 282, linked ? v[1] / 100 : undefined),
    'After location gate',
    (g, x, k, v) => surface(g, x, 'gated', k / 100, 282, linked ? v[1] / 100 : undefined),
    ['Outside signal kept (%)', 0, 100, 5, 10],
  )
const recover = pair(
  'Recover',
  'Borrow the earlier detail',
  (x) =>
    'At ' +
    x +
    '% we blend the original outline into the enlarged grid. This shows what extra information can do. A U-Net learns how to combine saved features with the coarse ones.',
  'Enlarged alone',
  (g, x, _, v) => coarse(g, x, 16 / 2 ** v[1]),
  'With saved detail',
  (g, x, k, v) => coarse(g, x, 16 / 2 ** v[1], k / 100),
  ['Fine detail (%)', 0, 100, 5, 80],
)
const result: Stage = {
  tab: 'Result',
  title: 'Put the clues back on the image',
  note: 'The two gates change the evidence. A separate prediction layer turns that evidence into one score per pixel. The teal mask shows the target the model is trying to match.',
  view: topView,
  draw(g, _, v) {
    surface(g, -283, 'camera', 1, 207)
    surface(g, 0, 'gated', v[2] / 100, 207, v[1] / 100)
    surface(g, 283, 'mask', 1, 207)
    for (const x of [-142, 142]) arc(g, [x - 32, 18, 0], [x + 32, 18, 0], 43)
    below(g, -283, 'Camera')
    below(g, 0, 'Gated clues')
    below(g, 283, 'Target mask')
  },
}
const overlap = (shift: number) => 5 * Math.max(0, Math.min(8, 10 - shift))
function masks(g: World, x: number, shift: number, mode: 'truth' | 'guess' | 'both' | 'score') {
  tiles(g, base(x), 286, 20, (i, j) => {
    const truth = i >= 1 && i < 11 && j >= 7 && j < 12,
      guess = i >= 1 + shift && i < 9 + shift && j >= 7 && j < 12
    if (mode === 'truth' && truth) return [blue, 34]
    if (mode === 'guess' && guess) return [orange, 34]
    if (mode === 'both' || mode === 'score') {
      if (truth && guess) return [teal, 56]
      if (mode === 'score') return [ice, 4]
      if (truth) return [blue, 27]
      if (guess) return [orange, 27]
    }
    return [ice, 4]
  })
}
const pixel: Stage = {
  tab: 'One pixel',
  title: 'Eight clues can disagree at one spot',
  note: (x) =>
    'At the same pixel seven channels read 2 and one reads ' +
    x +
    '. The average is ' +
    n((14 + x) / 8) +
    '. The highest reading is ' +
    x +
    '. These two summaries keep different information.',
  control: ['Eighth reading', 2, 8, 1, 6],
  draw(g, x) {
    gates(g, -135, [2, 2, 2, 2, 2, 2, 2, x], true)
    for (const side of [-1, 1]) {
      const p: Vec = [263, 61 * side, 0]
      arc(g, [-135, -128, 35], move(p, -87), 35, 0, side === 1 ? blue : orange)
      g.box(p, [151, 63, 61], side === 1 ? ice : orange)
      label(g, move(p, 0, 3, 39), side === 1 ? 'Mean ' + n((14 + x) / 8) : 'Peak ' + x, 146)
    }
    label(g, [-135, 163, 0], 'Same pixel, eight maps', 301)
  },
}
export const visionWalks: Record<string, Guide> = {
  ...extraVision,

  cbam: {
    intro:
      'A camera checks round parts on a moving belt. The belt has bright stripes and a reflection. Which clues belong to the part, and where should the model look?',
    steps: [
      pair(
        'Situation',
        'Which pixels belong to the part?',
        'Each square on the right answers one question. Is this pixel part of the object? A grid of these answers is a mask.',
        'Camera frame',
        camera,
        'Target mask',
        mask,
      ),
      channels,
      locations(true),
      result,
    ],
    recall: [
      [
        'Which control can weaken every stripe response at once?',
        'A channel weight',
        'A single pixel’s weight',
        'Channel attention scales a whole map.',
      ],
      [
        'Is a bright attention value a prediction that the part is there?',
        'No, a later layer predicts that',
        'Yes, it is the final mask',
        'The gate changes evidence before the final prediction.',
      ],
    ],
  },
  unet: {
    intro:
      'A robot needs to pick a round part off a conveyor. A blurry outline could send its gripper into empty space. How can a model keep both the whole shape and the exact edge?',
    steps: [
      pair(
        'Situation',
        'The gripper needs a precise edge',
        'The target marks each pixel inside the part. The model sees the camera frame. The target is used to check its prediction.',
        'Camera frame',
        camera,
        'Wanted outline',
        mask,
      ),
      pair(
        'Compress',
        'Trade detail for a wider view',
        (g) =>
          'Average the occupied pixels inside each group of ' +
          2 ** g +
          ' × ' +
          2 ** g +
          '. The ' +
          16 / 2 ** g +
          ' × ' +
          16 / 2 ** g +
          ' grid keeps the broad shape. Enlarging it repeats values and leaves a staircase at the edge.',
        'Fine detail',
        mask,
        'Enlarged averages',
        (g, x, k) => coarse(g, x, 16 / 2 ** k),
        ['Halving steps', 1, 3, 1, 2],
      ),
      recover,
      {
        tab: 'Combine',
        title: 'Stack saved and enlarged maps side by side',
        control: ['Saved maps', 0, 4, 1, 4],
        note: (g) =>
          'The decoder receives ' +
          (8 + g) +
          ' clues per pixel. Stacking keeps the image width and height unchanged. Here we illustrate what the saved detail can add. A real decoder learns the new outline.',
        view: [0.14, 0.53],
        draw: (g, x, k) => blendPaths(g, x, x ? k[2] / 100 : 0, 16 / 2 ** k[1]),
      },
    ],
    recall: [
      [
        'Can enlargement alone recover an erased corner?',
        'No',
        'Yes',
        'Repeating an average cannot reveal where its high and low pixels used to be.',
      ],
      [
        'Which dimension grows when the decoder stacks saved maps?',
        'The channel count',
        'The image width',
        'The grids line up pixel for pixel. There are more clues at each pixel.',
      ],
    ],
  },
  'channel-attention': {
    intro:
      'A part inspector sees the same stripes in every frame. How can it turn down that distracting pattern everywhere without losing the curved rim?',
    steps: [
      pair(
        'Situation',
        'Different filters notice different things',
        'One channel responds to curves. Another responds to stripes. The model can adjust their strength separately.',
        'Rim detector',
        ringMap,
        'Stripe detector',
        (g, x) => surface(g, x, 'stripe'),
      ),
      pair(
        'Summarize',
        'Keep both a typical value and a peak',
        'Zoom in on four example readings. Their average is (0 + 0 + 2 + 6) ÷ 4 = 2. The maximum is 6. One tells us how widespread a pattern is, the other how strong it gets.',
        'One channel',
        (g, x) => patch(g, x),
        'Two summaries',
        (g, x) => {
          for (const side of [-1, 1]) {
            const pos: Vec = [x, 0, side * 78]
            g.box(pos, [169, 34, 83], side === 1 ? teal : blue)
            label(g, move(pos, 0, 24), side === 1 ? 'Mean 2' : 'Peak 6')
          }
        },
      ),
      {
        tab: 'Gate',
        title: 'Let the two summaries vote',
        note: 'CBAM sends the averages and peaks through the same small network. For this channel, suppose it returns 0.2 and 0.8. Their sum is 1. The sigmoid function turns 1 into a gate of about 0.731.',
        draw(g) {
          for (const side of [-1, 1]) {
            const pos: Vec = [-311, side * 82, 0]
            g.box(pos, [125, 49, 62], side > 0 ? teal : blue)
            label(g, move(pos, 0, 5, 38), side > 0 ? 'Mean 2' : 'Peak 6')
            track(
              g,
              [move(pos, 70), [-93, 0, 0], [72, side * 76, 0], [190, 0, 0]],
              side > 0 ? teal : blue,
            )
            label(g, [72, side * 113, 0], side > 0 ? '0.2' : '0.8')
          }
          stack(g, [-93, 0, 0], 4, 72, 134, 89, blue)
          label(g, [-93, -136, 0], 'Shared weights')
          g.ball([191, 0, 0], 24, teal)
          label(g, [191, 0, 24], '+')
          arc(g, [216, 0, 0], [311, 0, 0], 39)
          label(g, [313, -52, 0], '0.731')
          label(g, [309, 89, 0], 'Sigmoid')
        },
      },
      pair(
        'Scale',
        'One multiplier for all four spots',
        (g) =>
          'Override the gate. Now 2 becomes ' +
          n(2 * g) +
          ' and 6 becomes ' +
          n(6 * g) +
          '. Both shrink by the same fraction. Zero stays zero.',
        'Before',
        (g, x) => patch(g, x),
        'After',
        (g, x, k) => patch(g, x, k),
        ['Gate', 0, 1, 0.001, 0.731],
      ),
    ],
    recall: [
      [
        'Does the maximum tell you where the peak is?',
        'No, it only keeps the value',
        'Yes, it keeps the coordinates',
        'Pooling the grid drops the location. The original grid still has it.',
      ],
      [
        'Can this gate turn down one corner by itself?',
        'No, it scales the whole channel',
        'Yes, choose the maximum',
        'The same multiplier is broadcast across all positions.',
      ],
    ],
  },
  'spatial-attention': {
    intro:
      'The inspection camera sees bright edges both on the part and in a reflection. How can it turn down just the reflection?',
    steps: [
      pair(
        'Situation',
        'The same detector lights up in two places',
        'Look at the orange peak. It comes from the upper right of the frame. Dimming the entire detector would weaken the real rim too.',
        'Camera',
        camera,
        'Strong responses',
        (g, x) => surface(g, x, 'mixed'),
      ),
      pixel,
      pair(
        'Neighbors',
        'Keep the grid while summarizing the channels',
        'Make a mean map and a maximum map. A learned filter reads both inside a 7 × 7 neighborhood. A sigmoid turns each result into a location weight. Teal shows a possible high-weight region.',
        'Local window',
        (g, x) => {
          surface(g, x, 'mixed')
          frame(g, move(base(x), 65 * Math.sin(g.time * 2), 95, 0), 122, cyan)
        },
        'Location weights',
        (g, x) => surface(g, x, 'weight', 0.1),
      ),
      {
        ...locations(false),
        tab: 'Result',
        note: (g) =>
          'At each outside pixel the gate now passes ' +
          g +
          '% of every channel. The inside stays bright. A real model learns individual weights from neighboring clues.',
      },
    ],
    recall: [
      [
        'What stays the same size when we summarize across channels?',
        'The grid of locations',
        'The list of channels',
        'The result still has one mean and one peak at every location.',
      ],
      [
        'Which values share a spatial weight?',
        'All channels at one location',
        'One channel at all locations',
        'Every channel sees the same location mask.',
      ],
    ],
  },
  'segmentation-training': {
    intro:
      'A sorting robot marks the footprint of a rectangular package. It can miss part of the box and also mark some belt. How do we measure both mistakes?',
    steps: [
      pair(
        'Situation',
        'Compare the label and the guess',
        'The blue label is 10 pixels wide and 5 high. The orange prediction is 8 wide and 5 high. Counting pixels alone cannot tell us whether they line up.',
        '50 true pixels',
        (g, x) => masks(g, x, 4, 'truth'),
        '40 predicted',
        (g, x) => masks(g, x, 4, 'guess'),
      ),
      pair(
        'Align',
        'Slide the prediction over the box',
        (g) =>
          'Teal means both agree. Blue means missed. Orange means extra. They now share ' +
          overlap(g) +
          ' pixels, with ' +
          (50 - overlap(g)) +
          ' missed and ' +
          (40 - overlap(g)) +
          ' extra.',
        'Prediction',
        (g, x, k) => masks(g, x, k, 'guess'),
        'Overlay',
        (g, x, k) => masks(g, x, k, 'both'),
        ['Shift right (pixels)', 0, 10, 1, 4],
      ),
      {
        tab: 'Dice',
        title: 'Give credit for overlap on both sides',
        note: (_, v) =>
          'Each shared pixel counts once in the label and once in the prediction. Dice = 2 × ' +
          overlap(v[1]) +
          ' ÷ (50 + 40) = ' +
          ((2 * overlap(v[1])) / 90).toFixed(3) +
          '. Matching shapes would score 1.',
        draw(g, _, v) {
          const count = overlap(v[1])
          for (const side of [-1, 1]) {
            const total = side === 1 ? 50 : 40,
              pos: Vec = [-302, side * 65, 0]
            for (let j = 0; j < total; j++)
              g.box(move(pos, j * 9), [8, 42, 63], j < count ? teal : side === 1 ? blue : orange)
            label(g, move(pos, 129, 56), count + ' of ' + total)
            arc(g, move(pos, 9 * total), [257, 0, 0], side * 33, -8, teal)
          }
          label(g, [300, -52, 0], (count / 45).toFixed(3), 144, 33)
          label(g, [298, 50, 0], 'Dice')
        },
      },
      pair(
        'Result',
        'Even a perfectly placed small mask misses pixels',
        (_, v) =>
          'Your overlap was ' +
          overlap(v[1]) +
          '. At best all 40 predicted pixels are inside the 50 true ones. The score tops out at 80 ÷ 90 ≈ 0.889 until the mask grows.',
        'Your setting',
        (g, x, k, values) => masks(g, x, values[1], 'both'),
        'Best alignment',
        (g, x) => masks(g, x, 1, 'both'),
      ),
    ],
    recall: [
      [
        'Why can a blank guess look accurate?',
        'Most pixels are background',
        'It covers the entire box',
        'Pixel accuracy includes easy background pixels. Dice focuses on the marked shape.',
      ],
      [
        'If 40 of 50 true pixels are marked and none are extra, is Dice 1?',
        'No, 10 are still missing',
        'Yes, there are no false alarms',
        'Both extra marks and missed pixels count.',
      ],
    ],
  },
}
