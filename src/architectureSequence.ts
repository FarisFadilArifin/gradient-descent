import { type Architecture, n, pct, paper, sigmoid } from './architectureSpec.ts'

export const sequenceModels: Architecture[] = [
  {
    id: 'rnn',
    title: 'Recurrent neural network',
    family: 'Sequence memory',
    problem:
      'The word “never” can change the meaning of a review many words later. How does a mistake at the end teach the model about that early clue?',
    mechanism:
      'A recurrent network updates the same small memory at every word. Training sends a correction backward through those updates. The sensitivity of one update to the previous memory multiplies that correction at every step.',
    example:
      'Trace a correction of size 1 through a single number. In one chain each step multiplies by 0.7. In the other each step multiplies by 1.2. Freeze those multipliers to isolate the effect of distance.',
    control: 'Steps backward',
    range: [1, 12, 1, 5],
    labels: ['With 0.7 per step', 'With 1.2 per step'],
    values: (t) => [0.7 ** t, 1.2 ** t],
    explain: (t) =>
      `The first chain passes back ${pct(0.7 ** t)} of the original correction. The second sends back ${n(1.2 ** t)} times as much. A modest change compounds every step.`,
    formula:
      'Sensitivity across t steps = product of the local sensitivities. With the same factor a each time, the product is aᵗ.',
    code: `steps = 5
small = large = 1.0
for _ in range(steps):
    small *= 0.7
    large *= 1.2
print(small, large)`,
    question: 'Will clipping the gradient fix both chains?',
    answer:
      'Gradient clipping caps the size of an exploding gradient before the optimizer uses it. A vanishing gradient is already below that cap. Track the gradient at different distances. In a real network, activation slopes and matrix directions also affect the product.',
    paper: 'Pascanu et al. · On the Difficulty of Training Recurrent Neural Networks (2013)',
    source: paper('1211.5063'),
  },
  {
    id: 'lstm',
    title: 'LSTM memory and gradients',
    family: 'Sequence memory',
    problem:
      'A café had a morning rush. At noon the queue looks ordinary. Can a model remember the rush without signaling that it is still happening?',
    mechanism:
      'An LSTM has a stored state and a visible output. A forget gate keeps part of the old state. An input gate lets in part of a proposed update. An output gate shows a fraction of the resulting state after tanh squeezes it between −1 and 1.',
    example:
      'Start with 0.8 stored. Write a quarter of a 0.4 proposal, adding 0.1. The output gate shows 75% of the squeezed result. Change only how much of the old state survives.',
    control: 'Forget gate · fraction kept',
    range: [0, 1, 0.05, 0.85],
    labels: ['Stored state', 'Visible output'],
    values: (f) => [0.8 * f + 0.1, 0.75 * Math.tanh(0.8 * f + 0.1)],
    explain: (f) =>
      `Keep ${n(0.8 * f)} and write 0.1. The cell now stores ${n(0.8 * f + 0.1)}. The output is smaller because tanh compresses it and the last gate exposes only part of it.`,
    formula:
      'Stored = forget × 0.8 + 0.25 × 0.4. Visible = 0.75 × tanh(stored). The direct sensitivity to the old state is the forget value when the gates and proposed update stay fixed.',
    code: `from math import tanh
forget = 0.85
old, write, proposal, show = 0.8, 0.25, 0.4, 0.75
stored = forget * old + write * proposal
visible = show * tanh(stored)
print(stored, visible)
# Close only the output gate.
assert 0 * tanh(stored) == 0 and stored > 0`,
    question:
      'If a forget gate stays at 0.99, will an early signal still be easy to learn after 100 steps?',
    answer:
      'The direct memory path retains about 37% because 0.99 multiplied by itself 100 times is about 0.366. Other paths through learned gates also affect the full gradient. Even a strong stored signal can be hard to read if the output gate is closed or tanh is near its limit. Compare stored values, visible values and gradients separately.',
    paper: 'Greff et al. · LSTM: A Search Space Odyssey (2015)',
    source: paper('1503.04069'),
  },
  {
    id: 'gru',
    title: 'Gated recurrent unit',
    family: 'Sequence memory',
    problem:
      'An airport lounge was busy. Now it looks quiet. A GRU makes a fresh guess, then decides how much of the old memory to keep.',
    mechanism:
      'A GRU keeps a single state. A reset gate controls how much earlier context helps build a candidate. An update gate blends that candidate with the old state. Here a larger update gate means more retention, following Cho and colleagues.',
    example:
      'The previous signal is +0.8 for busy. The candidate is −0.4 for quiet. Hold that proposal fixed and vary the fraction carried forward. Watch when the combined signal changes sign.',
    control: 'Old state kept',
    range: [0, 1, 0.05, 0.75],
    labels: ['Old contribution', 'Combined state'],
    values: (z) => [0.8 * z, 0.8 * z - 0.4 * (1 - z)],
    explain: (z) =>
      `The old signal contributes ${n(0.8 * z)}. The proposal contributes ${n(-0.4 * (1 - z))}. ${z > 1 / 3 ? 'The busy signal still wins.' : 'The new quiet signal wins.'} The balance changes at one third.`,
    formula:
      'New state = z × old + (1 − z) × candidate. Some implementations call the candidate fraction z. Check which term the gate multiplies.',
    code: `from math import tanh, atanh, exp, log

def sigmoid(a):
    return 1 / (1 + exp(-a))

x, old = -0.4, 0.8
r = sigmoid(0.5*x + old)
z = sigmoid(log(3) + 0.5*(old - 0.8) - x)
candidate = tanh(x + r*old + atanh(-0.4))
state = z*old + (1-z)*candidate
print("reset, keep, candidate, state")
print(r, z, candidate, state)
assert min(old, candidate) <= state <= max(old, candidate)`,
    question: 'If the reset gate closes completely, must the old state vanish?',
    answer:
      'No. The reset gate acts inside the candidate calculation. The carry path still uses the update gate. Hold the candidate independent of the past, set retention to 0.9 and change the previous state. A change of 1 in the old state still changes the output by 0.9.',
    paper: 'Cho et al. · Learning Phrase Representations Using RNN Encoder–Decoder (2014)',
    source: paper('1406.1078'),
  },
  {
    id: 'wavenet',
    title: 'WaveNet',
    family: 'Sequence memory',
    problem:
      'A sound can depend on samples far in the past. How can a filter reach them without looking into the future?',
    mechanism:
      'A causal filter reads only the current input and its past to predict the next sample. WaveNet increases the spacing of the filter taps in successive layers. A tap is one position the filter reads.',
    example:
      'Use two taps per filter. Compare always reading one step back with spacing the taps 1, 2, 4, 8 and so on. Count the input samples that can influence one output, including the current input.',
    control: 'Stacked layers',
    range: [1, 6, 1, 3],
    labels: ['Ordinary span', 'Doubling span'],
    values: (l) => [l + 1, 2 ** l],
    explain: (l) =>
      `The last wide filter reaches back ${2 ** (l - 1)} steps. Earlier layers supply the intervening samples. Together the stack can use ${2 ** l} samples.`,
    formula:
      'For two taps and stride one, span = 1 + sum of the spacings. Doubling from 1 gives a span of 2 raised to the layer count.',
    code: `layers = 3
reachable = {0}
for i in range(layers):
    reachable |= {offset + 2**i for offset in reachable}
print(1 + layers, len(reachable))`,
    question: 'Does a large span guarantee that every sample in it is used?',
    answer:
      'Only some spacing patterns reach every position. Use spacing 2 in every layer and only even offsets are reachable. The doubling pattern starts with 1 so every offset in this example has a path. Learned weights can still suppress a reachable sample.',
    paper: 'van den Oord et al. · WaveNet (2016)',
    source: paper('1609.03499'),
  },
  {
    id: 'mamba',
    title: 'Mamba and selective memory',
    family: 'Sequence memory',
    problem:
      'A message contains a name followed by many filler words. How can a model keep the name without storing a separate copy of every word?',
    mechanism:
      'A state-space model carries a compact numerical state through the sequence. Mamba lets each input influence how the state is written and read and how far the state advances. An unimportant token can leave a memory almost unchanged.',
    example:
      'Imagine one state drifting toward the current input. The old value is 1 and the new input is 0. A learned step controls how far to move. This scalar example uses exact exponential decay to show the idea behind selective updates.',
    control: 'Effective step size',
    range: [0, 5, 0.1, 1],
    labels: ['Weight on old state', 'Weight on new input'],
    values: (d) => [Math.exp(-d), 1 - Math.exp(-d)],
    explain: (d) =>
      `This step preserves ${pct(Math.exp(-d))} of the old state. ${d === 0 ? 'The input cannot change it at all.' : 'A larger step moves the state closer to the current input.'}`,
    formula:
      'For continuous change at rate input − state, the old weight after step Δ is exp(−Δ). The input gets the remaining weight. A full Mamba layer learns many state and input coefficients.',
    code: `from math import exp
step = 1.0
keep = exp(-step)
write = 1 - keep
print(keep, write)
assert abs(keep + write - 1) < 1e-9`,
    question: 'Does linear sequence cost mean the model can remember an unlimited list exactly?',
    answer:
      'The state has a fixed number of coordinates at a given model size. It must select information to carry forward. Test recall as you vary the number of important items separately from the number of irrelevant tokens. These test different limits.',
    paper: 'Gu & Dao · Mamba: Linear-Time Sequence Modeling with Selective State Spaces (2023)',
    source: paper('2312.00752'),
  },
  {
    id: 'word2vec',
    title: 'Word2vec',
    family: 'Language',
    problem: 'How can a computer learn that “tea” and “coffee” behave similarly without a dictionary?',
    mechanism:
      'Skip-gram learns from words that appear near each other. It gives a center word a vector and trains it to score real neighbors above sampled alternatives. Words used in similar settings get similar training signals.',
    example:
      'Read “we shared a hot coffee after the morning walk”. Keep coffee in the center. Include every word within the chosen distance. For each real pair, sample five extra pairs as negative examples.',
    control: 'Words on either side',
    range: [1, 4, 1, 2],
    labels: ['Real pairs', 'Sampled negatives'],
    values: (r) => [2 * r, 10 * r],
    explain: (r) =>
      `“Coffee” gets ${r} neighbor${r === 1 ? '' : 's'} on each side. These ${2 * r} pairs generate ${10 * r} comparisons with sampled alternatives. Repeated draws still count.`,
    formula:
      'Positive pairs = 2 × radius for a centered word with enough context. Negative draws = 5 × positive pairs. Training may also randomly shorten the window.',
    code: `radius = 2
words = "we shared a hot coffee after the morning walk".split()
pairs = [(words[4], words[i])
         for i in range(4-radius, 5+radius) if i != 4]
print(len(pairs), 5 * len(pairs))`,
    question: 'Could two opposite words end up near each other?',
    answer:
      'Yes. “Hot” and “cold” both occur near “coffee” and “weather”. Shared surroundings teach similarity of use. To test whether a model understands opposites, compare words on a direction-sensitive task as well as checking nearby vectors.',
    paper:
      'Mikolov et al. · Distributed Representations of Words and Phrases and their Compositionality (2013)',
    source: paper('1310.4546'),
  },
  {
    id: 'transformer',
    title: 'Encoder–decoder Transformer',
    family: 'Language',
    problem:
      'While translating a sentence, how can each new output word choose which source words matter?',
    mechanism:
      'The encoder lets source words read one another. The decoder reads earlier output words, then asks the encoder for a message. A query describes what it needs. A key describes what each source can offer. A value carries the information that actually comes back.',
    example:
      'Follow one decoder query and two source words. Their values are 2 and 6. Hold the second match score at 1 and vary the first. Softmax turns the scores into shares that sum to one.',
    control: 'First match score',
    range: [0, 4, 0.1, 2],
    labels: ['First attention share', 'Returned message'],
    values: (s) => {
      const p = sigmoid(s - 1)
      return [p, 2 * p + 6 * (1 - p)]
    },
    explain: (s) =>
      `The first word gets ${pct(sigmoid(s - 1))} of the weight. Its value is smaller, so increasing its score pulls the message toward 2. At equal scores the message is 4.`,
    formula:
      'First share p = exp(score) ÷ (exp(score) + exp(1)). Message = 2p + 6(1 − p). These scores already include the usual scaling of a query–key match.',
    code: `from math import exp
score = 2.0
scores = [score, 1.0]
weights = [exp(s - max(scores)) for s in scores]
p = weights[0] / sum(weights)
print(p, p * 2 + (1 - p) * 6)`,
    question: 'Could the attention map stay identical while the model gives a different answer?',
    answer:
      'Hold the queries and keys fixed and swap the values. The shares stay exactly the same, but now the first word contributes 6 instead of 2. At unequal shares the message changes. Trace the head’s output and the residual addition before drawing conclusions from a heat map.',
    paper: 'Vaswani et al. · Attention Is All You Need (2017)',
    source: paper('1706.03762'),
  },
  {
    id: 'bert',
    title: 'BERT',
    family: 'Language',
    problem:
      'In “the bat flew” and “the bat broke”, a word to the right changes the meaning of bat. Can the model read both directions?',
    mechanism:
      'BERT is an encoder. During one training task it predicts selected words from surrounding tokens. Hiding a target prevents simply copying it in the masked example. Each position can draw evidence from both sides.',
    example:
      'Take eight words, one token per word here. Hide one token and count the unhidden neighbors to its left and right. Ignore special tokens. The counts describe available evidence, not how strongly each word is used.',
    control: 'Hidden position',
    range: [1, 8, 1, 4],
    labels: ['Words on the left', 'Words on the right'],
    values: (i) => [i - 1, 8 - i],
    explain: (i) =>
      `Position ${i} can use ${i - 1} earlier and ${8 - i} later words. Seven surrounding words remain accessible wherever the gap goes.`,
    formula: 'For position i counted from 1 in eight tokens, left = i − 1 and right = 8 − i.',
    code: `position = 4
words = "the small gray bat flew into the night".split()
words[position - 1] = "[MASK]"
print(len(words[:position-1]), len(words[position:]))`,
    question: 'Could a bidirectional encoder achieve excellent next-word accuracy for the wrong reason?',
    answer:
      'If the true future words remain visible, the model can use information unavailable during generation. Replace the future suffix and check whether earlier predictions change. For left-to-right prediction, enforce a causal mask during training and evaluation.',
    paper: 'Devlin et al. · BERT (2018)',
    source: paper('1810.04805'),
  },
  {
    id: 'gpt',
    title: 'GPT and causal attention',
    family: 'Language',
    problem:
      'You want to predict the next word before you see it. How can a model train on a full paragraph without reading ahead?',
    mechanism:
      'At position i a decoder can read its own input and everything before it. A causal mask blocks later keys before softmax. The target is shifted one place forward. That makes it possible to train many predictions at once.',
    example:
      'Build a short text one token at a time. Count which keys the last row can read. Then count all allowed pairs across the rows of one dense causal attention head.',
    control: 'Tokens in the text',
    range: [1, 8, 1, 5],
    labels: ['Keys in last row', 'Allowed pairs'],
    values: (t) => [t, (t * (t + 1)) / 2],
    explain: (t) =>
      `The last row reads ${t} key${t === 1 ? '' : 's'}. Earlier rows still cannot look ahead. The full triangle contains ${(t * (t + 1)) / 2} allowed pairs.`,
    formula:
      'Row i has i allowed positions. Add 1 through T to get T × (T + 1) ÷ 2. Actual kernels may also compute masked entries.',
    code: `tokens = 5
mask = [[col <= row for col in range(tokens)]
        for row in range(tokens)]
print(sum(mask[-1]), sum(map(sum, mask)))`,
    question:
      'Why can training predict many words at once while ordinary generation produces one at a time?',
    answer:
      'Training already has the true prefix for every target. At generation time the next prefix depends on the token just selected. Caching previous keys and values saves work, but a new query still needs to compare itself with earlier keys.',
    paper: 'Brown et al. · Language Models are Few-Shot Learners (2020)',
    source: paper('2005.14165'),
  },
  {
    id: 'llama',
    title: 'Llama 2 and grouped-query attention',
    family: 'Language',
    problem:
      'A chatbot stores old keys and values so it can reuse them. Long conversations make that memory expensive. Can several readers share one copy?',
    mechanism:
      'Ordinary multi-head attention stores one key and one value vector for every query head. Grouped-query attention lets several query heads share a key–value pair. Each reader still has its own query. Larger Llama 2 variants use this design.',
    example:
      'Fix two groups and vary the number of readers per group. For each setting compare models with the same total query count. Count stored vector pairs for one token in one layer, keeping vector length fixed.',
    control: 'Query heads per group',
    range: [1, 8, 1, 2],
    labels: ['Ordinary stored pairs', 'Grouped stored pairs'],
    values: (h) => [2 * h, 2],
    explain: (h) =>
      `There are ${2 * h} query heads in both designs. Sharing within groups saves ${2 * h - 2} stored pairs per token. The queries still compute their own matches.`,
    formula:
      'Cache bytes = 2 × layers × tokens × key–value heads × vector length × bytes per element for a single sequence. The leading 2 counts keys and values.',
    code: `readers = 2
groups = 2
query_heads = readers * groups
owners = [i // readers for i in range(query_heads)]
print(query_heads, len(set(owners)))`,
    question: 'Does sharing a key and value force two heads to attend to the same words?',
    answer:
      'Different queries can score the same keys differently. Compare the attention shares for two queries in one group. The shared values still limit which messages they can retrieve. Measure quality and actual cache bytes together when changing the group size.',
    paper: 'Touvron et al. · Llama 2 (2023)',
    source: paper('2307.09288'),
  },
  {
    id: 'moe',
    title: 'Mixture of experts',
    family: 'Language',
    problem:
      'How can a language model hold many specialized transformations without running all of them for every word?',
    mechanism:
      'A router scores several small networks called experts for each token. A sparse router selects a few of them and combines their results with learned weights. Different tokens can take different routes.',
    example:
      'Use eight experts with 1,000 weights each. Change how many experts handle one token. Ignore the router, attention and other shared weights so the difference is visible.',
    control: 'Experts used per token',
    range: [1, 8, 1, 2],
    labels: ['Active expert weights', 'All expert weights'],
    values: (k) => [1000 * k, 8000],
    explain: (k) =>
      `One token uses ${pct(k / 8)} of the expert weights. All eight experts still have to be stored somewhere because another token may choose a different group.`,
    formula: 'k selected experts × 1,000 weights each. The complete set always holds 8 × 1,000.',
    code: `active = 2
scores = [0.1, 0.6, 0.4, 0.9, 0.3, 0.2, 0.8, 0.5]
order = sorted(range(8), key=scores.__getitem__, reverse=True)
chosen = order[:active]
print(1000 * len(chosen), 1000 * len(scores))`,
    question: 'Can a model use only two experts per token and still overload one machine?',
    answer:
      'Yes. Many tokens could choose the same pair. Count assignments per expert, inspect the busiest device and check whether tokens were dropped. Compare with a routing rule that encourages balance. Communication time can outweigh arithmetic savings.',
    paper: 'Shazeer et al. · Outrageously Large Neural Networks (2017)',
    source: paper('1701.06538'),
  },
]
