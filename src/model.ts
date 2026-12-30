export type Layer = { weights: number[][]; bias: number[] }
export type Example = {
  title: string
  icon: string
  features: string[]
  classes: string[]
  initial: number[]
  layers: Layer[]
  challenge: string
}

export const examples: Example[] = [
  {
    title: 'Fruit classification',
    icon: '🍎',
    features: ['Redness', 'Sweetness', 'Smoothness'],
    classes: ['Apple', 'Orange'],
    initial: [0.85, 0.6, 0.75],
    layers: [
      {
        weights: [
          [3, 1, 1],
          [-2, 1, -3],
          [1, 2, -1],
          [-1, -1, 3],
        ],
        bias: [-2.5, 2, -1, -0.5],
      },
      {
        weights: [
          [3, -2, 1, 1],
          [-2, 3, -1, -1],
          [1, -1, 2, -2],
        ],
        bias: [-1.5, 0.5, 0],
      },
      {
        weights: [
          [2, -1, 0.5],
          [-1, 2, -0.5],
        ],
        bias: [-0.6, 0.6],
      },
    ],
    challenge: 'Lower redness and smoothness to 0.10. Which fruit wins now?',
  },
  {
    title: 'Spam detection',
    icon: '✉️',
    features: ['Link density', 'Urgency', 'Ad language'],
    classes: ['Spam', 'Inbox'],
    initial: [0.25, 0.4, 0.15],
    layers: [
      {
        weights: [
          [3, 1, 0],
          [1, 2, 2],
          [-1, -1, -2],
          [0, 1, 3],
        ],
        bias: [-2, -2.5, 2, -2],
      },
      {
        weights: [
          [2, 2, -1, 1],
          [-1, -2, 2, -1],
          [1, -1, -1, 3],
        ],
        bias: [-2, 1, -1],
      },
      {
        weights: [
          [2, -1, 1],
          [-1, 2, 0],
        ],
        bias: [-0.5, 0],
      },
    ],
    challenge: 'Raise urgency and ad language to 0.95. Does the email still reach the inbox?',
  },
]

export function softmax(scores: number[]) {
  const max = Math.max(...scores)
  const exp = scores.map((score) => Math.exp(score - max))
  const total = exp.reduce((sum, e) => sum + e, 0)
  return exp.map((e) => e / total)
}

export function forward(example: Example, input: number[]) {
  const values = [input]
  const scores: number[][] = []
  for (const [i, layer] of example.layers.entries()) {
    const z = layer.weights.map((weights, j) =>
      weights.reduce((sum, weight, k) => sum + weight * values[i][k], layer.bias[j]),
    )
    scores.push(z)
    values.push(i === example.layers.length - 1 ? softmax(z) : z.map((x) => 1 / (1 + Math.exp(-x))))
  }
  return { values, scores }
}
