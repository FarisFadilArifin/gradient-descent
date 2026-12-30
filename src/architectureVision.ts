import { type Architecture, n, pct, paper } from './architectureSpec.ts'

export const visionModels: Architecture[] = [
  {
    id: 'lenet',
    title: 'LeNet-5',
    family: 'Vision',
    problem:
      'A handwritten 7 can lean left or sit near the edge of the page. How can the same detector find its stroke anywhere?',
    mechanism:
      'Slide one set of 25 weights across the page. Each position gives one response. The grid of responses is a feature map. The next stage combines neighboring responses so a tiny shift can matter less.',
    example:
      'LeNet starts with a 32 × 32 image and a 5 × 5 filter. Slide one pixel at a time. Add an optional border of zeros, then group the responses into nonoverlapping 2 × 2 squares.',
    control: 'Border pixels on each side',
    range: [0, 2, 1, 0],
    labels: ['Filtered width', 'Pooled width'],
    values: (p) => [28 + 2 * p, 14 + p],
    explain: (p) =>
      p === 0
        ? 'There are 28 places the filter fits across the page. Each pair of columns becomes one, leaving 14.'
        : `The border adds ${2 * p} columns. It creates new places for the filter to fit, without adding any new handwriting.`,
    formula: 'Filtered width = 32 + 2 × border − 5 + 1. Pooling halves that width.',
    code: `border = 0
page = 32 + 2 * border
starts = range(page - 5 + 1)
width = len(starts)
print(width, width // 2)`,
    question: 'If padding preserves width, does it preserve everything about the edge?',
    answer:
      'A border of zeros changes what a filter near the edge sees. Move one stroke from the center toward the border and compare its response under zero padding and reflected padding. Keep the weights fixed.',
    paper: 'LeCun et al. · Gradient-Based Learning Applied to Document Recognition (1998)',
    source: 'https://doi.org/10.1109/5.726791',
  },
  {
    id: 'alexnet',
    title: 'AlexNet',
    family: 'Vision',
    problem:
      'Filtering a large photo at every pixel is expensive. How much detail could you lose by moving in bigger jumps?',
    mechanism:
      'AlexNet uses a wide first filter and moves it four pixels at a time. This jump is called stride. A smaller grid leaves less work for later layers. The network also uses ReLU to keep positive responses and suppress negative ones.',
    example:
      'Use a 227 × 227 crop, an 11 × 11 filter and no border. This convenient crop gives 55 positions per side at stride four. Count the responses of one filter.',
    control: 'Stride in pixels',
    range: [1, 4, 1, 4],
    labels: ['Positions across', 'Total responses'],
    values: (s) => {
      const w = Math.floor(216 / s) + 1
      return [w, w * w]
    },
    explain: (s) =>
      `Jumping ${s} pixel${s === 1 ? '' : 's'} at a time leaves ${216 / s + 1} positions per side. The filter still has the same weights. Its starting positions change.`,
    formula:
      'Count the jumps that fit in 227 − 11 pixels. Add one for the starting position. Square that count for the whole grid.',
    code: `stride = 4
starts = range(0, 227 - 11 + 1, stride)
print(len(starts), len(starts) ** 2)`,
    question: 'Could shifting an image by one pixel change the prediction even away from its borders?',
    answer:
      'Yes. The stride picks one set of starting positions. Moving a thin line can move its peak response between them. Compare predictions for four horizontal shifts. Then try smoothing before the jump and check both stability and accuracy.',
    paper: 'Krizhevsky et al. · ImageNet Classification with Deep Convolutional Neural Networks (2012)',
    source:
      'https://proceedings.neurips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html',
  },
  {
    id: 'vgg',
    title: 'VGG',
    family: 'Vision',
    problem:
      'A stroke is tiny. A whole letter is larger. Can several small filters together see as far as one large filter?',
    mechanism:
      'A second filter combines the first filter’s neighbors. Each new 3 × 3 layer reaches one more pixel in every direction. This reachable area is its receptive field. A ReLU between layers lets each stage decide which features to keep.',
    example:
      'Stack stride-one filters. Follow one output back to the original image. Assume constant channel count and count weights per input-output channel pair, ignoring biases.',
    control: 'Layers of 3 × 3 filters',
    range: [1, 5, 1, 2],
    labels: ['Width in original pixels', 'Weights per channel pair'],
    values: (d) => [2 * d + 1, 9 * d],
    explain: (d) =>
      `A single ${2 * d + 1} × ${2 * d + 1} filter would use ${(2 * d + 1) ** 2} weights per channel pair. This stack uses ${9 * d}. ${d === 1 ? 'Add another layer to see the difference.' : 'The same reach can cost fewer weights.'}`,
    formula: 'Each layer adds two pixels to the width and nine weights per channel pair.',
    code: `layers = 2
width = 1
for _ in range(layers):
    width += 3 - 1
print(width, layers * 9)`,
    question: 'Can two 3 × 3 layers always be replaced by a single 5 × 5 layer?',
    answer:
      'The reach matches. A ReLU in the middle switches paths on and off depending on the image. One linear filter cannot generally reproduce that. Without activations the linear operations can be composed in the interior, but check the borders separately.',
    paper:
      'Simonyan & Zisserman · Very Deep Convolutional Networks for Large-Scale Image Recognition (2014)',
    source: paper('1409.1556'),
  },
  {
    id: 'inception',
    title: 'Inception',
    family: 'Vision',
    problem:
      'One image contains a small eye and a large face. How can we look at both scales without spending most of the work on wide filters?',
    mechanism:
      'Inception runs several filter sizes side by side and stacks their outputs as separate maps. Before an expensive branch, a 1 × 1 filter mixes the maps at each location into fewer maps. That narrow stage is called a bottleneck.',
    example:
      'Focus on a 5 × 5 branch with 32 input and 32 output maps. Compare a direct filter with one that first compresses the 32 numbers at each pixel. Count weights, excluding biases.',
    control: 'Maps after compression',
    range: [4, 32, 4, 16],
    labels: ['Direct weights', 'Two-stage weights'],
    values: (k) => [25600, 32 * k + 25 * k * 32],
    explain: (k) =>
      k === 32
        ? 'Keeping all 32 maps adds a mixing step with no savings in the large filter.'
        : `The first stage uses ${32 * k} weights. The wide filter now reads just ${k} maps and uses ${n(25 * k * 32)} weights.`,
    formula: 'Direct = 25 × 32 × 32. Two stages = 32 × narrow width + 25 × narrow width × 32.',
    code: `maps = 16
mix = 32 * maps
wide = 25 * maps * 32
print(25 * 32 * 32, mix + wide)`,
    question: 'What could be lost if the narrow stage keeps just one map?',
    answer:
      'Every wide filter would see the same single mixture of input channels. Two colors that produce the same mixture become indistinguishable in that branch. Vary the narrow width and measure errors separately for objects that differ mainly in color.',
    paper: 'Szegedy et al. · Going Deeper with Convolutions (2015)',
    source: paper('1409.4842'),
  },
  {
    id: 'resnet',
    title: 'ResNet',
    family: 'Vision',
    problem:
      'A block already recognizes a wing. Why force the next block to recreate the wing just to refine its outline?',
    mechanism:
      'A shortcut carries the original signal directly to the sum. The other path learns a correction, called a residual. During training, the shortcut also gives feedback a direct way back. A plain stack sends everything through each successive transformation.',
    example:
      'Track one number before any final activation. The shortcut carries 0.8. The learned branch adds 0.2. Turn that branch down to zero to simulate bypassing a same-size block without retraining.',
    control: 'Fraction of correction kept',
    range: [0, 1, 0.05, 1],
    labels: ['Correction', 'Combined signal'],
    values: (s) => [0.2 * s, 0.8 + 0.2 * s],
    explain: (s) =>
      s === 0
        ? 'The branch is silent. The shortcut still delivers 0.8, so the next block has an input.'
        : `The shortcut supplies 0.8 at every setting. Keeping ${pct(s)} of the correction adds ${n(0.2 * s)}. Only that addition disappears when you bypass the branch.`,
    formula:
      'Output = input + scale × correction(input). The derivative with respect to the input includes 1 from the shortcut, plus the scaled derivative of the correction.',
    code: `scale = 1.0
signal = 0.8
def branch(value):
    return 0.25 * value
added = scale * branch(signal)
print(added, signal + added)
assert signal + 0 * branch(signal) == signal`,
    question: 'Will deleting a middle layer always spare a ResNet and ruin a plain network?',
    answer:
      'No. Bypassing a whole compatible residual branch differs from deleting a layer inside it. A block that changes image size needs its projection shortcut. For a fair test, freeze both networks in evaluation mode, bypass one shape-preserving block at a time and plot the accuracy drop by depth. Important blocks can hurt either model. This example shows one signal, not an accuracy guarantee.',
    paper: 'Veit et al. · Residual Networks Behave Like Ensembles of Relatively Shallow Networks (2016)',
    source: paper('1605.06431'),
  },
  {
    id: 'densenet',
    title: 'DenseNet',
    family: 'Vision',
    problem:
      'A late layer needs both an early edge and a later texture. What if adding them together loses the distinction?',
    mechanism:
      'DenseNet keeps the old feature maps and appends new ones. Each layer can read every earlier map in the same block. The number of maps it contributes is called the growth rate.',
    example:
      'Start with four maps. Each layer adds two. Pick a layer and compare the stack it receives with the stack it passes forward. All maps here have the same height and width.',
    control: 'Layer number',
    range: [1, 6, 1, 3],
    labels: ['Maps entering', 'Maps leaving'],
    values: (i) => [4 + 2 * (i - 1), 4 + 2 * i],
    explain: (i) =>
      `Layer ${i} reads ${4 + 2 * (i - 1)} maps. It only learns two new maps, but the next layer receives all ${4 + 2 * i}.`,
    formula:
      'After d layers there are 4 + 2 × d maps. A shortcut sum with equal widths would keep the width fixed.',
    code: `layer = 3
maps = 4
for _ in range(layer - 1):
    maps += 2
print(maps, maps + 2)`,
    question: 'Can the block grow linearly in width but faster in work?',
    answer:
      'Yes. With fixed-size 3 × 3 filters and no compression, the layers read 4, 6, 8 and more channels. Summing those growing counts gives roughly quadratic work in depth. Measure peak memory as well as parameter count when comparing with a ResNet.',
    paper: 'Huang et al. · Densely Connected Convolutional Networks (2017)',
    source: paper('1608.06993'),
  },
  {
    id: 'mobilenet',
    title: 'MobileNet',
    family: 'Vision',
    problem: 'A phone has to detect edges quickly. Can different outputs reuse the same edge detector?',
    mechanism:
      'A depthwise step filters each input map once. A pointwise step then mixes the filtered maps at each pixel. A conventional convolution can learn a different spatial filter for every input-output pair.',
    example:
      'Use eight input maps and one 3 × 3 filter per input in the depthwise step. Add output maps and watch which stage must repeat. Count weights without biases.',
    control: 'Output maps',
    range: [1, 32, 1, 16],
    labels: ['Standard weights', 'Separated weights'],
    values: (o) => [72 * o, 72 + 8 * o],
    explain: (o) =>
      o === 1
        ? 'For a single output, the mixing step costs eight extra weights. Try a second output.'
        : `All ${o} outputs reuse the same 72 spatial weights. Only eight new mixing weights are needed for each extra output.`,
    formula: 'Standard = 9 × 8 × outputs. Separated = 9 × 8 + 8 × outputs.',
    code: `outputs = 16
spatial = 9 * 8
mixing = 8 * outputs
print(spatial * outputs, spatial + mixing)`,
    question: 'Why might fewer weights fail to make a phone faster?',
    answer:
      'Writing and rereading the intermediate maps can take more time than the arithmetic saves. Time both versions at batch size one on the target phone. Warm up first, then compare several runs and check accuracy too.',
    paper: 'Howard et al. · MobileNets (2017)',
    source: paper('1704.04861'),
  },
  {
    id: 'efficientnet',
    title: 'EfficientNet',
    family: 'Vision',
    problem:
      'You can afford more computation. Should you inspect a sharper image, add more layers or detect more patterns in each layer?',
    mechanism:
      'EfficientNet scales image resolution, layer count and channel width together. Extra detail can help only if the network can also process it. First isolate the price of increasing resolution.',
    example:
      'Begin with a 16 × 16 feature map. Increase each side by the same factor. Keep depth, channels, stride and work per location fixed. The second reading compares the new work with the original work.',
    control: 'Side length multiplier',
    range: [1, 2, 0.25, 1.5],
    labels: ['New width', 'Work multiplier'],
    values: (r) => [16 * r, r * r],
    explain: (r) =>
      `Each row has ${16 * r} positions and there are ${16 * r} rows. This gives ${(16 * r) ** 2} positions instead of 256. Both directions contribute to the cost.`,
    formula:
      'Resolution alone multiplies work by r². For ordinary equal-width convolutions, scaling depth by d and channels by w gives roughly d × w² × r² times the work.',
    code: `resolution = 1.5
width = int(16 * resolution)
print(width, width ** 2 / 16 ** 2)`,
    question: 'If work doubles, should we double every model dimension?',
    answer:
      'Doubling depth, width and resolution together would cost about 32 times as much for an ordinary convolutional stack. Under a fixed budget, compare several balanced choices. Depthwise layers scale differently and real latency also depends on hardware.',
    paper: 'Tan & Le · EfficientNet (2019)',
    source: paper('1905.11946'),
  },
  {
    id: 'convnext',
    title: 'ConvNeXt',
    family: 'Vision',
    problem:
      'How can a convolution see a wider neighborhood without paying to remix every channel at every nearby pixel?',
    mechanism:
      'A ConvNeXt block applies a wide depthwise filter to each channel separately. It then mixes channels at each location, expanding and shrinking their number. A shortcut adds the result back to the input.',
    example:
      'Keep eight channels. Change how many pixels the square filter reaches from its center. Compare the spatial stage alone with a full eight-to-eight convolution. Radius three gives the familiar 7 × 7 filter.',
    control: 'Radius in pixels',
    range: [1, 5, 1, 3],
    labels: ['Full filter weights', 'Depthwise weights'],
    values: (r) => [64 * (2 * r + 1) ** 2, 8 * (2 * r + 1) ** 2],
    explain: (r) =>
      `The filter covers ${2 * r + 1} × ${2 * r + 1} pixels. Sharing the spatial task across outputs cuts this part to one eighth of the weights. The following mixing layers still cost work.`,
    formula:
      'Side length = 2 × radius + 1. Multiply its area by 8 × 8 for a full filter or by 8 for a depthwise filter.',
    code: `radius = 3
area = (2 * radius + 1) ** 2
print(area * 8 * 8, area * 8)`,
    question: 'Is a wide filter doing exactly what local attention does?',
    answer:
      'A trained convolution reuses the same spatial weights on each new image. Attention can change its weights with the image. Hold one center pixel fixed, change its surroundings and inspect the actual mixing weights separately from the resulting features.',
    paper: 'Liu et al. · A ConvNet for the 2020s (2022)',
    source: paper('2201.03545'),
  },
  {
    id: 'cbam',
    title: 'CBAM',
    family: 'Vision',
    problem:
      'A scratch and a part both have strong edges. How can a network emphasize the useful feature and then the useful location?',
    mechanism:
      'The channel gate scores each map using its average and strongest response. A shared small network processes both summaries. Then a spatial gate looks across the filtered maps, combining averages and maxima with a convolution to score each location.',
    example:
      'Start with a feature response of 0.9. The channel gate keeps 80% across the whole map. Adjust the second gate at one pixel. Follow that same pixel through both decisions.',
    control: 'Fraction kept at this location',
    range: [0, 1, 0.05, 0.5],
    labels: ['After channel gate', 'After spatial gate'],
    values: (s) => [0.72, 0.72 * s],
    explain: (s) =>
      `The first gate leaves 0.72. This location keeps ${pct(s)} of that, so the two gates together pass ${pct(0.8 * s)} of the original response.`,
    formula:
      'Final response = 0.9 × 0.8 × spatial gate. The gates multiply. The endpoints here simulate forcing a gate fully shut or open.',
    code: `spatial = 0.5
after_channel = 0.9 * 0.8
output = after_channel * spatial
print(after_channel, output)`,
    question: 'Would reversing the gates produce the same output?',
    answer:
      'With two fixed multipliers, yes. In CBAM the second gate is calculated from the result of the first. Reversing them changes the evidence used to set the gates. Compare both orders and a version without gates on the same test images. A bright map alone cannot prove that accuracy improved.',
    paper: 'Woo et al. · CBAM: Convolutional Block Attention Module (2018)',
    source: paper('1807.06521'),
  },
  {
    id: 'vit',
    title: 'Vision Transformer',
    family: 'Vision',
    problem:
      'How can a model connect a butterfly’s left wing with its right wing when the two are far apart?',
    mechanism:
      'Divide the image into nonoverlapping squares. Turn each square into a list of learned numbers called a token, add position information and let each token compare itself with every token through attention.',
    example:
      'Use a 48 × 48 image. Count just the patches and the pair scores in one attention head. Leave out any special classification token. Try halving the patch width.',
    control: 'Patch width in pixels',
    range: [4, 16, 4, 8],
    labels: ['Image tokens', 'Pair scores'],
    values: (p) => [(48 / p) ** 2, (48 / p) ** 4],
    explain: (p) =>
      `There are ${48 / p} patches along each edge. Each of the ${(48 / p) ** 2} tokens compares with all ${(48 / p) ** 2}, including itself.`,
    formula: 'Token count = (48 ÷ patch width)². Pair count = token count².',
    code: `patch = 8
assert 48 % patch == 0
tokens = (48 // patch) ** 2
print(tokens, tokens ** 2)`,
    question: 'Does halving patch width make every part of the model sixteen times slower?',
    answer:
      'Only the number of attention pairs grows sixteenfold here. The token count grows fourfold. At fixed hidden width, the per-token networks process four times as many tokens. Time these stages separately and test whether the extra detail actually helps detect small objects.',
    paper: 'Dosovitskiy et al. · An Image is Worth 16x16 Words (2020)',
    source: paper('2010.11929'),
  },
  {
    id: 'swin',
    title: 'Swin Transformer',
    family: 'Vision',
    problem:
      'A high-resolution photo produces many tokens. Can each token look nearby first and still exchange information across neighborhoods?',
    mechanism:
      'Divide tokens into windows. Within a window each token reads all its neighbors. The next block shifts the window boundaries so tokens from previously separate groups can meet. Farther down the network, neighboring patches merge.',
    example:
      'Keep a 12 × 12 grid of tokens. Change the side length of one window. Count one regular, unshifted attention layer with one head, including each token’s comparison with itself.',
    control: 'Window width in tokens',
    range: [1, 4, 1, 2],
    labels: ['Global scores', 'Window scores'],
    values: (w) => [144 ** 2, 144 * w * w],
    explain: (w) =>
      w === 1
        ? 'Every token can only see itself. Cheap, but this attention layer cannot exchange information.'
        : `Every token now compares with ${w * w} entries instead of 144. Moving the windows in the next block connects neighbors across old boundaries.`,
    formula: 'Global scores = 144 × 144. Local scores = 144 × window width².',
    code: `window = 2
tokens = 12 ** 2
assert 12 % window == 0
print(tokens ** 2, tokens * window ** 2)`,
    question: 'Why mask some pairs after shifting the windows?',
    answer:
      'An efficient implementation can roll the grid so an edge wraps around. That puts opposite edges next to each other in memory. The mask blocks these artificial neighbors. Test it by putting a bright mark at the right edge and checking whether it immediately reaches the far left.',
    paper: 'Liu et al. · Swin Transformer (2021)',
    source: paper('2103.14030'),
  },
  {
    id: 'yolo',
    title: 'YOLO',
    family: 'Detection & segmentation',
    problem: 'The label “butterfly” says what is in the photo. How do we tell someone where to look?',
    mechanism:
      'The original YOLO divides the picture into cells and predicts boxes and class information in one pass. To measure how well a box fits, divide the shared area by the total area covered by either box. This is intersection over union, or IoU.',
    example:
      'Use two 4 × 4 boxes. Keep their heights aligned and slide the predicted box to the right. The reference stays fixed. An overlap score of 1 means an exact match.',
    control: 'Horizontal shift',
    range: [0, 4, 0.25, 1],
    labels: ['Shared area', 'Overlap score'],
    values: (x) => [4 * (4 - x), (4 - x) / (4 + x)],
    explain: (x) =>
      `The boxes share ${4 * (4 - x)} square units and cover ${16 + 4 * x} in total. Count the shared part only once when calculating the total.`,
    formula:
      'Intersection = 4 × (4 − shift). Union = 16 + 16 − intersection. IoU = intersection ÷ union.',
    code: `shift = 1
shared = 4 * max(0, 4 - shift)
union = 2 * 16 - shared
print(shared, shared / union)`,
    question: 'Why can the same one-pixel error cost much more on a tiny object?',
    answer:
      'A one-pixel shift leaves a 4 × 4 box with IoU 0.6, but a 40 × 40 box keeps about 0.95. Report detection scores by object size before deciding a new detector localizes every kind of object better.',
    paper: 'Redmon et al. · You Only Look Once (2016)',
    source: paper('1506.02640'),
  },
  {
    id: 'unet',
    title: 'U-Net',
    family: 'Detection & segmentation',
    problem:
      'After shrinking an image the network knows a part is present, but its exact outline is blurry. How can we recover the edge?',
    mechanism:
      'The encoder shrinks the grid to collect context. The decoder enlarges it again. A skip connection supplies a detailed map from the matching encoder level. The decoder places the maps side by side as channels and learns how to combine them.',
    example:
      'Two nearby pixels receive the same coarse score, 0.3. An earlier map adds evidence of 0.6 only at the edge. Turn that map down before a simple linear decoder combines the channels.',
    control: 'Detail passed through the skip',
    range: [0, 1, 0.05, 1],
    labels: ['Edge score', 'Nearby background'],
    values: (s) => [0.3 + 0.6 * s, 0.3],
    explain: (s) =>
      s === 0
        ? 'Both pixels now look identical to this decoder. Enlarging the coarse map alone cannot separate them.'
        : `The edge stands ${n(0.6 * s)} above its neighbor. At this setting the skip carries ${pct(s)} of the available detail.`,
    formula:
      'Decoder score = coarse channel + skip fraction × detail channel. A real decoder learns the mixing weights after concatenation.',
    code: `skip = 1.0
pixels = [(0.3, 0.6), (0.3, 0.0)]
scores = [coarse + skip * detail
          for coarse, detail in pixels]
print(*scores)`,
    question: 'Can both maps have the right size but still make poor outlines?',
    answer:
      'Yes. A crop or resize can shift features by one pixel. Send a single bright pixel through both paths and compare their coordinates before joining them. Test boundary quality separately from overall area overlap because a large object can hide a thin edge error.',
    paper: 'Ronneberger et al. · U-Net (2015)',
    source: paper('1505.04597'),
  },
  {
    id: 'sam',
    title: 'Segment Anything',
    family: 'Detection & segmentation',
    problem:
      'A user clicks a wing, then adds a second click to exclude the flower. Why process the entire image again?',
    mechanism:
      'An image encoder computes a reusable description of the picture. A prompt encoder represents clicks or boxes. A lighter mask decoder uses both to decide which pixels belong to the requested object.',
    example:
      'Keep the image fixed. Each new prompt asks for another mask. Compare recalculating the image description each time with saving it after the first request.',
    control: 'Prompt requests',
    range: [1, 8, 1, 3],
    labels: ['Fresh image passes', 'With saved features'],
    values: (q) => [q, 1],
    explain: (q) =>
      q === 1
        ? 'The first request always needs the image encoder. Try adding another prompt.'
        : `Reusing the image saves ${q - 1} encoder passes. The prompt and mask still need processing on each of the ${q} requests.`,
    formula:
      'For q prompts on one unchanged image, encoder passes fall from q to 1. Decoder calls stay at q.',
    code: `requests = 3
cache = set()
for _ in range(requests):
    cache.add("same image and preprocessing")
print(requests, len(cache))`,
    question: 'Can you reuse the saved description after cropping the photo?',
    answer:
      'A new crop changes the pixels and coordinates the encoder sees. Recompute the image features and transform the clicks accordingly. For a new click on the original picture, keep the old features. Compare a cached result with a fresh pass as a correctness check.',
    paper: 'Kirillov et al. · Segment Anything (2023)',
    source: paper('2304.02643'),
  },
]
