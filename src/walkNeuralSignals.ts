import {
  type Guide,
  type World,
  type Vec,
  blue,
  teal,
  navy,
  ice,
  cyan,
  white,
  orange,
  violet,
  gold,
  tag,
  move,
  deck,
  tile,
  send,
  track,
  arc,
  n,
  ring,
  tau,
  cylinder,
  tank,
} from './walkNeuralKit'
import { sequenceGuides } from './guideSequence'
import { appleSignal, neuronScene } from './neuronScene'
import { sensorScene } from './sensorScene'
import { Studio, type Scene } from './sceneKit'
import { illustratedNetworks } from './illustrateNetworks'
import { illustratedModels } from './illustrateModels'
import { audioWindows, unrolledStates } from './openingMath'
import type { View } from './SpatialStage'

// These scenes use the same numerical steps as the worked examples. Only
// the scene index changes when the guide groups several steps together.
function illustrate(view: View, scene: Scene, index: number, input = 0) {
  scene(new Studio(view, index, input, [], view.time % 2.8))
}

const nn: Guide = {
  intro:
    'A fruit sorter takes one camera reading. A ripe apple looks red, but so do other fruits. How can a neuron turn redness into a useful clue?',
  steps: [
    {
      tab: 'Situation',
      title: 'Read the color of one apple',
      note: (_, v) =>
        'The sensor reports redness on a scale from 0 to 1. Here it reads ' +
        v[1] +
        '. Follow the signal from the apple to the estimate on the right.',
      height: 385,
      render: (view, _, v) => neuronScene(view, 0, v[1]),
    },
    {
      tab: 'Weight',
      title: 'Learn how strongly to use red',
      control: ['Redness', 0, 1, 0.05, 0.8],
      note: (x) =>
        'The learned weight is 2. Watch the signal double from ' +
        x +
        ' to ' +
        n(appleSignal(x).weighted) +
        '. A wider stream means a larger value.',
      height: 385,
      render: (view, x) => neuronScene(view, 1, x),
    },
    {
      tab: 'Threshold',
      title: 'Only pass the excess',
      note: (_, v) => {
        const { weighted, active } = appleSignal(v[1])
        return (
          'Subtract 0.5 from ' +
          n(weighted) +
          '. ' +
          (active > 0
            ? 'ReLU passes the positive part, ' + n(active) + '.'
            : 'The result is zero or negative. ReLU sends zero, so the stream stops.')
        )
      },
      height: 385,
      render: (view, _, v) => neuronScene(view, 2, v[1]),
    },
    {
      tab: 'Result',
      title: 'Convert the signal to a probability',
      note: (_, v) =>
        'The dot on the sigmoid curve gives an apple estimate of ' +
        Math.round(100 * appleSignal(v[1]).probability) +
        '%. Try a low redness in Weight. This model can never go below 50% because ReLU never sends a negative number.',
      height: 385,
      render: (view, _, v) => neuronScene(view, 3, v[1]),
    },
  ],
  recall: [
    [
      'If redness is 0.2, what gets through ReLU?',
      '0',
      '−0.1',
      'Twice 0.2 minus 0.5 is negative, so the gate outputs zero.',
    ],
    [
      'Which quantity is learned from training fruit?',
      'The weight',
      'The next reading',
      'The camera reports the new reading. Training sets how much it counts.',
    ],
  ],
}
function pipe(g: World, x: number) {
  const a: Vec = [-207, 0, 0]
  tank(g, -207, [[(x + 3) / 6, blue]])
  ring(g, move(a, 0, 15), 75, orange, 6)
  const exit: Vec = [-130, 15, 0],
    valve: Vec = [-1, 15, 0]
  g.line(exit, [207, 15, 0], ice, 24)
  g.box(move(valve, 0, 17 + Math.max(0, x) * 17), [27, 66, 64], orange)
  g.box(move(valve, 0, 54 + Math.max(0, x) * 17), [75, 12, 65], navy)
  cylinder(g, [207, -78, 0], 52, 19, navy)
  if (x > 0) track(g, [exit, [207, 15, 0], [207, -59, 0]], teal, 6 + 4 * x)
  else ring(g, [-207, -64 + ((x + 3) * 158) / 6, 0], 62 + 14 * g.phase, blue, 5, 1 - g.phase)
  tag(g, -207, -130, 'Level − limit = ' + x)
  tag(g, 207, -130, 'Output · ' + Math.max(0, x))
}
function hinge(g: World, x: number, reverse: boolean) {
  const p = (t: number): Vec => [t * 100, Math.max(0, t) * 58 - 81, 0]
  for (let i = -3; i < 3; i++) {
    const a = p(i),
      b = p(i + 1)
    g.face(
      [move(a, 0, 0, -46), move(b, 0, 0, -46), move(b, 0, 0, 46), move(a, 0, 0, 46)],
      i < 0 ? ice : teal,
      1,
      white,
      2,
    )
  }
  g.ball(move(p(x), 0, 12), 13, orange)
  if (reverse) {
    const start = move(p(x), 0, 16)
    send(g, move(start, 0, 79), start, orange)
    if (x > 0) send(g, start, move(start, -85, -49), blue)
  } else track(g, [p(-3), p(0), p(3)], blue, 5)
  tag(g, -189, -151, 'Flat · slope 0')
  tag(g, 193, -151, 'Rising · slope 1')
}
const activations: Guide = {
  intro:
    'A greenhouse has an overflow pipe. Water below the outlet stays in the tank. Above it, only the excess flows out. This is a way to picture a rule called ReLU.',
  steps: [
    {
      tab: 'Situation',
      title: 'What happens before water reaches the outlet?',
      note: 'Measure the water relative to the orange line. A level two units below it gives an input of −2. No water comes out.',
      draw: (g) => pipe(g, -2),
    },
    {
      tab: 'Gate',
      title: 'Move the level across zero',
      control: ['Level relative to outlet', -3, 3, 0.5, 2],
      note: (x) =>
        'ReLU takes the larger of zero and ' +
        x +
        '. The output is ' +
        Math.max(0, x) +
        '. Input above the line passes unchanged.',
      draw: pipe,
    },
    {
      tab: 'Bend',
      title: 'One rule has two slopes',
      note: (_, v) =>
        'Move left to right along the ramp to read increasing input. Height shows output. Orange marks your choice of ' +
        v[1] +
        '. Joining these two pieces gives a network a bend it can combine with other bends.',
      draw: (g, _, v) => hinge(g, v[1], false),
    },
    {
      tab: 'Result',
      title: 'Can an error signal travel back?',
      control: ['Input to ReLU', -3, 3, 1, -1],
      note: (x) =>
        x > 0
          ? 'A small increase in the input gives the same increase in output. The backward signal passes through with multiplier 1.'
          : x === 0
            ? 'At the corner the two sides have different slopes. Here we use the common training convention of zero.'
            : 'A small change leaves the output at zero. The backward signal from this example stops at this ReLU.',
      draw: (g, x) => hinge(g, x, true),
    },
  ],
  recall: [
    ['Which input sends 2 forward?', '+2', '−2', 'Only positive excess gets through.'],
    [
      'Will a tiny change at −1 affect the output?',
      'No',
      'Yes',
      'The output stays at zero until the input crosses zero.',
    ],
  ],
}
function milk(g: World, p: Vec, h: number, c: string) {
  const pos = move(p, 0, -70)
  cylinder(g, pos, 45, 16 * h, c)
  cylinder(g, pos, 46, 121, ice, 0.19)
  for (let j = 0; j < 8; j++)
    g.line(move(pos, 0, 16 * j, 47), move(pos, j % 2 ? 11 : 24, 16 * j, 47), navy, 2)
  ring(g, move(pos, 0, 121), 46, navy, 4)
}
const backprop: Guide = {
  intro:
    'A café predicts milk use from the number of drinks. For two drinks the model predicts six units, but the barista used four. How much of this mistake came from the per-drink estimate?',
  steps: [
    {
      tab: 'Situation',
      title: 'Compare the prediction with the real order',
      note: 'The model uses three units per drink. Two drinks give six. The four-unit mark is the target. The orange gap is two units.',
      draw(g) {
        milk(g, [-214, 0, 0], 6, blue)
        milk(g, [214, 0, 0], 4, teal)
        ring(g, [-214, -6, 0], 50, orange, 6)
        arc(g, [-162, 26, 0], [162, -6, 0], 84, 0, orange)
        tag(g, -214, -130, 'Predicted · 6')
        tag(g, 214, -130, 'Used · 4')
      },
    },
    {
      tab: 'Loss',
      title: 'How sensitive is the loss to the prediction?',
      note: 'Use half the squared error. When the prediction is 6 and the target is 4, loss is 2. The slope here equals the error, also 2. Those two numbers only happen to match here.',
      draw(g) {
        const p = (t: number): Vec => [90 * t, -90 + 22 * t * t, 0]
        track(
          g,
          Array.from({ length: 61 }, (_, i) => p(i / 10 - 3)),
          blue,
          7,
        )
        g.ball(p(2), 13, orange)
        g.line([108, -72.4, 0], [252, 68.4, 0], orange, 5)
        tag(g, 225, 121, 'Predict 6')
        tag(g, 0, -139, 'Target 4')
      },
    },
    {
      tab: 'Backward',
      title: 'Trace the error back to one weight',
      note: 'Each extra unit per drink raises the prediction by two. Multiply that local slope by the loss slope of two. The weight gradient is four.',
      render: (view) => illustrate(view, illustratedModels.backpropagation, 2),
    },
    {
      tab: 'Result',
      title: 'Take a step and check the new order',
      control: ['Learning rate', 0, 0.6, 0.05, 0.1],
      note: (x) =>
        'Subtract ' +
        n(4 * x) +
        ' from 3. The new weight is ' +
        n(3 - 4 * x) +
        ', so the prediction is ' +
        n(6 - 8 * x) +
        '. New loss is ' +
        n(0.5 * (2 - 8 * x) ** 2) +
        '. Backpropagation found the gradient. The optimizer took the step.',
      draw(g, x) {
        milk(g, [-248, 0, 0], 6, blue)
        milk(g, [0, 0, 0], 6 - 8 * x, teal)
        milk(g, [248, 0, 0], 4, orange)
        for (const y of [-248, 0]) send(g, [y + 55, -6, 0], [y + 193, -6, 0])
        tag(g, -248, -127, 'Before · 6')
        tag(g, 0, -127, 'Now · ' + n(6 - 8 * x))
        tag(g, 248, -127, 'Target · 4')
      },
    },
  ],
  recall: [
    [
      'Which way should the original weight move?',
      'Down',
      'Up',
      'A positive gradient says that raising the weight makes loss increase locally.',
    ],
    [
      'Which step uses the learning rate?',
      'Updating the weight',
      'Computing the gradient',
      'The gradient describes sensitivity before we choose how far to move.',
    ],
  ],
}
function queue(g: World, x: number, count: number) {
  deck(g, [x, -60, 0], 259, 152)
  g.box([x + 65, 0, 0], [95, 120, 132], ice)
  g.box([x + 65, 68, 0], [115, 17, 157], blue)
  g.box([x + 65, 0, 69], [58, 66, 7], navy)
  for (let i = 0; i < count; i++) {
    const p: Vec = [
      x - 9 - 45 * (i % 3),
      -34,
      78 * Math.floor(i / 3) - 39 - 5 * Math.sin(tau * g.phase + i),
    ]
    cylinder(g, move(p, 0, -25), 15, 41, i % 2 ? teal : orange)
    g.ball(move(p, 0, 32), 16, gold)
  }
}
const recurrent: Guide = {
  intro:
    'Two shops are quiet now. Only one had a queue an hour ago. How can a sales forecast tell them apart if the latest reading is identical?',
  steps: [
    {
      tab: 'Situation',
      title: 'Remember the earlier rush',
      note: 'Follow the first shop through time. We record 1 during a rush and 0 in a quiet hour. Looking only at hour two would miss the queue.',
      draw(g) {
        queue(g, -206, 6)
        queue(g, 206, 0)
        send(g, [-61, 0, 0], [61, 0, 0])
        tag(g, -206, -134, 'Hour 1 · rush')
        tag(g, 206, -134, 'Hour 2 · quiet')
      },
    },
    {
      tab: 'Store',
      title: 'Carry one number into the next hour',
      note: 'Start with zero memory. Add the rush signal of 1. The tanh function compresses that to about 0.762. This saved number is the state.',
      draw(g) {
        queue(g, -262, 6)
        tile(g, [0, 0, 0], 'tanh', violet)
        send(g, [-118, 0, 0], [-76, 0, 0])
        send(g, [76, 0, 0], [192, 0, 0])
        tank(g, 263, [[Math.tanh(1), orange]])
        tag(g, 263, -124, 'State 0.762')
      },
    },
    {
      tab: 'Reuse',
      title: 'How much survives the quiet hour?',
      control: ['Weight on previous state', -0.9, 1.5, 0.05, 0.8],
      note: (x) =>
        'There is no new rush, so the next state is tanh(' +
        x +
        ' × 0.762), about ' +
        unrolledStates(x)[1].h.toFixed(3) +
        '. ' +
        (x < 0
          ? 'A negative weight flips the sign. The dot moves below zero.'
          : 'Set the weight to zero to cut the path.'),
      render: (view, x) => illustrate(view, illustratedNetworks.recurrent, 1, x),
    },
    {
      tab: 'Result',
      title: 'Run the same update four times',
      note: (_, v) =>
        'After three quiet hours the first shop’s state is ' +
        unrolledStates(v[2])[3].h.toFixed(3) +
        '. An always-quiet shop would still have zero. ' +
        (v[2] < 0 ? 'Each quiet hour flips the sign again.' : 'The same weight acts at every hour.'),
      render: (view, _, v) => illustrate(view, illustratedNetworks.recurrent, 3, v[2]),
    },
  ],
  recall: [
    [
      'What changes from hour to hour?',
      'The state',
      'The learned weight',
      'Each update gets a new reading and the last state.',
    ],
    [
      'What if the memory weight is zero?',
      'Only the new input matters',
      'The rush is kept forever',
      'Every previous state gets multiplied by zero.',
    ],
  ],
}
const peak = 0.6
const { data: sound, response: delta } = audioWindows(peak)
function waveform(g: World) {
  const p = (i: number): Vec => [129 + (i - 2.5) * 77, -59 + sound[i] * 224, 0]
  deck(g, [129, -73, 0], 77 * 5.7, 136)
  for (let j = 0; j < sound.length; j++) {
    const c = p(j)
    g.line([c[0], -72, 0], c, blue, 7)
    g.ball(c, 11, blue)
    if (j) g.line(p(j - 1), c, cyan, 4)
  }
  track(
    g,
    sound.map((_, i) => p(i)),
    blue,
    3,
  )
}
const audio: Guide = {
  intro:
    'A drummer wants an app to mark the start of each hit. A loud note may already be fading. Can the app detect a sudden rise instead?',
  steps: [
    {
      tab: 'Situation',
      title: 'A microphone records a changing wave',
      note: 'Here are six sample values around a drum hit. Higher dots are larger readings. A sharp rise across several samples is a clue that the hit has just begun.',
      draw(g) {
        const d: Vec = [-292, -52, 0]
        cylinder(g, d, 86, 99, blue)
        ring(g, d, 88, navy, 7)
        ring(g, move(d, 0, 99), 88, ice, 7)
        cylinder(g, move(d, 0, 99), 82, 2, white)
        g.line([-361, 158, -51], [-294, 55 + 58 * Math.abs(Math.cos(tau * g.phase)), 1], orange, 12)
        waveform(g)
      },
    },
    {
      tab: 'Filter',
      title: 'Compare the ends of three samples',
      note: 'Multiply by −1, 0 and +1. The middle value contributes zero. The first window gives 0.2 − 0 = 0.2.',
      render: (view) => illustrate(view, illustratedNetworks['audio-convolution'], 0, peak),
    },
    {
      tab: 'Slide',
      title: 'Reuse those weights one sample later',
      control: ['Window number', 1, 4, 1, 2],
      note: (x) =>
        'Window ' +
        x +
        ' gives ' +
        sound[x + 1] +
        ' − ' +
        sound[x - 1] +
        ' = ' +
        n(delta(x - 1)) +
        '. ' +
        (delta(x - 1) > 0 ? 'The signal rises.' : 'The signal falls.'),
      render: (view, x) => illustrate(view, illustratedNetworks['audio-convolution'], x - 1, peak),
    },
    {
      tab: 'Result',
      title: 'Find the strongest upward change',
      note: 'The second window rises by 0.5, the strongest response. Four full windows fit. This filter detects change. Training can learn filters for other sounds.',
      draw(g) {
        for (let k = 0; k < 4; k++) {
          const x = 181 * (k - 1.5),
            v = delta(k)
          const p: Vec = [x, 0, 0]
          g.line(move(p, -88), move(p, 88), navy, 3)
          g.box(move(p, 0, 100 * v), [97, 200 * Math.abs(v), 86], v < 0 ? orange : k === 1 ? teal : blue)
          tag(g, x, v * 200 + Math.sign(v) * 33, n(v), 116)
          tag(g, x, -173, 'Window ' + (k + 1), 137)
        }
        ring(g, [-90.5, 106 + Math.sin(tau * g.phase) * 6, 0], 68, teal, 5)
      },
    },
  ],
  recall: [
    [
      'Which end of the filter gets a negative weight?',
      'First',
      'Last',
      'Subtracting the first reading makes a rise positive.',
    ],
    [
      'What does a steady loud signal produce?',
      'Zero',
      'A large positive value',
      'Equal endpoints cancel, regardless of their level.',
    ],
  ],
}
const autoencoders: Guide = {
  intro:
    'Two water tanks send levels to a remote station. The connection can carry just one number per minute. How well can we reconstruct both readings?',
  steps: [
    {
      tab: 'Situation',
      title: 'Keep two readings in one number',
      control: ['Tank B', 0, 10, 1, 6],
      note: (b) =>
        'Tank A reads 4. Tank B reads ' +
        b +
        '. We need a compact code to send, then a rule for rebuilding the two readings.',
      height: 445,
      render: (view, b) => sensorScene(view, 0, b, b),
    },
    {
      tab: 'Encode',
      title: 'Send only the mean',
      note: (_, v) =>
        'The encoder averages 4 and ' +
        v[0] +
        ' to get ' +
        (4 + v[0]) / 2 +
        '. Different pairs can give the same mean. The gap between the tanks has disappeared.',
      height: 445,
      render: (view, _, v) => sensorScene(view, 1, v[0], v[0]),
    },
    {
      tab: 'Decode',
      title: 'Use the code twice',
      note: (_, v) =>
        'The decoder copies ' +
        (4 + v[0]) / 2 +
        ' to both tanks. Dashed rings mark the original levels. Each reconstruction misses by ' +
        Math.abs(v[0] - 4) / 2 +
        '.',
      height: 445,
      render: (view, _, v) => sensorScene(view, 2, v[0], v[0]),
    },
    {
      tab: 'Result',
      title: 'Which information survived?',
      note: (_, v) =>
        'The mean squared error is ' +
        ((4 - v[0]) / 2) ** 2 +
        '. The average survives exactly. Real autoencoders learn both rules by minimizing reconstruction error on many examples.',
      height: 445,
      render: (view, _, v) => sensorScene(view, 3, v[0], v[0]),
    },
  ],
  recall: [
    [
      'Which two pairs give exactly the same code?',
      '(4, 6) and (3, 7)',
      '(4, 6) and (6, 6)',
      'The encoder keeps the average. Both sums are ten.',
    ],
    [
      'Does zero error mean the levels are safe?',
      'No',
      'Yes',
      'Two equally high readings reconstruct perfectly, even during an overflow.',
    ],
  ],
}
const lstm = sequenceGuides.lstm
export const signalWalks: Record<string, Guide> = {
  'neural-networks': nn,
  activations,
  backpropagation: backprop,
  recurrent,
  lstm: {
    ...lstm,
    steps: lstm.steps.map((s, i) => (i === lstm.steps.length - 1 ? { ...s, tab: 'Result' } : s)),
  },
  'audio-convolution': audio,
  autoencoders,
}
