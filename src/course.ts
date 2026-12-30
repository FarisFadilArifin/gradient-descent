import {
  ChartNoAxesCombined,
  ChartSpline,
  Network,
  Workflow,
  Grid3x3,
  ScanEye,
  Binary,
  Layers3,
} from 'lucide-react'
import type { Term } from './terms'
import { stories } from './storyCourse.ts'
import { foundations } from './learning.ts'
import { chapters } from './tracks.ts'
import { deepLessons } from './deep.ts'
import { chapterQuestions } from './chapterQuestions.ts'

const curriculum = [
  ...stories,
  {
    id: 'linear-regression',
    title: 'Linear regression',
    icon: ChartNoAxesCombined,
    subtitle: 'Predict monthly rent from apartment size by fitting a straight line to the data.',
    terms: ['Linear regression', 'Residual', 'Mean squared error', 'Gradient descent', 'Learning rate'],
    steps: [
      [
        'Read the dots',
        'Each blue dot is a simulated apartment. Read size along the bottom and rent up the left. Select any dot to compare its advertised rent with the orange line.',
      ],
      [
        'Build a prediction',
        'The slope is the extra rent per square meter. The intercept shifts every prediction by the same amount. A zero-size apartment is outside this sample, so its predicted rent is just a mathematical starting point.',
      ],
      [
        'Measure the miss',
        'The vertical gap is a residual. Squaring the gaps prevents positive and negative errors from canceling and penalizes large misses more. Average all 22 squares to get the loss.',
      ],
      [
        'Learn from the gaps',
        'Train the model. Each step uses the slope of the loss surface to adjust both parameters. Try a learning rate of 0.9 after resetting. A big step can overshoot and increase loss.',
      ],
    ],
    question:
      'Two apartments differ by 10 m². If the slope is $22 per m², what is the predicted difference in rent?',
    answers: ['$22', '$220', 'It depends on the intercept'],
    correct: 1,
    why: 'The same intercept is added to both rents. Subtracting leaves 10 × $22 = $220.',
  },
  {
    id: 'logistic-regression',
    title: 'Logistic regression',
    icon: Binary,
    subtitle: 'Sort apples and oranges by redness, then decide how much evidence is enough.',
    terms: ['Classification', 'Sigmoid', 'Threshold', 'Precision', 'Recall'],
    steps: [
      [
        'Read the labels',
        'A fruit on the top row is an apple. The bottom row contains oranges. Some oranges are redder than some apples, so redness alone cannot perfectly separate them.',
      ],
      [
        'Bend a score into a probability',
        'The sigmoid maps a straight-line score onto an S-curve. The midpoint gives 50%. The steepness controls how quickly probability changes nearby.',
      ],
      [
        'Choose a cutoff',
        'Above the dashed line, the classifier predicts apple. Move the threshold without changing any probabilities. Red rings flag incorrect decisions.',
      ],
      [
        'Count the trade-off',
        'A false positive puts an orange in the apple bin. A false negative sends an apple to the orange bin. Raising the threshold tends to reduce the first error at the cost of more of the second.',
      ],
    ],
    question:
      'A fruit gets an apple probability of 62%. The threshold moves from 50% to 70%. What changes?',
    answers: [
      'The decision flips to orange',
      'The probability becomes 70%',
      'The fruit stays in the apple bin',
    ],
    correct: 0,
    why: 'The model still reports 62%. That score clears the first threshold but falls below the new one.',
  },
  {
    id: 'overfitting',
    title: 'Overfitting',
    icon: ChartSpline,
    subtitle:
      'Forecast café orders by hour and see when fitting yesterday’s data hurts new predictions.',
    terms: ['Overfitting', 'Validation set', 'Underfitting', 'Mean squared error'],
    steps: [
      [
        'Separate the observations',
        'Blue dots are 11 synthetic hourly counts used to fit a curve. The green diamonds are 10 separate half-hour observations used only to evaluate it.',
      ],
      [
        'Start with a line',
        'Degree one can only tilt a straight line. It misses the midday peak, so both errors are high. This is underfitting.',
      ],
      [
        'Capture the peak',
        'A quadratic adds a squared term. Set degree two and inspect the drop in validation error. The curve captures a rise and a fall.',
      ],
      [
        'Fit the noise',
        'At degree nine the curve bends sharply between observations. Compare the errors with degree two. Validation helps choose complexity. For a final estimate you would still need fresh test data.',
      ],
    ],
    question:
      'The model makes fewer mistakes on examples it studied, but more on new examples. What is happening?',
    answers: ['Too few model parameters', 'Perfect generalization', 'Overfitting'],
    correct: 2,
    why: 'Extra flexibility can match accidental fluctuations in the training observations and perform worse on unseen examples.',
  },
  {
    id: 'neural-networks',
    title: 'Neural networks',
    icon: Network,
    subtitle: 'Follow three measurements through two hidden layers to a fruit or email prediction.',
    terms: ['Neuron', 'Weight', 'Bias', 'Activation function', 'Softmax', 'Forward pass'],
    steps: [
      [
        'Encode an example',
        'Each feature is a measurement from 0 to 1. Choose fruit or email. These small networks use hand-set weights to make the arithmetic easy to inspect.',
      ],
      [
        'Follow the connections',
        'Select a blue neuron. Multiply each input by its weight, sum the products and add the bias. A thick line indicates a large absolute weight. A negative weight lowers the score for positive inputs.',
      ],
      [
        'Combine the signals',
        'A sigmoid squashes the score into a value between zero and one. The next layer combines these transformed values. Without a nonlinear function, stacked linear layers could be collapsed into one.',
      ],
      [
        'Compare the classes',
        'Softmax compares two final scores. Their probabilities add to 100%. Replaying changes the highlighted stage. Moving a slider runs another forward pass with the same parameters.',
      ],
    ],
    question: 'Give the trained neuron a redder fruit. Without training again, which number can change?',
    answers: ['The stored bias', 'The signal the neuron sends on', 'The stored weight'],
    correct: 1,
    why: 'The weighted sum depends on the input. Inference leaves the parameters fixed.',
  },
  {
    id: 'backpropagation',
    title: 'Backpropagation',
    icon: Workflow,
    subtitle: 'Teach a network from one labeled example and trace how its mistake changes each weight.',
    terms: [
      'Loss',
      'Backpropagation',
      'Gradient descent',
      'Learning rate',
      'Epoch',
      'Vanishing gradient',
      'Exploding gradient',
    ],
    steps: [
      [
        'Give the model a target',
        'The fruit starts with a high apple score. Suppose the label is actually orange. Cross-entropy measures the surprise of the correct label using −ln(probability).',
      ],
      [
        'Start at the output',
        'For softmax with cross-entropy, subtract the target indicator from each probability. This gives the derivative of loss with respect to each output score.',
      ],
      [
        'Propagate backward',
        'For a hidden unit, sum the next layer’s derivatives multiplied by their connecting weights. Multiply by the local sigmoid derivative a(1 − a). This is the chain rule.',
      ],
      [
        'Update once',
        'Multiply a score derivative by its incoming activation to get a weight gradient. Subtract the learning rate times that gradient. All weights update together. A smaller loss on this one example says little about generalization.',
      ],
    ],
    question: 'The gradient is +0.4. The learning rate is 0.1. How does one step change the weight?',
    answers: ['Adds 0.4', 'Adds 0.04', 'Subtracts 0.04'],
    correct: 2,
    why: 'The update is −0.1 × 0.4 = −0.04. Backpropagation supplies the gradient and the optimizer applies it.',
  },
  {
    id: 'convolution',
    title: 'Convolution',
    icon: Grid3x3,
    subtitle: 'Detect edges in a small image by sliding a filter over its pixels.',
    terms: ['Convolution', 'Kernel', 'ReLU', 'Pooling'],
    steps: [
      [
        'Draw an object',
        'Start with a house or a ring. Click squares in the input grid to change the image. Dark pixels are one and empty pixels are zero.',
      ],
      [
        'Match a pattern',
        'The outlined 3 × 3 patch is multiplied element by element by the kernel. The vertical filter rewards more dark pixels on the right than on the left.',
      ],
      [
        'Reuse the filter',
        'Scan one pixel at a time across each row. With a 7 × 7 input, no padding and stride one, there are five valid positions per axis. The same nine filter values apply everywhere.',
      ],
      [
        'Reduce the map',
        'ReLU replaces negative responses with zero. Max pooling keeps the largest response in each complete 2 × 2 block at stride two. The last row and column are skipped. Real CNNs typically learn multiple filters.',
      ],
    ],
    question:
      'Slide a three-pixel window across seven pixels. Move one pixel at a time and keep the window inside the image. How wide is the result?',
    answers: ['5 pixels', '7 pixels', '3 pixels'],
    correct: 0,
    why: 'The left edge can start at columns 1 through 5. Starting at column 6 would place the third column outside the image.',
  },
  {
    id: 'attention',
    title: 'Self-attention',
    icon: ScanEye,
    subtitle: 'See which words contribute context to “felt” when a sentence changes from fire to snow.',
    terms: ['Token', 'Embedding', 'Self-attention', 'Softmax', 'Causal mask'],
    steps: [
      [
        'Pick a query',
        'Select a word in the sentence. Its row shows how it gathers information from the other words. This toy example uses a hand-written vector for each word.',
      ],
      [
        'Compare keys',
        'One attention head uses two coordinates from each vector as its query, key and value. A larger dot product means stronger alignment. Switch heads to compare setting and temperature.',
      ],
      [
        'Normalize the row',
        'Divide the dot products by the square root of the key dimension and the temperature. Softmax converts them into weights. A low temperature concentrates weight on large scores.',
      ],
      [
        'Mix the values',
        'Multiply each value vector by its weight, then sum the results. The mixture is the context vector. A causal mask excludes future words before normalization. Attention weights describe mixing, not a full explanation of the prediction.',
      ],
    ],
    question:
      'When predicting the next word, how much attention can “saw” give to a word that comes later?',
    answers: ['50%', 'Zero', 'It depends on the temperature'],
    correct: 1,
    why: 'A masked position receives a score of negative infinity before softmax, so its contribution is zero.',
  },
  {
    id: 'transformers',
    title: 'Transformers',
    icon: Layers3,
    subtitle: 'Run a miniature decoder and predict the word that comes after “We saw a fire and felt”.',
    terms: ['Transformer', 'Embedding', 'Self-attention', 'Residual connection', 'Logit'],
    steps: [
      [
        'Represent the prefix',
        'Each word has four hand-picked coordinates. The first pair represents indoor and outdoor cues. The second pair represents heat and cold. This simplified block omits positional encoding and normalization.',
      ],
      [
        'Mix two heads',
        'At the final word, two causal attention heads gather context from the prefix. Concatenating two pairs restores four coordinates. The projection here is the identity.',
      ],
      [
        'Keep and transform',
        'Add the context to the original embedding. A small feed-forward layer applies ReLU after subtracting one, scales by 0.5 and adds the result back. These shortcut additions are residual connections.',
      ],
      [
        'Read the next token',
        'The output layer scores warm, cold and tired. Softmax gives a distribution over just those choices. Swap fire for snowstorm and trace the change. A full language model repeats blocks and predicts from a much larger vocabulary.',
      ],
    ],
    question: 'A block adds the original numbers back to its new message. Why keep that shortcut?',
    answers: [
      'To force equal probabilities',
      'To hide previous words',
      'To preserve a direct path for the original signal',
    ],
    correct: 2,
    why: 'A residual connection carries information forward alongside the learned transformation and provides a direct path for gradients.',
  },
  ...foundations,
  ...chapters,
  ...deepLessons,
] satisfies {
  id: string
  title: string
  icon: typeof Network
  subtitle: string
  terms: Term[]
  steps: string[][]
  question: string
  answers: string[]
  correct: number
  why: string
}[]

export const lessons = curriculum.map((lesson) => ({
  ...lesson,
  subtitle: chapterQuestions[lesson.id] ?? lesson.subtitle,
}))
