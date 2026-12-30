import { patchScores } from './modelSceneVision'
import type { Guide } from './guideSpec'
import {
  type Vec,
  type World,
  blue,
  teal,
  orange,
  navy,
  ice,
  white,
  violet,
  cyan,
  move,
  wing,
  track,
  arc,
  deck,
  maps,
  apple,
  bug,
  fabric,
  cherries,
  red,
  green,
  label,
  below,
  base,
  photo,
  frame,
  tiles,
  relief,
  topView,
  situation,
  architecture,
  pixel,
} from './guideVisionKit.ts'
import { n } from './modelSceneKit.ts'
import { classic } from './guideVisionClassic.ts'

const channels = [red, green, blue]
function colorPlanes(g: World, p: Vec, w: number, filtered: boolean) {
  const size = w * 0.39,
    side = 12
  channels.forEach((c, j) => {
    const center = move(p, 0, 102 * (1 - j))
    const strength = (i: number, k: number) =>
      parseInt(pixel(apple, side, i, k).slice(j * 2 + 1, j * 2 + 3), 16) / 255
    // A simple horizontal difference on each color separately.
    for (let i = 0; i < side; i++)
      for (let k = 0; k < side; k++) {
        const value = filtered
          ? Math.abs(strength(i, k) - strength(Math.max(0, i - 1), k))
          : strength(i, k)
        const cell = size / side
        g.box(
          move(center, (i - 5.5) * cell, 0, (k - 5.5) * cell),
          [cell * 0.99, 5 + value * 23, cell * 0.99],
          value > 0.25 ? c : navy,
        )
      }
  })
}
function cbamGrid(g: World, p: Vec, channel: number, spot: number, mask = false) {
  const side = 14
  tiles(g, p, 204, side, (i, j) => {
    const color = pixel(cherries, side, i, j)
    const fraction = color === red ? spot : 0.15
    const v = mask ? fraction : (color === red ? 0.9 : 0.29) * channel * fraction
    return [mask ? (color === red ? teal : ice) : color === red ? blue : ice, 5 + v * 110]
  })
}
export const visionGuides: Record<string, Guide> = {
  ...classic,
  mobilenet: {
    intro:
      'A phone camera has to recognize an apple while the shopping app is running. Can it share work between detectors to save battery?',
    steps: [
      situation(
        'Look for the same boundary in different colors',
        'The three sheets contain red, green and blue readings from the same apple. The edge of a fruit can show up more clearly in one color than another.',
        apple,
        'Phone camera',
        'Three color channels',
        (g, p, w) => colorPlanes(g, p, w, false),
      ),
      {
        tab: 'Depthwise',
        title: 'Filter each channel on its own',
        note: 'Each map gets its own sliding filter. The example highlights changes between neighboring pixels. No path crosses to another color yet.',
        view: [-0.21, 0.52],
        draw(g) {
          colorPlanes(g, [-243, 0, 0], 375, false)
          colorPlanes(g, [243, 0, 0], 375, true)
          channels.forEach((c, j) => {
            const y = 102 * (1 - j)
            track(
              g,
              [
                [-165, y, 0],
                [165, y, 0],
              ],
              c,
              5,
              j * 0.1,
            )
            maps(g, [0, y, 0], 1, 59, [c])
            frame(g, [0, y + 7, 0], 60, white)
          })
          label(g, [-243, -186, 0], 'Separate inputs')
          label(g, [243, -186, 0], 'Edge responses')
        },
      },
      {
        tab: 'Pointwise',
        title: 'Mix colors at one spot',
        control: ['Weight on red', 0, 1, 0.1, 0.5],
        note: (x) =>
          'Take one value from each filtered map. This output uses ' +
          n(x) +
          ' × 0.8 + 0.3 × 0.4 + 0.2 × 0.1 = ' +
          n(0.8 * x + 0.14) +
          '. A 1 × 1 filter learns its own recipe and reuses it everywhere.',
        draw(g, x) {
          const out: Vec = [238, 0, 0]
          ;[0.8, 0.4, 0.1].forEach((v, i) => {
            const p: Vec = [-230, (1 - i) * 111, 0],
              weight = [x, 0.3, 0.2][i]
            maps(g, p, 1, 103, [channels[i]])
            g.ball(move(p, 0, 14), 11, white)
            label(g, move(p, -100), n(v))
            if (weight > 0) track(g, [move(p, 0, 14), out], channels[i], weight * 12 + 2, i * 0.18)
            label(g, move(p, 137), '× ' + n(weight))
          })
          g.ball(out, 25 + 32 * (0.8 * x + 0.14), blue)
          label(g, move(out, 0, -91), 'Output ' + n(0.8 * x + 0.14))
        },
      },
      {
        tab: 'Reuse',
        title: 'Make more mixtures from the same filters',
        control: ['Outputs', 1, 5, 1, 3],
        note: (x) =>
          'The three 3 × 3 filters still have 27 weights. Only the mixtures grow, by three weights for every output. These ' +
          x +
          (x === 1 ? ' mixture uses ' : ' mixtures use ') +
          3 * x +
          ' weights.',
        draw(g, x) {
          for (let j = 0; j < 3; j++) {
            const p: Vec = [-231, 96 * (1 - j), 0]
            maps(g, p, 1, 109, [channels[j]])
            for (let i = 0; i < x; i++)
              track(g, [move(p, 55), [178, (i - (x - 1) / 2) * 61, 0]], channels[j], 3, (i + j) * 0.135)
          }
          maps(g, [230, 0, 0], x, 104, [blue, teal, violet], 61)
          label(g, [-231, -173, 0], '3 filtered maps')
          label(g, [230, -173, 0], x === 1 ? '1 mixture' : x + ' mixtures')
        },
      },
      architecture(
        'Follow MobileNet V1 on a phone',
        'A standard convolution starts the network. Thirteen depthwise and pointwise pairs progressively shrink the grid and increase the map count. Each group shows one representative pair. Average each final map to predict a class.',
        [
          ['Image', 1, 'plain', '224 × 224'],
          ['3 × 3', 1, 'plain', '32 maps'],
          ['1 pair', 1, 'pairs', '64 maps'],
          ['2 pairs', 2, 'pairs', '128 maps'],
          ['2 pairs', 2, 'pairs', '256 maps'],
          ['6 pairs', 6, 'pairs', '512 maps'],
          ['2 pairs', 2, 'pairs', '1,024 maps'],
          ['Scores', 1, 'head', 'Average'],
        ],
      ),
    ],
    recall: [
      [
        'Which part handles the shape of a nearby edge?',
        'The depthwise filter',
        'The 1 × 1 mixture',
        'Only the spatial filter reads neighboring pixels.',
      ],
      [
        'Which weights must you add for one extra output map?',
        'One mixing weight per filtered map',
        'A whole new set of spatial filters',
        'All output mixtures can read the same depthwise responses.',
      ],
    ],
  },
  efficientnet: {
    intro:
      'A garden camera keeps missing the tiny spots on ladybugs. Should you spend your remaining battery on a sharper picture or a larger network?',
    steps: [
      situation(
        'Small details need enough pixels',
        'Compare the spots and legs. More pixels can preserve details, but the model also needs enough filters and layers to use them.',
        bug,
        'Detailed photo',
        'Low resolution',
        (g, p, w) => photo(g, p, w, bug, 8),
      ),
      {
        tab: 'Resolution',
        title: 'Pay for every extra row and column',
        control: ['Pixels per side', 8, 24, 4, 16],
        note: (x) =>
          'The width grows by ' +
          n(x / 8) +
          ' times. The number of locations grows by ' +
          n((x / 8) ** 2) +
          ' times. Watch the small spots as the grid gets finer.',
        view: topView,
        draw(g, x) {
          photo(g, base(-222), 248, bug, 8)
          photo(g, base(222), 248, bug, x)
          below(g, -222, '64 pixels')
          below(g, 222, x * x + ' pixels')
          arc(g, [-88, 0, 0], [88, 0, 0], 43, 0, teal)
        },
      },
      {
        tab: 'Scale',
        title: 'Grow three dimensions together',
        control: ['Extra scale steps', 0, 2, 1, 1],
        note: (x) =>
          'This toy model reads a ' +
          (8 + 4 * x) +
          ' × ' +
          (8 + 4 * x) +
          ' image. It has ' +
          (2 + x) +
          ' layers, each with ' +
          (3 + 2 * x) +
          ' channels. EfficientNet chooses separate growth rates to stay within a computing budget.',
        draw(g, x) {
          const p: Vec = [-252, 0, 0]
          photo(g, p, 130 + 36 * x, bug, 8 + 4 * x)
          for (let i = 0; i < 2 + x; i++) {
            const q: Vec = [-36 + 132 * i, 0, 0]
            maps(g, q, 3 + 2 * x, 79 + 10 * x, [blue, teal], 25)
            track(g, [move(q, i === 0 ? -104 : -82), move(q, -47)], blue, 4, 0.13 * i)
          }
          label(g, [-252, -154, 0], 8 + 4 * x + ' pixels wide')
          label(g, [131, -154, 0], 2 + x + ' layers')
          label(g, [131, 149, 0], 3 + 2 * x + ' maps per layer')
        },
      },
      {
        tab: 'MBConv',
        title: 'Open up a block, then squeeze it back',
        note: 'An MBConv block can expand the channels, filter each one separately and use a whole-image summary to turn channels up or down. It projects back to a narrow stack. A shortcut works when the input and output shapes match.',
        draw(g) {
          const names = ['Input', 'Expand', 'Filter', 'Reweight', 'Project']
          names.forEach((s, i) => {
            const p: Vec = [(i - 2) * 172, 0, 0]
            if (i > 0) track(g, [move(p, -122), move(p, -50)], blue, 4, i * 0.15)
            if (i === 3) {
              for (let j = 0; j < 6; j++)
                maps(g, move(p, 0, (j - 2.5) * 22), 1, 92, [[teal, ice, blue, ice, violet, teal][j]])
            } else maps(g, p, i === 0 || i === 4 ? 2 : 6, 92, i === 2 ? [orange] : [blue, teal], 22)
            label(g, move(p, 0, -133), s, 155)
          })
          arc(g, [-344, 18, 0], [344, 18, 0], 141, -53, teal, 5)
          label(g, [344, 52, 0], '+')
        },
      },
      architecture(
        'EfficientNet-B0 sets the starting size',
        'The first filter feeds seven groups of MBConv blocks. Their repeat counts are shown below. The top row names their filter sizes. A 1 × 1 filter, average pooling and a classifier finish the model. Larger variants scale this design.',
        [
          ['Image', 1, 'plain', '3 × 3'],
          ['1 block', 1, 'plain', '3 × 3'],
          ['2 blocks', 2, 'plain', '3 × 3'],
          ['2 blocks', 2, 'plain', '5 × 5'],
          ['3 blocks', 3, 'plain', '3 × 3'],
          ['3 blocks', 3, 'plain', '5 × 5'],
          ['4 blocks', 4, 'plain', '5 × 5'],
          ['1 block', 1, 'plain', '3 × 3'],
          ['Scores', 1, 'head', '1 × 1'],
        ],
      ),
    ],
    recall: [
      [
        'If each side doubles, how many image locations must be processed?',
        'Four times as many',
        'Twice as many',
        'Both dimensions double, so the grid area quadruples.',
      ],
      [
        'What changes together under compound scaling?',
        'Image size, channels and layer count',
        'Only image size and brightness',
        'The model grows in resolution, width and depth, each at its own rate.',
      ],
    ],
  },
  convnext: {
    intro:
      'A shop wants to identify plaid fabric from a photograph. A close crop looks like stripes. How can the camera recognize the repeating pattern?',
    steps: [
      situation(
        'One crossing can hide the pattern',
        'A small crop shows one intersection. Seeing several intersections helps distinguish a plaid pattern from a single mark.',
        fabric,
        'Fabric sample',
        'Close crop',
        (g, p, w) => photo(g, p, w, (u, v) => fabric(u * 0.27, v * 0.27), 14),
      ),
      {
        tab: 'Neighbors',
        title: 'Read a wider neighborhood in one step',
        control: ['Filter radius', 1, 3, 1, 3],
        note: (x) =>
          'A radius of ' +
          x +
          ' gives a ' +
          (2 * x + 1) +
          ' × ' +
          (2 * x + 1) +
          ' window. ConvNeXt uses radius three. Each channel has its own filter, so looking farther does not require mixing channels yet.',
        view: topView,
        draw(g, x) {
          const a = base(-219),
            b = base(219),
            side = x * 2 + 1
          photo(g, a, 286, fabric, 13)
          frame(g, move(a, 0, 17), 22 * side)
          tiles(g, b, 224, side, (i, j) => [
            pixel(fabric, 13, 6 + i - x, 6 + j - x),
            i === x && j === x ? 62 : 14,
          ])
          arc(g, move(a, 11 * side, 18), move(b, -112, 18), 47)
          below(g, -219, 'One channel’s view')
          below(g, 219, side * side + ' locations')
        },
      },
      {
        tab: 'Channels',
        title: 'Mix features at the same spot',
        note: 'After the wide filter, layer normalization puts the features on a common scale. One mixing layer expands the list fourfold. A smooth function called GELU reshapes the responses, then another layer shrinks the list back.',
        draw(g) {
          const centers = [-278, 0, 278]
          centers.forEach((x, i) => {
            const count = i === 1 ? 8 : 2
            for (let j = 0; j < count; j++) {
              const p: Vec = [x, (j - (count - 1) / 2) * (i === 1 ? 34 : 70), 0]
              g.box(p, [58, 26, 64], i === 1 ? [blue, teal, violet, orange][j % 4] : blue)
              if (i === 1)
                for (const s of [-1, 1]) {
                  track(g, [[-249, s * 35, 0], move(p, -29)], j % 2 ? teal : blue, 2, j * 0.078)
                  track(g, [move(p, 29), [249, s * 35, 0]], j % 2 ? teal : blue, 2, j * 0.078)
                }
            }
            label(
              g,
              [x, -175, 0],
              i === 1 ? '8 after GELU' : i === 0 ? '2 normalized values' : '2 corrections',
            )
          })
        },
      },
      {
        tab: 'Shortcut',
        title: 'Return to the original width before adding',
        control: ['Scale on the correction', 0, 1, 0.1, 0.5],
        note: (x) =>
          'The shortcut carries 0.6. With the correction set to 0.2 and its learned scale set to ' +
          n(x) +
          ', the sum is ' +
          n(0.6 + 0.2 * x) +
          '. Every channel gets its own scale.',
        draw(g, x) {
          const a: Vec = [-279, 0, 0],
            b: Vec = [275, 0, 0]
          maps(g, a, 3, 106)
          arc(g, move(a, 53), b, 130, -40, teal, 6)
          maps(g, [0, -73, 0], 3, 103, [orange])
          track(g, [move(a, 53), [-51, -73, 0]], orange, 5)
          if (x > 0) track(g, [[51, -73, 0], b], orange, 10 * x + 1)
          g.ball(b, 35, blue)
          label(g, b, '+', 50, 36)
          label(g, [0, 166, 0], 'Original 0.6')
          label(g, [0, -161, 0], 'Scaled ' + n(0.2 * x))
          label(g, [275, -94, 0], 'Output ' + n(0.6 + 0.2 * x))
        },
      },
      architecture(
        'ConvNeXt-Tiny has four stages',
        'A 4 × 4 filter strides by four. Between stages, a 2 × 2 filter halves each side. Each stage repeats the block you traced, with one shortcut shown per stage. A global average, normalization and classifier turn the last grid into scores.',
        [
          ['Photo', 1],
          ['4 × 4', 1, 'pool', 'Stride 4'],
          ['3 blocks', 3, 'skip', '96 maps'],
          ['3 blocks', 3, 'skip', '192 maps'],
          ['9 blocks', 9, 'skip', '384 maps'],
          ['3 blocks', 3, 'skip', '768 maps'],
          ['Average', 1, 'pool'],
          ['Scores', 1, 'head'],
        ],
      ),
    ],
    recall: [
      [
        'Which part reads adjacent plaid crossings?',
        'The 7 × 7 depthwise filter',
        'The channel mixing layer',
        'Each mixing layer works at a single position. The wide filter supplies its surrounding context.',
      ],
      [
        'Why shrink the expanded list again?',
        'To add it to the original list',
        'To shrink the image height',
        'The correction needs one value for each original channel.',
      ],
    ],
  },
  cbam: {
    intro:
      'A fruit picker sees red cherries among green leaves. How could it first emphasize the useful clues and then find where those clues matter?',
    steps: [
      situation(
        'Separate what matters from where it is',
        'Redness is useful here. The two fruit regions also matter. The blue peaks illustrate a possible response, not a trained prediction.',
        cherries,
        'Tree canopy',
        'Fruit clues',
        (g, p) => cbamGrid(g, p, 1, 1),
      ),
      {
        tab: 'What',
        title: 'Give each kind of clue a volume control',
        control: ['Fruit channel kept (%)', 10, 100, 10, 80],
        note: (x) =>
          'A channel is a whole map of one clue. CBAM takes each map’s average and maximum, runs both lists through the same small network, then adds the results and squashes them into gates. Here the fruit gate keeps ' +
          x +
          '% at every spot.',
        draw(g, x) {
          const f = [x / 100, 0.3, 0.5]
          ;['Fruit', 'Leaf', 'Edge'].forEach((name, j) => {
            const y = (1 - j) * 111,
              c = [red, green, blue][j]
            label(g, [-353, y, 0], name, 104)
            g.box([-204, y, 0], [130, 58, 76], c)
            track(
              g,
              [
                [-139, y, 0],
                [0, y, 0],
                [144, y, 0],
              ],
              c,
              6,
              j * 0.16,
            )
            g.ball([0, y, 0], 29, ice)
            label(g, [0, y, 0], Math.round(f[j] * 100) + '%', 86)
            g.box([220, y, 0], [130, 58 * f[j], 76], c)
          })
          label(g, [-204, -182, 0], 'Three channels')
          label(g, [220, -182, 0], 'Scaled channels')
        },
      },
      {
        tab: 'Where',
        title: 'Now choose which locations to keep',
        control: ['Fruit region kept (%)', 10, 100, 10, 50],
        note: (x, values) =>
          'At each spot, take the average and maximum across channels. A 7 × 7 filter combines these maps into one gate for all channels. Here the fruit response is 0.9 × ' +
          n(values[1] / 100) +
          ' × ' +
          n(x / 100) +
          ' = ' +
          ((0.9 * values[1] * x) / 10000).toFixed(3) +
          '.',
        view: topView,
        draw(g, x, values) {
          cbamGrid(g, base(-226), 1, x / 100, true)
          cbamGrid(g, base(226), values[1] / 100, x / 100)
          arc(g, [-120, 0, 0], [120, 0, 0], 63, 0, teal, 5)
          below(g, -226, 'Shared location gate')
          below(g, 226, 'Gated fruit response')
        },
      },
      {
        tab: 'Full model',
        title: 'Insert CBAM inside a residual block',
        note: 'CBAM is a module. In a ResNet block, convolutions produce features, the two gates refine them, and the shortcut is added afterward. Repeat these blocks between the image filters and the final classifier.',
        draw(g) {
          const names = ['Input', 'Filters', 'Channel', 'Location', 'Add', 'Next block']
          names.forEach((name, i) => {
            const p: Vec = [(i - 2.5) * 145, 0, 0]
            if (i) track(g, [move(p, -105), move(p, -40)], blue, 4, 0.1 * i)
            if (i === 4) {
              g.ball(p, 35, blue)
              label(g, p, '+', 38, 32)
            } else if (i === 3) {
              tiles(g, move(p, 0, -22), 91, 6, (a, b) => [
                teal,
                8 + Math.max(0, 1 - Math.hypot(a - 3, b - 3) / 3) * 63,
              ])
            } else maps(g, p, 3, 81, i === 2 ? [orange, teal, ice] : [blue, cyan, violet], 26)
            label(g, move(p, 0, -129), name, 139)
          })
          arc(g, [-362.5, 24, 0], [217.5, 24, 0], 114, -55, teal, 6)
          label(g, [-73, 169, -38], 'Shortcut')
        },
      },
    ],
    recall: [
      [
        'A gate reduces the same feature everywhere. Which gate is it?',
        'Channel',
        'Spatial',
        'One channel weight is broadcast across the whole image.',
      ],
      [
        'What does the spatial gate share?',
        'One weight per location across channels',
        'One weight per channel across locations',
        'At one spot, all the channels receive the same spatial multiplier.',
      ],
    ],
  },
  vit: {
    intro:
      'You are sorting butterfly photos. A marking on one wing might match a marking on the other. How can those distant patches compare notes?',
    steps: [
      situation(
        'Give each patch its own place',
        'The two wing tips are far apart on the image. A Vision Transformer lets one square read a clue from another in a single attention step.',
        wing,
        'Butterfly photo',
        '16 patches',
        (g, p, w) => {
          photo(g, p, w, wing, 20, 5, 9)
          for (const s of [-1, 1]) frame(g, move(p, s * 109, 17, -109), 62, orange)
          arc(g, move(p, -109, 17, -109), move(p, 109, 17, -109), 65, 0, orange, 5)
        },
      ),
      {
        tab: 'Patches',
        title: 'Cut the picture into equal squares',
        control: ['Patches per side', 2, 6, 2, 4],
        note: (x) =>
          'This 24 × 24 picture makes ' +
          x * x +
          ' patches. Each is ' +
          24 / x +
          ' pixels across. Each patch’s red, green and blue readings become one list of ' +
          3 * (24 / x) ** 2 +
          ' numbers.',
        view: topView,
        draw(g, x) {
          photo(g, base(-225), 255, wing, 24, 24 / x, 8)
          const side = 24 / x
          const i = Math.floor(g.phase * x * x) % x,
            j = Math.floor((g.phase * x * x) / x)
          const width = (255 - 8 * (x - 1)) / x
          const p = move(
            base(-225),
            (i - (x - 1) / 2) * (width + 8),
            17,
            (j - (x - 1) / 2) * (width + 8),
          )
          frame(g, p, width)
          tiles(g, base(211), 208, side, (a, b) => [pixel(wing, 24, i * side + a, j * side + b), 13])
          arc(g, p, [107, 0, 0], 57, 0, orange)
          below(g, -225, x * x + ' patches')
          below(g, 211, 'One enlarged patch')
        },
      },
      {
        tab: 'Tokens',
        title: 'Describe each patch and add its address',
        note: 'The same learned projection turns each patch into a list of features called a token. Add a learned position vector so identical patches at different locations can have different tokens. Four entries are shown for each list.',
        draw(g) {
          for (let j = 0; j < 3; j++) {
            const y = (1 - j) * 117
            const input: Vec = [-295, y, 0]
            tiles(g, input, 96, 5, (i, k) => [pixel(wing, 20, i + j * 5, k + 5), 9])
            track(g, [move(input, 50), [-146, y, 0]], blue, 4, j * 0.13)
            const positions = [
              [6, 25, 4, 11],
              [14, 3, 12, 8],
              [9, 16, 21, 13],
            ][j]
            for (let i = 0; i < 4; i++) {
              const value = [20, 30, 6, 21][(i + j) % 4]
              const a: Vec = [-89 + (i - 1.5) * 26, y - 23, 0],
                b: Vec = [91 + (i - 1.5) * 26, y - 23, 0],
                c: Vec = [294 + (i - 1.5) * 26, y - 23, 0]
              const h = positions[i]
              g.box(move(a, 0, value / 2), [23, value, 34], blue)
              g.box(move(b, 0, h / 2), [23, h, 34], orange)
              g.box(move(c, 0, value / 2), [23, value, 34], blue)
              g.box(move(c, 0, value + h / 2), [23, h, 34], orange)
            }
            label(g, [0, y, 0], '+')
            label(g, [189, y, 0], '=')
          }
          ;['Patch', 'Features', 'Position', 'Token'].forEach((name, i) =>
            label(g, [[-295, -89, 91, 294][i], -184, 0], name, 172),
          )
        },
      },
      {
        tab: 'Scores',
        title: 'How many comparisons does one head make?',
        note: (_, v) => {
          const count = v[1] ** 2
          return (
            'Your ' +
            count +
            ' patches give ' +
            count +
            ' queries. Each compares with all ' +
            count +
            ' keys, so one head makes ' +
            count ** 2 +
            ' scores. The lit row belongs to one query. We leave out the class token here.'
          )
        },
        view: [0.14, 0.69],
        draw: (g, _, v) => patchScores(g, v[1], 24 / v[1]),
      },
      {
        tab: 'Attention',
        title: 'Let one wing read the other',
        control: ['Weight on opposite wing (%)', 10, 90, 10, 60],
        note: (x) =>
          'For this two-source example, the left wing reads ' +
          x +
          '% from the right and ' +
          (100 - x) +
          '% from itself. A real attention head scores every token against the query and turns the scores into weights that sum to one.',
        view: topView,
        draw(g, x) {
          const p = base(-161)
          photo(g, p, 310, wing, 20, 5, 9)
          const a = move(p, -119, 20, -41),
            b = move(p, 119, 20, -41),
            out: Vec = [250, 0, 0]
          frame(g, a, 70, blue)
          frame(g, b, 70, orange)
          arc(g, a, out, 158, -50, blue, 2 + (100 - x) * 0.125)
          arc(g, b, out, 66, 63, orange, 2 + x * 0.125)
          const first = (1 - x / 100) * 150
          deck(g, [250, -60, 0], 122, 122)
          g.box([250, -60 + first / 2, 0], [99, first, 99], blue)
          g.box([250, 15 + first / 2, 0], [99, 150 - first, 99], orange)
          label(g, move(a, 0, 0, 152), 100 - x + '%')
          label(g, move(b, 0, 0, 152), x + '%')
          below(g, 250, 'Updated clue')
        },
      },
      architecture(
        'Classify a photo with ViT-B/16',
        'A 224 × 224 image yields 196 patches, each 16 pixels wide. Add a learned class token and positions. Twelve encoder blocks each use attention and a per-token network with normalization and shortcuts. The final normalized class token feeds the classifier.',
        [
          ['Photo', 1, 'plain', '224 × 224'],
          ['Project', 2, 'patch', '196 patches'],
          ['Positions', 2, 'token', '+ class'],
          ['Attention', 2, 'skip', '12 heads'],
          ['Per token', 2, 'skip', 'Block ×12'],
          ['Class', 1, 'class', 'Normalize'],
          ['Scores', 1, 'head'],
        ],
      ),
    ],
    recall: [
      [
        'Why add a position vector?',
        'To distinguish where a patch came from',
        'To add more color channels',
        'The same patch projector is used everywhere. A position distinguishes otherwise identical patches.',
      ],
      [
        'Which token does the original classifier read?',
        'The class token',
        'Only the first image patch',
        'The learned class token collects evidence from patches through attention.',
      ],
    ],
  },
}
