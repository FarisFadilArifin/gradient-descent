import type { Guide, Stage } from './guideSpec'
import { Studio } from './sceneKit'
import { evidence, network as showMaps, withDetail } from './visionScenes'
import { measure } from './vision'
import {
  pair,
  tiles,
  base,
  blue,
  teal,
  ice,
  navy,
  white,
  move,
  track,
  label,
  n,
  scan,
  type World,
  type Vec,
} from './walkVisionKit'

function cloth(g: World, x: number, vertical: number, horizontal: number) {
  tiles(g, base(x), 264, 12, (i, j) => {
    const a = i % 4 === 1 ? vertical : 0,
      b = j % 4 === 1 ? horizontal : 0
    return [a && b ? white : a ? blue : b ? teal : navy, 5 + 32 * (a + b)]
  })
}
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
function network(v: number) {
  const a = Math.max(0, 4 * v - 1),
    b = 2
  return [sigmoid(3 * a - b - 1), sigmoid(2 * b - a - 1)]
}
// The walkthrough and the numerical lab read the same trained checkpoint.
function maps(
  mode: 'maps' | 'unet' | 'spatial',
  step: number,
  value: (v: number[]) => number = () => 3,
  strength: (v: number[]) => number = () => 1,
): NonNullable<Stage['render']> {
  return (view, _, v) =>
    showMaps(
      new Studio(view, step, value(v), [], view.time % 2.8),
      mode,
      strength(v),
      mode === 'maps' && step === 2 ? v[1] - 1 : undefined,
      mode === 'maps' && step === 3 ? v[3] - 1 : undefined,
    )
}
const keep = (v: number[]) => v[2] / 100
const selected = (v: number[]) => v[1]
export const extraVision: Record<string, Guide> = {
  'visual-maps': {
    intro:
      'An inspection camera sends one picture to a network. Why does the next layer show several different pictures of the same part?',
    steps: [
      {
        tab: 'Situation',
        title: 'Which pixels belong to the part?',
        note: 'The left grid is a simulated camera image. On the right, a label marks the part. We trained a small network to predict that shape from the image alone.',
        render: maps('maps', 0),
      },
      {
        tab: 'Filter',
        title: 'One filter leaves a map of its responses',
        control: ['Encoder channel', 1, 4, 1, 3],
        note: 'Switch filters. A peak marks a patch that strongly activates the chosen filter. Each map has its own height scale.',
        render: maps('maps', 1, selected),
      },
      {
        tab: 'Stack',
        title: 'A deeper layer combines several clues',
        control: ['Bridge channel', 1, 8, 1, 3],
        note: 'The network shrinks the grid from 32 × 32 to 16 × 16. Each bridge filter reads all four earlier maps. The left shows the filter you selected.',
        render: maps('maps', 2, (v) => v[2]),
      },
      {
        tab: 'Cover',
        title: 'Does the part actually change the prediction?',
        control: ['Cover column', 5, 28, 1, 24],
        note: 'Move the gray patch across the picture. The same model runs again. Compare the two masks. A Dice score of 1 means a perfect match with the original label.',
        render: maps('maps', 3),
      },
    ],
    recall: [
      [
        'Why can the same pixel be high in one map and low in another?',
        'The filters ask different questions',
        'The camera moved',
        'Each channel can respond to a different local pattern.',
      ],
      [
        'Does a bright map prove what the network uses?',
        'No, test the effect of changing it',
        'Yes, brightness proves importance',
        'A bright activation can have little influence on the final output.',
      ],
    ],
  },
  'visual-squeeze': {
    intro:
      'A packaging line sees blue vertical tape crossing teal horizontal tape. Can a stronger vertical pattern change how much attention the horizontal pattern receives?',
    steps: [
      pair(
        'Situation',
        'Follow two stripe detectors',
        'Each detector reports the strength of one direction across the package. The two channels can influence one another even before we look at location.',
        'Package',
        (g, x) => {
          cloth(g, x, 1, 1)
          scan(g, base(x), 264)
        },
        'Vertical clues',
        (g, x) => cloth(g, x, 1, 0),
      ),
      pair(
        'Squeeze',
        'Compress a map into one average',
        (x) =>
          'A quarter of the cells have a vertical stripe. Their readings are ' +
          n(4 * x) +
          ', the rest are zero. The average is ' +
          n(x) +
          '. The horizontal average stays at 1.',
        'Vertical response',
        (g, j, x) => cloth(g, j, 4 * x, 0),
        'Mean response',
        (g, j, x) => tiles(g, base(j), 210, 1, () => [blue, 5 + 103 * x]),
        ['Vertical mean', 0, 1, 0.05, 0.55],
      ),
      {
        tab: 'Excite',
        title: 'Use both summaries to choose both gates',
        note: (_, v) =>
          'In this tiny network the two hidden values are max(0, 4 × ' +
          v[1] +
          ' − 1) and max(0, 3 × 1 − 1). Both gates use them. A sigmoid keeps each gate between zero and one.',
        draw(g, _, v) {
          const f = network(v[1])
          for (const k of [0, 1]) {
            const y = k ? -69 : 69
            const p: Vec = [-311, y, 0],
              q: Vec = [-36, y, 0],
              r: Vec = [249, y, 0]
            g.box(p, [108, 53, 82], k === 0 ? blue : teal)
            label(g, move(p, 0, 7, 48), n(k === 0 ? v[1] : 1), 96)
            g.ball(q, 38, ice)
            label(g, move(q, 0, 0, 44), n(k === 0 ? Math.max(0, 4 * v[1] - 1) : 2), 78)
            for (const sign of [-1, 1]) {
              track(g, [move(p, 60), [q[0] - 43, sign * y, 0]], k ? teal : blue, 3, k * 0.32)
              track(g, [move(q, 42), [r[0] - 64, sign * y, 0]], k ? teal : blue, 3, k * 0.28)
            }
            g.box(r, [126, 60, 72], k ? teal : blue)
            label(g, move(r, 0, 0, 44), Math.round(f[k] * 100) + '%')
          }
          label(g, [-311, -161, 0], 'Means')
          label(g, [-36, -161, 0], 'Hidden values')
          label(g, [249, -161, 0], 'Gates')
        },
      },
      pair(
        'Rescale',
        'Now look at the horizontal stripes',
        (_, v) =>
          'Vertical keeps ' +
          n(100 * network(v[1])[0]) +
          '%. Horizontal keeps ' +
          n(100 * network(v[1])[1]) +
          '% of its own response. Return to Squeeze and change the vertical mean. Both gates can move.',
        'Before',
        (g, x, _, v) => cloth(g, x, v[1] * 4, 1),
        'After',
        (g, x, _, v) => {
          const f = network(v[1])
          cloth(g, x, v[1] * 4 * f[0], f[1])
        },
      ),
    ],
    recall: [
      [
        'What does squeezing remove?',
        'The positions of the readings',
        'The channel identity',
        'Each map is reduced to a single average.',
      ],
      [
        'Why can horizontal tape dim without changing its input?',
        'Its gate uses other channel summaries',
        'Its input pixels changed',
        'The small network mixes the summaries before setting the multipliers.',
      ],
    ],
  },
  'visual-unet-path': {
    intro:
      'A robotic gripper keeps missing the edge of a part. Follow a camera frame through the two paths that help U-Net trace a precise outline.',
    steps: [
      {
        tab: 'Situation',
        title: 'Where should the gripper reach?',
        note: 'A small U-Net trained on simulated parts gives each pixel a score. High peaks mark the pixels it thinks belong to the part.',
        render: maps('unet', 0),
      },
      {
        tab: 'Skip',
        title: 'Keep the fine detail before shrinking the grid',
        note: 'The encoder saves a 32 × 32 map on the left. The smaller grid on the right combines information from a wider area. The saved copy takes a shortcut to the decoder.',
        render: maps('unet', 1),
      },
      {
        tab: 'Decode',
        title: 'How much does the shortcut help?',
        control: ['Saved detail (%)', 0, 100, 5, 100],
        note: 'The decoder mixes eight enlarged maps with four saved maps. Turn down the saved detail. Watch the peaks on the right change while the coarse map stays fixed.',
        render: maps('unet', 2, () => 3, keep),
      },
      {
        tab: 'Decide',
        title: 'Which scores become part of the mask?',
        control: ['Cutoff (%)', 5, 100, 5, 65],
        note: (x, v) => {
          const m = measure(withDetail(keep(v)).prob, evidence().mask, x / 100)
          return (
            'With ' +
            v[2] +
            '% saved detail, keep scores of at least ' +
            x +
            '%. The prediction shares ' +
            m.tp +
            ' pixels with the label and misses ' +
            m.fn +
            '. A Dice score of 1 means a perfect match.'
          )
        },
        render: maps('unet', 3, (v) => v[3], keep),
      },
    ],
    recall: [
      [
        'Where does the shortcut get its detail?',
        'The encoder',
        'The true label',
        'Only the image enters the forward pass.',
      ],
      [
        'Which change can remove a faint border?',
        'Raise the cutoff',
        'Lower the cutoff',
        'Higher cutoffs require stronger evidence.',
      ],
    ],
  },
  'visual-attention-maps': {
    intro:
      'The inspection camera sees both a part and a noisy belt. How can the network turn down a whole pattern or just one distracting spot?',
    steps: [
      {
        tab: 'Situation',
        title: 'Where did this pattern appear?',
        note: 'This is a simulated image and one response map from a trained network. High blue peaks show where a filter responded strongly.',
        render: maps('spatial', 0),
      },
      {
        tab: 'Summary',
        title: 'How strong is one channel?',
        control: ['Bridge channel', 1, 8, 1, 3],
        note: 'Each channel has 256 cells. The mean tells us how widespread a response is. The maximum tells us how strong it gets. The network uses both summaries from every channel.',
        render: maps('spatial', 1, selected),
      },
      {
        tab: 'Channel',
        title: 'One multiplier changes the whole map',
        control: ['Keep learned response (%)', 0, 100, 5, 100],
        note: (x, v) => {
          const gate = evidence().out.channels[v[1] - 1]
          return (
            'The model learned a multiplier of ' +
            gate.toFixed(3) +
            ' here. At ' +
            x +
            '% we use ' +
            ((gate * x) / 100).toFixed(3) +
            '. Every peak shrinks in the same proportion.'
          )
        },
        render: maps('spatial', 2, selected, keep),
      },
      {
        tab: 'Together',
        title: 'Now scale each position separately',
        note: (_, v) =>
          'The left map keeps your ' +
          v[2] +
          '% setting. Multiply each cell by the matching height in the middle. We hold the trained spatial gate fixed to isolate its effect. The same gate applies across channels.',
        render: maps('spatial', 3, selected, keep),
      },
    ],
    recall: [
      [
        'What can weaken one spot relative to another?',
        'A location gate',
        'A shared multiplier on this channel',
        'Two different positions can get different weights.',
      ],
      [
        'Is the final height a probability?',
        'No, it is a feature response',
        'Yes, by definition',
        'The prediction layer interprets the gated features.',
      ],
    ],
  },
}
