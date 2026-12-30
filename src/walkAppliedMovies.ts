import type { Guide } from './guideSpec'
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
  deck,
  arc,
  track,
  tau,
  n,
} from './modelSceneKit'

function film(g: World, p: Vec, id: number, selected = true) {
  const c = selected ? [violet, teal, orange, blue, blue][id] : ice
  g.box(p, [113, 155, 21], navy)
  g.box(move(p, 0, 0, 12), [101, 143, 5], c)
  for (const d of [-1, 1])
    for (let j = -3; j <= 3; j++) g.box(move(p, d * 48, 20 * j, 16), [6, 11, 4], white)
  g.ball(move(p, 11, 25, 18), 24, selected ? gold : white)
  const a = move(p, 0, 0, 20)
  g.face([move(a, -40, -23), move(a, -13, 20), move(a, 23, -23)], navy)
  g.face([move(a, -14, -23, 2), move(a, 14, 6, 2), move(a, 39, -23, 2)], blue)
  g.label(move(p, 0, -44, 28), 'Film ' + 'ABCDE'[id], navy, 20, 83)
}
function stars(g: World, c: Vec, score: number, col: string) {
  for (let i = 0; i < 5; i++) {
    const p = move(c, 34 * (i - 2), i < score ? 5 : 0)
    const point = (j: number, k: number) =>
      move(p, k * Math.sin((tau * j) / 10), k * Math.cos((tau * j) / 10), 4)
    const color = i < score ? col : ice
    for (let j = 0; j < 10; j++)
      g.face(
        [
          p,
          point(j, (j % 2 ? 8 : 17) * (i < score ? 1 : 0.75)),
          point(j + 1, (j % 2 ? 17 : 8) * (i < score ? 1 : 0.75)),
        ],
        color,
        1,
        color,
        1,
      )
  }
}
function votes(g: World, friend: number, centered: boolean) {
  for (const i of [0, 1]) {
    const x = i ? 175 : -106
    const p: Vec = [x, 100, -35]
    const a = i ? 3 : 5,
      b = i ? friend - 2 : friend
    film(g, p, i)
    track(g, [move(p, 0, -85), [x, -140, 40]], ice, 3)
    for (let j = 0; j < 2; j++) {
      const c: Vec = [x, -39 - j * 90, j * 38]
      if (centered) {
        const sign = i ? -1 : 1
        g.box(move(c, 0, -12), [143, 15, 42], i ? orange : teal)
        g.label(move(c, 0, 17), sign > 0 ? '+1' : '−1', g.ink, 26)
      } else stars(g, c, j ? b : a, j ? teal : blue)
    }
  }
  g.label([-320, -39, 0], centered ? 'Mean 4' : 'You', g.ink, 23)
  g.label([-320, -129, 38], centered ? 'Mean ' + (friend - 1) : 'Friend', g.ink, 23)
}
function paired(g: World, share: number) {
  const w = share / 100
  const base: Vec = [-220, -63, 0]
  film(g, move(base, 0, 69), 2)
  deck(g, move(base, 0, -19), 175, 118)
  for (const i of [-1, 1]) {
    const c: Vec = [180, 84 * i, -44 * i]
    const portion = i === 1 ? w : 1 - w
    const col = i === 1 ? teal : orange
    g.box(c, [210, 17, 75], ice)
    if (portion > 0) g.box(move(c, -102 + 102 * portion, 14), [204 * portion, 15, 64], col)
    g.label(
      move(c, 0, 54),
      i === 1 ? 'Liked · ' + share + '%' : 'Disliked · ' + (100 - share) + '%',
      g.ink,
      23,
    )
    arc(g, move(c, -116), move(base, 77, 68 + 44 * i), 35 * i, 0, col, 2 + 10 * portion)
  }
  g.label(move(base, 0, -98), 'Your prediction', g.ink, 23)
}
function rating(g: World, share: number) {
  const value = 2 + share / 50
  const p: Vec = [-241, 3, 0]
  film(g, p, 2)
  const c: Vec = [139, -19, 0]
  deck(g, c, 408, 99)
  for (let i = 0; i <= 5; i++) {
    const a = move(c, -190 + 76 * i)
    g.line(move(a, 0, 5, -40), move(a, 0, 5, 40), navy, 3)
    g.label(move(a, 0, -42, 57), String(i), g.ink, 20)
  }
  const baseline = move(c, 38, 7)
  const end = move(c, -190 + 76 * value, 11)
  g.box(baseline, [7, 20, 81], navy)
  track(g, [move(c, -190, 7), end], blue, 6)
  g.ball(move(end, 0, 8), 14, teal)
  g.label(move(end, 0, 58), n(value) + ' stars', g.ink, 25)
  g.label(move(c, 0, -115), 'Your average · 3', g.ink, 22)
  arc(g, move(p, 70, 22), move(c, -185, 16), 47)
}
function shelf(g: World, step: number, k: number) {
  const order = step === 0 ? [0, 2, 4] : [1, 2, 3]
  for (const [i, id] of order.entries()) {
    const p: Vec = [(i - 1) * 236, 0, 0]
    const inView = step < 2 || i < k
    const displayed = move(p, 0, inView ? 0 : -25, inView ? 0 : -73)
    const active = step === 0 ? id !== 2 : inView
    deck(g, move(displayed, 0, -92), 157, 101)
    film(
      g,
      move(displayed, 0, id === 2 && step === 0 ? 45 + 15 * Math.sin(g.phase * tau) : 0),
      id,
      active,
    )
    const tag =
      step === 0
        ? id === 2
          ? 'Hide favorite'
          : 'Keep history'
        : step === 1
          ? 'Rank ' + (i + 1)
          : inView
            ? 'Visible'
            : 'Off screen'
    g.label(move(displayed, 0, -167), tag, g.ink, 22)
  }
  if (step > 0) {
    const slots = step === 1 ? 3 : k
    const right = (slots - 2) * 236 + 95
    track(
      g,
      [
        [-331, -71, 66],
        [-331, 108, 66],
        [right, 108, 66],
        [right, -71, 66],
      ],
      blue,
      5,
    )
  }
  if (step === 3) g.label([0, 158, 0], k >= 2 ? 'Hit · rank 2' : 'Miss · only one slot', g.ink, 26)
}
export const movieWalks: Record<string, Guide> = {
  recommender: {
    intro:
      'A friend hands out stars more sparingly than you do. Could you still agree about which movie is worth watching?',
    steps: [
      {
        tab: 'Situation',
        title: 'Compare two viewers and two films',
        note: 'You give A five stars and B three. Your friend gives A four stars and B two. Neither rating matches yours exactly.',
        draw(g) {
          votes(g, 4, false)
        },
      },
      {
        tab: 'Scale',
        title: 'Shift both of your friend’s ratings',
        control: ['Friend’s stars for A', 3, 5, 1, 4],
        note: (x) =>
          'Your friend gives A ' +
          x +
          ' and B ' +
          (x - 2) +
          '. Their average is ' +
          (x - 1) +
          '. A still beats B by two stars. A personal rating scale can hide that agreement.',
        draw(g, x) {
          votes(g, x, false)
        },
      },
      {
        tab: 'Center',
        title: 'Subtract each viewer’s own average',
        note: (_, v) =>
          'Subtract 4 from your two scores and ' +
          (v[1] - 1) +
          ' from your friend’s. You both put A one above your average and B one below. That operation is called centering.',
        draw(g, _, v) {
          votes(g, v[1], true)
        },
      },
      {
        tab: 'Result',
        title: 'The preference arrows point the same way',
        note: 'Each arrow takes one step toward A and one away from B. Cosine similarity measures agreement in direction. Here it is 1, but two shared films are very little evidence.',
        draw(g) {
          for (const i of [-1, 1]) {
            const p: Vec = [195 * i - 65, 60, 0]
            const q = move(p, 140, -140)
            g.line(move(p, -63), move(p, 195), ice, 4)
            g.line(move(p, 0, 61), move(p, 0, -183), ice, 4)
            track(g, [p, q], i === -1 ? blue : teal, 7)
            g.arrow(move(q, -23, 23), q, navy, 4)
            g.label(move(q, 0, -42), '(+1, −1)', g.ink, 23)
            g.label(move(p, 38, 69), i === -1 ? 'You' : 'Friend', g.ink, 23)
          }
        },
      },
    ],
    recall: [
      [
        'Why remove each viewer’s average?',
        'To compare preferences',
        'To make every film equal',
        'A general tendency to give more stars shifts both ratings.',
      ],
      [
        'Do two matching films prove the next choice?',
        'No',
        'Yes',
        'Two shared ratings can line up by chance.',
      ],
    ],
  },
  'neighbor-scores': {
    intro:
      'You usually give three stars. Two friends saw Film C. One loved it and the other felt let down. Can their reactions help you decide?',
    steps: [
      {
        tab: 'Situation',
        title: 'Start from your own rating scale',
        note: 'With no evidence about Film C, three stars is a reasonable starting guess. We call that a baseline.',
        draw(g) {
          film(g, [-213, 0, 0], 2)
          stars(g, [180, 0, 0], 3, blue)
          arc(g, [-142, 0, 0], [77, 0, 0], 62)
          g.label([180, -85, 0], 'Your average', g.ink, 24)
        },
      },
      {
        tab: 'Surprise',
        title: 'Compare each review with that person’s usual score',
        note: 'One friend rates C a star above their own average. The other rates it a star below theirs. These differences tell us how unusual each reaction was.',
        draw(g) {
          film(g, [0, 0, 0], 2)
          for (const i of [-1, 1]) {
            const p: Vec = [i * 259, 0, 0]
            stars(g, p, i === -1 ? 5 : 2, i === -1 ? teal : orange)
            arc(g, move(p, -i * 91), [i * 67, 0, 0], 55, 0, i === -1 ? teal : orange)
            g.label(move(p, 0, 92), i === -1 ? 'Usually 4' : 'Usually 3', g.ink, 23)
            g.label(move(p, 0, -84), i === -1 ? '+1' : '−1', g.ink, 28)
          }
        },
      },
      {
        tab: 'Weight',
        title: 'Give the closer match more influence',
        control: ['Share for the positive review (%)', 0, 100, 5, 80],
        note: (x) =>
          'Here the weights add to one. Multiply +1 by ' +
          n(x / 100) +
          ' and −1 by ' +
          n(1 - x / 100) +
          '. Together they shift your guess by ' +
          n(x / 50 - 1) +
          ' stars.',
        draw(g, x) {
          paired(g, x)
        },
      },
      {
        tab: 'Result',
        title: 'Add the change to your own average',
        note: (_, v) =>
          'Start at 3 and add the weighted change to get ' +
          n(2 + v[2] / 50) +
          ' stars. If nobody similar saw C, return to the baseline instead of dividing by zero.',
        draw(g, _, v) {
          rating(g, v[2])
        },
      },
    ],
    recall: [
      [
        'Whose average anchors your prediction?',
        'Yours',
        'The friend with the highest rating',
        'Friends supply the adjustment to your baseline.',
      ],
      [
        'What do equal weights do to +1 and −1?',
        'They cancel',
        'They add two stars',
        'Opposite changes with the same weight sum to zero.',
      ],
    ],
  },
  ranking: {
    intro:
      'A streaming service knows you loved Film C. Hide that rating and test whether the service can get C back onto your screen.',
    steps: [
      {
        tab: 'Situation',
        title: 'Set one known favorite aside',
        note: 'Remove Film C from the history used for training. Keep the hidden rating for checking recommendations later.',
        draw(g) {
          shelf(g, 0, 0)
        },
      },
      {
        tab: 'Order',
        title: 'Sort the unseen candidates by score',
        note: 'Exclude films already in the training history. Suppose the order among three unseen choices is B, C, then D. C is second.',
        draw(g) {
          shelf(g, 1, 3)
        },
      },
      {
        tab: 'Screen',
        title: 'How many recommendations fit?',
        control: ['Visible slots', 1, 3, 1, 1],
        note: (x) =>
          x === 1
            ? 'Only B fits. The service misses the favorite, even though C is just one place lower.'
            : 'C is inside the blue boundary. The same ranking earns a hit on a larger screen.',
        draw(g, x) {
          shelf(g, 2, x)
        },
      },
      {
        tab: 'Result',
        title: 'Measure visibility and position separately',
        note: (_, v) =>
          (v[2] === 1 ? 'One slot misses C.' : 'Your screen includes C.') +
          ' On the full list C is second, so its reciprocal rank is 1 ÷ 2 = 0.5. Average this across viewers to compare rankers.',
        draw(g, _, v) {
          shelf(g, 3, v[2])
        },
      },
    ],
    recall: [
      [
        'Why hide the favorite before training?',
        'To test recovery from other clues',
        'To label it as disliked',
        'The hidden choice should stay out of training.',
      ],
      [
        'If C moves to first place, what is its reciprocal rank?',
        '1',
        '0.5',
        'Divide one by the position of the first relevant film.',
      ],
    ],
  },
}
