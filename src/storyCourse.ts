import {
  ChartNoAxesCombined,
  Route,
  Orbit,
  Spline,
  Trees,
  SlidersHorizontal,
  ScanSearch,
  MessagesSquare,
} from 'lucide-react'
import type { Term } from './terms'

function story(
  id: string,
  title: string,
  icon: typeof Route,
  subtitle: string,
  terms: Term[],
  steps: string[][],
  question: string,
  answers: string[],
  correct: number,
  why: string,
) {
  return { id, title, icon, subtitle, terms, steps, question, answers, correct, why }
}
export const stories = [
  story(
    'gradient-descent',
    'Gradient descent',
    Route,
    'How far should a model step when it gets a prediction wrong?',
    ['Gradient descent', 'Learning rate', 'Gradient', 'Local minimum', 'Convergence'],
    [
      [
        'Start on the hill',
        'Imagine calibrating a scale. The weight w is its offset from the correct reading. Each position has a cost. Height represents that cost. The target is the lowest point on the curve.',
      ],
      [
        'Read the tangent',
        'The short white line shows the derivative. A negative slope means moving right reduces the loss locally. The steeper the tangent, the larger the proposed change for the same learning rate.',
      ],
      [
        'Cross the valley',
        'On this quadratic, each update multiplies w by 1 − ηa. A negative multiplier flips sides. If its magnitude stays below one, the jumps shrink. At η = 2/a they repeat indefinitely unless you start at zero.',
      ],
      [
        'Check the stopping rule',
        'Inspect the last few steps. A tiny gradient may indicate a stationary point. Switch to two valleys and try both starting sides. A nearby minimum can have higher loss than another minimum farther away.',
      ],
    ],
    'Start at 2. With a learning rate of 1, each step multiplies the weight by −1. What happens?',
    ['It stops at zero', 'It alternates without shrinking', 'It steadily moves outward'],
    1,
    'The multiplier is 1 − 1 × 2 = −1. The sign changes on every update but the distance stays the same.',
  ),
  story(
    'optimizers',
    'Optimizer race',
    Orbit,
    'Race five update rules across the same noisy landscape and see when their paths separate.',
    ['SGD', 'Mini-batch', 'Momentum', 'Nesterov', 'RMSProp', 'Adam', 'Bias correction'],
    [
      [
        'Read the terrain',
        'Each contour joins positions of equal loss. The exact gradient is perpendicular to the contour. On a narrow valley the slope across the valley is much larger than the slope along it.',
      ],
      [
        'Take a sample',
        'Each simulated observation adds a small random tilt to the loss. A mini-batch averages several tilts. Increase the batch size and watch the path settle. All methods see the same sequence for fair comparison.',
      ],
      [
        'Carry direction forward',
        'Momentum accumulates gradients. Repeated directions reinforce each other and alternating components partly cancel. Nesterov evaluates the next gradient at a look-ahead position based on stored momentum.',
      ],
      [
        'Normalize each coordinate',
        'RMSProp divides each gradient by a running root mean square. Adam combines a moving mean with a moving second moment and corrects their initial bias toward zero. A shared learning rate illustrates behavior, but each optimizer benefits from its own tuning.',
      ],
    ],
    'What usually happens to random noise when you average more independent examples?',
    ['The average gets less noisy', 'The true minimum moves', 'All updates become identical'],
    0,
    'Independent zero-mean sampling errors partly cancel. The variance of their mean decreases in proportion to 1 / batch size.',
  ),
  story(
    'activations',
    'Activation functions',
    Spline,
    'Follow one signal through six functions and see how the slope controls learning.',
    ['Activation function', 'ReLU', 'Leaky ReLU', 'Sigmoid', 'Tanh', 'GELU', 'Dead neuron'],
    [
      [
        'Stack two straight lines',
        'If h = ax + b and y = ch + d, substitution gives y = ca x + cb + d. This is still one affine function. A nonlinear activation lets a network build shapes a single line cannot express.',
      ],
      [
        'Gate the signal',
        'ReLU sends negative inputs to zero. A unit that stays negative on every sample gets no gradient through that gate. Leaky ReLU gives the negative branch a small slope so the input can still affect learning.',
      ],
      [
        'Compare the tails',
        'Sigmoid compresses values to (0, 1). Tanh centers the range on zero. Both flatten at large magnitudes. Backpropagation multiplies by the local slope, so repeated small slopes can weaken a gradient.',
      ],
      [
        'Build richer shapes',
        'GELU uses a smooth gate. In a ReLU network, extra units can introduce more bends. Composing layers can reuse those bends across many input regions. Width and depth increase capacity without guaranteeing a good fit.',
      ],
    ],
    'At input −2, the ReLU line is flat. What is its slope there?',
    ['−2', '1', '0'],
    2,
    'The negative branch is constant. Its derivative is zero. The leaky version in this experiment would pass a multiplier of 0.1.',
  ),
  story(
    'gradient-boosting',
    'Gradient boosting',
    Trees,
    'Build a café demand forecast one small correction at a time.',
    [
      'Decision stump',
      'Residual',
      'Gradient boosting',
      'Learning rate',
      'Random forest',
      'Early stopping',
    ],
    [
      [
        'Make one prediction',
        'Predict the mean training count at every hour. Among all constant forecasts, this gives the smallest sum of squared residuals. The dashed gaps show where that single number fails.',
      ],
      [
        'Find the best split',
        'Try each midpoint between hours. On each side predict the average remaining error. Keep the split with the smallest squared error on those residuals. The resulting one-split tree is called a stump.',
      ],
      [
        'Add a fraction',
        'For half squared error, the negative derivative with respect to the prediction equals observed minus predicted. A stump approximates this direction. Add its correction times the learning rate and recompute the gaps.',
      ],
      [
        'Check new observations',
        'The validation samples never choose the splits. Stop when adding trees no longer helps them. A random forest instead averages trees built independently with randomization. Boosting depends on the sequence of earlier predictions.',
      ],
    ],
    'We guessed 30 orders, then corrected the guess to 38. What does the next tree learn to predict?',
    ['The original hourly counts', 'The mistakes still left to fix', 'The validation data'],
    1,
    'Each new tree learns the difference between the training target and the current ensemble forecast.',
  ),
  story(
    'regularization',
    'Regularization',
    SlidersHorizontal,
    'Which rental features should a model keep? Compare Lasso and Ridge on six noisy signals.',
    ['Regularization', 'L1 · Lasso', 'L2 · Ridge', 'Overfitting', 'Feature'],
    [
      [
        'Start with noisy evidence',
        'Fit rent from six standardized features. To isolate the penalty, the example assumes uncorrelated columns and a known synthetic signal. Floor and paint have no true effect here. Training noise still gives them weight.',
      ],
      [
        'Add a cost for size',
        'The objective is prediction loss plus a penalty multiplied by λ. Larger λ favors smaller coefficients. At zero both methods recover the unpenalized fit. Do not compare numerical λ values across software without checking scaling.',
      ],
      [
        'Compare the geometry',
        'L1 bounds the sum of absolute weights. Its diamond has corners on the axes, where a coordinate is exactly zero. L2 bounds the sum of squares. Its round boundary typically leaves small nonzero coefficients.',
      ],
      [
        'Watch prediction quality',
        'The error here measures distance from the true synthetic signal. Modest shrinkage can reduce variance. Excessive shrinkage erases useful features and increases bias. Real data usually requires validation to choose λ.',
      ],
    ],
    'Which penalty can shrink a small weight all the way to zero in this example?',
    ['L1', 'L2', 'Neither'],
    0,
    'Soft thresholding sets a coefficient to zero when its magnitude does not exceed λ. Ridge scales it by a positive factor.',
  ),
  story(
    'hyperparameter-search',
    'Hyperparameter tuning',
    ScanSearch,
    'Spend a fixed search budget on a grid or random trials. Which finds the better setting?',
    ['Hyperparameter', 'Grid search', 'Random search', 'Validation set'],
    [
      [
        'Choose before training',
        'Imagine tuning a boosted model. You choose a learning rate and maximum tree depth. The training process learns the splits. Here the model evaluations are represented by a synthetic validation surface.',
      ],
      [
        'Cover a grid',
        'A five-by-five grid spends 25 trials on just five distinct rates. Each rate is reused at every depth. Ordered playback visits each row in turn. The bright band is the useful region.',
      ],
      [
        'Try random pairs',
        'Sample the rate continuously and choose a depth from five options. When rate matters most, exploring more distinct rates can help. Change the seed to see a different draw. No method always wins.',
      ],
      [
        'Check the budget',
        'Compare at equal budgets first. Then try nine random points against all 25 grid points. In a larger project, narrow a promising range with another search and reserve fresh data for the final evaluation.',
      ],
    ],
    'You try every pair of five learning rates and five tree depths. How many different rates did you test?',
    ['25', '10', '5'],
    2,
    'Each of five rates is paired with five depths. Repeating a rate at a new depth does not explore a new rate.',
  ),
  story(
    'attention-in-context',
    'What does “it” mean?',
    MessagesSquare,
    'Change one word in a sentence and trace how a pronoun gathers context.',
    ['Query', 'Key', 'Value', 'Self-attention', 'Softmax', 'Causal mask'],
    [
      [
        'Read the whole sentence',
        'A robot lifted a box because it was tired. Which noun seems tired? Now swap tired for heavy. Both readings are possible, but the adjective gives a different clue.',
      ],
      [
        'Build a query',
        'This is an illustrative bidirectional reader. A prior stage supplies the adjective cue to the pronoun. A causal decoder reading only up to “it” could not yet see a later adjective.',
      ],
      [
        'Match the keys',
        'The query has two coordinates for agent and object cues. Robot and box have different keys. The scaled dot product gives each word a score. Softmax turns the scores into weights that sum to one.',
      ],
      [
        'Mix the values',
        'Each word also supplies a value vector. Multiply every vector by its attention weight and sum coordinate by coordinate. The resulting context blends evidence. It is not a guarantee that the model understood the sentence.',
      ],
    ],
    'A word gets a share of attention. Which part of the word’s representation carries the message to add?',
    ['Query', 'Value', 'Key'],
    1,
    'Queries and keys determine the mixing weights. The values contain the information that gets mixed.',
  ),
]

export const inspiration: Record<string, [string, string]> = {
  'gradient-descent': ['samueljoseph9', 'reel/DgWJIWCsxYf'],
  optimizers: ['samueljoseph9', 'reel/DgYk1Yzh38l'],
  activations: ['samueljoseph9', 'reel/Dgh8mskMe8n'],
  'gradient-boosting': ['samueljoseph9', 'reel/Dg0BkCOBIoK'],
  backpropagation: ['thetechworldlabs', 'reel/Ddp2_1po8GQ'],
  'hyperparameter-search': ['thetechworldlabs', 'reel/Dgy9JIqoV-t'],
  regularization: ['thetechworldlabs', 'reel/DguaFQVo30l'],
  'attention-in-context': ['thetechworldlabs', 'p/Ddv3jR-IYVV'],
}
