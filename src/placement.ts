type Probe = {
  topic: string
  prompt: string
  options: [string, string, string]
  right: number
  explanation: string
  route: string[]
}

export const probes: Probe[] = [
  {
    topic: 'Available information',
    prompt:
      'At checkout you predict late deliveries. Which input would make an offline score look deceptively good?',
    options: ['The number of items', 'The final delivery scan time', 'The promised arrival date'],
    right: 1,
    explanation:
      'The final scan only arrives after the prediction. Remove it and replay orders using information known at checkout.',
    route: ['features-labels', 'honest-splits'],
  },
  {
    topic: 'Measuring mistakes',
    prompt:
      'Two models miss waiting times by [0, 4] and [2, 2] minutes. Which has lower mean squared error?',
    options: ['The first model', 'They tie', 'The second model'],
    right: 2,
    explanation:
      'Squaring before averaging gives 8 and 4. The larger single miss costs more, even with the same average absolute miss.',
    route: ['learning-from-error', 'linear-regression'],
  },
  {
    topic: 'Taking a step',
    prompt:
      'A weight is 2. Its loss gradient is −3. Where does one plain gradient descent step of size 0.1 take it?',
    options: ['2.3', '1.7', '−0.3'],
    right: 0,
    explanation:
      'Subtract the scaled gradient. Here 2 − 0.1 × (−3) = 2.3. Locally, increasing this weight lowers loss.',
    route: ['calculus', 'gradient-descent'],
  },
  {
    topic: 'Checking generalization',
    prompt:
      'A classifier must work for new users. Many rows come from each user. How would you test it?',
    options: [
      'Randomly split rows',
      'Hold out entire users',
      'Balance the labels, then reuse training rows',
    ],
    right: 1,
    explanation:
      'Random rows can leak familiar identities into evaluation. Hold out people to measure performance on strangers.',
    route: ['honest-splits', 'evaluation'],
  },
  {
    topic: 'Hidden layers',
    prompt:
      'You stack ten layers of weighted sums and biases with no nonlinearities. What could replace them exactly?',
    options: ['One weighted sum layer with bias', 'Ten decision trees', 'Only a wider neural network'],
    right: 0,
    explanation:
      'Expanding the products leaves a single matrix and offset. Nonlinear activations let the model learn bends.',
    route: ['neural-networks', 'activations'],
  },
  {
    topic: 'Following gradients',
    prompt:
      'A shared weight contributes +4 to the loss gradient on one path and −4 on another. What reaches the weight?',
    options: ['−16', '8', '0'],
    right: 2,
    explanation:
      'Backpropagation adds contributions at a shared weight. Cancellation can leave zero even when both paths are active.',
    route: ['backpropagation', 'vanishing-gradients'],
  },
  {
    topic: 'Training dynamics',
    prompt:
      'Early layers have tiny gradients, but the output layer learns. Which first check best distinguishes saturated units from a broken path?',
    options: [
      'Clip gradients more aggressively',
      'Inspect activations and gradient connectivity by layer',
      'Increase the training duration',
    ],
    right: 1,
    explanation:
      'Saturated units have a connected path with a very small local slope. A detached path can have no gradient at all.',
    route: ['vanishing-gradients', 'optimizers'],
  },
  {
    topic: 'Model capacity',
    prompt:
      'Training loss keeps falling. With a clean split, validation loss rises after epoch six. Which experiment would you try first?',
    options: [
      'Compare earlier checkpoints on validation data',
      'Increase width and train longer',
      'Select every epoch on the test set',
    ],
    right: 0,
    explanation:
      'A growing gap suggests overfitting. Early stopping is a cheap comparison. Keep an untouched test set for the final decision.',
    route: ['overfitting', 'regularization'],
  },
  {
    topic: 'Image models',
    prompt:
      'A local scratch matters anywhere on a tile. Which design reuses the same learned detector at each location?',
    options: [
      'A distinct model for every location',
      'A fully connected layer with independent weights',
      'A sliding convolution filter',
    ],
    right: 2,
    explanation:
      'The same kernel scans the grid. Weight sharing allows evidence from one region to improve the detector elsewhere.',
    route: ['convolution', 'unet'],
  },
  {
    topic: 'Sequence models',
    prompt:
      'An autoregressive decoder predicts the next word. Training loss is suspiciously low. What would expose a future-token leak?',
    options: [
      'Lower the learning rate',
      'Change later tokens and compare earlier predictions',
      'Double the embedding size',
    ],
    right: 1,
    explanation:
      'At evaluation time the same prefix must yield the same earlier predictions. Inspect causal masking and target shifts if they change.',
    route: ['attention', 'transformers'],
  },
]

export function startingPlan(answers: number[]) {
  const gaps = probes.filter((p, i) => answers[i] !== p.right)
  return { gaps, routes: [...new Set(gaps.flatMap((p) => p.route))] }
}
