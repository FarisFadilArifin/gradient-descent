import type { WalkSpec } from './walkSpec.ts'

export const networkSpecs: Record<string, WalkSpec> = {
  activations: {
    title: 'Can two gates detect distance from zero?',
    input: 'Position',
    options: [-3, 0, 3],
    diagram: ['mix', 'right', 'left', 'distance'],
    caption: 'Two one-way sensors',
    steps: [
      ['x = @', 'A robot’s position is negative to the left of its dock and positive to the right.'],
      ['right = max(0, x)', 'A ReLU keeps only positive motion. This sensor sees trips to the right.'],
      [
        'left = max(0, -x)',
        'Flip the sign before the second ReLU so a trip to the left produces a positive signal.',
      ],
      [
        'distance = right + left',
        'The two gates together compute absolute distance. One straight line could not bend at the dock.',
      ],
      [
        'home = distance == 0',
        'Compare the distance with zero. Only the dock itself satisfies the test.',
      ],
    ],
    finish:
      'Switch from −3 to 3. The same distance comes from different active gates. Which information did the sum lose?',
  },
  backpropagation: {
    title: 'Who should fix a dim spotlight?',
    input: 'Input power',
    options: [1, 2, 4],
    diagram: ['bars', 'output', 'target'],
    caption: 'Measured brightness',
    steps: [
      [
        'power = @',
        'Start with a lamp receiving {power} units of power. Treat the dimmer as a trainable multiplier.',
      ],
      ['weight = 2', 'The dimmer currently doubles the incoming signal.'],
      ['output = power * weight', 'The forward pass predicts {output} brightness units.'],
      [
        'target = 4',
        'The director wants four units. Use half the squared brightness error as the loss.',
      ],
      [
        'grad = (output - target) * power',
        'The loss slope at the output is the signed miss. Multiply by the input to pass it back to the dimmer.',
      ],
    ],
    finish:
      'The weight gradient is {grad}. Subtracting a small multiple of it turns an overly bright lamp down. Try power 1.',
  },
  'vanishing-gradients': {
    title: 'Can a whisper cross four layers?',
    input: 'Local slope',
    options: [0.5, 1, 2],
    diagram: ['trail', 'last', 'third', 'second', 'first'],
    caption: 'Gradient traveling backward',
    steps: [
      ['slope = @', 'Each layer on this path multiplies the arriving gradient by the same local slope.'],
      ['last = 1 * slope', 'Start at the output with gradient one. Cross the last layer.'],
      [
        'third = last * slope',
        'Pass the result through another copy. The running product now contains two slopes.',
      ],
      ['second = third * slope', 'Cross a third layer. Repeating a modest change compounds it.'],
      [
        'first = second * slope',
        'The fourth multiplication gives the signal that reaches the earliest input.',
      ],
    ],
    finish:
      'The signal arrives at {first}. Compare 0.5 with 2. How many times larger is one arriving signal than the other?',
  },
  optimizers: {
    title: 'Will momentum ignore one bad batch?',
    input: 'New slope',
    options: [-8, -2, 2],
    diagram: ['mix', 'memory', 'fresh', 'speed'],
    caption: 'Momentum contributions',
    steps: [
      ['previous = 2', 'Earlier batches left the optimizer moving with a positive average slope.'],
      [
        'slope = @',
        'The next batch may point in the opposite direction. A negative slope alone would raise the weight.',
      ],
      ['memory = 0.75 * previous', 'Carry forward three quarters of the old average.'],
      [
        'fresh = 0.25 * slope',
        'Give the new batch one quarter of the vote. This is exponential averaging.',
      ],
      [
        'speed = memory + fresh',
        'Add both terms before deciding the direction. The update will subtract a multiple of this average.',
      ],
    ],
    finish:
      'The smoothed slope is {speed}. Which negative batch is strong enough to turn the update around?',
  },
  'network-from-scratch': {
    title: 'Which way should the first weight move?',
    input: 'First weight',
    options: [0, 1.5, 3],
    diagram: ['bars', 'z', 'hidden', 'score', 'grad'],
    caption: 'One switch on · target 1',
    steps: [
      ['w = @', 'Keep the switches at (1, 0). Change only the weight from switch 1 to hidden unit 1.'],
      [
        'z = w * 1 - 0.5',
        'The first switch contributes {w}. The second contributes zero. Add the bias of −0.5 to get {z}.',
      ],
      [
        'hidden = max(0, z)',
        'ReLU passes positive inputs and sets negative ones to zero. This unit sends {hidden} to the output.',
      ],
      [
        'score = 0.5 * hidden',
        'The other unit is off and the output bias is zero. Half of this unit’s signal gives a score of {score}.',
      ],
      [
        'grad = (score-1)*0.5 if z>0 else 0',
        'For half the squared error, the slope at the score is score − 1. Multiply by 0.5 on the way back. A closed ReLU stops the signal.',
      ],
    ],
    finish:
      'This row gives a gradient of {grad}. Subtracting a negative gradient raises the weight. Try all three weights. Why does 0 get stuck?',
  },
  'integrated-gradients': {
    title: 'Did the star or the stamp win?',
    input: 'Stamp size',
    options: [0, 1, 3],
    diagram: ['mix', 'star', 'stamp', 'score'],
    caption: 'Brightness above a blank image',
    steps: [
      [
        'points = 4',
        'Four bright star points appear against a black baseline. The baseline has zero brightness everywhere.',
      ],
      ['mark = @', 'Change the brightness of a corner stamp that sometimes appears with the star.'],
      [
        'star = 0.5 * points',
        'Our linear detector gives each star point half a vote. Its gradient stays constant along the path from black.',
      ],
      [
        'stamp = 2 * mark',
        'Multiply the stamp’s brightness change by its constant gradient of two. This is its integrated attribution.',
      ],
      [
        'score = star + stamp',
        'The two attributions add up to the score change from the blank image. Nonlinear detectors need path averaging.',
      ],
    ],
    finish: 'The score rose by {score}. When does the tiny mark explain more than the star itself?',
  },
  'word-vectors': {
    title: 'Which shelf is closer to “ocean”?',
    input: 'Water clue',
    options: [0, 2, 4],
    diagram: ['greater', 'waves', 'desert', 'beach'],
    caption: 'Search scores for two books',
    steps: [
      ['water = @', 'Represent the query by two clues. Vary the strength of the water clue.'],
      ['sand = 2', 'Keep the sand clue fixed. Each book has its own weights for the two clues.'],
      [
        'waves = 3 * water + sand',
        'The waves book gives three points to water and one to sand. This is a dot product.',
      ],
      ['desert = 2 * sand', 'The desert book uses only sand. Its score stays fixed as water changes.'],
      [
        'beach = waves > desert',
        'Compare the scores. True puts the waves book first even without matching the exact word “ocean”.',
      ],
    ],
    finish:
      'Compare the scores with no water clue and with four. A shared meaning can change the order of the search results.',
  },
  recurrent: {
    title: 'Does the morning rush still echo?',
    input: 'First hour',
    options: [0, 8, 16],
    diagram: ['trail', 'dawn', 'noon', 'late'],
    caption: 'Running shop signal',
    steps: [
      [
        'rush = @',
        'Two shops can sell the same amount now yet have different mornings. Pick the first hour’s sales.',
      ],
      [
        'dawn = rush * 0.5',
        'Initialize the hidden state to zero and blend in half of the first observation.',
      ],
      [
        'noon = 0.5 * dawn + 0.5 * 4',
        'Both shops sell four at noon. Mix that observation with half the earlier state.',
      ],
      [
        'late = 0.5 * noon + 0.5 * 4',
        'Apply the same rule again with four more sales. This repeated update makes the model recurrent.',
      ],
      [
        'echo = rush * 0.5 ** 3',
        'Isolate the morning’s contribution. It passed through three multiplications by one half.',
      ],
    ],
    finish:
      'The first hour still contributes {echo} to the final state. Compare the final points with identical afternoon sales.',
  },
  lstm: {
    title: 'Can memory stay full while the output is silent?',
    input: 'Output gate',
    options: [0, 0.5, 1],
    diagram: ['trend', 'visible'],
    caption: 'Visible signal by gate setting',
    steps: [
      [
        'old = 0.8',
        'A cell starts with a strong holiday reminder. The cell state and the public output are separate.',
      ],
      [
        'memory = 0.9 * old',
        'A forget gate keeps 90% of the reminder. Nothing new is written in this example.',
      ],
      ['gate = @', 'Choose how much of the stored signal the current prediction may see.'],
      [
        'e = 2.718281828 ** (2 * memory)',
        'Prepare the exponential used to compute tanh, which compresses the state into a bounded signal.',
      ],
      [
        'visible = round(gate*(e-1)/(e+1), 3)',
        'The fraction equals tanh of the memory. Multiply it by the output gate to control visibility.',
      ],
    ],
    finish:
      'The visible signal is {visible}. Close the gate. The cell can still carry its holiday reminder into tomorrow.',
  },
  'audio-convolution': {
    title: 'Where did the drummer strike?',
    input: 'Center beat',
    options: [1, 2, 3],
    diagram: ['line', 'sound', 'beat'],
    caption: 'Waveform samples',
    steps: [
      [
        'sound = [0, 0, 1, 8, 8]',
        'A microphone records five consecutive amplitudes. The drum hit makes the signal rise sharply.',
      ],
      [
        'beat = @',
        'Choose a window center by zero-based index. Leave one sample available on either side.',
      ],
      [
        'before = sound[beat - 1]',
        'Read the left sample. A filter weight of −1 will subtract its amplitude.',
      ],
      [
        'after = sound[beat + 1]',
        'Read the right sample. The middle sample has weight zero in this filter.',
      ],
      [
        'rise = after - before',
        'Compute the response of the three-tap filter. Constant loudness produces no rise.',
      ],
    ],
    finish:
      'The rise is {rise}. Try sliding the center one beat earlier. Does the strongest response require the loudest center?',
  },
  autoencoders: {
    title: 'Which two notes become indistinguishable?',
    input: 'Second note',
    options: [2, 6, 10],
    diagram: ['bars', 'first', 'other', 'code'],
    caption: 'Pitch steps through a bottleneck',
    steps: [
      ['first = 2', 'A two-note phrase begins at pitch step two.'],
      ['other = @', 'Choose a second pitch. The encoder must fit both readings into one number.'],
      [
        'code = (first + other) / 2',
        'Save only the average. Reversing the notes now produces exactly the same code.',
      ],
      [
        'decoded = [code, code]',
        'The decoder repeats that average twice. It has lost the direction of the melody.',
      ],
      [
        'miss = abs(first - decoded[0])',
        'Compare the first reconstructed note with the original. The brackets select the first pitch.',
      ],
    ],
    finish:
      'The first note moved by {miss} steps. Which phrase survives this compressor without any change?',
  },
  variational: {
    title: 'Can one piano note become three?',
    input: 'Noise',
    options: [-1, 0, 1],
    diagram: ['mix', 'center', 'offset', 'pitch'],
    caption: 'Sampled pitch in semitones',
    steps: [
      ['center = 60', 'Encode a note with its distribution centered at MIDI pitch 60.'],
      ['spread = 2', 'A spread of two means one standard deviation moves the code by two pitch steps.'],
      ['noise = @', 'Select a fixed example of standardized noise so we can replay the sample exactly.'],
      [
        'offset = spread * noise',
        'Scale the draw by the spread. Negative noise moves below the center.',
      ],
      [
        'pitch = center + offset',
        'Shift the sample to the encoded center. Training can differentiate through both center and spread.',
      ],
    ],
    finish:
      'The sampled pitch is {pitch}. The same encoded distribution can yield neighboring notes when the draw changes.',
  },
  diffusion: {
    title: 'Can a model rescue a noisy pixel?',
    input: 'Noise guess',
    options: [0, 2, 4],
    diagram: ['bars', 'clean', 'noisy', 'restored'],
    caption: 'Pixel intensity',
    steps: [
      [
        'clean = 6',
        'Start with a known clean intensity. We get to check the answer because we make the corruption ourselves.',
      ],
      [
        'noisy = 0.8 * clean + 0.6 * 2',
        'Mix the signal with a fixed noise draw of two. The original signal was also scaled down.',
      ],
      ['guess = @', 'Choose what the denoiser thinks the noise draw was.'],
      [
        'restored = (noisy - 0.6*guess)/0.8',
        'Remove the estimated noise contribution and undo the signal scaling. This estimates the clean endpoint.',
      ],
      [
        'miss = round(restored - clean, 2)',
        'Compare against the original pixel. The sign reveals whether we removed too much.',
      ],
    ],
    finish: 'The signed error is {miss}. Which noise estimate restores the original brightness exactly?',
  },
  'graph-networks': {
    title: 'Can a storm one stop away reach us?',
    input: 'East station',
    options: [0, 6, 12],
    diagram: ['mean', 'west', 'east', 'nearby'],
    caption: 'Messages reaching Central',
    steps: [
      ['west = 3', 'The station to the west sends a rain reading of three.'],
      ['east = @', 'Change the eastern station’s reading. It has a direct link to Central.'],
      [
        'nearby = (west + east) / 2',
        'Average the two incoming messages. This operation ignores the order of the neighbors.',
      ],
      [
        'local = 2',
        'Central’s own sensor still reads two. Keep that information alongside the neighbors.',
      ],
      [
        'updated = 0.5*local + 0.5*nearby',
        'Mix the local reading with the neighborhood average in equal parts.',
      ],
    ],
    finish:
      'Central’s new signal is {updated}. A change of six at East reaches Central at only a quarter of its size.',
  },
  contrastive: {
    title: 'Which voice wins the match?',
    input: 'Other word',
    options: [0.2, 0.6, 1],
    diagram: ['bars', 'same', 'rival'],
    caption: 'Similarity to the anchor',
    steps: [
      [
        'same = 0.8',
        'A second speaker says the anchor word. The encoder gives that positive pair similarity 0.8.',
      ],
      [
        'rival = @',
        'Another recording sounds similar but contains a different word. Change its similarity.',
      ],
      [
        'gap = same - rival',
        'Subtract the rival score from the positive score. A negative gap means the wrong recording leads.',
      ],
      [
        'odds = 2.718281828 ** (gap / 0.2)',
        'Divide by temperature 0.2 and exponentiate. This gives the relative weight of the positive pair.',
      ],
      [
        'share = round(odds/(1+odds), 3)',
        'Normalize the two weights. The resulting fraction is the positive pair’s share of the two-way softmax.',
      ],
    ],
    finish: 'The positive pair receives {share}. Which rival makes the encoder favor the wrong word?',
  },
  'policy-gradient': {
    title: 'Does a reward of three deserve applause?',
    input: 'Usual reward',
    options: [1, 3, 5],
    diagram: ['subtract', 'reward', 'baseline', 'advantage'],
    caption: 'Points above expectation',
    steps: [
      ['reward = 3', 'A robot turns left and earns three points. It has two actions to choose from.'],
      [
        'baseline = @',
        'Choose the expected return from this position. The baseline is independent of the action sampled.',
      ],
      [
        'advantage = reward - baseline',
        'Subtract the expectation to judge how surprising this particular return was.',
      ],
      ['prob = 0.4', 'The policy assigned a 40% chance to turning left before this trial.'],
      [
        'push = advantage * (1 - prob)',
        'For a sampled left turn, one minus its probability is the log-probability slope for the left logit.',
      ],
    ],
    finish:
      'The ascent signal is {push}. A positive reward can make a turn less likely when the expected return was higher.',
  },
  'attention-in-context': {
    title: 'What does “it” refer to?',
    input: 'Ice weight',
    options: [0.1, 0.5, 0.9],
    diagram: ['mix', 'ice', 'cup', 'signal'],
    caption: '“The ice hit the cup. It melted.”',
    steps: [
      [
        'share = @',
        'Suppose “it” uses this attention share for ice. Try an equal split before choosing a favorite.',
      ],
      ['other = 1 - share', 'With just two candidates the cup receives the remaining share.'],
      ['ice = share * 1', 'In this toy representation, ice sends a positive message about melting.'],
      ['cup = other * -1', 'The cup sends an opposing message of the same strength before weighting.'],
      [
        'signal = ice + cup',
        'Sum the two contributions. A positive result favors ice and a negative result favors the cup.',
      ],
    ],
    finish:
      'The evidence is {signal}. Equal attention cancels these opposing messages, even though both words were read.',
  },
  'induction-heads': {
    title: 'What comes after the second red?',
    input: 'Earlier answer',
    options: [1, 2, 3],
    choices: ['fox', 'kite', 'star'],
    diagram: ['tiles', 'prompt', 'seen'],
    caption: 'Copy the earlier continuation',
    steps: [
      ['answer = @', 'Use token IDs for the earlier answer. Fox is 1, kite is 2 and star is 3.'],
      [
        'prompt = [7, answer, 9, 7]',
        'Seven means red. The prompt reads “red, answer, pause, red”. Predict the next token.',
      ],
      [
        'seen = prompt[:-1]',
        'Exclude the final red from the search so the current word cannot match itself.',
      ],
      [
        'match = seen.index(prompt[-1])',
        'Find the earlier red. A simple induction circuit links a matching predecessor to the token that followed it.',
      ],
      [
        'copy = seen[match + 1]',
        'Move one position beyond that match to retrieve its continuation. This lookup models the copying behavior.',
      ],
    ],
    finish:
      'The copied ID is {copy}. Change the first answer and the rule adapts without a training update.',
  },
  retrieval: {
    title: 'How many passages prove the refund rule?',
    input: 'Read top',
    options: [1, 2, 3],
    diagram: ['tiles', 'ranked', 'read'],
    caption: 'Relevant passages in rank order',
    steps: [
      [
        'ranked = [1, 0, 1]',
        'Two facts are needed. The first result covers sale items, the second is unrelated and the third gives the return window.',
      ],
      ['limit = @', 'Choose how many ranked passages fit in the assistant’s context.'],
      [
        'read = ranked[:limit]',
        'Keep the first {limit} entries. The slice stops before the index equal to the limit.',
      ],
      [
        'facts = sum(read)',
        'Each one marks a distinct required fact in this example. Add the flags to count the evidence.',
      ],
      [
        'recall = facts / sum(ranked)',
        'Divide by the total number of required facts present in our pool.',
      ],
    ],
    finish:
      'Recall is {recall}. Reading the second result costs space but adds no evidence. When can the assistant support both claims?',
  },
}
