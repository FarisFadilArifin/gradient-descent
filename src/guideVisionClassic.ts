import { monarchEdges } from './monarchEdges'
import { visionScenes } from './modelSceneVision'
import type { Guide } from './guideSpec'
import {
  type Vec,
  blue,
  teal,
  orange,
  navy,
  ice,
  white,
  violet,
  cyan,
  move,
  track,
  arc,
  deck,
  outline,
  maps,
  seven,
  parking,
  hotel,
  flower,
  shirt,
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

export const classic: Record<string, Guide> = {
  lenet: {
    intro:
      'A letter arrives with a handwritten 7 in the postal code. Can the sorter read it even when the pen slipped to the right?',
    steps: [
      situation(
        'Find the same stroke in a new place',
        'Look at the top bar. It moved, but it still looks like the same short horizontal line.',
        seven,
        'On the envelope',
        'Shifted right',
        (g, p, w) => {
          photo(g, p, w, (u, v) => seven(u - 0.25, v))
          frame(g, move(p, 35, 16, -91), 52)
        },
      ),
      {
        tab: 'Filter',
        title: 'Reuse one little pattern',
        note: 'A filter gives each pixel in its window a weight, then adds the weighted values. This toy filter rewards ink through the middle row. Taller blue tiles mean a closer match.',
        view: topView,
        draw(g) {
          const side = 20,
            row = 1,
            col = Math.min(15, Math.floor(g.phase * 16))
          const strength = (i: number, j: number) =>
            Array.from({ length: 5 }, (_, k) =>
              Number(pixel(seven, side, i + k, j + 2) === navy),
            ).reduce((a, b) => a + b, 0)
          photo(g, base(-264), 244, seven, side)
          const a = move(base(-264), (col - 7.5) * 12.2, 16, (row - 7.5) * 12.2)
          frame(g, a, 61)
          tiles(g, base(0), 102, 5, (_, j) => (j === 2 ? [orange, 17] : [ice, 5]))
          tiles(g, base(264), 224, 16, (i, j) => [strength(i, j) ? blue : ice, 5 + strength(i, j) * 12])
          const b = move(base(264), (col - 7.5) * 14, 11 + strength(col, row) * 12, (row - 7.5) * 14)
          arc(g, a, [0, -4, 0], 53, 0, orange)
          arc(g, [0, -4, 0], b, 53)
          g.ball(b, 9, orange)
          below(g, -264, '20 × 20 crop')
          below(g, 0, '5 × 5 filter')
          below(g, 264, '16 × 16 matches')
        },
      },
      {
        tab: 'Pool',
        title: 'Summarize four neighbors',
        control: ['Ink response', 0, 8, 1, 6],
        note: (x) =>
          'One small square contains 2, 4, 0 and ' +
          x +
          '. Their average is ' +
          n((6 + x) / 4) +
          '. LeNet also learns how to scale and shift the pooled result before applying a smooth activation.',
        view: topView,
        draw(g, x) {
          const values = [2, 4, 0, x],
            p = base(-208)
          tiles(g, p, 220, 2, (i, j) => [i + 2 * j === 3 ? orange : blue, 5 + values[i + 2 * j] * 11])
          values.forEach((v, i) => {
            const q = move(p, ((i % 2) - 0.5) * 110, 18 + v * 11, (Math.floor(i / 2) - 0.5) * 110)
            label(g, q, String(v))
            arc(g, q, [145, 12, 0], 48, 0, i === 3 ? orange : teal, 3, i * 0.14)
          })
          const avg = (6 + x) / 4
          tiles(g, base(211), 126, 1, () => [teal, 5 + avg * 11])
          label(g, [211, avg * 11 + 11, 0], n(avg))
          below(g, -208, 'Four matches')
          below(g, 211, 'One average')
        },
      },
      {
        tab: 'Trace',
        title: 'Follow a stroke through both operations',
        note: (x) =>
          'Start with the full 32 × 32 digit. ' +
          (x ? 'Gold padding adds ' + x + ' pixels on each side. ' : '') +
          'A 5 × 5 edge filter fits in ' +
          (28 + 2 * x) +
          ' positions across. Pool each 2 × 2 group and ' +
          (14 + x) +
          ' positions remain.',
        view: [0.18, 0.74],
        control: ['Padding on each side', 0, 2, 1, 0],
        draw: (g, x) => visionScenes.lenet(g, x, 28 + 2 * x, 14 + x),
      },
      architecture(
        'Read the whole digit with LeNet-5',
        'The original takes a 32 × 32 image. Two filter and pooling pairs shrink it. A final filter covers the remaining 5 × 5 area. An 84-unit layer feeds ten digit comparisons using distance.',
        [
          ['Image', 1, 'plain', '32 × 32'],
          ['Filter', 1, 'plain', '6 × 28²'],
          ['Pool', 1, 'pool', '6 × 14²'],
          ['Filter', 1, 'plain', '16 × 10²'],
          ['Pool', 1, 'pool', '16 × 5²'],
          ['Filter', 1, 'plain', '120'],
          ['Dense', 1, 'head', '84'],
          ['Digits', 1, 'head', '10'],
        ],
      ),
    ],
    recall: [
      [
        'The 7 moves right. What travels across the image?',
        'The same filter',
        'A new set of weights for each pixel',
        'Each location uses the same learned pattern. A good match can move with the ink.',
      ],
      [
        'What does pooling four values into one give up?',
        'Their exact arrangement',
        'All evidence of ink',
        'Moving a strong response within a square can leave its average unchanged.',
      ],
    ],
  },
  alexnet: {
    intro:
      'You are building a camera that spots parking signs. How can it search a large photo quickly without checking every possible starting point?',
    steps: [
      situation(
        'Read a sign from a distance',
        'The white rim survives in the smaller picture. The thin parts of the P are easier to lose. The first filter faces a similar trade-off when it takes larger steps.',
        parking,
        'Street camera',
        'Coarser sample',
        (g, p, w) => photo(g, p, w * 0.72, parking, 9),
      ),
      {
        tab: 'Stride',
        title: 'Move the window in jumps',
        control: ['Jump in pixels', 1, 4, 1, 4],
        note: (x) =>
          'This 23-pixel strip fits ' +
          (Math.floor(12 / x) + 1) +
          ' starting points for an 11-pixel window. That jump is the stride. AlexNet uses four pixels in its first layer.',
        view: topView,
        draw(g, x) {
          const count = 1 + Math.floor(12 / x),
            k = Math.floor(g.phase * count)
          photo(g, base(-213), 276, parking, 23)
          const p = move(base(-213), (k * x - 6) * 12, 19, 0)
          frame(g, p, 132)
          const b = base(211)
          tiles(g, b, 241, count, (i, j) => [
            i === k && j === Math.floor(count / 2) ? orange : blue,
            i === k && j === Math.floor(count / 2) ? 54 : 11,
          ])
          const q = move(
            b,
            241 * ((k + 0.5) / count - 0.5),
            58,
            241 * ((Math.floor(count / 2) + 0.5) / count - 0.5),
          )
          arc(g, p, q, 87, 0, orange, 5)
          below(g, -213, '11 × 11 window')
          below(g, 211, count + ' × ' + count + ' positions')
        },
      },
      {
        tab: 'ReLU',
        title: 'Cut off negative responses',
        control: ['Middle response', -5, 5, 1, -2],
        note: (x) =>
          'A filter can return a negative number. ReLU keeps positive values and turns anything below zero into zero. Here the middle value becomes ' +
          Math.max(x, 0) +
          '.',
        draw(g, x) {
          for (const side of [-1, 1]) {
            const cx = 216 * side
            deck(g, [cx, 0, 0], 288, 105)
            ;[3, -3, x, 5, 2].forEach((v, i) => {
              const value = side < 0 ? v : Math.max(0, v),
                dx = cx + (i - 2) * 54
              g.box(
                [dx, 12 + value * 11, 0],
                [43, Math.max(3, Math.abs(value) * 22), 64],
                i === 2 ? orange : value < 0 ? violet : teal,
              )
              label(g, [dx, 12 + value * 22 + (value < 0 ? -28 : 27), 0], String(value), 43)
            })
            label(g, [cx, -168, 0], side < 0 ? 'Filter values' : 'After ReLU')
          }
          track(
            g,
            [
              [-61, 15, 0],
              [61, 15, 0],
            ],
            blue,
            6,
          )
        },
      },
      {
        tab: 'Max pool',
        title: 'Keep the strongest nearby match',
        note: 'The pooling window keeps the largest response. It moves two spaces each time, so these neighboring windows share one column. Watch which tile wins.',
        view: topView,
        draw(g) {
          const values = [1, 2, 5, 0, 2, 4, 3, 3, 0, 1, 4, 6, 5, 5, 1, 0, 2, 7, 2, 3, 1]
          const k = Math.floor(g.phase * 3)
          const a = base(-181)
          deck(g, a, 350, 150)
          const output = [0, 1, 2].map((j) =>
            Math.max(...values.filter((_, i) => i % 7 >= 2 * j && i % 7 < 2 * j + 3)),
          )
          let win: Vec = a
          values.forEach((v, i) => {
            const x = i % 7,
              z = Math.floor(i / 7),
              chosen = x >= k * 2 && x < k * 2 + 3,
              best = chosen && v === output[k]
            const p = move(a, (x - 3) * 50, 5 + v * 6, (z - 1) * 50)
            g.box(p, [47, 10 + v * 12, 47], best ? orange : chosen ? blue : ice)
            if (best) win = move(p, 0, v * 6 + 9)
          })
          outline(g, move(a, (k - 1) * 100, 103), 150, 150, orange, 4)
          output.forEach((v, i) => {
            const p: Vec = [225 + 65 * (i - 1), -25, 0]
            g.box(move(p, 0, v * 6), [56, v * 12, 56], i === k ? orange : blue)
            label(g, move(p, 0, 28 + v * 12), String(v))
            if (i === k) arc(g, win, move(p, 0, v * 12), 60, 0, orange, 5)
          })
          below(g, -181, 'Three overlapping windows', 314)
          below(g, 225, 'Three maxima')
        },
      },
      architecture(
        'From signs to categories in AlexNet',
        'Five convolution layers use ReLU. The first two also normalize responses. Max pooling follows layers 1, 2 and 5. Three fully connected layers turn the final grid into class scores.',
        [
          ['Photo', 1],
          ['Conv 1', 1, 'plain', '11 × 11'],
          ['Pool', 1, 'pool'],
          ['Conv 2', 1, 'plain', '5 × 5'],
          ['Pool', 1, 'pool'],
          ['Conv 3–5', 3, 'plain', '3 × 3'],
          ['Pool', 1, 'pool'],
          ['Dense ×3', 3, 'head', 'Scores'],
        ],
      ),
    ],
    recall: [
      [
        'If stride increases, what changes?',
        'Fewer windows fit',
        'Each filter gains weights',
        'The filter stays the same size. Its starting positions spread out.',
      ],
      [
        'What happens to a response of −3 under ReLU?',
        'It becomes 0',
        'It becomes 3',
        'ReLU discards the negative part. It does not take an absolute value.',
      ],
    ],
  },
  vgg: {
    intro:
      'A hotel sign has a white H on red. How can small detectors that see only short lines recognize a whole letter?',
    steps: [
      situation(
        'An edge is only a clue',
        'One raised ridge follows each change in color. A detector needs several ridges together to tell an H from two vertical lines.',
        hotel,
        'Hotel sign',
        'Color boundaries',
        (g, p, w) => relief(g, p, w, hotel),
      ),
      {
        tab: 'Reach',
        title: 'Trace one answer back to the image',
        control: ['3 × 3 layers', 1, 3, 1, 2],
        note: (x) =>
          'At stride one, each layer reaches one more pixel in every direction. After ' +
          x +
          (x === 1 ? ' layer' : ' layers') +
          ' the center can use a ' +
          (2 * x + 1) +
          ' × ' +
          (2 * x + 1) +
          ' area of the original sign.',
        view: [-0.36, 0.46],
        draw(g, x) {
          const start: Vec = [-184, -102, 0]
          photo(g, start, 308, hotel, 11)
          frame(g, move(start, 0, 14), (2 * x + 1) * 28)
          let prev = move(start, 0, 14)
          for (let i = 1; i <= x; i++) {
            const side = 2 * (x - i) + 1,
              p = move(start, i * 151, i * 72 + 14, 0)
            for (const sx of [-1, 1])
              for (const sz of [-1, 1])
                track(
                  g,
                  [
                    move(prev, sx * (side + 2) * 14, 0, sz * (side + 2) * 14),
                    move(p, sx * side * 14, 0, sz * side * 14),
                  ],
                  blue,
                  2,
                )
            for (let a = 0; a < side; a++)
              for (let b = 0; b < side; b++)
                g.box(
                  move(p, (a - (side - 1) / 2) * 28, 0, (b - (side - 1) / 2) * 28),
                  [26, 14, 26],
                  side === 1 ? orange : teal,
                )
            prev = p
          }
          label(g, move(start, -90, -57, 134), 2 * x + 1 + ' × ' + (2 * x + 1) + ' pixels')
          label(g, move(prev, 51, 57), 'One output')
        },
      },
      {
        tab: 'Weights',
        title: 'Compare two ways to reach five pixels across',
        note: 'For one channel, a 5 × 5 filter needs 25 weights. Two 3 × 3 filters use 18. A ReLU between them lets the second layer respond only to positive matches from the first.',
        view: topView,
        draw(g) {
          tiles(g, base(-238), 213, 5, () => [blue, 18])
          tiles(g, base(70), 128, 3, () => [teal, 18])
          tiles(g, base(305), 128, 3, () => [teal, 18])
          track(
            g,
            [
              [135, 0, 0],
              [240, 0, 0],
            ],
            teal,
            5,
          )
          label(g, [187, 61, 0], 'ReLU')
          below(g, -238, '25 weights')
          below(g, 187, '9 + 9 weights')
        },
      },
      architecture(
        'VGG-16 builds five groups of filters',
        'Each blue or purple sheet stands for one 3 × 3 convolution. Max pooling halves the grid after each group. Thirteen convolutions and three fully connected layers give the model its name.',
        [
          ['Photo', 1, 'plain', '224 × 224'],
          ['2 + pool', 2, 'plain', '64 maps'],
          ['2 + pool', 2, 'plain', '128 maps'],
          ['3 + pool', 3, 'plain', '256 maps'],
          ['3 + pool', 3, 'plain', '512 maps'],
          ['3 + pool', 3, 'plain', '512 maps'],
          ['Dense ×3', 3, 'head', 'Scores'],
        ],
      ),
    ],
    recall: [
      [
        'How far can three stride-one 3 × 3 layers reach?',
        '7 × 7',
        '9 × 9',
        'The widths grow from one to three, five and seven. Neighboring windows overlap.',
      ],
      [
        'Does matching the reach guarantee the same result?',
        'No, ReLU can change the result',
        'Yes, equal size means equal functions',
        'Turning off intermediate negative responses changes what the next layer receives.',
      ],
    ],
  },
  inception: {
    intro:
      'In a garden photo, the center of a flower is tiny and the petals stretch much farther. Which size filter should a camera use?',
    steps: [
      situation(
        'Look at the center and the whole bloom',
        'A small window can capture the center. A wider window can see several petals at once. Inception keeps both views.',
        flower,
        'Garden photo',
        'Two scales',
        (g, p, w) => {
          photo(g, p, w, flower)
          frame(g, move(p, 0, 16), w * 0.24)
          frame(g, move(p, 0, 17), w * 0.84, blue)
        },
      ),
      {
        tab: 'Branches',
        title: 'Give the same input four paths',
        note: 'GoogLeNet runs three filter sizes and a max pool in parallel. Each path keeps the same grid size so their results line up. The colored windows show each operation’s reach.',
        view: topView,
        draw(g) {
          ;['1 × 1', '3 × 3', '5 × 5', '3 × 3 max'].forEach((name, i) => {
            const p = base((i - 1.5) * 207),
              c = [orange, blue, teal, violet][i]
            photo(g, p, 163, flower, 9)
            frame(g, move(p, 0, 17), ([1, 3, 5, 3][i] * 163) / 9, c)
            arc(g, [0, 85, -149], move(p, 0, 18), 30, 0, c)
            below(g, p[0], name, 184)
          })
          label(g, [0, 142, -149], 'Same input')
        },
      },
      {
        tab: 'Narrow',
        title: 'Give the wide filter fewer maps to read',
        control: ['Maps after the 1 × 1 filter', 1, 8, 1, 3],
        note: (x) =>
          'At each spot, the small filter mixes eight numbers into ' +
          x +
          '. A single 5 × 5 output then uses ' +
          x * 25 +
          ' weights instead of 200. The mixing step itself adds ' +
          8 * x +
          '.',
        draw(g, x) {
          maps(g, [-266, 0, 0], 8, 142)
          maps(g, [0, 0, 0], x, 142, [teal])
          maps(g, [269, 0, 0], 1, 142, [orange])
          for (const s of [-1, 1])
            track(
              g,
              [
                [s * 133 - 55, 0, 0],
                [s * 133 + 55, 0, 0],
              ],
              blue,
              5,
            )
          below(g, -266, '8 input maps')
          below(g, 0, '1 × 1 → ' + x)
          below(g, 269, '5 × 5 → 1')
        },
      },
      {
        tab: 'Join',
        title: 'Stack the results without adding them',
        note: 'Each branch contributes its own maps. In this small example the next layer receives all ten. It can still tell which patterns came from which branch.',
        draw(g) {
          let index = 0
          ;[2, 3, 1, 4].forEach((count, i) => {
            const c = [blue, teal, orange, violet][i]
            const p: Vec = [-237, (1.5 - i) * 86, 0]
            maps(g, p, count, 79, [c], 11)
            label(g, move(p, -107), String(count), 40)
            for (let j = 0; j < count; j++) {
              const q: Vec = [221, (4.5 - index++) * 21, 0]
              track(g, [move(p, 40, (j - (count - 1) / 2) * 11), move(q, -71)], c, 4, 0.13 * j)
              maps(g, q, 1, 142, [c])
            }
          })
          label(g, [221, -156, 0], '10 separate maps')
        },
      },
      architecture(
        'Follow the prediction path in GoogLeNet',
        'Early filters and pooling feed nine Inception modules. Each has four branches, with 1 × 1 mixing before wider filters and after pooling. A final average feeds a classifier. Training-only side classifiers are omitted.',
        [
          ['Photo', 1],
          ['Filters', 3, 'plain', '+ pooling'],
          ['2 modules', 2, 'fork', '28 × 28'],
          ['Pool', 1, 'pool'],
          ['5 modules', 5, 'fork', '14 × 14'],
          ['Pool', 1, 'pool'],
          ['2 modules', 2, 'fork', '7 × 7'],
          ['Classifier', 1, 'head', 'Average'],
        ],
      ),
    ],
    recall: [
      [
        'Why shrink the number of maps before the 5 × 5 filter?',
        'It reads fewer values per location',
        'It turns 5 × 5 into 3 × 3',
        'The window stays wide. A smaller stack reduces its cost.',
      ],
      [
        'Why do the four branches keep matching grid sizes?',
        'Their pixels must line up for stacking',
        'They must use identical weights',
        'Each grid location gets a longer list of features from the four paths.',
      ],
    ],
  },
  resnet: {
    intro:
      'Your nature camera has already traced most of a butterfly’s outline. Could another layer sharpen a faint edge without having to redraw the whole wing?',
    steps: [
      {
        tab: 'Situation',
        title: 'Improve an edge the camera already found',
        note: 'The blue peaks show changes in brightness across the wing. Imagine one of these clues already has strength 0.8. Can we learn just the missing 0.2?',
        height: 402,
        render: monarchEdges,
      },
      {
        tab: 'Shortcut',
        title: 'What survives if we remove the correction?',
        control: ['Correction path (%)', 0, 100, 10, 100],
        note: (x) =>
          'The upper shortcut carries 0.8 unchanged. The other path adds ' +
          n(x * 0.002) +
          ', giving ' +
          n(0.8 + x * 0.002) +
          '. Set the path to zero to remove that branch. The input still reaches the sum.',
        draw: (g, x) => visionScenes.resnet(g, x / 100, x * 0.002, 0.8 + x * 0.002),
      },
      {
        tab: 'Add',
        title: 'Try a weaker or stronger correction',
        control: ['Correction', -0.5, 0.5, 0.1, 0.2],
        note: (x) =>
          'The shortcut contributes 0.8. ' +
          (Math.abs(x) < 0.001
            ? 'With a silent branch, all 0.8 survives this addition. This alone cannot guarantee the final prediction.'
            : 'Adding ' +
              n(x) +
              ' gives ' +
              n(0.8 + x) +
              '. A branch can reduce an overconfident feature too.'),
        draw(g, x) {
          const a: Vec = [-219, -100, 0],
            b: Vec = [219, -100, 0]
          for (const p of [a, b]) {
            deck(g, p, 133, 133)
            g.box(move(p, 0, 80), [115, 160, 115], blue, p === a ? 1 : 0.14)
          }
          const y = 0.8 + x
          g.box(move(b, 0, Math.min(0.8, y) * 100), [115, Math.min(0.8, y) * 200, 115], blue)
          if (Math.abs(x) > 0.001)
            g.box(move(b, 0, 160 + x * 100), [115, Math.abs(x) * 200, 115], orange, x < 0 ? 0.25 : 1)
          outline(g, move(b, 0, 160), 118, 118, orange, 4)
          arc(g, move(a, 58, 160), move(b, -58, 200 * y), 32, 0, teal, 5)
          label(g, [-219, -160, 0], 'Original 0.8')
          label(g, [219, -160, 0], 'Result ' + n(y))
          label(g, [0, 0, 0], (x > 0 ? '+' : '') + n(x))
        },
      },
      architecture(
        'Trace a ResNet-18 prediction',
        'The first convolution and max pool lead to four stages. Each has two blocks with two 3 × 3 filters each. A shortcut bypasses each block, shown once per stage. At size changes a 1 × 1 projection aligns the paths.',
        [
          ['Image', 1],
          ['7 × 7', 1, 'pool', 'Max pool'],
          ['2 blocks', 2, 'skip', '64 maps'],
          ['2 blocks', 2, 'skip', '128 maps'],
          ['2 blocks', 2, 'skip', '256 maps'],
          ['2 blocks', 2, 'skip', '512 maps'],
          ['Average', 1, 'pool'],
          ['Scores', 1, 'head'],
        ],
      ),
    ],
    recall: [
      [
        'What reaches the sum if a matching branch outputs zero?',
        'The original signal',
        'Nothing',
        'The shortcut still supplies the input. Later layers can still change the prediction.',
      ],
      [
        'Why might a shortcut need a filter?',
        'To match a new shape before adding',
        'To erase the old features',
        'The shortcut and correction must have matching locations and channels to add.',
      ],
    ],
  },
  densenet: {
    intro:
      'A shop camera needs both the outline of a T-shirt and its stripes. Can it keep early clues available as it learns more complex patterns?',
    steps: [
      situation(
        'Keep both the outline and the stripes',
        'The outside edge suggests a shirt. The inner lines suggest a pattern. A later layer might need either clue separately.',
        shirt,
        'Striped shirt',
        'Boundary clues',
        (g, p, w) => relief(g, p, w, shirt),
      ),
      {
        tab: 'Reuse',
        title: 'Give every later layer the earlier maps',
        note: 'A map stores one kind of response across the picture. Follow the blue map. Each new layer reads it alongside every newer map in this block.',
        draw(g) {
          for (let i = 0; i < 4; i++) {
            const p: Vec = [(i - 1.5) * 211, 0, 0]
            for (let j = 0; j <= i; j++) {
              const q = move(p, 0, 47 * j - 72),
                c = [blue, teal, orange, violet][j]
              maps(g, q, 1, 104, [c])
              if (i < 3) {
                track(g, [move(q, 52), move(q, 159)], c, 4, j * 0.16)
                track(g, [move(q, 52), move(p, 159, 47 * (i + 1) - 72)], c, 2, j * 0.16)
              }
            }
            label(g, move(p, 0, -155), i === 0 ? 'One map' : i + 1 + ' maps', 185)
          }
        },
      },
      {
        tab: 'Growth',
        title: 'Count only the new maps',
        control: ['Layers in the block', 1, 5, 1, 3],
        note: (x) =>
          'Starting with four maps, each layer adds two. After ' +
          x +
          (x === 1 ? ' layer' : ' layers') +
          ' you have ' +
          (4 + 2 * x) +
          ' maps. This number added per layer is called the growth rate.',
        draw: (g, x) => visionScenes.densenet(g, x, 4 + 2 * (x - 1), 4 + 2 * x),
      },
      {
        tab: 'Transition',
        title: 'Make room for the next block',
        note: 'A 1 × 1 filter blends maps to reduce their count. Average pooling then halves the grid width and height. This transition keeps the growing stack manageable.',
        draw(g) {
          maps(g, [-258, 0, 0], 8, 156)
          maps(g, [0, 0, 0], 4, 156)
          maps(g, [262, 0, 0], 4, 78)
          track(
            g,
            [
              [-177, 0, 0],
              [-80, 0, 0],
            ],
            teal,
            5,
          )
          track(
            g,
            [
              [80, 0, 0],
              [220, 0, 0],
            ],
            teal,
            5,
          )
          below(g, -258, '8 maps')
          below(g, 0, '4 mixtures')
          below(g, 262, '4 smaller maps')
        },
      },
      architecture(
        'DenseNet-121 grows in four blocks',
        'Each layer mixes with 1 × 1 filters, then adds 32 maps with 3 × 3 filters. Three transitions compress and pool the stack between blocks. A final average feeds the classifier. Each growing bundle depicts one block.',
        [
          ['Filters', 1, 'plain', '+ pool'],
          ['6 layers', 6, 'dense'],
          ['Shrink', 1, 'pool'],
          ['12 layers', 12, 'dense'],
          ['Shrink', 1, 'pool'],
          ['24 layers', 24, 'dense'],
          ['Shrink', 1, 'pool'],
          ['16 layers', 16, 'dense'],
          ['Scores', 1, 'head', 'Average'],
        ],
      ),
    ],
    recall: [
      [
        'How does a later layer get an early feature inside a dense block?',
        'As its own map',
        'Only as part of a sum',
        'The block stacks earlier outputs, keeping them separately addressable.',
      ],
      [
        'A block starts with 6 maps and adds 2 in each of 4 layers. How many leave it?',
        '14',
        '12',
        'The four layers add eight maps to the original six.',
      ],
    ],
  },
}
