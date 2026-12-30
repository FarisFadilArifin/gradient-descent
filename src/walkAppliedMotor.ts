import type { Guide } from './guideSpec'
import { densityRidge, motorDistance } from './modelScenes'
import {
  type World,
  type Vec,
  blue,
  teal,
  orange,
  gold,
  navy,
  ice,
  white,
  move,
  track,
  cylinder,
  deck,
  tau,
  n,
} from './modelSceneKit'
function machine(g: World, x: number, shake: number) {
  const base: Vec = [x, -63, 0]
  deck(g, base, 230, 165)
  const center = move(base, Math.sin(g.phase * tau * 5) * (5 + shake * 3), 12)
  for (const side of [-1, 1]) g.box(move(base, side * 64, 8), [39, 16, 91], navy)
  g.box(move(center, 0, 55), [148, 91, 110], blue)
  for (let i = -3; i <= 3; i++) g.box(move(center, i * 22, 56), [9, 105, 123], ice)
  g.box(move(center, 95, 51), [53, 36, 36], navy)
  const a = tau * g.phase * 3
  g.ball(move(center, 122, 51 + 17 * Math.cos(a), 17 * Math.sin(a)), 11, teal)
  for (let i = 0; i < 4; i++) {
    const t = (g.phase + i / 4) % 1
    g.ball(
      move(center, 32 * Math.sin(t * 4), 116 + 62 * t, -25 + 32 * t),
      10 * (1 - 0.55 * t),
      orange,
      1 - t * 0.75,
    )
  }
}
function gauges(g: World, v: number) {
  for (const i of [-1, 1]) {
    const reading = i === -1 ? 1 : v
    const p: Vec = [i * 198, 0, 0]
    deck(g, move(p, 0, -78), 285, 126)
    const pt = (value: number, r: number) =>
      move(p, r * Math.sin((value * Math.PI) / 5), r * Math.cos((value * Math.PI) / 5) - 26)
    for (let k = -12; k < 12; k++)
      g.line(pt(k / 5, 122), pt((k + 1) / 5, 122), Math.abs(k + 0.5) > 9 ? orange : teal, 11)
    track(g, [pt(0, 0), pt(reading, 114)], blue, 7)
    g.ball(pt(0, 0), 14, navy)
    g.label(move(p, 0, -55), (reading > 0 ? '+' : '') + n(reading), g.ink, 24)
    g.label(move(p, 0, -144), i < 0 ? 'Heat' : 'Vibration', g.ink, 23)
  }
}
const top: [number, number] = [0.04, 1.04]
const across = Math.SQRT2
const distance = (r: number) => across / Math.sqrt(1 - r)
function cloud(g: World, x: number, v: number, r: number, axes = false, size = 334) {
  const p: Vec = [x, -4, 0]
  deck(g, p, size, size)
  const unit = size / 5.4
  const pos = (a: number, b: number) => move(p, unit * a, 9, -unit * b)
  for (let k = -2; k <= 2; k++) {
    g.line(pos(k, -2.5), pos(k, 2.5), white, k === 0 ? 4 : 1.4)
    g.line(pos(-2.5, k), pos(2.5, k), white, k === 0 ? 4 : 1.4)
  }
  const along = Math.sqrt(1 + r),
    wide = Math.sqrt(1 - r)
  const point = (u: number, d: number) =>
    pos((u * along + d * wide) / across, (u * along - d * wide) / across)
  for (let j = 0; j < 63; j++) {
    const theta = j * 2.4,
      rad = 2.15 * Math.sqrt(j / 63)
    g.ball(point(rad * Math.cos(theta), rad * Math.sin(theta)), 4.6, teal, 0.8)
  }
  for (let j = 0; j < 48; j++) {
    const at = (k: number) => point(2 * Math.cos((k * tau) / 48), 2 * Math.sin((k * tau) / 48))
    g.line(at(j), at(j + 1), teal, 2)
  }
  if (axes) {
    g.line(pos(-2.1, -2.1), pos(2.1, 2.1), blue, 4)
    g.line(pos(-1.55, 1.55), pos(1.55, -1.55), orange, 4)
  }
  const m = pos(1, v)
  track(g, [pos(0, 0), m], navy, 5)
  g.ball(m, 11, orange, 1, 15)
  g.label(move(m, 42, 7, 10), '(1, ' + n(v) + ')', g.ink, 21, 83)
}
function sensorMap(g: World, v: number) {
  cloud(g, -133, v, 0.9, false, 391)
  g.label([-133, -6, 228], 'Heat →', g.ink, 22)
  g.label([-344, 0, -166], 'Vibration ↑', g.ink, 20, 127)
  g.label([235, 0, -100], 'Healthy pairs', g.ink, 24)
  g.ball([235, 0, -50], 15, teal)
  g.label([235, 0, 32], 'Current pair', g.ink, 24)
  g.ball([235, 0, 86], 15, orange)
}
function ruler(g: World, r: number) {
  const per = Math.sqrt(1 - r)
  const max = 3.3
  for (const i of [0, 1]) {
    const p: Vec = [-270, 62 - 129 * i, 0]
    const scale = i ? per : 1
    for (let j = 0; j * scale <= max; j++) {
      const q = move(p, j * scale * 180)
      g.line(move(q, 0, -11), move(q, 0, 10), navy, 3)
    }
    g.line(p, move(p, max * 180), ice, 5)
    const end = move(p, across * 180)
    track(g, [p, end], i ? orange : blue, 8)
    g.ball(end, 10, i ? orange : blue)
    g.label(move(p, 129, 48), i ? 'Typical spreads' : 'Ordinary units', g.ink, 23)
    g.label(move(end, 79, 34), n(across / scale), g.ink, 25)
  }
}
const costs = [
  [12, 1],
  [4, 2],
  [0, 4],
]
const modes = ['Sensitive', 'Medium', 'Strict']
const bill = (k: number, price: number) => costs[k][0] * 5 + costs[k][1] * price
function queue(g: World, k: number) {
  const [f, m] = costs[k]
  for (const side of [-1, 1]) {
    const p: Vec = [side * 201, -37, 0]
    const count = side < 0 ? f : m
    deck(g, p, 284, 217)
    const slots = side < 0 ? 12 : 4
    for (let i = 0; i < slots; i++) {
      const c = move(p, ((i % 4) - 1.5) * 64, 0, side < 0 ? (Math.floor(i / 4) - 1) * 65 : 0)
      cylinder(g, c, 21, i < count ? 37 : 5, i < count ? (side < 0 ? gold : orange) : ice)
      if (i < count)
        g.ball(move(c, 0, 53 + 6 * Math.sin(g.phase * tau + i)), 10, side < 0 ? navy : orange)
    }
    g.label(
      move(p, 0, 169),
      count + ' ' + (side < 0 ? 'false alarms' : count === 1 ? 'miss' : 'misses'),
      g.ink,
      24,
    )
    g.label(move(p, 0, -108), side < 0 ? '$5 each' : '$30 each', g.ink, 22)
  }
}
function bills(g: World, price: number, chosen: number) {
  const totals = costs.map((_, i) => bill(i, price))
  for (const [i, total] of totals.entries()) {
    const p: Vec = [(i - 1) * 250, -99, 0]
    deck(g, p, 158, 121)
    for (let j = 0; j < costs[i][0]; j++) g.box(move(p, 0, 3 + j * 4), [94, 4, 79], gold)
    for (let j = 0; j < costs[i][1]; j++)
      g.box(move(p, 0, costs[i][0] * 4 + price * 0.8 * (j + 0.5)), [94, price * 0.8, 79], orange)
    if (total === Math.min(...totals)) {
      const h = total * 0.8
      const t = move(p, 0, h + 24 + 7 * Math.sin(tau * g.phase))
      g.arrow(move(t, 0, 31), t, teal, 7)
    }
    g.label(move(p, 0, 265), '$' + total, g.ink, 26)
    g.label(move(p, 0, -81), modes[i] + (i === chosen ? ' · tried' : ''), g.ink, 22, 213)
  }
}
export const motorWalks: Record<string, Guide> = {
  'anomaly-detection': {
    intro:
      'A factory motor is running a little warm. Oddly, it is also shaking less. Neither sensor triggers an alarm. Would you investigate?',
    steps: [
      {
        tab: 'Situation',
        title: 'Listen to the two sensors together',
        note: 'When this motor works harder it normally gets hotter and shakes more. Collect both readings at the same moment during healthy runs.',
        draw(g) {
          machine(g, -193, -1)
          machine(g, 193, 1)
          g.label([-193, -135, 0], 'Light load', g.ink, 24)
          g.label([193, -135, 0], 'Heavy load', g.ink, 24)
        },
      },
      {
        tab: 'Sensors',
        title: 'Each needle can look ordinary',
        control: ['Vibration in standard deviations', -1.5, 1.5, 0.25, -1],
        note: (x) =>
          'Zero means average. One unit is a typical spread called a standard deviation. Heat is +1 and vibration is ' +
          n(x) +
          '. Both needles stay inside the green range.',
        draw(g, x) {
          gauges(g, x)
        },
      },
      {
        tab: 'Pairs',
        title: 'Plot one point for each minute',
        note: (_, v) =>
          'Read heat across and vibration upward. The healthy pairs make a narrow band. ' +
          (motorDistance(0.9, v[1]) > 2
            ? 'Your orange point falls outside that band.'
            : 'Compare the orange pair with the main diagonal. Try switching the sign of vibration.'),
        view: top,
        draw(g, _, v) {
          sensorMap(g, v[1])
        },
      },
      {
        tab: 'Result',
        title: 'Where does the reading land?',
        note: (_, v) =>
          'Height shows how common a pair is for a healthy motor. With correlation 0.9, your pair (1, ' +
          n(v[1]) +
          ') is ' +
          n(motorDistance(0.9, v[1])) +
          ' standard steps from the center. ' +
          (motorDistance(0.9, v[1]) > 2
            ? 'It sits low on the ridge. Check the load and sensors before assuming damage.'
            : 'Try −1 for vibration. A warm motor that runs quietly is unusual here.'),
        view: [-0.29, 0.45],
        draw(g, _, v) {
          densityRidge(g, 0.9, v[1], false, 3, g.phase)
        },
      },
    ],
    recall: [
      [
        'Why can two normal-looking readings be suspicious?',
        'Their combination is rare',
        'They must both be extreme',
        'A joint check can detect relationships that separate limits miss.',
      ],
      [
        'Does an unusual reading prove damage?',
        'No',
        'Yes',
        'A sensor problem or a new operating condition may also explain it.',
      ],
    ],
  },
  mahalanobis: {
    intro:
      'Two motors sit equally far from average. One is warm and noisy. The other is warm and quiet. Which departure is rarer for this machine?',
    steps: [
      {
        tab: 'Situation',
        title: 'The same distance can mean different things',
        note: 'Heat and vibration are measured in standard deviations. The teal band shows healthy behavior. Compare a rise in both readings with heat rising while vibration falls.',
        view: top,
        draw(g) {
          cloud(g, -211, 1, 0.9)
          cloud(g, 211, -1, 0.9)
          g.label([-211, 0, 198], 'Both rise', g.ink, 22)
          g.label([211, 0, 198], 'They disagree', g.ink, 22)
        },
      },
      {
        tab: 'Rotate',
        title: 'Measure agreement and disagreement',
        note: 'Turn the axes to follow the band. The pair (+1, −1) has no movement along blue. Its distance on orange is (1 − (−1)) ÷ √2 ≈ 1.41.',
        view: top,
        draw(g) {
          cloud(g, -129, -1, 0.9, true, 390)
          g.label([239, 0, -85], 'Together · 0', g.ink, 25)
          g.line([151, 0, -53], [327, 0, -53], blue, 6)
          g.label([239, 0, 59], 'Across · 1.41', g.ink, 25)
          g.line([151, 0, 93], [327, 0, 93], orange, 6)
        },
      },
      {
        tab: 'Spread',
        title: 'How wide is a typical step across?',
        control: ['Healthy correlation', 0, 0.95, 0.05, 0.9],
        note: (r) =>
          'The ridge shows where healthy readings cluster. At correlation ' +
          n(r) +
          ', the spread across it is √(1 − ' +
          n(r) +
          ') ≈ ' +
          Math.sqrt(1 - r).toFixed(3) +
          '. Narrow the ridge and the same orange point is more unusual.',
        view: [-0.29, 0.45],
        draw(g, r) {
          densityRidge(g, r, -1, true, 3, g.phase)
        },
      },
      {
        tab: 'Result',
        title: 'Count how many typical steps fit',
        note: (_, v) =>
          'The physical gap stays at √2. Divide it by the spread across the band to get ' +
          n(distance(v[2])) +
          '. Here all movement is across. In general, combine the rescaled directions by taking the square root of the sum of their squares.',
        draw(g, _, v) {
          ruler(g, v[2])
        },
      },
    ],
    recall: [
      [
        'What happens to the score as the band narrows?',
        'It rises for the same sideways step',
        'It stays fixed',
        'Dividing by a smaller spread gives a larger score.',
      ],
      [
        'Which data should define the normal band?',
        'Representative healthy runs',
        'Only obvious failures',
        'The score compares a new reading against normal variation.',
      ],
    ],
  },
  'alert-policy': {
    intro:
      'You manage a repair team. Each unnecessary visit costs $5. Each missed fault costs $30. How strict should the alarm be?',
    steps: [
      {
        tab: 'Situation',
        title: 'Two kinds of mistakes land on the bill',
        note: 'A sensitive alarm sends technicians to twelve healthy machines and misses one fault in this validation sample. Gold marks wasted visits. Orange marks missed repairs.',
        draw(g) {
          queue(g, 0)
        },
      },
      {
        tab: 'Cutoff',
        title: 'Trade fewer false alarms for more misses',
        control: ['Cutoff level', 1, 3, 1, 2],
        note: (x) =>
          modes[x - 1] +
          ' mode gives ' +
          costs[x - 1][0] +
          ' false alarms and ' +
          costs[x - 1][1] +
          (costs[x - 1][1] === 1 ? ' missed fault.' : ' missed faults.') +
          ' Multiply by the two prices and the total is $' +
          bill(x - 1, 30) +
          '.',
        draw(g, x) {
          queue(g, x - 1)
        },
      },
      {
        tab: 'Compare',
        title: 'Find the least expensive rule',
        note: 'The medium cutoff wins at $80. Strict has no false alarms, but four misses cost $120. This comparison uses validation readings to choose the rule.',
        draw(g, _, v) {
          bills(g, 30, v[1] - 1)
        },
      },
      {
        tab: 'Result',
        title: 'Would the same policy work at a different price?',
        control: ['Cost of a missed fault ($)', 10, 60, 5, 30],
        note: (x) => {
          const totals = modes.map((_, i) => bill(i, x))
          return (
            'Lowest cost at this price is $' +
            Math.min(...totals) +
            ' with ' +
            modes.filter((_, i) => totals[i] === Math.min(...totals)).join(' or ') +
            '. Choose with validation data, then freeze the rule and test on fresh readings.'
          )
        },
        draw(g, x, v) {
          bills(g, x, v[1] - 1)
        },
      },
    ],
    recall: [
      [
        'Does cutting false alarms always save money?',
        'No',
        'Yes',
        'Missed faults can cost more than the visits saved.',
      ],
      [
        'Which sample should you use to choose the cutoff?',
        'Validation readings',
        'The final test set',
        'Keep fresh test data separate to estimate performance after the choice.',
      ],
    ],
  },
}
