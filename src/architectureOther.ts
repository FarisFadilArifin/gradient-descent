import { type Architecture, n, pct, paper, sigmoid } from './architectureSpec.ts'

export const otherModels: Architecture[] = [
  {
    id: 'vae',
    title: 'Variational autoencoder',
    family: 'Generation',
    problem:
      'Draw a second version of a handwritten 7. How can you vary its style without losing the fact that it is a 7?',
    mechanism:
      'A variational autoencoder describes an input with a distribution over hidden codes. The encoder predicts a center and a spread. The decoder turns a sampled code back into an image. A training penalty encourages the code distributions to stay near a common reference.',
    example:
      'Use one hidden coordinate centered at 1. Choose two fixed noise draws, −1 and +1, so changes in the output come only from changing the spread. These are hidden coordinates before decoding.',
    control: 'Spread of the code',
    range: [0, 1, 0.05, 0.5],
    labels: ['Sample with −1 noise', 'Sample with +1 noise'],
    values: (s) => [1 - s, 1 + s],
    explain: (s) =>
      s === 0
        ? 'Both draws give 1. This zero-spread limit removes all variation and makes the usual Gaussian training penalty diverge.'
        : `Both samples stay ${n(s)} away from 1. The same noise creates more variation when the encoder allows a larger spread.`,
    formula:
      'Sample = center + spread × noise. Writing the random part separately lets training measure how changing the center or spread affects the decoded output.',
    code: `spread = 0.5
def sample(noise):
    return 1 + spread * noise
print(sample(-1), sample(1))`,
    question: 'Could good reconstructions hide the fact that the decoder ignores the code?',
    answer:
      'A strong decoder can rely on other inputs. Swap codes between examples and check whether outputs change. If they barely move and the distribution penalty is near zero, investigate posterior collapse. The penalty alone cannot diagnose it.',
    paper: 'Kingma & Welling · Auto-Encoding Variational Bayes (2013)',
    source: paper('1312.6114'),
  },
  {
    id: 'gan',
    title: 'Generative adversarial network',
    family: 'Generation',
    problem:
      'A generator draws new images. There is no single correct picture to compare each drawing with. Where can a useful training signal come from?',
    mechanism:
      'Train a discriminator to tell real examples from generated ones. Train the generator to make the discriminator assign a higher realness score to its output. The two networks alternate updates.',
    example:
      'Follow one generated image. Adjust the discriminator’s estimated probability that it is real. Compare the discriminator’s penalty on this fake with the generator’s common non-saturating penalty. Lower is better for each side.',
    control: 'Probability assigned to real',
    range: [0.05, 0.95, 0.05, 0.3],
    labels: ['Discriminator penalty', 'Generator penalty'],
    values: (p) => [-Math.log(1 - p), -Math.log(p)],
    explain: (p) =>
      `At ${pct(p)}, the discriminator gives the correct fake label ${pct(1 - p)}. ${Math.abs(p - 0.5) < 1e-7 ? 'Both penalties match.' : p < 0.5 ? 'The generator has more to improve on this image.' : 'The discriminator pays more for missing the fake.'}`,
    formula:
      'For a fake scored p, the discriminator pays −ln(1 − p) and the generator pays −ln(p). Training the discriminator also requires a separate term for real examples.',
    code: `from math import log
real_score = 0.3
disc_fake = -log(1 - real_score)
generator = -log(real_score)
print(disc_fake, generator)`,
    question: 'If the discriminator says 50% on a generated image, is training finished?',
    answer:
      'It might be uncertain because it is weak. The generator might repeat just one convincing image. Inspect many samples for diversity, compare with held-out real images and try a fresh discriminator. One score says little about coverage.',
    paper: 'Goodfellow et al. · Generative Adversarial Networks (2014)',
    source: paper('1406.2661'),
  },
  {
    id: 'diffusion',
    title: 'Denoising diffusion',
    family: 'Generation',
    problem: 'How can a model learn to draw from noise when there are countless possible clean images?',
    mechanism:
      'Training creates examples by adding known noise to real images. A network sees the noisy version and the noise level and predicts the noise. During generation the model uses that estimate in a sequence of small reverse steps.',
    example:
      'One noisy pixel is 0.7. It came from 0.8 times a clean value plus 0.6 times noise. Adjust the estimated noise. Subtract its contribution, then undo the scaling on the clean value.',
    control: 'Predicted noise',
    range: [0, 1, 0.05, 0.5],
    labels: ['Noise contribution', 'Estimated clean value'],
    values: (e) => [0.6 * e, (0.7 - 0.6 * e) / 0.8],
    explain: (e) =>
      `Subtract ${n(0.6 * e)} from 0.7. Dividing the remaining ${n(0.7 - 0.6 * e)} by 0.8 gives ${n((0.7 - 0.6 * e) / 0.8)}. A larger noise estimate leaves less of this pixel for the image.`,
    formula:
      'Clean estimate = (0.7 − 0.6 × predicted noise) ÷ 0.8. This estimates the clean endpoint. A reverse sampling step also uses a schedule and may add fresh randomness.',
    code: `predicted_noise = 0.5
part = 0.6 * predicted_noise
clean = (0.7 - part) / 0.8
print(part, clean)
assert abs(0.8 * clean + part - 0.7) < 1e-9`,
    question: 'Why can a small noise error ruin a clean estimate early in generation?',
    answer:
      'The error is multiplied by the noise scale divided by the clean scale. Here that ratio is 0.75. When the clean scale is tiny the ratio can be huge. Compare errors by noise level before judging a denoiser by one average loss.',
    paper: 'Ho et al. · Denoising Diffusion Probabilistic Models (2020)',
    source: paper('2006.11239'),
  },
  {
    id: 'gcn',
    title: 'Graph convolutional network',
    family: 'Graphs',
    problem:
      'A map of stations has connections instead of a rectangular pixel grid. How can a station use evidence from its neighbors?',
    mechanism:
      'Graph convolution passes information along the edges. A node combines its neighbors’ features with its own. The usual degree scaling reduces the influence of heavily connected nodes. On a regular graph with self-links it becomes a simple average before the learned transformation.',
    example:
      'Connect three stations to one another and include each station itself. Their readings are 0.1, 0.3 and a third value you choose. Use a multiplier of 1. Compare the updates at the first two stations.',
    control: 'Third station reading',
    range: [0, 1, 0.05, 0.8],
    labels: ['Station A after update', 'Station B after update'],
    values: (x) => [(0.4 + x) / 3, (0.4 + x) / 3],
    explain: (x) =>
      `A and B both receive exactly the same three readings. Both end up at ${n((0.4 + x) / 3)}. The graph has erased the difference between their starting values in one step.`,
    formula:
      'Each station has three inputs including itself. Each contributes one third, so the new value is (0.1 + 0.3 + third reading) ÷ 3.',
    code: `third = 0.8
readings = [0.1, 0.3, third]
neighbors = [[0, 1, 2], [0, 1, 2], [0, 1, 2]]
updated = [sum(readings[j] for j in row) / len(row)
           for row in neighbors]
print(updated[0], updated[1])`,
    question: 'Do all graph networks lose the differences between nodes after one layer?',
    answer:
      'Only this special graph gives everyone exactly the same average immediately. In other graphs repeated mixing can gradually make node features too alike, a problem called oversmoothing. Measure the spread across nodes after each layer and compare with a shortcut carrying the original features.',
    paper: 'Kipf & Welling · Semi-Supervised Classification with Graph Convolutional Networks (2016)',
    source: paper('1609.02907'),
  },
  {
    id: 'gat',
    title: 'Graph attention network',
    family: 'Graphs',
    problem:
      'One neighboring sensor is reliable. Another is noisy. Should they contribute equally to the next reading?',
    mechanism:
      'Graph attention learns to score the connection from each available neighbor. Softmax turns those scores into positive weights that sum to one for the receiving node. Higher weight gives that neighbor more influence.',
    example:
      'Two neighbors send 0.9 and 0.1. Ignore the receiving node’s own message for this example. Adjust the first neighbor’s share and give the rest to the second. Compare with a fixed equal average.',
    control: 'First neighbor’s share',
    range: [0, 1, 0.05, 0.75],
    labels: ['Equal average', 'Attention result'],
    values: (w) => [0.5, 0.9 * w + 0.1 * (1 - w)],
    explain: (w) =>
      `The first neighbor contributes ${n(0.9 * w)} and the second contributes ${n(0.1 * (1 - w))}. Their sum moves toward whichever neighbor receives the larger share.`,
    formula:
      'Weighted reading = 0.9 × share + 0.1 × (1 − share). The extreme settings model deliberately excluding one neighbor.',
    code: `first = 0.75
values = [0.9, 0.1]
shares = [first, 1 - first]
message = sum(v * w for v, w in zip(values, shares))
print(sum(values) / 2, message)`,
    question: 'Does a high attention weight prove a sensor is reliable?',
    answer:
      'The weight reflects the pattern the network learned. A faulty sensor might accidentally predict training labels. Inject errors into one sensor at a time on held-out data. Compare both the weights and the accuracy before trusting them.',
    paper: 'Veličković et al. · Graph Attention Networks (2017)',
    source: paper('1710.10903'),
  },
  {
    id: 'simclr',
    title: 'SimCLR',
    family: 'Representation learning',
    problem:
      'You have thousands of images and no labels. What could teach the network that a cropped wing belongs to the same butterfly?',
    mechanism:
      'Create two altered views of each picture. A shared encoder turns both into features. A small projection network produces vectors for the training comparison. Each view should match its partner better than the other views in the batch.',
    example:
      'Choose one view as the anchor. Leave the anchor itself out. Count its partner from the same image and every view made from a different original image.',
    control: 'Original images per batch',
    range: [2, 8, 1, 4],
    labels: ['Matching view', 'Other views'],
    values: (b) => [1, 2 * b - 2],
    explain: (b) =>
      `The batch contains ${2 * b} views. Remove the anchor and its partner. The remaining ${2 * b - 2} views act as negative examples for this one comparison.`,
    formula:
      'Each of B originals has two views. For one anchor, 2B − 1 candidates include one positive and 2B − 2 negatives.',
    code: `batch = 4
origins = [i for i in range(batch) for _ in range(2)]
others = origins[1:]
matches = others.count(origins[0])
print(matches, len(others) - matches)`,
    question: 'Could a larger batch accidentally teach the model to separate two butterflies?',
    answer:
      'Two different photos of the same species count as negatives in this setup. More images can introduce more such pairs. Keep the encoder fixed after training and test whether a simple classifier can still recognize the species. Compare several crop strengths too.',
    paper: 'Chen et al. · A Simple Framework for Contrastive Learning of Visual Representations (2020)',
    source: paper('2002.05709'),
  },
  {
    id: 'clip',
    title: 'CLIP',
    family: 'Representation learning',
    problem:
      'Can a model recognize a category described in words without training a new classifier for that category?',
    mechanism:
      'An image encoder and a text encoder learn a shared space from paired pictures and captions. Normalize their vectors to equal length. The angle between them measures agreement. At prediction time compare one picture with several possible captions.',
    example:
      'Show a picture and the captions “a butterfly” and “a leaf”. Hold the leaf similarity at 0.3 and adjust the butterfly similarity. Multiply both scores by five before softmax. The scale is chosen for this demonstration.',
    control: 'Butterfly similarity',
    range: [-1, 1, 0.05, 0.8],
    labels: ['Butterfly share', 'Leaf share'],
    values: (x) => {
      const p = sigmoid(5 * (x - 0.3))
      return [p, 1 - p]
    },
    explain: (x) =>
      `The butterfly gets ${pct(sigmoid(5 * (x - 0.3)))} of the weight shared between these two captions. At 0.3 both captions match equally well. The comparison depends on the alternatives you supply.`,
    formula:
      'Butterfly share = exp(5 × similarity) ÷ (exp(5 × similarity) + exp(5 × 0.3)). Both shares sum to 1.',
    code: `from math import exp
similarity = 0.8
scores = [5 * similarity, 5 * 0.3]
weights = [exp(s - max(scores)) for s in scores]
print(*(w / sum(weights) for w in weights))`,
    question: 'Can the butterfly share fall while its match with the image stays identical?',
    answer:
      'Add “a moth” with a high similarity. Its score joins the denominator, reducing the other shares even though their similarities are unchanged. Test several prompt wordings and include confusing alternatives. These relative shares do not establish an absolute probability of correctness.',
    paper:
      'Radford et al. · Learning Transferable Visual Models From Natural Language Supervision (2021)',
    source: paper('2103.00020'),
  },
]
