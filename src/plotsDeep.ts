import { plot, fmt, type Experiment } from './experiments.ts'

const relu = (v: number) => Math.max(0, v)
function damageChance(dents: number, moisture: number) {
  const score = 2 * relu(2 * dents + moisture - 0.5) - 1
  return 100 / (1 + Math.exp(-score))
}

function quietState(steps: number) {
  let state = 1
  for (let i = 0; i < steps; i++) state = Math.tanh(0.8 * state)
  return state
}

const pulse = (time: number) => Number(time >= 2 && time < 5)
const penalty = (spread: number) => (spread ** 2 - 1 - 2 * Math.log(spread)) / 2
const amplification = (signal: number) => Math.sqrt(1 - signal ** 2) / signal

function delays(steps: number) {
  let stops = [12, 0, 0]
  for (let i = 0; i < steps; i++) {
    const [a, b, c] = stops
    stops = [(a + b) / 2, b / 2 + (a + c) / 4, (c + b) / 2]
  }
  return stops
}

const match = (gap: number, rivals: number) => 100 / (1 + rivals * Math.exp(-gap / 0.2))

// Each passage has one human-verified fact. A repeat contributes no extra coverage.
const ranked = ['camera', 'camera', 'battery', 'camera', 'warranty', 'battery']
const coverage = (parts: string[], count: number) => (100 * new Set(parts.slice(0, count)).size) / 3
const diverse = [...new Set(ranked)]

const plots: Record<string, Experiment> = {
  'neural-networks': plot(
    'What makes a dent matter?',
    'Score a package with h = max(0, 2 × dents + moisture − 0.5), then convert 2h − 1 to a probability. Find where each package reaches 50%.',
    'Dent reading',
    [0, 1, 0.01, 0.3],
    [
      ['Moisture 0.2 (%)', (x) => damageChance(x, 0.2)],
      ['Moisture 0.6 (%)', (x) => damageChance(x, 0.6)],
    ],
    (x) =>
      'The hidden unit produces ' +
      fmt(relu(2 * x - 0.3)) +
      ' and ' +
      fmt(relu(2 * x + 0.1)) +
      '. ' +
      (x < 0.15
        ? 'For the drier box, the negative sum gets clipped to zero. Small dents leave the probability unchanged.'
        : 'Extra moisture adds 0.4 to the hidden sum, the same contribution as 0.2 more dent damage.'),
  ),
  activations: plot(
    'Build a ceiling out of two bends',
    'A single ReLU begins at 2. Subtract a second one that begins at 5. Move beyond both corners and see where the growth goes.',
    'Demand',
    [0, 8, 0.1, 6],
    [
      ['One unit', (x) => relu(x - 2)],
      ['Difference', (x) => relu(x - 2) - relu(x - 5)],
    ],
    (x) =>
      fmt(relu(x - 2)) +
      ' − ' +
      fmt(relu(x - 5)) +
      ' = ' +
      fmt(relu(x - 2) - relu(x - 5)) +
      '. ' +
      (x <= 2
        ? 'Both units are quiet.'
        : x <= 5
          ? 'Only the first unit contributes. The two lines coincide.'
          : 'Each additional point now raises both units by one. Subtraction removes the increase.'),
  ),
  backpropagation: plot(
    'When do two examples agree on a weight?',
    'Predict wx for the pairs (2, 4) and (1, 5). Plot each contribution to the gradient of the summed half-squared errors. Find where the slopes cancel.',
    'Shared weight',
    [1, 5, 0.05, 3],
    [
      ['First slope', (x) => 2 * (2 * x - 4)],
      ['Second slope', (x) => x - 5],
    ],
    (x) =>
      'Total slope = ' +
      fmt(4 * x - 8) +
      ' + (' +
      fmt(x - 5) +
      ') = ' +
      fmt(5 * x - 13) +
      '. ' +
      (x === 2.6
        ? 'The joint loss is minimal here even though each example still has error.'
        : x > 2.6
          ? 'Decrease the weight slightly to lower the total loss.'
          : 'Increase the weight slightly to lower the total loss.'),
  ),
  optimizers: plot(
    'Can a bouncing path converge?',
    'Begin at weight 1 on a loss of 2w². Each step multiplies w by 1 − 4 × rate. Compare both signs and distances from zero after each update.',
    'Updates',
    [0, 10, 1, 3],
    [
      ['Rate 0.1', (x) => 0.6 ** x],
      ['Rate 0.4', (x) => (-0.6) ** x],
    ],
    (x) =>
      'The multipliers are 0.6 and −0.6. ' +
      (x % 2 ? 'The signs differ. ' : 'The weights coincide on this step. ') +
      'Both have loss 2 × (0.6^' +
      x +
      ')² ≈ ' +
      (2 * 0.6 ** (2 * x)).toPrecision(3) +
      '. A loss plot alone hides the oscillation.',
  ),
  'word-vectors': plot(
    'What happens if we stretch the arrow?',
    'Search with [1, 0]. Scale the document [0.6, 0.8] by its new length. Compare its two scores to the perfectly aligned unit document [1, 0], which scores 1 on both.',
    'Arrow length',
    [0.1, 4, 0.05, 2],
    [
      ['Dot product', (x) => 0.6 * x],
      ['Cosine', () => 0.6],
    ],
    (x) =>
      'The scaled coordinates are [' +
      fmt(0.6 * x) +
      ', ' +
      fmt(0.8 * x) +
      ']. Dividing the dot product by ' +
      x +
      ' gives 0.6. ' +
      (0.6 * x > 1
        ? 'Length alone puts this document first by dot product.'
        : 'The aligned document still leads by both measures.'),
  ),
  recurrent: plot(
    'How much of a pulse survives?',
    'Start with state 1. At each quiet tick, multiply by 0.8. Compare the result with a network that also applies tanh after each multiplication. Inspect the first tick.',
    'Quiet ticks',
    [0, 16, 1, 3],
    [
      ['Linear state', (x) => 0.8 ** x],
      ['With tanh', quietState],
    ],
    (x) =>
      'Pure multiplication leaves ' +
      fmt(0.8 ** x) +
      '. Applying tanh each time leaves ' +
      fmt(quietState(x)) +
      '. The first compression sends 0.8 to about 0.664. Near zero, tanh changes each new value much less.',
  ),
  lstm: plot(
    'When does half the memory disappear?',
    'Write one unit to a cell and close its input gate. Compare keeping 95% or 99% each day. Find the first day each drops below half.',
    'Days elapsed',
    [0, 100, 1, 30],
    [
      ['Memory left · keep 95% daily (%)', (x) => 100 * 0.95 ** x],
      ['Memory left · keep 99% daily (%)', (x) => 100 * 0.99 ** x],
    ],
    (x) =>
      `Blue keeps 95% of what remains, so after ${x} days it holds 100 × 0.95^${x} = ${fmt(100 * 0.95 ** x)}%. Green holds 100 × 0.99^${x} = ${fmt(100 * 0.99 ** x)}%. Blue first goes below half on day 14 and green on day 69.`,
  ),
  'audio-convolution': plot(
    'Why can one pulse trigger two detections?',
    'Sample once per millisecond. The signal equals 1 at times 2, 3 and 4, and 0 otherwise. Compare the current sample with one or two ticks back. Count the positive responses.',
    'Time (ms)',
    [0, 8, 1, 3],
    [
      ['One tick', (x) => pulse(x) - pulse(x - 1)],
      ['Two ticks', (x) => pulse(x) - pulse(x - 2)],
    ],
    (x) =>
      'Now ' +
      pulse(x) +
      ', one tick back ' +
      pulse(x - 1) +
      ', two ticks back ' +
      pulse(x - 2) +
      '. ' +
      (pulse(x) !== pulse(x - 2)
        ? 'The wider filter still straddles an edge. Group adjacent responses of the same sign before counting events.'
        : 'Both ends of the wider window see the same level, so their difference vanishes.'),
  ),
  autoencoders: plot(
    'What can a single code never fix?',
    'The decoder copies one number to both outputs. Compare sensor pairs [9, 11] and [7, 13]. Find their best shared reconstruction and check whether either error reaches zero.',
    'Decoder output',
    [6, 14, 0.1, 11],
    [
      ['Close pair MSE', (x) => (x - 10) ** 2 + 1],
      ['Wide pair MSE', (x) => (x - 10) ** 2 + 9],
    ],
    (x) =>
      'Both means equal 10. The offset adds ' +
      fmt((x - 10) ** 2) +
      ' to each mean squared error (MSE). Even at the best code, the half-gaps of 1 and 3 leave errors of 1² and 3².',
  ),
  variational: plot(
    'Should the encoder remove all uncertainty?',
    'Encode a target of zero with mean zero and spread σ. The decoder simply returns the sampled code. Compare its average squared error with the total after adding the KL penalty. Find the lowest total.',
    'Spread σ',
    [0.05, 1.4, 0.01, 0.6],
    [
      ['Reconstruction', (x) => x * x],
      ['With KL', (x) => x * x + penalty(x)],
    ],
    (x) =>
      'The average error is σ² = ' +
      fmt(x * x) +
      '. The prior adds ' +
      fmt(penalty(x)) +
      '. ' +
      (x < 0.58
        ? 'Squeezing the code more tightly raises the penalty faster than it saves reconstruction error.'
        : 'At spread 1 the penalty vanishes. Allowing a little penalty can reduce total cost.'),
  ),
  diffusion: plot(
    'Which noise levels magnify a mistake?',
    'A denoiser misses the true noise by 0.05 or 0.10. Keep b = √(1 − a²). Lower the signal scale a until even the more accurate prediction gives a clean-signal error above 0.2.',
    'Signal scale a',
    [0.05, 1, 0.01, 0.25],
    [
      ['Miss by 0.05', (x) => 0.05 * amplification(x)],
      ['Miss by 0.10', (x) => 0.1 * amplification(x)],
    ],
    (x) =>
      'Divide the noise scale ' +
      fmt(Math.sqrt(1 - x * x)) +
      ' by ' +
      x +
      ' to get the error multiplier ' +
      fmt(amplification(x)) +
      '. ' +
      (x < 0.243
        ? 'Even the smaller mistake now costs more than 0.2.'
        : 'A stronger clean signal makes the division less sensitive to noise errors.'),
  ),
  'graph-networks': plot(
    'How far can one delay travel?',
    'Connect stops A–B–C with initial delays of 12, 0 and 0 minutes. Every layer mixes half the old delay with half the old neighbor average. Find the first layer where C reacts.',
    'Message passing layers',
    [0, 10, 1, 2],
    [
      ['Stop A (min)', (x) => delays(x)[0]],
      ['Stop C (min)', (x) => delays(x)[2]],
    ],
    (x) =>
      'The updated route reads [' +
      delays(x).map(fmt).join(', ') +
      ']. ' +
      (x < 2
        ? 'C needs a message from B after B has heard A.'
        : 'The gap between A and C is ' +
          fmt(delays(x)[0] - delays(x)[2]) +
          ' minutes. Repeated averaging gradually erases which stop was late.'),
  ),
  contrastive: plot(
    'How big a lead beats eight rivals?',
    'Give every rival the same similarity score. At temperature 0.2, vary the match score minus a rival’s score. Find where the match gets more than half the probability in each list.',
    'Similarity lead',
    [-0.4, 1, 0.01, 0.4],
    [
      ['One rival (%)', (x) => match(x, 1)],
      ['Eight rivals (%)', (x) => match(x, 8)],
    ],
    (x) =>
      'Give the match a weight of 1. Eight rivals together weigh 8 × exp(−(' +
      x +
      ') / 0.2) ≈ ' +
      fmt(8 * Math.exp(-x / 0.2)) +
      '. ' +
      (x > 0 && x < 0.416
        ? 'The match ranks first but the group still wins most of the probability.'
        : 'Beating the group takes a lead greater than 0.2 × ln(8) ≈ 0.416.'),
  ),
  'policy-gradient': plot(
    'Can you remove the noise without changing the mean?',
    'A policy chooses short or long with equal probability and gets 4 or 2 points respectively. Subtract the same baseline from both rewards. Find where the sampled gradients agree.',
    'Baseline',
    [0, 6, 0.1, 1],
    [
      ['Short gradient', (x) => (4 - x) * 0.5],
      ['Long gradient', (x) => (2 - x) * -0.5],
    ],
    (x) =>
      'The two equally likely updates average to 0.5. Each sits ' +
      fmt(Math.abs(3 - x) / 2) +
      ' away from that average. ' +
      (x === 3
        ? 'At this baseline either draw gives the exact gradient for this example.'
        : 'Changing the baseline changes the spread, while the two baseline terms cancel in the average.'),
  ),
  retrieval: plot(
    'When does another passage bring a new fact?',
    'You need three facts. Six equal-size passages cover camera, camera, battery, camera, warranty and battery, in rank order. Compare taking the first k with skipping repeated facts. Find when each covers all three.',
    'Passage slots (k)',
    [1, 6, 1, 3],
    [
      ['Rank order (%)', (x) => coverage(ranked, x)],
      ['Skip repeats (%)', (x) => coverage(diverse, x)],
    ],
    (x) =>
      'The first ' +
      x +
      ' ' +
      (x === 1 ? 'slot covers ' : 'slots cover ') +
      [...new Set(ranked.slice(0, x))].join(', ') +
      '. Skipping repeats covers ' +
      diverse.slice(0, x).join(', ') +
      '. This comparison assumes perfect fact labels. Real duplicate detection can discard important exceptions.',
  ),
}
export default plots
