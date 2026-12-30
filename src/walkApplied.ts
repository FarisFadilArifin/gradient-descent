import type { Guide } from './guideSpec'
import { graphUpdate } from './networkScenes'
import { contrastProjection } from './illustrateNetworks'
import { businessWalks } from './walkAppliedBusiness'
import { chessWalks } from './walkAppliedChess'
import { motorWalks } from './walkAppliedMotor'
import { movieWalks } from './walkAppliedMovies'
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
  violet,
  move,
  mix,
  n,
  arc,
  track,
  cylinder,
  deck,
} from './modelSceneKit'

function station(g: World, p: Vec, name: string, count: number, color: string) {
  deck(g, p, 137, 106)
  g.box(move(p, 0, 24, -18), [103, 48, 44], white)
  g.box(move(p, 0, 51, -18), [114, 9, 55], color)
  for (let i = -2; i <= 2; i++) g.box(move(p, i * 19, 24, 5), [12, 20, 5], navy)
  for (let i = 0; i < count; i++) {
    const q = move(p, (i % 5) * 19 - 38, 0, 20 + Math.floor(i / 5) * 19)
    cylinder(g, q, 5, 16, color)
    g.ball(move(q, 0, 21), 6, gold)
  }
  g.label(move(p, 0, 89), name + ' · ' + count, g.ink, 24, 126)
}
function routes(g: World, count: number, messages: boolean) {
  const a: Vec = [-18, -40, 71],
    b: Vec = [-275, -40, -61],
    c: Vec = [250, -40, -61]
  for (const [from, color] of [
    [b, blue],
    [c, teal],
  ] as const) {
    const start = mix(from, a, 0.28),
      end = mix(from, a, 0.69)
    for (const side of [-1, 1]) g.line(move(start, 0, 0, side * 14), move(end, 0, 0, side * 14), navy, 5)
    g.box(move(mix(start, end, g.phase), 0, 16), [33, 26, 29], color)
    if (messages) arc(g, move(from, 0, 52), move(a, 0, 37), 81, 0, color, 5)
  }
  station(g, b, 'B', count, blue)
  station(g, c, 'C', 4, teal)
  station(g, a, 'A', 2, violet)
  g.label(move(a, 0, -63, 44), messages ? 'Receive both' : 'Next stop', g.ink, 23)
}
function average(g: World, b: number, c: number) {
  for (const side of [-1, 1]) {
    const x = side * 253,
      count = side < 0 ? b : c,
      color = side < 0 ? blue : teal,
      p: Vec = [x, -81, 0]
    deck(g, p, 127, 112)
    g.box(move(p, 0, count * 9), [82, 18 * count, 72], color)
    arc(g, move(p, -side * 45, count * 18), [side * 48, 9 * (b + c) - 81, 0], 73, 0, color)
    g.label(move(p, 0, -61), (side < 0 ? 'B' : 'C') + ' · ' + n(count), g.ink, 23)
  }
  const mid: Vec = [0, -81, 0]
  deck(g, mid, 136, 122)
  g.box(move(mid, 0, b * 4.5), [82, b * 9, 72], blue)
  g.box(move(mid, 0, b * 9 + c * 4.5), [82, c * 9, 72], teal)
  g.label([0, -144, 0], 'Mean · ' + n((b + c) / 2), g.ink, 24)
}
function recording(g: World, x: number, id: number) {
  const p: Vec = [x, -42, 0],
    color = [blue, teal, orange][id]
  deck(g, p, 205, 118)
  for (let i = 0; i < 26; i++) {
    const t = (i / 26 - 0.5) * 5,
      h = 13 + Math.exp(-t * t * 0.44) * Math.abs(Math.sin(t * (id + 4) * 1.7)) * 112
    g.box(move(p, (i - 12.5) * 7, h / 2), [5.7, h, 42], i / 26 < g.phase ? color : ice)
  }
  const q = move(p, -94 + 188 * g.phase, 0, 31)
  g.line(q, move(q, 0, 133), navy, 2)
  g.label(move(p, 0, -81), ['A · “go”', 'B · “go”', 'C · “stop”'][id], g.ink, 24)
}
const share = (temperature: number) => 1 / (1 + Math.exp(-0.6 / temperature))
const pct = (value: number) => n(value * 100) + '%'
function robot(g: World, p: Vec) {
  g.box(move(p, 0, 27), [72, 44, 52], blue)
  g.box(move(p, 0, 61), [67, 33, 52], ice)
  g.box(move(p, 0, 61, 26), [55, 18, 5], navy)
  for (const side of [-1, 1]) {
    g.box(move(p, side * 41, 19), [14, 28, 52], navy)
    g.ball(move(p, side * 13, 61, 31), 6, teal)
  }
}
function fork(g: World, prob: number, travel: boolean) {
  deck(g, [0, -47, 0], 674, 342)
  const start: Vec = [0, -21, 114],
    center: Vec = [0, -21, 0]
  g.box([0, -43, 85], [107, 6, 167], white)
  for (const side of [-1, 1]) {
    const amount = side < 0 ? prob : 1 - prob,
      end: Vec = [side * 246, -21, 0],
      color = side < 0 ? blue : teal
    g.box(move(end, -side * 144, -22), [288, 6, 40 + 95 * amount], white)
    track(g, [center, end], color, 4 + amount * 15)
    g.label(move(end, 0, 116, -68), (side < 0 ? 'Left · ' : 'Right · ') + pct(amount), g.ink, 24)
  }
  robot(
    g,
    travel
      ? g.phase < 0.4
        ? mix(start, center, g.phase / 0.4)
        : mix(center, [-246, -21, 0], (g.phase - 0.4) / 0.6)
      : start,
  )
  if (travel) for (let i = 0; i < 3; i++) cylinder(g, [-250 - 30 * (i - 1), -39, -62], 13, 8, gold)
}
const chance = (baseline: number) => 1 / (1 + Math.exp(-0.4 * (3 - baseline) * 0.5))

export const appliedWalks: Record<string, Guide> = {
  ...businessWalks,
  ...chessWalks,
  ...motorWalks,
  ...movieWalks,
  'graph-networks': {
    intro:
      'You manage station A. Two direct trains are arriving from B and C. How should their crowds change your estimate for A?',
    steps: [
      {
        tab: 'Situation',
        title: 'A map of stops and direct routes',
        note: 'Each station is a node. Each direct route is an edge. Together they form a graph. The numbers count the people waiting in this small example.',
        draw(g) {
          routes(g, 6, false)
        },
      },
      {
        tab: 'Messages',
        title: 'Ask the connected stations',
        control: ['People waiting at B', 1, 10, 1, 6],
        note: (g) =>
          'A has two neighbors. B sends ' +
          g +
          ' and C sends 4. The messages follow direct routes, so a station two stops away needs another round to reach A.',
        draw(g, x) {
          routes(g, x, true)
        },
      },
      {
        tab: 'Average',
        title: 'Combine the incoming reports',
        note: (_, values) =>
          'Add ' +
          values[1] +
          ' and 4, then divide by two. Each neighbor supplies half of the middle stack. Swapping the route order gives the same ' +
          n((values[1] + 4) / 2) +
          '.',
        draw(g, x, values) {
          average(g, values[1], 4)
        },
      },
      {
        tab: 'Result',
        title: 'Keep A’s own reading in the update',
        note: (_, values) =>
          'Give equal weight to A’s 2 and the neighbors’ ' +
          n((values[1] + 4) / 2) +
          '. The new value ' +
          n(2 + values[1] / 4) +
          ' represents crowd level. It is a blended signal, so it can be fractional.',
        view: [0.09, 0.35],
        draw(g, x, values) {
          graphUpdate(g, values[1], 3, g.phase)
        },
      },
    ],
    recall: [
      [
        'What determines who sends to A in one round?',
        'A direct connection',
        'A similar station name',
        'Edges specify which nodes exchange messages.',
      ],
      [
        'What does an average alone hide?',
        'How many neighbors contributed',
        'Whether the inputs are numbers',
        'Two routes and twenty routes can have the same mean.',
      ],
    ],
  },
  contrastive: {
    intro:
      'You and a friend both say “go”. Your voices sound different. How can a voice assistant recognize the same command and still tell it apart from “stop”?',
    steps: [
      {
        tab: 'Situation',
        title: 'Which recording matches A?',
        note: 'A is your “go”. B is your friend’s “go”. C is “stop”. The bars sketch how the sounds change over time. We want the model to pick B even when the two voices sound different.',
        draw(g) {
          recording(g, -252, 0)
          recording(g, 0, 1)
          recording(g, 252, 2)
        },
      },
      {
        tab: 'Direction',
        title: 'Which arrow points more like A?',
        note: 'An encoder turns each sound into numbers. We draw them as equal-length arrows. Follow the lines down to A. B reaches 0.8 of the way along A and C reaches 0.2. This score is called cosine similarity.',
        view: [0.055, 0.67],
        draw(g) {
          contrastProjection(g, 1, 1, g.phase, true)
        },
      },
      {
        tab: 'Temperature',
        title: 'Can you make B’s lead bigger?',
        control: ['Temperature', 0.25, 2, 0.25, 0.5],
        note: (g) =>
          'Temperature is the number we divide both scores by. At ' +
          g +
          ', B scores ' +
          n(0.8 / g) +
          ' and C scores ' +
          n(0.2 / g) +
          '. The gap is now ' +
          n(0.6 / g) +
          '. Try lowering the temperature. The arrows stay put.',
        view: [0.055, 0.67],
        draw(g, x) {
          contrastProjection(g, x, 2, g.phase, true)
        },
      },
      {
        tab: 'Result',
        title: 'How much of the vote goes to “go”?',
        note: (_, values) =>
          'Softmax turns each score into a positive weight and gives each recording its share of the total. B gets ' +
          pct(share(values[2])) +
          '. During training, a smaller share for the correct word means a bigger penalty.',
        view: [0.055, 0.67],
        draw(g, x, values) {
          contrastProjection(g, values[2], 3, g.phase, true)
        },
      },
    ],
    recall: [
      [
        'Which pair should be close?',
        'Two speakers saying “go”',
        'Only the two loudest voices',
        'Both recordings give the same command. Pairing different speakers rewards the model for recognizing the word across voices.',
      ],
      [
        'Can a lower temperature reverse a wrong ranking?',
        'No',
        'Yes',
        'Imagine “stop” led 0.8 to 0.2. Dividing both scores by 0.5 would make it lead 1.6 to 0.4. The model would be more confident in its mistake.',
      ],
    ],
  },
  'policy-gradient': {
    intro:
      'A robot reaches a fork in the warehouse. It turns left and earns three points on the rest of its route. Should left become more likely?',
    steps: [
      {
        tab: 'Situation',
        title: 'Sample an action from the policy',
        note: 'The policy gives a probability to each turn. Both start at 50%. The animation replays one sampled trip. The robot happened to choose left.',
        draw(g) {
          fork(g, 0.5, true)
        },
      },
      {
        tab: 'Baseline',
        title: 'Compare the result with the usual return',
        control: ['Expected points at this fork', 0, 6, 1, 1],
        note: (g) =>
          'The return was 3. Subtract the baseline of ' +
          g +
          ' to get an advantage of ' +
          (3 - g) +
          '. ' +
          (g > 3
            ? 'This trip underperformed.'
            : g === 3
              ? 'The outcome matched expectations.'
              : 'This trip beat expectations.'),
        draw(g, x) {
          for (const side of [-1, 1]) {
            const p: Vec = [side * 193, -71, 0],
              count = side < 0 ? 3 : x
            deck(g, p, 154, 121)
            for (let j = 0; j < count; j++)
              cylinder(g, move(p, 0, 26 * j), 47, 22, side < 0 ? gold : blue)
            g.label(move(p, 0, -74), (side < 0 ? 'Earned · ' : 'Expected · ') + count, g.ink, 24)
          }
          arc(g, [-132, 0, 0], [132, 0, 0], 61)
          g.label([0, 124, 0], 'Advantage · ' + (3 - x), g.ink, 24)
        },
      },
      {
        tab: 'Update',
        title: 'Move the score for the sampled turn',
        note: (_, values) =>
          'Start with a left score of zero. For this two-action rule the slope of log probability is 1 − 0.5. Multiply by the advantage and a step size of 0.4. The new score is ' +
          n(0.2 * (3 - values[1])) +
          '.',
        draw(g, _, v) {
          const score = 0.2 * (3 - v[1])
          deck(g, [0, -28, 0], 667, 103)
          for (let j = -3; j <= 3; j++) {
            const p: Vec = [j * 92, -18, 0]
            g.line(move(p, 0, 0, -33), move(p, 0, 0, 33), navy, 3)
            g.label(move(p, 0, -64, 54), n(j * 0.2), g.ink, 21)
          }
          const pos: Vec = [460 * score, -10, 0]
          robot(g, pos)
          arc(g, [0, 82, 0], move(pos, 0, 92), 58, 0, blue)
          g.label([0, -145, 0], 'Score for left', g.ink, 24)
        },
      },
      {
        tab: 'Result',
        title: 'Convert the score back to a probability',
        note: (_, values) =>
          'A sigmoid maps this score to a ' +
          pct(chance(values[1])) +
          ' chance of left next time. A single trip might be lucky. Average many trips from comparable states before trusting the change.',
        draw(g, x, values) {
          fork(g, chance(values[1]), false)
        },
      },
    ],
    recall: [
      [
        'Three points were earned. Five were expected. What is the advantage?',
        '−2',
        '+3',
        'Subtract the baseline from the observed return.',
      ],
      [
        'What does a positive advantage encourage here?',
        'A higher chance of left',
        'Always turning left',
        'The update nudges a probability. Other actions remain possible.',
      ],
    ],
  },
}
