import {
  AudioLines,
  BrainCircuit,
  GitFork,
  Orbit,
  Waypoints,
  Boxes,
  Dices,
  PackageOpen,
  Route,
  BookText,
} from 'lucide-react'
import type { Example, Figure, Moment } from './examples.ts'
import type { Term } from './terms.ts'
import { notes } from './deepSteps.ts'
const f = (x: number) => Number(x.toFixed(3))
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
type Spec = {
  id: string
  title: string
  icon: typeof Orbit
  subtitle: string
  terms: Term[]
  kind: Figure
  control: string
  range: [number, number, number, number]
  challenge: string
  equation: string
  practice: string
  run: (x: number) => Moment[]
  question: string
  answers: string[]
  correct: number
  why: string
}
export const deep: Spec[] = [
  {
    id: 'word-vectors',
    title: 'Learning embeddings',
    icon: BookText,
    subtitle: 'Teach a bookstore search engine which books belong near a query.',
    terms: ['Embedding', 'Cosine similarity', 'Softmax'],
    kind: 'tokens',
    control: 'Relevant book score',
    range: [-2, 5, 0.1, 2],
    challenge: 'Raise the probability of the relevant book above 90%.',
    equation: 'p = exp(s) / (exp(s) + exp(1))\nL = −ln p     ∂L/∂s = p − 1',
    practice:
      'Hold out entire search queries. Compare recall at five against keyword search. Inspect high-scoring wrong books and add hard negatives from the same genre. If vector norms grow while relevance stalls, compare unit-normalized retrieval.',
    run: (s) => {
      const p = sigmoid(s - 1)
      return [
        [
          'Query',
          'ocean',
          'q = [1, 0]',
          'A text encoder maps a search phrase to two coordinates here. In training, examples of matching books shape the space.',
        ],
        [
          'Match',
          s,
          'q · [ ' + s + ', 1 ] = ' + s,
          'A second encoder represents a book. Change its first coordinate to alter the match while keeping the competing book’s score fixed at one.',
        ],
        [
          'Share',
          f(p),
          '1 / (1 + exp(1 − ' + s + '))',
          'Softmax divides the matching book’s exponential score by the sum for both candidates. Equal scores split the probability evenly.',
        ],
        [
          'Loss',
          f(-Math.log(p)),
          '−ln(' + f(p) + ') ≈ ' + f(-Math.log(p)),
          'Cross-entropy rewards the correct book. Its score derivative is p − 1, so a low probability produces a larger upward correction.',
        ],
      ]
    },
    question:
      'The books tie. Each gets half the probability. The right book’s loss slope is its probability minus 1. What is that slope?',
    answers: ['0', '−0.5', '+0.5'],
    correct: 1,
    why: 'Both receive probability 0.5. Subtract the target of one to obtain −0.5. Gradient descent raises the relevant score.',
  },
  {
    id: 'recurrent',
    title: 'Recurrent neural networks',
    icon: Route,
    subtitle: 'Trace a demand spike through four hours of a recurrent forecast.',
    terms: ['Recurrent state', 'Tanh', 'Backpropagation', 'Saturation', 'Gradient clipping'],
    kind: 'trend',
    control: 'Recurrent weight',
    range: [-0.9, 1.5, 0.05, 0.8],
    challenge: 'Keep the final state above 0.5 without adding another spike.',
    equation: 'hₜ = tanh(w hₜ₋₁ + xₜ)\n∂hₜ/∂hₜ₋₁ = w(1 − hₜ²)',
    practice:
      'Predict the next hour from prefixes only. Unroll the same cell through time and sum prediction losses. Compare a last-value baseline with a recurrent model on later weeks. Track gradient norms over longer windows and try clipping large gradients.',
    run: (w) => {
      let h = 0
      return [1, 0, 0, 0].map((x, i) => {
        const prev = h
        h = Math.tanh(w * h + x)
        return [
          'Hour ' + (i + 1),
          f(h),
          'tanh(' + w + ' × ' + f(prev) + ' + ' + x + ') ≈ ' + f(h),
          [
            'A demand spike enters an empty state. Tanh compresses the weighted input into the interval from −1 to 1.',
            'No new demand signal arrives. The same recurrent weight multiplies the previous state, preserving or reversing its sign.',
            'Each step reuses the same parameters. Backpropagation through time multiplies local derivatives across these steps.',
            'A small recurrent weight rapidly erases the spike. A larger weight may preserve it, though saturated tanh can still shrink gradients.',
          ][i],
        ]
      })
    },
    question:
      'Set the memory weight to zero. There’s no new rush in hour two. How much of the first rush is left?',
    answers: ['The full spike', 'Half the spike', 'Zero'],
    correct: 2,
    why: 'Both the weighted previous state and the new input are zero. Tanh of zero is zero.',
  },
  {
    id: 'lstm',
    title: 'LSTM memory gates',
    icon: BrainCircuit,
    subtitle: 'Keep a shipping destination in memory while a customer adds delivery instructions.',
    terms: ['LSTM', 'Sigmoid', 'Recurrent state'],
    kind: 'net',
    control: 'Forget gate',
    range: [0, 1, 0.005, 0.85],
    challenge: 'Find a gate that leaves the updated memory equal to 0.6.',
    equation: 'cₜ = f cₜ₋₁ + i g     hₜ = o tanh(cₜ)\ni = 0.25     g = 0.4     o = 0.75',
    practice:
      'Train a sequence classifier with the destination token at different distances from the end. Replace intermediate words with distractors. Plot accuracy by delay. The direct memory path multiplies forget gates, so even 0.95 retained per step leaves about 36% after twenty steps.',
    run: (g) => {
      const c = 0.8 * g + 0.1
      return [
        [
          'Stored',
          0.8,
          'cₜ₋₁ = 0.8',
          'Track one memory coordinate. A real LSTM computes separate sigmoid gates from the previous hidden vector and current token.',
        ],
        [
          'Retained',
          f(0.8 * g),
          g + ' × 0.8 = ' + f(0.8 * g),
          'The forget gate scales the old memory. Values near one keep it. Zero and one here illustrate the limiting cases.',
        ],
        [
          'Updated',
          f(c),
          f(0.8 * g) + ' + 0.25 × 0.4 = ' + f(c),
          'The input gate controls how much candidate information to write. Addition gives memory a direct route through time.',
        ],
        [
          'Exposed',
          f(0.75 * Math.tanh(c)),
          '0.75 × tanh(' + f(c) + ') ≈ ' + f(0.75 * Math.tanh(c)),
          'The output gate reveals a bounded view of memory. The stored value can persist even when little is exposed to the next layer.',
        ],
      ]
    },
    question: 'Which gate lets the model keep a memory while hiding it from the next layer?',
    answers: ['Output gate', 'Forget gate', 'Input gate'],
    correct: 0,
    why: 'The output gate multiplies the exposed hidden value. The cell state can remain large.',
  },
  {
    id: 'audio-convolution',
    title: 'Audio and temporal convolution',
    icon: AudioLines,
    subtitle: 'Slide a one-dimensional filter over a waveform to find the onset of a sound.',
    terms: ['Temporal convolution', 'Kernel', 'Pooling'],
    kind: 'wave',
    control: 'Peak amplitude',
    range: [0, 1, 0.01, 0.6],
    challenge: 'Make the second filter response exceed 0.6.',
    equation: 'yₜ = −xₜ + xₜ₊₂\n6 samples − 3 taps + 1 = 4 outputs',
    practice:
      'Build a sound event classifier using short waveform windows, temporal filters, ReLU and pooling. Split by recording session before extracting overlapping windows. Compare against log-mel features on unseen microphones. Report false triggers per hour as well as event recall.',
    run: (a) => {
      const x = [0, 0.1, 0.2, a, 0.3, 0]
      return x
        .slice(0, 4)
        .map((v, i) => [
          'Window ' + (i + 1),
          f(x[i + 2] - v),
          x[i + 2] + ' − ' + v + ' = ' + f(x[i + 2] - v),
          [
            'Read three adjacent samples. This fixed filter uses weights [−1, 0, 1] to compare the ends. A trained network can learn the weights.',
            'Shift by one sample, reusing the same filter. A sudden increase produces a large positive response.',
            'The peak now sits under the zero weight. The output depends on the two surrounding samples.',
            'As the sound falls, the response turns negative for a positive peak. ReLU would remove it. A reversed filter could detect falling edges.',
          ][i],
        ])
    },
    question:
      'Slide a window of three samples along six sound samples. Move one place each time. How many full windows fit?',
    answers: ['6', '4', '2'],
    correct: 1,
    why: 'The first window starts at index zero and the last starts at index three, giving four valid windows.',
  },
  {
    id: 'autoencoders',
    title: 'Autoencoders',
    icon: PackageOpen,
    subtitle: 'Compress a pair of sensor readings and find faults the reconstruction misses.',
    terms: ['Autoencoder', 'Mean squared error', 'Anomaly detection'],
    kind: 'flow',
    control: 'Second sensor',
    range: [0, 10, 0.1, 6],
    challenge: 'Make the reconstruction error exactly zero.',
    equation: 'z = (x₁ + x₂) / 2     x̂ = [z, z]\nMSE = (x₁ − x₂)² / 4',
    practice:
      'Train an encoder and a decoder on healthy readings only. Hold out healthy machines to calibrate an alert threshold. Compare a nonlinear bottleneck with PCA. A faulty pair moving together may reconstruct perfectly, so evaluate labeled failures separately.',
    run: (x) => {
      const z = (4 + x) / 2
      return [
        [
          'Sensors',
          '4, ' + x,
          'x = [4, ' + x + ']',
          'Two normally correlated sensors enter a deliberately simple linear autoencoder. It has room for only one latent coordinate.',
        ],
        [
          'Encode',
          f(z),
          '(4 + ' + x + ') / 2 = ' + f(z),
          'The encoder keeps the shared level. Many different input pairs can have the same mean.',
        ],
        [
          'Decode',
          f(z),
          'x̂ = [' + f(z) + ', ' + f(z) + ']',
          'The decoder copies the shared value into both outputs. It cannot restore disagreement lost in compression.',
        ],
        [
          'MSE',
          f((4 - x) ** 2 / 4),
          '(4 − ' + x + ')² / 4 = ' + f((4 - x) ** 2 / 4),
          'Average both squared errors. A large score may flag a broken sensor, but common shifts along the learned direction remain invisible.',
        ],
      ]
    },
    question: 'The decoder copies the average to both outputs. Which pair can it rebuild exactly?',
    answers: ['[1, 9]', '[0, 4]', '[50, 50]'],
    correct: 2,
    why: 'Equal readings lie on the reconstruction line. The bottleneck preserves their shared level exactly.',
  },
  {
    id: 'variational',
    title: 'Variational autoencoders',
    icon: Boxes,
    subtitle: 'Sample a latent variable to generate variations of a synthetic sound.',
    terms: ['Variational autoencoder', 'Autoencoder', 'Variance'],
    kind: 'net',
    control: 'Noise draw ε',
    range: [-3, 3, 0.1, 1],
    challenge: 'Choose a draw that reproduces the target amplitude 0.5.',
    equation: 'z = μ + σ ε     ε ~ N(0, 1)\nKL = (μ² + σ² − 1 − ln σ²) / 2',
    practice:
      'Train a decoder on short sound descriptors. Use reconstruction negative log likelihood plus KL to a standard normal prior. Compare reconstructions from the encoder with samples drawn from the prior. If the KL collapses toward zero, test whether varying z changes the output.',
    run: (e) => {
      const z = 1 + 0.5 * e
      const kl = (0.25 - Math.log(0.25)) / 2
      return [
        [
          'Mean',
          1,
          'μ = 1 · σ = 0.5',
          'The encoder returns a distribution for one sound descriptor. Its standard deviation describes the spread of possible codes.',
        ],
        [
          'Noise',
          e,
          'ε = ' + e,
          'Choose one standard normal draw. Treat the randomness as external so the rest of the calculation remains differentiable.',
        ],
        [
          'Code',
          f(z),
          '1 + 0.5 × ' + e + ' = ' + f(z),
          'Reparameterization gives a path from a sampled code back to the mean and scale. The derivative with respect to scale is ε.',
        ],
        [
          'Decoded',
          f(0.5 * z),
          'Amplitude = 0.5z · KL ≈ ' + f(kl),
          'Our linear decoder halves the code. The Gaussian KL penalty is fixed for these encoder parameters even when the random draw changes.',
        ],
      ]
    },
    question: 'Draw a new point from the same bell curve. What stays the same?',
    answers: ['The sampled code', 'The KL penalty for the whole curve', 'The decoded amplitude'],
    correct: 1,
    why: 'The analytic KL depends on the mean and variance of the distribution. Sampling changes the code and reconstruction.',
  },
  {
    id: 'diffusion',
    title: 'Denoising diffusion',
    icon: Orbit,
    subtitle: 'Recover a clean signal from a noisy sample and see why prediction errors grow.',
    terms: ['Diffusion model', 'Mean squared error', 'Inference'],
    kind: 'flow',
    control: 'Predicted noise',
    range: [-1, 1, 0.01, 0.3],
    challenge: 'Recover the clean signal of 0.8.',
    equation: 'xₜ = √ᾱ x₀ + √(1−ᾱ) ε\nx̂₀ = (xₜ − √(1−ᾱ) ε̂) / √ᾱ',
    practice:
      'Train a time-conditioned network to predict synthetic Gaussian noise at random timesteps. Compare prediction error at low and high noise. Generation usually starts from noise and uses a schedule of reverse steps. This example isolates the clean estimate within one step.',
    run: (p) => [
      [
        'Clean',
        0.8,
        'x₀ = 0.8 · ᾱ = 0.64',
        'Follow the middle dot of the sound wave. It starts at 0.8. Before adding noise, we shrink the wave to 80% of its height.',
      ],
      [
        'Noisy',
        0.94,
        '0.8 × 0.8 + 0.6 × 0.5 = 0.94',
        'Use a fixed noise draw of 0.5. During training the added noise is known, so it can serve as a target.',
      ],
      [
        'Estimate',
        p,
        'Noise loss = ' + f((p - 0.5) ** 2),
        'The network sees the noisy sample and timestep. Change its predicted noise and compare with the known draw.',
      ],
      [
        'Restored',
        f((0.94 - 0.6 * p) / 0.8),
        '(0.94 − 0.6 × ' + p + ') / 0.8',
        'Subtract the estimated noise contribution and undo signal scaling. Smaller retained signal amplifies the same prediction error.',
      ],
    ],
    question: 'You remove more noise than you added. What happens to your estimate of the clean signal?',
    answers: ['Clean estimate falls', 'Clean estimate rises', 'Nothing changes'],
    correct: 0,
    why: 'The coefficient on predicted noise is −0.6 / 0.8 = −0.75. An excess of 0.1 lowers the reconstruction by 0.075.',
  },
  {
    id: 'graph-networks',
    title: 'Graph neural networks',
    icon: GitFork,
    subtitle: 'Pass traffic information between neighboring stations before predicting congestion.',
    terms: ['Message passing', 'ReLU', 'Data leakage'],
    kind: 'nodes',
    control: 'Station B load',
    range: [0, 10, 0.1, 6],
    challenge: 'Find the neighbor load that gives a new center state of 4.',
    equation: 'm = mean(hᴮ, hᶜ)\nhᴬ′ = ReLU(0.5 hᴬ + 0.5 m)',
    practice:
      'Build a station graph using routes known before prediction time. Predict future congestion from current readings. Compare against a model using only local history. Add layers one by one and inspect whether station states become too similar.',
    run: (b) => {
      const m = (b + 4) / 2
      return [
        [
          'Center A',
          2,
          'Current state A = 2',
          'A station has a current load of two. Its neighbors B and C send their current readings along connected routes.',
        ],
        [
          'Neighbor B',
          b,
          'B = ' + b + ' · C = 4',
          'Only connected stations send messages in this layer. All nodes read from the same pre-update snapshot.',
        ],
        [
          'Mean',
          f(m),
          '(' + b + ' + 4) / 2 = ' + f(m),
          'A mean is unchanged if the neighbors swap order. It can hide how many neighbors contributed.',
        ],
        [
          'New A',
          f(1 + 0.5 * m),
          'ReLU(1 + 0.5 × ' + f(m) + ')',
          'Combine the center state with the mean using shared weights. Another layer can bring information from two hops away.',
        ],
      ]
    },
    question:
      'The two neighboring stations swap their numbers. What happens to station A if it uses their average?',
    answers: ['The mean doubles', 'The center loses its own state', 'A gets the same result'],
    correct: 2,
    why: 'Mean aggregation is permutation invariant. Both neighbors have equal weight in this layer.',
  },
  {
    id: 'contrastive',
    title: 'Contrastive learning',
    icon: Waypoints,
    subtitle: 'Match two recordings of the same word while separating a different word.',
    terms: ['Contrastive learning', 'Cosine similarity', 'Softmax'],
    kind: 'tokens',
    control: 'Temperature',
    range: [0.05, 2, 0.05, 0.5],
    challenge: 'Sharpen the correct match above 95% probability.',
    equation: 'p = exp(0.8/τ) / (exp(0.8/τ) + exp(0.2/τ))\nL = −ln p',
    practice:
      'Create two lightly augmented views of each clip and use the other clips as negatives. Hold speakers out of validation. Test whether embeddings retrieve the word across speakers. A different clip of the same word may be a false negative. Inspect nearest neighbors.',
    run: (t) => {
      const p = sigmoid(0.6 / t)
      return [
        [
          'Anchor',
          'go',
          'Unit vectors · ‖z‖ = 1',
          'Encode a spoken word as a unit vector. Train another recording of the same word to be nearby.',
        ],
        [
          'Positive',
          f(0.8 / t),
          'Similarity 0.8 ÷ ' + t,
          'Divide the matching cosine score by temperature. A lower temperature magnifies differences between candidates.',
        ],
        [
          'Negative',
          f(0.2 / t),
          'Similarity 0.2 ÷ ' + t,
          'A different word competes for probability. Both scores change scale together while their order stays fixed.',
        ],
        [
          'Match',
          f(p),
          'p ≈ ' + f(p) + ' · loss ≈ ' + f(-Math.log(p)),
          'Normalize the two scores with softmax. If the wrong candidate led, lowering temperature would amplify that error instead.',
        ],
      ]
    },
    question:
      'Two recordings have equal scores. What happens to the chance of picking the correct one if we lower the temperature?',
    answers: ['The correct one always wins', 'The chance stays at 50%', 'The chance falls to zero'],
    correct: 1,
    why: 'The two exponentials stay equal at every positive temperature.',
  },
  {
    id: 'policy-gradient',
    title: 'Deep reinforcement learning',
    icon: Dices,
    subtitle: 'Update a robot’s action policy from the reward of a single rollout.',
    terms: ['Policy gradient', 'Logit', 'Sigmoid'],
    kind: 'flow',
    control: 'Observed return',
    range: [-3, 5, 0.1, 3],
    challenge: 'Make the sampled action less likely than it was before.',
    equation: 'p = σ(z)     A = return − baseline\nz′ = z + η A(1 − p)     η = 0.4',
    practice:
      'Use a neural network to emit action logits from sensor state. Sample actions, log rewards and compute discounted returns. Train on multiple trajectories with a state-dependent baseline, detached in the policy loss. Evaluate across seeds in a separate simulator.',
    run: (r) => {
      const a = r - 1
      return [
        [
          'Action',
          'Left',
          'z = 0 · P(left) = 0.5',
          'A policy head gives a binary choice. Suppose we sample left. Hold the right logit at zero and update only the left logit.',
        ],
        [
          'Advantage',
          f(a),
          r + ' − 1 = ' + f(a),
          'Compare this rollout’s return with the expected return of one. A positive reward can still be worse than expected.',
        ],
        [
          'New logit',
          f(0.2 * a),
          '0 + 0.4 × ' + f(a) + ' × 0.5',
          'The derivative of log probability for the sampled action is 1 − p. Multiply by the advantage and ascend.',
        ],
        [
          'P(left)',
          f(sigmoid(0.2 * a)),
          'σ(' + f(0.2 * a) + ') ≈ ' + f(sigmoid(0.2 * a)),
          'The updated policy changes the odds of sampling left again. A single rollout is noisy, so estimate updates across many episodes.',
        ],
      ]
    },
    question:
      'A turn earned half a point when the robot expected one. How likely is that turn to be chosen next time?',
    answers: ['Less likely', 'More likely', 'Unchanged'],
    correct: 0,
    why: 'The advantage is −0.5. The logit moves down even though the raw return is positive.',
  },
]
export const deepLessons = deep.map((d) => ({
  id: d.id,
  title: d.title,
  subtitle: d.subtitle,
  icon: d.icon,
  terms: d.terms,
  question: d.question,
  answers: d.answers,
  correct: d.correct,
  why: d.why,
  steps: d.run(d.range[3]).map(([label, , eq], i) => [label, notes[d.id][i] + ' ' + eq]),
}))
export function deepExample(d: Spec, x: number): Example {
  return { title: d.title, kind: d.kind, frames: d.run(x) }
}
