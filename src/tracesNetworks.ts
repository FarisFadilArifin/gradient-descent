import { short as f, type Trace } from './traceSpec.ts'
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z))

export default {
  'neural-networks': {
    title: 'What if the second sensor pushes the other way?',
    setup:
      'Keep readings [0.8, 0.5], the first weight 2 and bias −0.5. Change the second weight, then pass the hidden value h through a final score of 2h − 1.',
    control: 'Second weight',
    range: [-3, 2, 0.2, -1],
    steps(w) {
      const z = (11 + 5 * w) / 10,
        h = Math.max(0, z),
        score = 2 * h - 1
      return [
        [
          'Weighted sum',
          `2 × 0.8 + (${f(w)}) × 0.5 − 0.5`,
          z,
          '',
          'The sign of a weight determines whether larger readings add evidence or subtract it.',
        ],
        [
          'Hidden unit',
          `max(0, ${f(z)})`,
          h,
          '',
          'ReLU clips a negative total. Once the gate closes, a more negative input has no further effect.',
        ],
        [
          'Output score',
          `2 × ${f(h)} − 1`,
          score,
          '',
          'The output bias sets the hidden activation needed for even odds. Here h must reach 0.5.',
        ],
        [
          'Probability',
          `100 / (1 + exp(−(${f(score)})))`,
          100 * sigmoid(score),
          '%',
          'The sigmoid maps the score to a probability. At a score of zero the two outcomes have equal odds.',
        ],
      ]
    },
    read: (w) =>
      w <= -2.2
        ? 'The gate is closed. Only the final bias contributes to the score.'
        : w < -1.2
          ? 'The neuron is active but the score stays below zero. An active detector need not win the decision.'
          : w === -1.2
            ? 'Exactly even odds. A tiny weight change can flip the label.'
            : 'The hidden output exceeds 0.5. Try dropping the weight to −1.2.',
  },
  activations: {
    title: 'Move the upper bend without moving the fan',
    setup:
      'Hold the reading at 24°C. Start the fan at 20°C and choose the temperature at which it should reach full speed.',
    control: 'Full speed at (°C)',
    range: [21, 32, 1, 25],
    steps(high) {
      const second = Math.max(0, 24 - high),
        width = high - 20,
        rise = 4 - second
      return [
        [
          'First bend',
          'max(0, 24 − 20)',
          4,
          '°C',
          'Four degrees of demand are available before the cap.',
        ],
        [
          'Second bend',
          `max(0, 24 − ${high})`,
          second,
          '°C',
          'The second unit measures only the excess above the chosen ceiling.',
        ],
        [
          'Useful rise',
          `4 − ${second}`,
          rise,
          '°C',
          'Subtracting the excess stops the rise at the interval width.',
        ],
        [
          'Fan command',
          `100 × ${rise} / (${high} − 20)`,
          (100 * rise) / width,
          '%',
          'Divide by the new width so every choice of ceiling still reaches exactly 100%.',
        ],
      ]
    },
    read: (high) =>
      high < 24
        ? 'The fan is already at full speed. More heat raises both branches equally.'
        : high === 24
          ? 'The input sits at a corner. The slope just below is positive and the slope just above is zero.'
          : 'The fan is on its ramp. Widening that ramp makes the same reading command less speed.',
  },
  backpropagation: {
    title: 'Follow one edited label into the weight update',
    setup:
      'Keep the two calibration inputs 2 and 1, the first target 4 and the weight 3. Change the second target and take one step of size 0.1 on summed half-squared loss.',
    control: 'Second target',
    range: [1, 11, 1, 5],
    steps(y) {
      const g = 3 - y,
        total = 4 + g
      return [
        ['First error', '3 × 2 − 4', 2, '', 'Positive means the first prediction is too high.'],
        [
          'First gradient',
          '2 × 2',
          4,
          '',
          'The error is 2. The input is also 2, which doubles the effect of changing the weight.',
        ],
        [
          'Second gradient',
          `(3 × 1 − ${y}) × 1`,
          g,
          '',
          'The second input is one. Its error therefore reaches the shared weight unchanged.',
        ],
        [
          'Joint gradient',
          `4 + (${g})`,
          total,
          '',
          'The loss adds both terms, so its derivative adds their contributions at the same weight.',
        ],
        [
          'New weight',
          `3 − 0.1 × (${total})`,
          3 - 0.1 * total,
          '',
          'Step against the total slope. Updating separately would move the second prediction before measuring its error.',
        ],
      ]
    },
    read: (y) =>
      y === 7
        ? 'The gradients cancel but the two errors are +2 and −4. Stationary does not imply perfect.'
        : y > 7
          ? 'The second example wins. Raising the weight hurts the first example but improves the sum for this step.'
          : y > 3
            ? 'The gradients oppose each other. The first example still pulls the weight down.'
            : 'Neither example asks the weight to grow.',
  },
  optimizers: {
    title: 'When does crossing the minimum become dangerous?',
    setup:
      'Take a single update from weight 1 at learning rate 0.15. Change the curvature k of the quadratic loss and inspect both sides of the step.',
    control: 'Curvature k',
    range: [2, 22, 1, 4],
    steps(k) {
      const w = (100 - 15 * k) / 100
      return [
        [
          'Starting loss',
          `${k} × 1² / 2`,
          k / 2,
          '',
          'Steeper curvature means a larger penalty for the same distance from zero.',
        ],
        ['Gradient', `${k} × 1`, k, '', 'Differentiating the square cancels the factor of one half.'],
        [
          'Updated weight',
          `1 − 0.15 × ${k}`,
          w,
          '',
          'A negative result means the update crossed the minimum. It can still be closer to zero.',
        ],
        [
          'New loss',
          `${k} × (${f(w)})² / 2`,
          (k * w * w) / 2,
          '',
          'Squaring removes the sign. Compare this with the starting loss to distinguish oscillation from divergence.',
        ],
      ]
    },
    read: (k) =>
      k < 7
        ? 'The update approaches the minimum from the original side.'
        : k <= 13
          ? 'The update crosses zero but shrinks the distance. That gives a smaller loss.'
          : 'The weight has crossed zero and grown in magnitude. Keep rate × curvature below 2 to shrink the distance.',
  },
  convolution: {
    title: 'Can a seam reverse without changing its strength?',
    setup:
      'Start with [1, 1, 1, 5, 5, 5, 5]. Change the intensity of all four pixels on the right. Inspect the only stride-two patch that straddles the seam.',
    control: 'Right intensity',
    range: [-4, 6, 1, 5],
    steps(v) {
      const y = v - 1
      return [
        [
          'Window start',
          '1 × 2',
          2,
          'pixels',
          'Output index 1 uses stride 2. Its window covers input indices 2, 3 and 4.',
        ],
        [
          'Left tap',
          '−1 × 1',
          -1,
          '',
          'Apply [−1, 0, 1] in written order, as in a neural network cross-correlation.',
        ],
        [
          'Right tap',
          `1 × (${v})`,
          v,
          '',
          'The center weight is zero. Only the endpoints affect the score.',
        ],
        [
          'Signed response',
          `−1 + (${v})`,
          y,
          '',
          'The sign encodes which side is brighter. Negative inputs can represent centered intensities.',
        ],
        [
          'After ReLU',
          `max(0, ${y})`,
          Math.max(0, y),
          '',
          'Clipping discards one polarity. A second filter with opposite signs can preserve it.',
        ],
      ]
    },
    read: (v) =>
      v === 1
        ? 'The strip is uniform, so the signed response is zero.'
        : v < 1
          ? 'The seam is still present but invisible after ReLU. Compare −3 and 5 for opposite responses of equal magnitude.'
          : 'The right side is brighter. Swapping the endpoint weights would reverse the sign.',
  },
  'word-vectors': {
    title: 'How far must the query turn to change the winner?',
    setup:
      'Keep the general article [3, 4] and the specific article [2, 0]. Change only the second coordinate of the query [1, y]. Use cosine similarity.',
    control: 'Query coordinate y',
    range: [-1, 2, 0.1, 0],
    steps(y) {
      const length = Math.hypot(1, y),
        dot = 3 + 4 * y,
        broad = dot / (5 * length),
        narrow = 1 / length
      return [
        [
          'Query length',
          `√(1 + (${f(y)})²)`,
          length,
          '',
          'A direction comparison requires a nonzero query. The first coordinate guarantees one here.',
        ],
        [
          'General dot',
          `1 × 3 + (${f(y)}) × 4`,
          dot,
          '',
          'Only the general article responds to the second coordinate in the numerator.',
        ],
        [
          'General cosine',
          `${f(dot)} / (5 × ${f(length)})`,
          broad,
          '',
          'The article has length five by the 3–4–5 triangle.',
        ],
        [
          'Specific cosine',
          `2 / (2 × ${f(length)})`,
          narrow,
          '',
          'The second article contributes zero along the changing axis. Its score can still fall as the query length grows.',
        ],
        [
          'Lead',
          `${f(broad)} − ${f(narrow)}`,
          broad - narrow,
          '',
          'The difference is positive exactly when the general article ranks ahead.',
        ],
      ]
    },
    read: (y) =>
      y === 0.5
        ? 'The article directions tie. Their normalized dot products both have numerator one before dividing by query length.'
        : y < 0.5
          ? 'Specific wins by cosine. At y = 0 the general article would win using unnormalized dot products.'
          : 'General wins. The extra contribution from the second coordinate overcomes its length penalty.',
  },
  recurrent: {
    title: 'Can a later reading erase a pulse without erasing its gradient?',
    setup:
      'Start at zero. Read a pulse of 1 and then a second reading x. Use recurrent weight 0.8 and tanh at both steps.',
    control: 'Second reading x',
    range: [-2, 2, 0.1, 0],
    steps(x) {
      const h = Math.tanh(1),
        z = 0.8 * h + x,
        next = Math.tanh(z),
        slope = 0.8 * (1 - next ** 2)
      return [
        [
          'First state',
          'tanh(1)',
          h,
          '',
          'The first pulse is compressed before it reaches the next step.',
        ],
        [
          'Second input',
          `0.8 × ${f(h)} + (${f(x)})`,
          z,
          '',
          'A negative second reading can offset the memory remaining from the pulse.',
        ],
        [
          'Second state',
          `tanh(${f(z)})`,
          next,
          '',
          'Near zero this curve has its steepest slope. Large positive or negative inputs flatten it.',
        ],
        [
          'State sensitivity',
          `0.8 × (1 − (${f(next)})²)`,
          slope,
          '',
          'This measures the effect of changing the first hidden state slightly.',
        ],
        [
          'Pulse sensitivity',
          `${f(slope)} × (1 − ${f(h)}²)`,
          slope * (1 - h * h),
          '',
          'The original input also passed through the first tanh. Multiply by that slope to trace the entire path.',
        ],
      ]
    },
    read: (x) =>
      Math.abs(x + 0.6) < 0.051
        ? 'The second state is almost zero, yet its sensitivity to the original pulse is close to its maximum.'
        : x < -0.61
          ? 'The new reading reverses the sign of the state. The pulse still pushes it upward relative to a smaller first reading.'
          : 'Try a second reading of −0.6. Watch the state shrink while the sensitivity grows.',
  },
  lstm: {
    title: 'Can a cell stay full while its output goes silent?',
    setup:
      'Start with one unit stored. Keep 0.95 of it and admit half of a candidate worth 0.6. Change only the output gate for this step.',
    control: 'Output gate (%)',
    range: [0, 100, 5, 50],
    steps(p) {
      const value = Math.tanh(1.25)
      return [
        [
          'Keep',
          '0.95 × 1',
          0.95,
          '',
          'The forget gate acts on the old cell before new information arrives.',
        ],
        [
          'Write',
          '0.5 × 0.6',
          0.3,
          '',
          'The input gate scales only the candidate. The two gates can admit more than one unit in total.',
        ],
        [
          'Store',
          '0.95 + 0.3',
          1.25,
          '',
          'The cell is an additive store. Its magnitude can exceed one.',
        ],
        [
          'Compress',
          'tanh(1.25)',
          value,
          '',
          'The exposed value is bounded even when the stored value grows.',
        ],
        [
          'Expose',
          `${p} / 100 × ${f(value)}`,
          (p * value) / 100,
          '',
          'An output gate controls what downstream layers see immediately. It leaves this step’s stored cell alone.',
        ],
      ]
    },
    read: (p) =>
      p === 0
        ? 'The output vanishes while the cell still holds 1.25. A future gate can expose it again.'
        : p === 100
          ? 'Fully open exposes only tanh of the cell. Exact gate endpoints are idealized limits of a sigmoid.'
          : 'The exposed output changes with the gate. Future gates may depend on this output even though this step’s cell is fixed.',
  },
  'audio-convolution': {
    title: 'How far into the past can a filter hear?',
    setup:
      'At 16 kHz, apply a three-tap filter ending at index 64. Set the dilation, the number of sample intervals between taps. The filter never reads ahead.',
    control: 'Dilation (samples)',
    range: [1, 16, 1, 1],
    steps(d) {
      const first = 64 - 2 * d
      return [
        [
          'Sample period',
          '1000 / 16000',
          0.0625,
          'ms',
          'One second contains 16,000 sample intervals. Convert seconds to milliseconds before comparing delays.',
        ],
        [
          'First tap',
          `64 − 2 × ${d}`,
          first,
          'index',
          'Three taps have two gaps. The latest tap is anchored at the current sample.',
        ],
        [
          'Center tap',
          `64 − ${d}`,
          64 - d,
          'index',
          'Dilation skips intermediate samples. It changes spacing without adding weights.',
        ],
        [
          'Window width',
          `64 − ${first} + 1`,
          2 * d + 1,
          'slots',
          'Count both endpoints when reporting the receptive field width.',
        ],
        [
          'Elapsed time',
          `(64 − ${first}) × 0.0625`,
          2 * d * 0.0625,
          'ms',
          'Elapsed time counts intervals between timestamps. Adding one would introduce a timing error.',
        ],
      ]
    },
    read: (d) =>
      d === 1
        ? 'The three adjacent slots span two intervals. The endpoints are 0.125 ms apart.'
        : `The endpoints are ${f(d / 8)} ms apart. Of the ${2 * d + 1} slots inside this span, only three are sampled by this layer.`,
  },
  autoencoders: {
    title: 'How much error can the best shared code remove?',
    setup:
      'The first sensor reads 9. Move the second reading and let the encoder choose the best shared value each time. Compare against always predicting [10, 10].',
    control: 'Second reading',
    range: [3, 17, 1, 11],
    steps(b) {
      const m = (9 + b) / 2,
        loss = (b - 9) ** 2 / 4,
        fixed = (1 + (b - 10) ** 2) / 2
      return [
        [
          'Optimal code',
          `(9 + ${b}) / 2`,
          m,
          '',
          'The two residuals sum to zero at the midpoint. Moving the shared prediction either way raises mean squared error.',
        ],
        [
          'First residual',
          `9 − ${f(m)}`,
          9 - m,
          '',
          'Measure error as observed minus reconstructed. The sign records which way to move the decoder.',
        ],
        [
          'Second residual',
          `${b} − ${f(m)}`,
          b - m,
          '',
          'The second reading pushes the code equally hard in the opposite direction.',
        ],
        [
          'Best error',
          `(${b} − 9)² / 4`,
          loss,
          '',
          'Each residual has magnitude half the gap, so their squared average equals the squared half-gap.',
        ],
        [
          'Improvement',
          `${f(fixed)} − ${f(loss)}`,
          fixed - loss,
          '',
          'The fixed decoder averages the squared distances from 10. The learned code saves exactly the squared shift of the mean away from 10.',
        ],
      ]
    },
    read: (b) =>
      b === 11
        ? 'The fixed decoder already outputs the optimal mean. Improving on it here requires changing what the decoder can express.'
        : b === 9
          ? 'Both readings agree. One scalar is sufficient for exact reconstruction.'
          : 'Changing the code can correct the common shift. Only the disagreement remains after training the best shared output.',
  },
  variational: {
    title: 'How does one random draw teach the encoder?',
    setup:
      'Use mean 1 and spread 0.5. The decoder returns the sampled code z and the target is zero. Choose a standard-normal draw ε and hold it fixed through differentiation.',
    control: 'Noise draw ε',
    range: [-3, 3, 0.25, 1],
    steps(e) {
      const z = 1 + 0.5 * e,
        g = z * e
      return [
        [
          'Sample',
          `1 + 0.5 × (${f(e)})`,
          z,
          '',
          'Writing the random input separately makes the code a differentiable function of mean and spread.',
        ],
        [
          'Reconstruction',
          `(${f(z)})² / 2`,
          (z * z) / 2,
          'loss',
          'Use half-squared error here, so its slope against z is z itself.',
        ],
        [
          'Spread gradient',
          `${f(z)} × (${f(e)})`,
          g,
          '',
          'When spread increases by one unit, this particular sample moves by ε. Multiply by the reconstruction slope.',
        ],
        [
          'KL gradient',
          '0.5 − 1 / 0.5',
          -1.5,
          '',
          'Differentiating the Gaussian penalty gives spread minus its reciprocal. A spread below one is pushed upward.',
        ],
        [
          'Total gradient',
          `${f(g)} − 1.5`,
          g - 1.5,
          '',
          'Add the two slopes for an objective with equal weights. A positive total asks gradient descent to shrink the spread.',
        ],
      ]
    },
    read: (e) =>
      e === 0
        ? 'This draw equals the mean regardless of spread. Only the KL penalty gives spread a learning signal.'
        : e === 1 || e === -3
          ? 'At ε = 1 and ε = −3 the two slopes cancel. Across standard-normal draws the average reconstruction slope is E[ε + 0.5ε²] = 0.5, so the expected total slope is −1. A single draw can hide that learning signal.'
          : e > 1
            ? 'This draw makes the reconstruction term push harder than the KL term. The update shrinks the spread.'
            : 'The total slope is negative here, so subtracting it expands the spread.',
  },
  diffusion: {
    title: 'Can a denoiser undershoot noise and overshoot the clean pixel?',
    setup:
      'Use clean value 0.7 and actual noise 0.4. Mix them with coefficients 0.6 and 0.8. Change the predicted noise while keeping the noisy observation fixed.',
    control: 'Predicted noise',
    range: [0, 0.8, 0.05, 0.35],
    steps(e) {
      const remaining = 0.74 - 0.8 * e,
        clean = remaining / 0.6
      return [
        [
          'Mix',
          '0.6 × 0.7 + 0.8 × 0.4',
          0.74,
          '',
          'Both coefficients enter the observation. Their squares sum to one.',
        ],
        [
          'Scaled noise',
          `0.8 × ${f(e)}`,
          0.8 * e,
          '',
          'The model estimates the unscaled noise. Apply the actual coefficient before subtraction.',
        ],
        [
          'Subtract',
          `0.74 − ${f(0.8 * e)}`,
          remaining,
          '',
          'The remainder still contains the signal coefficient and any noise prediction error.',
        ],
        [
          'Recover',
          `${f(remaining)} / 0.6`,
          clean,
          '',
          'Undo the signal scaling. This division also enlarges any residual noise.',
        ],
        [
          'Signed error',
          `${f(clean)} − 0.7`,
          Math.abs(clean - 0.7) < 1e-12 ? 0 : clean - 0.7,
          '',
          'Keeping the sign shows whether too little or too much noise was removed.',
        ],
      ]
    },
    read: (e) =>
      e === 0.4
        ? 'The estimated noise matches the draw. Inverting the mixture returns the clean pixel exactly.'
        : e < 0.4
          ? 'Some positive noise remains in the recovered signal. The estimate lands above 0.7.'
          : 'The model has removed part of the signal. Its clean estimate is below 0.7.',
  },
  'graph-networks': {
    title: 'What fraction of a delay can reach a stop two hops away?',
    setup:
      'Begin on A–B–C with delays [12, 0, 0] in minutes. Set the fraction α that each stop takes from the neighbor mean. Run two simultaneous updates.',
    control: 'Neighbor share (%)',
    range: [0, 100, 5, 50],
    steps(p) {
      const a = p / 100,
        b = 6 * a,
        c = a * b
      return [
        [
          'Incoming at B',
          '(12 + 0) / 2',
          6,
          'min',
          'B has two neighbors. Even the on-time stop counts in the denominator.',
        ],
        [
          'B after one',
          `${f(a)} × 6`,
          b,
          'min',
          'The original value at B is zero. Only the incoming signal contributes.',
        ],
        [
          'C after one',
          `${f(a)} × 0`,
          0,
          'min',
          'C reads the old B. It cannot see the newly computed value until the next layer.',
        ],
        [
          'C after two',
          `${f(a)} × ${f(b)}`,
          c,
          'min',
          'The message crosses the second edge, multiplying the original influence by α again.',
        ],
        [
          'Original share',
          `100 × ${f(c)} / 12`,
          (100 * c) / 12,
          '%',
          'The two-hop contribution is α²/2. Doubling the mixing fraction quadruples the signal at C.',
        ],
      ]
    },
    read: (p) =>
      p === 0
        ? 'No message can cross either edge. Each stop retains its own reading.'
        : p === 100
          ? 'Even with full mixing C receives only six minutes. B averaged the delay with an on-time neighbor.'
          : `C receives ${f(6 * (p / 100) ** 2)} minutes. Putting the new B into the first update of C would send this signal a layer too early.`,
  },
  contrastive: {
    title: 'Does a colder softmax always make the right photo win?',
    setup:
      'Give the correct photo similarity 0.8 and eight rivals 0.4 each. Lower the temperature T and compare the top rank with the probability assigned to it.',
    control: 'Temperature T',
    range: [0.05, 0.5, 0.025, 0.2],
    steps(t) {
      const scaled = -0.4 / t,
        mass = Math.exp(scaled),
        total = 1 + 8 * mass,
        p = 1 / total
      return [
        [
          'Relative score',
          `(0.4 − 0.8) / ${f(t)}`,
          scaled,
          '',
          'Subtract the highest score from every candidate before exponentiating. The correct candidate now has relative score zero.',
        ],
        [
          'One rival',
          `exp(${f(scaled)})`,
          mass,
          'mass',
          'Exponentiation makes a negative score contribute a positive amount. The correct image has mass one.',
        ],
        [
          'Total',
          `1 + 8 × ${f(mass)}`,
          total,
          'mass',
          'Eight weak rivals together can outweigh one strong positive.',
        ],
        [
          'Positive share',
          `100 / ${f(total)}`,
          100 * p,
          '%',
          'The positive ranks first for every temperature, but may receive less than half the total probability.',
        ],
        [
          'Training loss',
          `−ln(${f(p)})`,
          -Math.log(p),
          '',
          'Use probability as a fraction inside the natural log. A larger positive share reduces the penalty.',
        ],
      ]
    },
    read: (t) =>
      t < 0.4 / Math.log(8)
        ? 'The correct photo now outweighs all eight rivals combined. Its rank has stayed fixed.'
        : 'The best photo still wins by score. To own more than half the mass, T must fall below 0.4 / ln 8, about 0.192.',
  },
  'policy-gradient': {
    title: 'Where is a route preference easiest to change?',
    setup:
      'Reward the short route with 4 and the long route with 2. Change the short-route logit z. Use a fixed baseline of 3 and trace the expected gradient.',
    control: 'Logit z',
    range: [-4, 4, 0.25, 0],
    steps(z) {
      const p = sigmoid(z),
        a = p * (1 - p)
      return [
        [
          'Short probability',
          `1 / (1 + exp(${f(-z)}))`,
          p,
          '',
          'The sigmoid maps the real-valued logit to a probability. The other route receives the remainder.',
        ],
        [
          'Mean reward',
          `2 + 2 × ${f(p)}`,
          2 + 2 * p,
          'points',
          'Both routes earn at least two points. Taking the short route adds another two.',
        ],
        [
          'Short sample',
          `(4 − 3) × (1 − ${f(p)})`,
          1 - p,
          '',
          'For a sampled short route, the slope of log probability is one minus p.',
        ],
        [
          'Long sample',
          `(2 − 3) × (−${f(p)})`,
          p,
          '',
          'A below-baseline reward multiplies a negative slope. This sample also favors the short route.',
        ],
        [
          'Mean gradient',
          `2 × ${f(p)} × (1 − ${f(p)})`,
          2 * a,
          '',
          'Weight each sample by its route probability. Both contribute p times one minus p to the expectation.',
        ],
      ]
    },
    read: (z) =>
      z === 0
        ? 'Both sample gradients equal 0.5. The mean gradient is largest here because the sigmoid is steepest at even odds.'
        : z < 0
          ? 'The better route is rare. A large reward gap can still produce a tiny expected update when exploration is weak.'
          : 'The better route already wins most draws. The probability has less room to rise, and the gradient falls.',
  },
} satisfies Record<string, Trace>
