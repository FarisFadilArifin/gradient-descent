import {
  type Guide,
  type World,
  type Vec,
  blue,
  teal,
  navy,
  ice,
  cyan,
  white,
  orange,
  gold,
  tag,
  move,
  deck,
  tile,
  send,
  track,
  arc,
  dial,
  n,
  tau,
} from './walkNeuralKit'
import { path, gradient, loss, type Setting } from './ravine'

import { mountain } from './mountain'

const [x0, y0] = path[0],
  [dx, dy] = gradient(x0, y0)
const step = (rate: number): Setting => [x0 - rate * dx, y0 - rate * dy]
function routeFor(rate: number, k: number) {
  if (rate === 0.22) return path.slice(0, k + 1)
  const points: Setting[] = [path[0]]
  for (let i = 0; i < k; i++) {
    const [x, y] = points[i]
    const [gx, gy] = gradient(x, y)
    points.push([x - rate * gx, y - rate * gy])
  }
  return points
}
const descent: Guide = {
  intro:
    'A camera struggles to focus in dim light. Its model has two settings to learn. How can it lower the blur score without trying every pair?',
  steps: [
    {
      tab: 'Situation',
      title: 'Two settings give one error score',
      note: 'Each spot represents two settings, the model’s weights. Height shows the blur score, called loss. Follow the orange marker from 6.732 toward sharper focus in the valley.',
      render: (view) => mountain(view, 0),
    },
    {
      tab: 'Slope',
      title: 'Which way is downhill?',
      note: 'Imagine nudging each weight separately. Together the two slopes form the gradient, which points straight uphill. Stepping the other way with a learning rate of 0.22 cuts the loss from 6.732 to 1.253.',
      render: (view) => mountain(view, 1),
    },
    {
      tab: 'Step size',
      title: 'How far should we move?',
      control: ['Learning rate', 0.02, 0.5, 0.02, 0.22],
      note: (r) =>
        'Subtract ' +
        n(r) +
        ' times each slope from its weight. That gives a loss of ' +
        loss(...step(r)).toFixed(3) +
        '. ' +
        (r === 0.22
          ? 'Raise the learning rate to 0.5. Does the longer step land lower?'
          : 'Compare with a rate of 0.22, which lands at 1.253. Lower means sharper focus.'),
      render: (view, r) => mountain(view, 1, undefined, [path[0], step(r)]),
    },
    {
      tab: 'Result',
      title: 'Measure again where you land',
      control: ['Updates', 1, 65, 1, 25],
      note: (k, v) => {
        const route = routeFor(v[2], k)
        const before = loss(...route[k - 1])
        const after = loss(...route[k])
        // Near the bottom, distinct losses can round to the same label on the plot.
        const digits = before.toFixed(3) === after.toFixed(3) ? 5 : 3
        return (
          'At a rate of ' +
          n(v[2]) +
          ', step ' +
          k +
          ' takes the loss from ' +
          before.toFixed(digits) +
          ' to ' +
          after.toFixed(digits) +
          '. ' +
          (after > before
            ? 'This step overshot. Go back to Step size and try a smaller rate.'
            : 'Each new step uses the slope where the last one landed. That lets the path turn with the valley.')
        )
      },
      render: (view, x, v) => mountain(view, 0, undefined, routeFor(v[2], x)),
    },
  ],
  recall: [
    [
      'What do the two ground directions represent?',
      'Two model weights',
      'Time and loss',
      'Changing either weight moves you to a different location. Height tells you the loss.',
    ],
    [
      'Why calculate another gradient after a step?',
      'The slope can turn',
      'The goal has to change',
      'The objective stays fixed. The slope depends on where you are.',
    ],
  ],
}
function scooter(g: World, p: Vec, color: string) {
  for (const x of [-51, 51]) {
    const c = move(p, x, 0)
    for (let i = 0; i < 18; i++) {
      const pos = (k: number) => move(c, 25 * Math.cos((k * tau) / 18), 25 * Math.sin((k * tau) / 18))
      g.line(pos(i), pos(i + 1), navy, 7)
      if (i % 3 === 0) g.line(c, pos(i + 18 * g.phase), teal, 2)
    }
  }
  g.box(move(p, 0, 1), [102, 9, 24], color)
  g.line(move(p, 52), move(p, 35, 95), color, 7)
  g.line(move(p, 35, 95, -23), move(p, 35, 95, 23), navy, 8)
}
function slopeMeter(g: World, y: number, name: string, value: number, c: string, s: number) {
  const p: Vec = [-20, y, 0]
  tag(g, -291, y, name, 190)
  g.line(move(p, -178), move(p, 178), ice, 6)
  g.line(move(p, 0, -20), move(p, 0, 20), navy, 3)
  if (Math.abs(value) > 0.00001) send(g, p, move(p, value * s), c, 7)
  tag(g, 290, y, String(+value.toFixed(3)), 176)
}
const momentum: Guide = {
  intro:
    'A scooter rental app keeps overestimating demand. After two busy training batches suggest lowering a weight, one batch says to raise it. Should the app turn around?',
  steps: [
    {
      tab: 'Situation',
      title: 'Three batches disagree',
      note: 'Each set of rides gives a slope. A positive slope suggests decreasing the weight. A negative slope suggests increasing it.',
      draw(g) {
        for (let i = 0; i < 3; i++) {
          const x = 245 * (i - 1)
          deck(g, [x, -60, 0], 183, 128)
          scooter(g, [x, -29, 0], i === 2 ? orange : blue)
          tag(g, x, -115, ['Slope +4', 'Slope +4', 'Slope −1'][i])
          const k = i === 2 ? 1 : -1
          send(g, [x - 53 * k, 119, 0], [x + 53 * k, 119, 0], i === 2 ? orange : blue)
        }
      },
    },
    {
      tab: 'Memory',
      title: 'Save part of each slope',
      note: 'Start from zero. Keep 90% of the previous average and 10% of each new slope. The first +4 contributes 0.4. The second adds another 0.4 after the first fades to 0.36.',
      draw(g) {
        slopeMeter(g, 100, 'First batch', 0.4, blue, 180)
        slopeMeter(g, 0, 'Still left', 0.36, teal, 180)
        slopeMeter(g, -100, 'After two', 0.76, blue, 180)
      },
    },
    {
      tab: 'Reversal',
      title: 'How strong is the latest signal?',
      control: ['Third slope', -10, 0, 0.5, -1],
      note: (x) =>
        'The last batch adds ' +
        n(0.1 * x) +
        ' to 0.684. The average is ' +
        (0.684 + 0.1 * x).toFixed(3) +
        '. ' +
        (x < -6.84 ? 'That reverses the direction.' : 'The old signal still wins.'),
      draw(g, x) {
        slopeMeter(g, 100, 'Old × 0.9', 0.684, blue, 172)
        slopeMeter(g, 0, 'New × 0.1', x * 0.1, orange, 172)
        slopeMeter(g, -100, 'Average', 0.684 + 0.1 * x, teal, 172)
      },
    },
    {
      tab: 'Result',
      title: 'Compare the next moves',
      note: (_, v) =>
        'The upper scooter follows only the latest slope. The lower one follows the average. ' +
        (v[2] === 0
          ? 'Even a zero slope leaves some momentum.'
          : v[2] > -6.84
            ? 'Memory dampens the reversal.'
            : 'Both turn right, but momentum takes a smaller step.'),
      draw(g, _, v) {
        for (let i = 0; i < 2; i++) {
          const y = 70 - 192 * i
          const val = i ? 0.684 + 0.1 * v[2] : v[2],
            d = -val * 22
          g.line([-175, y - 25, 0], [349, y - 25, 0], ice, 6)
          g.line([0, y - 33, 0], [0, y + 22, 0], teal, 4)
          if (d) g.arrow([0, y - 34, 0], [d, y - 34, 0], i ? blue : orange, 6)
          scooter(g, [g.phase * d, y, 0], i ? blue : orange)
          tag(g, -284, y + 18, i ? 'Momentum' : 'Latest only', 200)
        }
      },
    },
  ],
  recall: [
    [
      'Which slope gets a 10% share?',
      'The new slope',
      'The entire history',
      'Earlier contributions have already been blended. Their average gets 90%.',
    ],
    [
      'Can momentum keep moving on a zero slope?',
      'Yes',
      'No',
      'The previous average still contributes to the next update.',
    ],
  ],
}
function trays(g: World, count: number, previous: number) {
  const c: Vec = [-103, 0, 0]
  deck(g, c, 500, 243)
  for (let i = 0; i < 50; i++) {
    const p = move(c, ((i % 10) - 4.5) * 49, 9, (Math.floor(i / 10) - 2) * 47)
    if (i < count) {
      g.box(p, [43, 13, 38], i < previous ? gold : teal)
      g.box(move(p, 0, 10), [33, 10, 31], i < previous ? orange : cyan)
      for (let k = -1; k <= 1; k++)
        g.line(move(p, -8 + 7 * k, 16, -6), move(p, -5 + 7 * k, 16, 6), white, 2)
    } else g.box(p, [39, 3, 31], white)
  }
  tag(g, -103, -70, n(count) + ' prepared', 222, 154)
  const pos: Vec = [298, 0, 0]
  tile(g, pos, 'Need 50', navy, 164)
  arc(g, move(pos, -85), [155, 20, 0], 65, 0, teal)
  tag(g, 295, -84, 'Gap ' + n(50 - count))
}
function correction(g: World, amount: number, rate: number, start: number) {
  const a: Vec = [-314, 20, 0],
    b: Vec = [-62, 100, -43],
    c: Vec = [-62, -79, 44]
  tile(g, a, 'Rush hour?', blue, 190)
  tile(g, b, 'Yes · +' + amount, teal, 168)
  tile(g, c, 'Other hours', ice, 168)
  send(g, move(a, 99), move(b, -90), teal, 7)
  g.line(move(a, 99), move(c, -90), ice, 4)
  send(g, move(b, 91), [191, 26, 0], teal, 3 + rate * 8)
  tile(g, [287, 13, 0], '+' + n(amount * rate), orange, 152)
  tag(g, 274, -100, n(start) + ' → ' + n(start + amount * rate))
}
const boosting: Guide = {
  intro:
    'Your bakery planned for 30 orders and got 50. Instead of starting over, can the next tree learn what the forecast missed?',
  steps: [
    {
      tab: 'Situation',
      title: 'Count the empty places',
      note: 'Each space stands for an order. The residual is the actual count minus the forecast. Here the model is short by 20.',
      view: [0.12, 0.85],
      draw: (g) => trays(g, 30, 30),
    },
    {
      tab: 'Correction',
      title: 'A tree predicts the leftover error',
      note: 'A tree groups similar hours. Its rush-hour leaf suggests adding 16, the typical gap in that group. A learning rate of 0.5 takes half that advice.',
      draw: (g) => correction(g, 16, 0.5, 30),
    },
    {
      tab: 'Next tree',
      title: 'Count again before fitting another tree',
      note: 'After adding eight teal orders, we still need 12. With squared loss the next tree learns from these fresh residuals across all training hours.',
      view: [0.12, 0.85],
      draw: (g) => trays(g, 38, 30),
    },
    {
      tab: 'Result',
      title: 'Watch the gap shrink over three trees',
      control: ['Trees included', 0, 3, 1, 3],
      note: (k) =>
        'At half steps the three trees add 8, 5 and 3. After ' +
        k +
        (k === 1 ? ' tree the bakery expects ' : ' trees the bakery expects ') +
        [30, 38, 43, 46][k] +
        ' orders. Check the new forecast on other days too.',
      view: [0.12, 0.85],
      draw: (g, k) => trays(g, [30, 38, 43, 46][k], 30),
    },
  ],
  recall: [
    [
      'After the first correction, which gap matters?',
      '12',
      '20',
      'The forecast moved from 30 to 38. There are 12 orders left to explain.',
    ],
    [
      'What does each new tree see with squared loss?',
      'Current residuals',
      'Just the first forecast',
      'Every example gets a new target based on the ensemble so far.',
    ],
  ],
}
function apartment(g: World, x: number, park: boolean) {
  const p: Vec = [x, -87, 0]
  deck(g, p, 242, 147)
  g.box(move(p, -32, 76), [132, 151, 105], blue)
  g.box(move(p, -32, 155), [146, 12, 115], navy)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      g.box(move(p, -32 + 38 * (i - 1), 31 + 46 * j, 54), [26, 28, 4], i === 1 && j === 0 ? gold : ice)
  if (park) {
    g.box(move(p, 80, 38), [11, 74, 10], orange)
    g.ball(move(p, 80, 80), 39, teal)
  }
}
function penalty(g: World, w: number, area: boolean, x: number) {
  const size = w * 52,
    rows = Math.ceil(w * 2)
  const c: Vec = [x, -10, 0]
  deck(g, c, 224, 224)
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < (area ? rows : 1); j++) {
      g.box(move(c, -104 + 13 + 26 * i, 9, 91 - j * 26), [25, 17, 25], area ? teal : blue)
    }
  const p = move(c, -104, 25, 108)
  send(g, p, move(p, size), area ? teal : blue)
  tag(g, x, -104, (area ? 'L2 · ' : 'L1 · ') + n(area ? w * w : w), 183, 117)
}
const regularization: Guide = {
  intro:
    'Two similar apartments differ in rent. One has a park nearby. The model may give that clue too much credit after seeing just a few listings.',
  steps: [
    {
      tab: 'Situation',
      title: 'How much should one feature matter?',
      note: 'A weight sets how strongly the park affects estimated rent. A large weight can fit a few examples beautifully and still give poor estimates elsewhere.',
      draw(g) {
        apartment(g, -211, false)
        apartment(g, 211, true)
        arc(g, [-106, 32, 0], [89, 32, 0], 66)
        tag(g, -211, -147, 'No park')
        tag(g, 211, -147, 'Near park')
      },
    },
    {
      tab: 'Length',
      title: 'Put a price on the weight',
      control: ['Weight magnitude', 0.5, 4, 0.5, 3],
      note: (x) =>
        'L1 charges by length. A weight of either sign with magnitude ' +
        x +
        ' costs ' +
        x +
        ' before applying a penalty strength. Each blue tile covers half a unit.',
      view: [0.14, 0.76],
      draw(g, x) {
        apartment(g, -213, true)
        penalty(g, x, false, 203)
        tag(g, -213, -143, 'Park feature')
      },
    },
    {
      tab: 'Area',
      title: 'Compare length with area',
      note: (_, v) =>
        'L2 squares the weight. At ' +
        v[1] +
        ' the square covers ' +
        n(v[1] ** 2) +
        ' units of area. Each tiny square has area 0.25.',
      view: [0.12, 0.82],
      draw(g, _, v) {
        penalty(g, v[1], false, -187)
        penalty(g, v[1], true, 187)
      },
    },
    {
      tab: 'Result',
      title: 'Cut the park weight in half',
      note: (_, v) =>
        'The L1 cost falls to ' +
        n(v[1] / 2) +
        '. L2 falls to ' +
        v[1] ** 2 / 4 +
        ', a quarter of its old value. Training balances this cost against errors in the rent estimates.',
      view: [0.12, 0.77],
      draw(g, _, v) {
        for (let k = 0; k < 2; k++) {
          const p: Vec = [k ? 191 : -191, 0, 0],
            w = 50 * v[1]
          deck(g, p, 220, 220)
          for (let i = 0; i < 2; i++)
            for (let j = 0; j < (k ? 2 : 1); j++) {
              const c = move(p, ((i - 0.5) * w) / 2, 12, k ? ((0.5 - j) * w) / 2 : 0)
              g.box(c, [w / 2, 23, k ? w / 2 : 21], i || j ? ice : k ? teal : blue)
            }
          send(g, move(p, -w / 2, 32, k ? w / 2 + 7 : 27), move(p, 0, 32, k ? w / 2 + 7 : 27))
          tag(g, p[0], -101, k ? '¼ of L2' : '½ of L1', 220, 113)
        }
      },
    },
  ],
  recall: [
    [
      'Which cost shrinks faster when you halve the weight?',
      'L2',
      'L1',
      'Squaring the factor of one half leaves one quarter.',
    ],
    [
      'Should we minimize the penalty alone?',
      'No, include prediction error',
      'Yes, the smallest weight wins',
      'Zero weights tell us little about rent. The fit still matters.',
    ],
  ],
}
const scores = [0.36, 0.28, 0.31, 0.24]
function trials(g: World, k: number) {
  const p: Vec = [-90, -60, 0]
  const best = scores.indexOf(Math.min(...scores.slice(0, k)))
  for (let j = 0; j < 4; j++) {
    const c = move(p, 300 * ((j % 2) - 0.5), 0, 230 * (Math.floor(j / 2) - 0.5))
    deck(g, c, 240, 178)
    const h = j < k ? 330 * scores[j] : 6
    g.box(move(c, 0, h / 2), [197, h, 119], j >= k ? ice : j === best ? teal : blue)
    g.label(
      move(c, 0, h + 26),
      String.fromCharCode(65 + j) + ' · ' + (j < k ? scores[j] : '?'),
      g.ink,
      24,
      160,
    )
    if (j === best) {
      const r = move(c, 0, h + 5)
      track(
        g,
        [
          move(r, -95, 0, -59),
          move(r, 95, 0, -59),
          move(r, 95, 0, 59),
          move(r, -95, 0, 59),
          move(r, -95, 0, -59),
        ],
        gold,
        5,
      )
    }
  }
  tag(g, -240, -100, 'Rate .001', 170, 220)
  tag(g, 60, -100, 'Rate .01', 170, 220)
  tag(g, 253, -17, 'Depth 2', 155, -115)
  tag(g, 253, -17, 'Depth 4', 155, 115)
}
function record(g: World, x: number, label: string, count: number, c: string) {
  for (let i = 0; i < count; i++) {
    const p: Vec = [x, i * 15 - 56, 0]
    g.box(p, [172, 13, 116], i === count - 1 ? c : ice)
    for (let j = 0; j < 4; j++)
      g.line(move(p, -64, 8, j * 22 - 33), move(p, 37 + 14 * Math.cos(j), 8, j * 22 - 33), white, 4)
  }
  tag(g, x, -123, label)
}
const search: Guide = {
  intro:
    'Your delivery team can afford four training runs to predict late orders. Which tree settings will work on orders the model has never seen?',
  steps: [
    {
      tab: 'Situation',
      title: 'Keep three sets of orders separate',
      note: 'Train on blue orders. Compare settings on the same teal validation orders. Leave the orange test orders sealed until you have picked a winner.',
      draw(g) {
        record(g, -256, 'Train', 10, blue)
        record(g, 0, 'Validate', 5, teal)
        record(g, 256, 'Test', 4, orange)
        arc(g, [-169, 48, 0], [-93, 0, 0], 68)
        g.box([256, 5, 0], [29, 16, 120], gold)
      },
    },
    {
      tab: 'Settings',
      title: 'Choose the knobs before training',
      note: 'Tree depth limits the number of questions along a path. The learning rate limits each tree’s contribution. Try two choices for each. That makes four pairs.',
      draw(g) {
        dial(g, -236, 0.13)
        dial(g, 236, 0.8, teal)
        tag(g, -236, -108, 'Rate .001 or .01')
        tag(g, 236, -108, 'Depth 2 or 4')
        tile(g, [0, 0, 0], '2 × 2', orange, 113)
        arc(g, [-145, 5, 0], [-63, 6, 0], 47)
        arc(g, [142, 5, 0], [65, 6, 0], 47, 0, teal)
      },
      view: [0.12, 0.67],
    },
    {
      tab: 'Compare',
      title: 'Look for the lowest validation loss',
      control: ['Runs completed', 1, 4, 1, 3],
      view: [0.06, 0.66],
      note: (x) =>
        'These scores are illustrative. The smallest loss so far is ' +
        Math.min(...scores.slice(0, x)) +
        '. The gold outline follows the current winner. Trying a second depth reuses the same two rates.',
      draw: trials,
    },
    {
      tab: 'Result',
      title: 'Freeze the best pair and test once',
      note: 'After all four runs, D wins at 0.24. The test orders give a separate estimate. If we use that result to choose another model, we need fresh orders to judge it.',
      draw(g) {
        dial(g, -297, 0.8)
        dial(g, -93, 0.78, teal)
        tag(g, -297, -105, 'Rate .01', 145)
        tag(g, -93, -105, 'Depth 4', 145)
        record(g, 268, 'Test orders', 7, orange)
        send(g, [0, 0, 0], [163, 0, 0], orange)
      },
      view: [0.08, 0.62],
    },
  ],
  recall: [
    ['Four runs covered how many different rates?', 'Two', 'Four', 'Each rate appears once per depth.'],
    [
      'Which orders decide the winning settings?',
      'Validation orders',
      'Final test orders',
      'Use the untouched test set to estimate performance after selection.',
    ],
  ],
}
export const trainingWalks: Record<string, Guide> = {
  'gradient-descent': descent,
  'gradient-boosting': boosting,
  optimizers: momentum,
  regularization,
  'hyperparameter-search': search,
}
