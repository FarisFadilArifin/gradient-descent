import type { Guide } from './guideSpec'
import type { Vec, World } from './world'
import { initialNetwork, trace, train, trainingSteps } from './scratchNetwork'

// Compact visual hints for the review deck. The full lesson has its own interactive lab.
function diagram(g: World, row: number, steps = 0, backwards = false) {
  const { x, h, prediction, dz, error } = trace(train(initialNetwork, steps), row)
  const blue = '#4384da',
    orange = '#e47534',
    idle = '#929692'
  const inputs: Vec[] = [
    [-290, 92, 0],
    [-290, -92, 0],
  ]
  const hidden: Vec[] = [
    [0, 92, 0],
    [0, -92, 0],
  ]
  const output: Vec = [290, 0, 0]
  function edge(from: Vec, to: Vec, active: boolean) {
    const t = backwards ? 1 - g.phase : g.phase
    const color = active ? (backwards ? orange : blue) : idle
    g.line(from, to, color, active ? 5 : 2)
    if (active) g.ball([from[0] + t * (to[0] - from[0]), from[1] + t * (to[1] - from[1]), 0], 8, color)
  }
  function node(at: Vec, label: string, value: number) {
    g.ball(at, 20 + Math.abs(value) * 14, value === 0 ? idle : backwards ? orange : blue)
    g.label(
      [at[0], at[1] + (at[1] < 0 ? -61 : 61), 0],
      label + ' ' + Number(value.toFixed(3)),
      g.ink,
      23,
    )
  }
  hidden.forEach((p, j) => {
    inputs.forEach((q, k) => edge(q, p, backwards ? dz[j] !== 0 && !!x[k] : !!x[k]))
    edge(p, output, !!h[j])
    node(p, backwards ? 'Slope' : 'Hidden', backwards ? dz[j] : h[j])
  })
  inputs.forEach((p, k) => node(p, 'Input', x[k]))
  node(output, backwards ? 'Error' : 'Score', backwards ? error : prediction)
}
export const scratchReview: Guide = {
  intro:
    'Two switches control a lamp. It should light up only when exactly one switch is on. Can a network learn this rule from four examples?',
  steps: [
    {
      tab: 'Situation',
      title: 'Exactly one switch is on',
      note: 'The first switch is on. The lamp should light, so the target is 1.',
      draw: (g) => diagram(g, 2),
    },
    {
      tab: 'Neurons',
      title: 'Keep positive totals',
      note: 'ReLU keeps 1 and turns −1 into 0. Only the first hidden unit contributes to this score.',
      draw: (g) => diagram(g, 2),
    },
    {
      tab: 'Gradients',
      title: 'Follow the error back',
      note: 'The first path passes the error through a weight of 0.5. The second path is blocked at its negative total.',
      draw: (g) => diagram(g, 2, 0, true),
    },
    {
      tab: 'Train',
      title: 'Check both switches together',
      control: ['Updates', 0, trainingSteps, 1, trainingSteps],
      note: 'With both switches on, the target is 0. Compare the untrained and trained scores.',
      draw: (g, n) => diagram(g, 3, n),
    },
  ],
  recall: [
    [
      'A hidden unit gets a total of −1. What does it send forward through ReLU?',
      '0',
      '−1',
      'ReLU takes the larger of the total and zero. A positive total would pass through unchanged.',
    ],
    [
      'The score is 0.5 and the target is 1. For half the squared error, which way should the score move?',
      'Up toward 1',
      'Down toward 0',
      'The slope is 0.5 − 1 = −0.5. Increasing the score a little lowers this row’s loss.',
    ],
    [
      'The average loss fell. Did the error have to shrink on all four switch settings?',
      'No, one can get worse',
      'Yes, every time',
      'The same nine numbers serve all four settings. On the first step, 01 and 10 improve enough to outweigh the setbacks on 00 and 11.',
    ],
  ],
}
