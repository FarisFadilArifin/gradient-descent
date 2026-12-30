import type { WalkSpec } from './walkSpec.ts'

export const modelSpecs: Record<string, WalkSpec> = {
  'model-rnn': {
    title: 'How quickly does a memory fade?',
    input: 'Retention',
    options: [0.5, 0.9, 1],
    diagram: ['trail', 'start', 'next', 'later', 'last'],
    caption: 'Sensitivity to the first word',
    steps: [
      ['keep = @', 'Assume the same local derivative at each step of a recurrent chain.'],
      [
        'start = 1',
        'An initial disturbance has unit strength. We track how strongly later states depend on it.',
      ],
      ['next = start * keep', 'After one step only the chosen fraction of that sensitivity remains.'],
      [
        'later = next * keep ** 3',
        'Cross three more transitions. Each applies the same local multiplier.',
      ],
      [
        'last = round(later * keep ** 4, 4)',
        'Four further transitions bring us to eight steps from the original word.',
      ],
    ],
    finish:
      'After eight steps the sensitivity is {last}. Even a modest loss per word compounds over a sentence.',
  },
  'model-lstm': {
    title: 'Can a new note cancel an old reminder?',
    input: 'Forget gate',
    options: [0, 0.5, 1],
    diagram: ['mix', 'carry', 'write', 'cell'],
    caption: 'Direct cell-state update',
    steps: [
      [
        'forget = @',
        'Choose what fraction of yesterday’s reminder can travel directly into today’s memory.',
      ],
      ['carry = forget * 0.8', 'The old cell holds 0.8. Scale that memory by the forget gate.'],
      ['candidate = -0.8', 'The new observation suggests a correction in the opposite direction.'],
      ['write = 0.5 * candidate', 'An input gate of one half admits only half the proposed change.'],
      [
        'cell = carry + write',
        'Add the retained and newly written signals. The output gate would control later visibility.',
      ],
    ],
    finish:
      'The updated cell holds {cell}. Which forget setting lets the two contributions cancel exactly?',
  },
  'model-gru': {
    title: 'When does a new word replace the old clue?',
    input: 'Keep gate',
    options: [0, 0.5, 1],
    diagram: ['mix', 'old', 'fresh', 'state'],
    caption: 'Blending two hidden states',
    steps: [
      ['z = @', 'Use the GRU convention where z is the fraction of the previous state kept.'],
      ['old = z * 4', 'The previous state carries four units of evidence. Retain its weighted part.'],
      ['room = 1 - z', 'The candidate automatically gets the remaining fraction.'],
      [
        'fresh = room * -2',
        'The new word proposes an opposing state of minus two. Scale it by the room available.',
      ],
      [
        'state = old + fresh',
        'Interpolate between the old state and the candidate. Here the candidate has already been computed.',
      ],
    ],
    finish:
      'The updated signal is {state}. Which gate value makes the new word completely irrelevant for this step?',
  },
  'model-wavenet': {
    title: 'How far back can an echo reach?',
    input: 'Layers',
    options: [1, 2, 3],
    diagram: ['tiles', 'gaps', 'used'],
    caption: 'Causal tap spacings',
    steps: [
      [
        'gaps = [1, 2, 4]',
        'Each causal layer reads the current position and one earlier position. The gap doubles at every layer.',
      ],
      ['layers = @', 'Choose how many of these layers to stack.'],
      ['used = gaps[:layers]', 'Slice out the active spacings in order from the input upward.'],
      [
        'back = sum(used)',
        'On the longest path, take the older sample at each layer. Add those jumps to reach the earliest input.',
      ],
      [
        'span = back + 1',
        'Include the present sample too. These powers of two let shorter paths reach every intermediate lag.',
      ],
    ],
    finish:
      'The output can depend on {span} samples. Adding one layer doubles the span without doubling the taps per layer.',
  },
  'model-mamba': {
    title: 'Can a single word reset the running state?',
    input: 'Step size',
    options: [0, 0.7, 3],
    diagram: ['mix', 'memory', 'input', 'state'],
    caption: 'A selective state update',
    steps: [
      [
        'step = @',
        'Choose the effective time step for a scalar decay example. A learned selector could vary it with the token.',
      ],
      [
        'keep = 2.718281828 ** (-step)',
        'Exponential decay turns a larger step into less retention of the old state.',
      ],
      ['memory = keep * 8', 'Scale the old state of eight by its surviving fraction.'],
      [
        'input = (1 - keep) * 2',
        'The new input pulls toward two. In this simple continuous system it gets the remaining weight.',
      ],
      [
        'state = round(memory + input, 3)',
        'Combine both contributions to get the next state. A full layer runs many such channels.',
      ],
    ],
    finish: 'The state becomes {state}. Which step makes the incoming word almost replace the past?',
  },
  'model-word2vec': {
    title: 'How many examples can one word teach?',
    input: 'Radius',
    options: [1, 2, 3],
    diagram: ['bars', 'pairs', 'negatives'],
    caption: 'Training pairs around “river”',
    steps: [
      [
        'radius = @',
        'Put “river” in the middle of a long sentence. Set how far the context extends on each side.',
      ],
      [
        'pairs = 2 * radius',
        'Each nearby word creates a positive skip-gram pair with the center. Exclude the center itself.',
      ],
      ['draws = 5', 'Train with five sampled noise words per positive pair in this example.'],
      [
        'negatives = draws * pairs',
        'Count the contrast examples generated for this one center word. Draws can repeat.',
      ],
      [
        'total = pairs + negatives',
        'Combine positive examples and noise examples to find the number of binary training decisions.',
      ],
    ],
    finish:
      'This one word creates {total} decisions. What happens to training work when the context radius triples?',
  },
  'model-transformer': {
    title: 'Which source word guides a translation?',
    input: 'First share',
    options: [0.1, 0.5, 0.9],
    diagram: ['mix', 'river', 'bank', 'message'],
    caption: 'Cross-attention at the decoder',
    steps: [
      [
        'share = @',
        'The decoder queries two encoder positions, “river” and “bank”. Choose the normalized weight for river.',
      ],
      ['other = 1 - share', 'The second source position receives the remaining attention budget.'],
      [
        'river = share * 2',
        'Use two as one coordinate of the river value vector. Weight it by the query’s first share.',
      ],
      ['bank = other * 6', 'The same coordinate for bank carries six. Scale it by the other share.'],
      [
        'message = round(river + bank, 2)',
        'Add the two weighted values to obtain one coordinate of the cross-attention output.',
      ],
    ],
    finish: 'The decoder receives {message}. Which source position pulls the result closer to six?',
  },
  'model-bert': {
    title: 'Can the missing word read both ways?',
    input: 'Hidden slot',
    options: [1, 4, 8],
    diagram: ['mix', 'left', 'right', 'clues'],
    caption: 'Visible context around a mask',
    steps: [
      ['size = 8', 'The sentence contains eight tokens, including one masked position.'],
      ['slot = @', 'Number the masked word from one so readers can count directly across the sentence.'],
      ['left = slot - 1', 'Every earlier token is available as a clue.'],
      [
        'right = size - slot',
        'Bidirectional attention can also use the later tokens. Count them separately.',
      ],
      [
        'clues = left + right',
        'Count the unmasked context. The target’s own position holds a mask rather than the hidden answer.',
      ],
    ],
    finish:
      'There are {clues} visible words. Moving the mask to the first slot changes which side supplies them.',
  },
  'model-gpt': {
    title: 'How many future connections are forbidden?',
    input: 'Tokens',
    options: [3, 5, 8],
    diagram: ['maskgrid', 'size'],
    caption: 'Causal attention matrix',
    steps: [
      ['size = @', 'Create a square attention table with one row and column per token.'],
      ['full = size ** 2', 'Without a causal restriction, every query could read every key.'],
      [
        'edges = size * (size + 1)',
        'Pair a growing sequence of row lengths with its reverse. Each pair sums to the token count plus one.',
      ],
      [
        'allowed = edges // 2',
        'Halve that doubled total to count the lower triangle including the diagonal.',
      ],
      [
        'hidden = full - allowed',
        'Subtract permitted connections from the whole square. The remaining cells point into the future.',
      ],
    ],
    finish:
      'The mask forbids {hidden} connections. A dense implementation may still compute scores before masking them.',
  },
  'model-llama': {
    title: 'How much cache can eight heads share?',
    input: 'Group size',
    options: [1, 2, 4],
    diagram: ['bars', 'separate', 'shared'],
    caption: 'Cached numbers per layer',
    steps: [
      ['group = @', 'Choose how many query heads reuse each key and value head.'],
      [
        'heads = 8 // group',
        'Divide eight query heads into equal groups. Each group needs one key head and one value head.',
      ],
      [
        'per_head = 2 * 16 * 4',
        'Store keys and values for sixteen tokens with four numbers per vector. This is a tiny example.',
      ],
      [
        'separate = 8 * per_head',
        'Compute the cache size if each query head stored a separate pair of vectors.',
      ],
      [
        'shared = heads * per_head',
        'Only the distinct key and value heads occupy cache space. All eight query heads still issue queries.',
      ],
    ],
    finish:
      'The grouped cache holds {shared} numbers per layer. How many copies disappeared when four queries began sharing?',
  },
  'model-moe': {
    title: 'How many experts work on this token?',
    input: 'Top k',
    options: [1, 2, 4],
    diagram: ['tiles', 'scores', 'chosen'],
    caption: 'Router scores in descending order',
    steps: [
      [
        'scores = [9, 6, 3, 2]',
        'A router has ranked four expert scores for one token. Treat these as positive unnormalized weights.',
      ],
      ['k = @', 'Choose how many of the strongest experts to activate.'],
      [
        'chosen = scores[:k]',
        'Keep only the k largest scores. Other experts remain stored but do no expert computation for this token.',
      ],
      [
        'mass = sum(chosen)',
        'Collect the weight of the selected group so its contributions can be normalized.',
      ],
      [
        'first = round(chosen[0] / mass, 2)',
        'Divide the top score by the selected total to get its fraction of the mixture.',
      ],
    ],
    finish:
      'The strongest expert gets {first} of the vote. Its raw score never changed. Why did its influence shrink?',
  },
  'model-vae': {
    title: 'How does uncertainty stretch a sample?',
    input: 'Spread',
    options: [0, 1, 3],
    diagram: ['bars', 'low', 'center', 'high'],
    caption: 'Two samples around one latent mean',
    steps: [
      ['center = 4', 'The encoder sets the latent mean to four for this input.'],
      [
        'sigma = @',
        'Choose the spread of the encoder distribution. Zero is a limiting case for comparison.',
      ],
      [
        'low = center + sigma * -1',
        'Replay a standardized noise draw of minus one to sample below the mean.',
      ],
      ['high = center + sigma * 1', 'Use the opposite noise draw with the same mean and spread.'],
      [
        'width = high - low',
        'Measure the separation of these two samples. The center disappears in the subtraction.',
      ],
    ],
    finish:
      'The codes are {width} units apart. A nonlinear decoder can turn equal latent distances into different visible changes.',
  },
  'model-gan': {
    title: 'Who benefits when a fake looks real?',
    input: 'Real score',
    options: [0.1, 0.5, 0.9],
    diagram: ['split', 'fooled', 'rejected'],
    caption: 'Two views of one generated image',
    steps: [
      ['score = @', 'The discriminator assigns this probability of being real to a generated image.'],
      [
        'fooled = score',
        'The generator would like this number to rise. It wants the sample to pass as real.',
      ],
      [
        'rejected = 1 - score',
        'The discriminator wants the complementary probability to be high for a fake example.',
      ],
      [
        'odds = fooled / rejected',
        'Compare their two probabilities as a ratio. This illustrates their opposing goals before taking log losses.',
      ],
      ['ratio = round(odds, 2)', 'Round only for display. Equal probabilities yield odds of one.'],
    ],
    finish: 'The odds of “real” are {ratio} to one. Which setting is good news for the generator?',
  },
  'model-diffusion': {
    title: 'Does a late correction magnify a mistake?',
    input: 'Signal scale',
    options: [0.2, 0.5, 0.8],
    diagram: ['trend', 'miss'],
    caption: 'Clean error by signal scale',
    steps: [
      [
        'signal = @',
        'Choose how much of the original image survived corruption. Small values mean little signal remains.',
      ],
      [
        'noise = (1 - signal ** 2) ** 0.5',
        'Use a noise coefficient that makes the squared mixing weights add to one.',
      ],
      [
        'noise_err = 0.1',
        'Suppose the noise predictor overshoots the true noise by one tenth at every setting.',
      ],
      [
        'amplified = noise_err*noise/signal',
        'Undoing the mixture multiplies the noise error magnitude by the ratio of noise to signal.',
      ],
      [
        'miss = round(amplified, 3)',
        'Round the absolute error in the inferred clean pixel. This is one estimate during denoising.',
      ],
    ],
    finish:
      'The clean estimate misses by {miss}. At which signal level is the same prediction error most costly?',
  },
  'model-gcn': {
    title: 'Will three stations agree after one round?',
    input: 'Third station',
    options: [3, 6, 9],
    diagram: ['bars', 'a', 'b', 'c', 'mean'],
    caption: 'One fully connected neighborhood',
    steps: [
      [
        'a = 0',
        'The first station reports a calm morning. Connect every station to all three, including itself.',
      ],
      [
        'b = 3',
        'The second reports a small breeze. Every node has the same degree after adding self-loops.',
      ],
      ['c = @', 'Set the final wind reading. All three neighborhoods contain this measurement.'],
      [
        'total = a + b + c',
        'Sum the messages in any one neighborhood. Use unit weights and no activation in this example.',
      ],
      [
        'mean = total / 3',
        'Equal-degree normalization gives each of the three messages weight one third.',
      ],
    ],
    finish:
      'Every station now reports {mean}. What local distinction disappeared after a single round of averaging?',
  },
  'model-gat': {
    title: 'Can a quiet neighbor outweigh a busy one?',
    input: 'Quiet share',
    options: [0.1, 0.5, 0.9],
    diagram: ['mix', 'quiet', 'busy', 'result'],
    caption: 'Attention-weighted traffic',
    steps: [
      [
        'share = @',
        'Choose the attention share assigned to a quiet road. Treat the shares as already normalized.',
      ],
      ['quiet = 2 * share', 'The quiet road sends two cars per minute, scaled by its attention weight.'],
      ['other = 1 - share', 'Only two neighbors contribute, so the busy road has the remaining share.'],
      ['busy = 8 * other', 'Multiply the busier road’s eight-car reading by its remaining influence.'],
      [
        'result = round(quiet + busy, 2)',
        'Add both messages. This is a scalar attention aggregation before any further transformation.',
      ],
    ],
    finish:
      'The junction receives {result}. When does the smaller raw reading make the larger contribution?',
  },
  'model-simclr': {
    title: 'How many negatives does one photo get?',
    input: 'Originals',
    options: [2, 4, 8],
    diagram: ['trend', 'negatives'],
    caption: 'Negatives by batch size',
    steps: [
      ['batch = @', 'Choose the number of original photos in a contrastive training batch.'],
      ['views = 2 * batch', 'Create two independently augmented views of every photo.'],
      [
        'choices = views - 1',
        'Choose one view as the anchor and exclude it from its own comparison set.',
      ],
      [
        'positive = 1',
        'Exactly one other view came from the same original photo. That is the designated positive.',
      ],
      [
        'negatives = choices - positive',
        'Every remaining view counts as a negative under this pairing rule.',
      ],
    ],
    finish:
      'The anchor has {negatives} negatives. Two photos of the same kind of bird may still be treated as different.',
  },
  'model-clip': {
    title: 'Can a butterfly photo match “flower” better?',
    input: 'Wing score',
    options: [0.1, 0.3, 0.7],
    diagram: ['trend', 'share'],
    caption: 'Caption share by wing score',
    steps: [
      [
        'wing = @',
        'Give the image a similarity score with the caption “a butterfly”. Both embeddings are normalized.',
      ],
      ['flower = 0.3', 'Keep the competing caption “a flower” fixed at 0.3.'],
      [
        'gap = 5 * (wing - flower)',
        'Subtract the caption scores and scale by five to sharpen the two-way comparison.',
      ],
      [
        'odds = 2.718281828 ** gap',
        'Exponentiating the scaled difference gives the relative softmax weight of the butterfly caption.',
      ],
      [
        'share = round(odds/(odds+1), 3)',
        'Divide by the total relative weight. This share depends on which captions compete.',
      ],
    ],
    finish:
      'The butterfly share is {share}. Equal similarities split the vote. A third caption would change the denominator.',
  },
}
