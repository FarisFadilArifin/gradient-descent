import type { WalkSpec } from './walkSpec.ts'

export const visionSpecs: Record<string, WalkSpec> = {
  'visual-dilation': {
    title: 'Which pixels can a filter reach?',
    input: 'Dilation',
    options: [1, 2, 3],
    diagram: ['grid', 'gap'],
    caption: 'Nine taps, different spacing',
    steps: [
      [
        'gap = @',
        'Choose the distance between adjacent filter taps. One gives an ordinary three-by-three filter.',
      ],
      [
        'width = 2 * gap + 1',
        'Two gaps and one center pixel determine the full side length of the footprint.',
      ],
      ['area = width ** 2', 'Square that width to count every position inside the bounding box.'],
      [
        'taps = 3 * 3',
        'The filter still samples three rows and three columns. The weights never multiply to fill the gaps.',
      ],
      [
        'skipped = area - taps',
        'Subtract the nine sampled sites to count untouched pixels inside this single footprint.',
      ],
    ],
    finish:
      'The filter skips {skipped} pixels inside its span. A wider view can miss a tiny detail between taps.',
  },
  'visual-depthwise': {
    title: 'Is separating filters always cheaper?',
    input: 'Outputs',
    options: [1, 2, 8],
    diagram: ['bars', 'full', 'split'],
    caption: 'Weights for four input maps',
    steps: [
      ['out = @', 'Request this many output maps from an input with four channels.'],
      [
        'full = 9 * 4 * out',
        'A full three-by-three convolution needs nine weights for every input-output pair.',
      ],
      ['spatial = 9 * 4', 'A depthwise pass applies one spatial filter to each input channel.'],
      [
        'split = spatial + 4 * out',
        'Add one mixing weight for each input-output pair in the pointwise pass.',
      ],
      [
        'saving = full - split',
        'Compare weight counts without biases. Negative savings mean the split version is larger.',
      ],
    ],
    finish:
      'The difference is {saving} weights. Try a single output. Can the extra mixing step pay for itself?',
  },
  'visual-normalization': {
    title: 'What happens when all features brighten?',
    input: 'Offset',
    options: [0, 5, 10],
    diagram: ['tiles', 'raw', 'kept'],
    caption: 'Features of one token',
    steps: [
      ['shift = @', 'Add the same offset to all three coordinates of one token.'],
      [
        'raw = [shift, shift+2, shift+4]',
        'Build the feature row. Only its overall brightness changes between runs.',
      ],
      [
        'mean = sum(raw) / 3',
        'Average within this token. The other tokens never enter this calculation.',
      ],
      [
        'kept = [x - mean for x in raw]',
        'Subtract the same mean from each coordinate. Any shared offset disappears.',
      ],
      [
        'first = round(kept[0]/(8/3)**0.5, 2)',
        'Divide by the standard deviation. The variance is eight thirds for every row here, so we omit the tiny safety term.',
      ],
    ],
    finish:
      'The first normalized feature stays at {first}. Which visual pattern survived the brightness change?',
  },
  'visual-maps': {
    title: 'Can a layer notice a corner?',
    input: 'Bottom pixel',
    options: [0, 2, 6],
    diagram: ['min', 'across', 'down', 'corner'],
    caption: 'Two edge detectors meet',
    steps: [
      ['top = 6', 'The top-left pixel is bright. The pixel to its right is dark.'],
      [
        'bottom = @',
        'Change the pixel just below the bright one to extend or break the vertical stroke.',
      ],
      [
        'across = top - 0',
        'A horizontal difference responds to the fixed left-to-right brightness drop.',
      ],
      ['down = top - bottom', 'The second detector measures the vertical drop at the same point.'],
      [
        'corner = min(across, down)',
        'A toy second layer asks for both drops by keeping the weaker response.',
      ],
    ],
    finish:
      'Corner evidence is {corner}. Extending the vertical stroke can leave one edge strong while erasing the corner.',
  },
  'visual-squeeze': {
    title: 'Can background dim the brightest spot?',
    input: 'Background',
    options: [0, 2, 6],
    diagram: ['trend', 'scaled'],
    caption: 'Peak by background strength',
    steps: [
      ['bg = @', 'Choose the strength of three background locations around one bright detection.'],
      ['peak = 8', 'The brightest feature stays fixed at eight in every version of the image.'],
      [
        'pool = (peak + 3 * bg) / 4',
        'Global average pooling squeezes four spatial locations into a single channel descriptor.',
      ],
      [
        'gate = pool / 8',
        'For this illustration, map the descriptor linearly into a gate between zero and one.',
      ],
      [
        'scaled = gate * peak',
        'The excitation step broadcasts one gate back across the map, including the brightest site.',
      ],
    ],
    finish:
      'The same peak now contributes {scaled}. What information about pixel locations was lost in the squeeze?',
  },
  'visual-unet-path': {
    title: 'Which detail takes the shortcut?',
    input: 'Detail index',
    options: [0, 1, 3],
    diagram: ['tiles', 'fine', 'coarse'],
    caption: 'Four pixels, two pooled slots',
    steps: [
      [
        'fine = [2, 8, 1, 6]',
        'A bright edge and a dim edge share a row. Keep this high-resolution row for the skip path.',
      ],
      [
        'coarse = [8, 6]',
        'Max-pool adjacent pairs. Their maxima survive, but their exact positions disappear.',
      ],
      ['i = @', 'Select one of the original four positions using its zero-based index.'],
      [
        'up = coarse[i // 2]',
        'Integer division maps two adjacent fine pixels to one pooled slot. Repeat that value during upsampling.',
      ],
      [
        'detail = fine[i] - up',
        'Compare the skip feature with the coarse copy. This difference is information a decoder could learn to use.',
      ],
    ],
    finish:
      'The skip supplies a correction of {detail}. At which location did the pooled maximum already match the original?',
  },
  'visual-attention-maps': {
    title: 'Which channel picks the winning pixel?',
    input: 'Edge weight',
    options: [0, 0.5, 1],
    diagram: ['fork', 'left', 'right', 'winner'],
    caption: 'Location scores after gating',
    steps: [
      [
        'w = @',
        'Adjust the edge channel’s weight before comparing locations. Keep a second texture channel unchanged.',
      ],
      ['left = 8 * w + 1', 'The left location has a strong edge and just one unit of texture.'],
      ['right = 2 * w + 4', 'The right location has a weaker edge but four units of texture.'],
      [
        'lead = left > right',
        'Compare the channel-weighted sums. This toy spatial selector gives ties to the right.',
      ],
      [
        'winner = "Left" if lead else "Right"',
        'The stronger spatial score determines where the inspection tool looks first.',
      ],
    ],
    finish:
      'The selector chooses {winner}. Channel weighting changed which location won before any spatial weights were learned.',
  },
  'model-lenet': {
    title: 'Does a border buy another pooled cell?',
    input: 'Padding',
    options: [0, 1, 2],
    diagram: ['trail', 'image', 'filtered', 'pooled'],
    caption: 'Width through LeNet-style stages',
    steps: [
      [
        'border = @',
        'Add this many zeros to both sides of a handwritten digit. We only track the horizontal dimension.',
      ],
      ['image = 32 + 2 * border', 'Count the original width plus left and right padding.'],
      [
        'filtered = image - 5 + 1',
        'A five-pixel filter starts at every position where it fits. Count the first placement too.',
      ],
      [
        'pooled = filtered // 2',
        'Group neighboring positions in pairs with stride two. Integer division keeps complete pairs.',
      ],
      [
        'cells = pooled ** 2',
        'The image is square, so the vertical count matches. Multiply the two dimensions.',
      ],
    ],
    finish:
      'The pooled map contains {cells} cells. How much does a one-pixel border change the whole grid?',
  },
  'model-alexnet': {
    title: 'Can stride skip a stripe entirely?',
    input: 'Stride',
    options: [1, 2, 4],
    diagram: ['tiles', 'row', 'read'],
    caption: 'A row sampled at a fixed stride',
    steps: [
      [
        'row = [0, 7, 0, 7, 0, 7, 0]',
        'A striped pattern alternates dark and bright pixels. Use a single-pixel probe to isolate sampling.',
      ],
      ['jump = @', 'Choose the stride between samples. The first probe always starts at the left edge.'],
      [
        'read = row[::jump]',
        'The third slice field sets the step. Take every {jump} positions starting at zero.',
      ],
      ['peak = max(read)', 'Check the strongest response among the visited positions.'],
      [
        'lost = peak == 0',
        'If all sampled responses are zero, the stripes disappeared. AlexNet uses wider filters before subsampling.',
      ],
    ],
    finish:
      'Did the stripes disappear? {lost}. Starting at the next pixel could turn the same pattern into a solid bright band.',
  },
  'model-vgg': {
    title: 'How far do small filters see together?',
    input: 'Layers',
    options: [1, 2, 3],
    diagram: ['dense', 'radius'],
    caption: 'Receptive field of stacked filters',
    steps: [
      [
        'layers = @',
        'Stack three-by-three filters with stride one and no dilation. Look far from image boundaries.',
      ],
      [
        'radius = layers',
        'Each new layer extends the reachable region one pixel farther in every direction.',
      ],
      ['side = 2 * radius + 1', 'Count one center position plus the reach on both sides.'],
      [
        'wide = side ** 2',
        'A single square filter covering that entire region needs this many weights for one channel pair.',
      ],
      [
        'saved = wide - 9 * layers',
        'Compare with nine weights per stacked layer in a one-channel toy network. The functions can still differ.',
      ],
    ],
    finish:
      'Stacking saves {saved} weights in this example. The extra layers can also insert nonlinearities between filters.',
  },
  'model-inception': {
    title: 'Can a bottleneck cost more than it saves?',
    input: 'Narrow maps',
    options: [4, 16, 32],
    diagram: ['bars', 'direct', 'packed'],
    caption: 'Branch weights before and after',
    steps: [
      [
        'narrow = @',
        'Choose how many channels a one-by-one projection sends to a costly five-by-five branch.',
      ],
      [
        'direct = 25 * 32 * 32',
        'A direct filter uses 25 weights for each pair of 32 input and 32 output channels.',
      ],
      [
        'project = 32 * narrow',
        'The projection spends one weight per channel pair to change the width.',
      ],
      [
        'packed = project + 25*narrow*32',
        'Add the cost of the narrower spatial filters to the projection itself.',
      ],
      [
        'saved = direct - packed',
        'Subtract the two-stage budget from the direct budget. Ignore biases in both paths.',
      ],
    ],
    finish: 'The bottleneck saves {saved} weights. What happens when it keeps all 32 channels?',
  },
  'model-resnet': {
    title: 'Can a residual block erase its input?',
    input: 'Correction',
    options: [-5, 0, 3],
    diagram: ['mix', 'skip', 'branch', 'output'],
    caption: 'Shortcut plus learned update',
    steps: [
      ['x = 5', 'Feed five units of signal into a block with matching input and output width.'],
      ['skip = x', 'Copy the signal down an identity shortcut. This path has no learned scaling.'],
      [
        'branch = @',
        'Choose a signed correction for this particular input. Negative values can cancel the shortcut.',
      ],
      ['output = skip + branch', 'Add both paths element by element before any following activation.'],
      ['kept = output == x', 'Test whether the block reproduced its input exactly on this example.'],
    ],
    finish:
      'An unchanged signal gives {kept}. Which correction turns a nonzero input into zero despite the shortcut?',
  },
  'model-densenet': {
    title: 'How quickly does a feature stack grow?',
    input: 'Growth rate',
    options: [2, 4, 8],
    diagram: ['trail', 'start', 'one', 'two', 'three'],
    caption: 'Maps after concatenation',
    steps: [
      ['growth = @', 'Each new layer produces this many fresh feature maps.'],
      ['start = 4', 'The block starts with four maps that later layers can still read.'],
      [
        'one = start + growth',
        'Concatenate the first layer’s maps with the original four. Each map keeps its own channel.',
      ],
      ['two = one + growth', 'The next layer sees the enlarged stack and appends another group.'],
      [
        'three = two + growth',
        'Count the width available after three layers. No compression layer intervenes.',
      ],
    ],
    finish:
      'The block now has {three} maps. Why does doubling the growth rate leave the starting width unchanged?',
  },
  'model-mobilenet': {
    title: 'Which stage eats a phone’s compute budget?',
    input: 'Output maps',
    options: [4, 9, 32],
    diagram: ['bars', 'depth', 'mix'],
    caption: 'Multiplies at one output site',
    steps: [
      ['inputs = 8', 'The phone camera’s feature tensor has eight input channels.'],
      ['outputs = @', 'Choose the number of channels the block should emit.'],
      [
        'depth = 9 * inputs',
        'A depthwise three-by-three pass spends nine multiplications per input channel.',
      ],
      [
        'mix = inputs * outputs',
        'A one-by-one convolution combines all inputs for each output channel.',
      ],
      [
        'larger = mix > depth',
        'Compare the two multiplication counts at one spatial site. Ignore boundary and bias costs.',
      ],
    ],
    finish:
      'Does mixing cost more? {larger}. At nine outputs the two stages tie. Which one grows when outputs double?',
  },
  'model-efficientnet': {
    title: 'What does a sharper camera cost?',
    input: 'Side scale',
    options: [1, 1.5, 2],
    diagram: ['trend', 'work'],
    caption: 'Relative work by side scale',
    steps: [
      ['side = @', 'Scale both image dimensions by this factor.'],
      [
        'pixels = side ** 2',
        'A larger side increases both rows and columns. Spatial work follows their product.',
      ],
      [
        'width = 1.25',
        'Give each ordinary convolution 25% more input and output channels in this estimate.',
      ],
      [
        'depth = 1.2',
        'The scaled network also repeats 20% more blocks. Treat these factors as continuous approximations.',
      ],
      [
        'work = pixels * width ** 2 * depth',
        'Multiply resolution, channel pairs and depth for a rough work ratio. Real block costs vary.',
      ],
    ],
    finish: 'The estimate is {work} times baseline. Doubling the side alone quadruples the pixel count.',
  },
  'model-convnext': {
    title: 'What does a wider depthwise kernel buy?',
    input: 'Radius',
    options: [1, 2, 3],
    diagram: ['dense', 'radius'],
    caption: 'One depthwise kernel footprint',
    steps: [
      ['radius = @', 'Choose how far one channel’s filter extends from the center in each direction.'],
      ['width = 2 * radius + 1', 'Add the left and right reach plus the center column.'],
      ['kernel = width ** 2', 'The square kernel has this many spatial positions in one channel.'],
      ['channels = 8', 'Apply an independent kernel to each of eight feature channels.'],
      [
        'weights = kernel * channels',
        'Multiply by the number of channels once. A separate pointwise layer handles mixing.',
      ],
    ],
    finish:
      'This depthwise stage needs {weights} weights. Compare a three-wide kernel with a seven-wide one.',
  },
  'model-cbam': {
    title: 'Can the gates disagree about a feature?',
    input: 'Channel gate',
    options: [0.1, 0.5, 0.9],
    diagram: ['trend', 'final'],
    caption: 'Rivet signal by channel weight',
    steps: [
      ['raw = 20', 'A detector returns twenty units on one rivet in the image.'],
      ['weight = @', 'Choose the image-wide importance of this feature channel.'],
      [
        'channel = raw * weight',
        'Scale the rivet response with the same weight used everywhere in this channel.',
      ],
      ['spatial = 0.25', 'Suppose the spatial stage gives this particular location a low weight.'],
      [
        'final = channel * spatial',
        'Apply the location weight after channel attention. Both factors must be large to preserve a strong response.',
      ],
    ],
    finish:
      'The rivet contributes {final}. Even at the largest channel setting, which gate limits the final response?',
  },
  'model-vit': {
    title: 'How many conversations fit in one photo?',
    input: 'Patch side',
    options: [4, 8, 16],
    diagram: ['patch', 'side'],
    caption: 'Non-overlapping patches on 48 × 48',
    steps: [
      ['side = @', 'Cut a square image into patches of this side length with no overlap or padding.'],
      [
        'across = 48 // side',
        'Count complete patches across one row. All three choices divide 48 exactly.',
      ],
      ['tokens = across ** 2', 'Square the row count because each patch becomes one image token.'],
      [
        'per_query = tokens',
        'In global self-attention each image query compares itself with every image key, including its own.',
      ],
      [
        'pairs = tokens * per_query',
        'Count ordered query-key pairs in one head, excluding any extra class token.',
      ],
    ],
    finish:
      'The head considers {pairs} pairs. Double the patch side. Why does the number of pairs fall sixteenfold?',
  },
  'model-swin': {
    title: 'How many neighbors fit in a window?',
    input: 'Window side',
    options: [2, 3, 6],
    diagram: ['window', 'side'],
    caption: 'Attention windows on 12 × 12',
    steps: [
      [
        'side = @',
        'Divide a twelve-by-twelve token map into square windows. All settings tile it exactly.',
      ],
      ['local = side ** 2', 'One query reads every token in its own window, including itself.'],
      ['global_n = 12 ** 2', 'Global attention would let that query read all 144 tokens.'],
      ['saved = global_n - local', 'Count the comparisons avoided for one query in this layer.'],
      [
        'total = 144 * saved',
        'Multiply by the number of queries. Shifted windows in later layers allow information to cross boundaries.',
      ],
    ],
    finish:
      'Windowing avoids {total} comparisons per head here. What do smaller windows give up in a single layer?',
  },
  'model-yolo': {
    title: 'Are those boxes on the same bicycle?',
    input: 'Shift',
    options: [0, 1, 3],
    diagram: ['boxes', 'shift'],
    caption: 'Two four-pixel detection boxes',
    steps: [
      [
        'shift = @',
        'Move the predicted square horizontally while the reference stays fixed. Each square is four pixels wide.',
      ],
      [
        'width = max(0, 4 - shift)',
        'Find the horizontal overlap. Clamp it at zero so separated boxes never have negative area.',
      ],
      [
        'common = 4 * width',
        'The boxes share their full height. Multiply by that height to get intersection area.',
      ],
      [
        'union = 32 - common',
        'Together the two boxes contribute 32 pixels before correcting for their shared area.',
      ],
      [
        'iou = round(common / union, 3)',
        'Normalize by the area covered by either box. Perfect alignment scores one.',
      ],
    ],
    finish: 'The overlap score is {iou}. A small displacement can matter a lot on a tiny target.',
  },
  'model-unet': {
    title: 'Can the decoder fill a broken contour?',
    input: 'Detail',
    options: [0, 0.3, 0.7],
    diagram: ['mix', 'coarse', 'detail', 'score'],
    caption: 'Two decoder inputs',
    steps: [
      ['region = 0.8', 'The coarse path is confident that this area belongs to a cell.'],
      ['coarse = 0.5 * region', 'A decoder weight gives this broad clue half strength at the boundary.'],
      [
        'detail = @',
        'Take a high-resolution edge feature from the encoder. It travels through the skip connection.',
      ],
      [
        'score = coarse + detail',
        'Model a learned one-by-one readout over the two concatenated channels, with detail weight one.',
      ],
      [
        'inside = score >= 0.6',
        'Threshold this illustrative score to decide whether the outline includes the pixel.',
      ],
    ],
    finish:
      'The decision is {inside}. The region evidence stayed fixed. Which fine detail changed the outline?',
  },
  'model-sam': {
    title: 'What happens after the tenth click?',
    input: 'Prompts',
    options: [1, 3, 10],
    diagram: ['bars', 'repeat', 'cached'],
    caption: 'Work units for one image',
    steps: [
      ['clicks = @', 'An artist places several point prompts on one unchanged photograph.'],
      ['encode = 100', 'Suppose computing the image embedding costs a hundred work units.'],
      ['decode = 3 * clicks', 'Each prompt needs a fresh mask prediction costing three units.'],
      [
        'repeat = clicks * encode + decode',
        'Recomputing the image features on every click pays the large cost repeatedly.',
      ],
      [
        'cached = encode + decode',
        'Reuse one image embedding while the picture stays fixed. Only mask decoding repeats.',
      ],
    ],
    finish:
      'The cached path costs {cached} units. When the artist switches photos, which saved computation must be redone?',
  },
}
