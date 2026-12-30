import type { ResearchLesson } from './researchSpec'
import type { Vec, World } from './world'

const blue = '#185af5',
  amber = '#f39635',
  navy = '#133873',
  teal = '#00ab91',
  ice = '#aacfff',
  white = '#eaf8ff'
const pulse = (g: World) => 0.5 + 0.5 * Math.sin(2 * Math.PI * g.phase)

// Each board is an actual state in a four-stone subtraction game.
function position(g: World, p: Vec, n: number, highlight: boolean) {
  const [x, y, z] = p
  g.box([x, y - 9, z], [210, 20, 100], highlight ? blue : navy)
  g.box([x, y + 4, z], [199, 7, 92], highlight ? ice : white)
  for (let i = 0; i < 4; i++) {
    const dx = x + 46 * (i - 1.5)
    g.box([dx, y + 9, z], [39, 5, 46], highlight ? blue : ice)
    if (i < n) g.ball([dx, y + 27, z], 19, highlight ? teal : blue)
  }
}
function path(g: World, a: Vec, b: Vec, active: boolean, reverse = false) {
  const pos = (t: number): Vec => [
    a[0] + t * (b[0] - a[0]),
    a[1] + t * (b[1] - a[1]) + 30 * Math.sin(t * Math.PI),
    a[2] + t * (b[2] - a[2]),
  ]
  for (let i = 0; i < 14; i++)
    g.line(pos(i / 14), pos((i + 1) / 14), active ? blue : ice, active ? 7 : 3)
  if (active) g.ball(pos(reverse ? 1 - g.phase : g.phase), 13, amber)
}
function selection(c: number) {
  return [0.75 + c * Math.sqrt(Math.log(10) / 8), 0.5 + c * Math.sqrt(Math.log(10) / 2)]
}
function choice(g: World, explore?: number) {
  const scores = selection(explore ?? 0),
    useB = explore === undefined ? g.phase >= 0.5 : scores[1] > scores[0]
  const root: Vec = [0, 81, -87]
  position(g, root, 4, false)
  g.label([0, 165, -87], explore === undefined ? 'Take 1 or 2' : '10 visits', g.ink, 24, 345)
  for (let i = 0; i < 2; i++) {
    const dx = i ? 238 : -238,
      active = useB === (i === 1)
    const bonus = scores[i] - (i ? 0.5 : 0.75)
    const lift = 48 * bonus
    if (lift > 0) g.box([dx, -78 + lift / 2, 77], [195, lift, 90], teal, 0.56)
    path(g, [0, 81, -34], [dx, -59 + lift, 24], active)
    position(g, [dx, -59 + lift, 77], 3 - i, active)
    g.label([dx, 40 + lift, 77], i ? 'B · Take 2' : 'A · Take 1', g.ink, 24, 245)
    g.label(
      [dx, -143, 77],
      explore === undefined
        ? i
          ? '1 win / 2 visits'
          : '6 wins / 8 visits'
        : 'Score ' + scores[i].toFixed(3),
      g.ink,
      25,
      345,
    )
  }
}
function branch(g: World, take: number, backup: boolean) {
  const a: Vec = [-290, 4, 0],
    b: Vec = [0, 4, 0],
    c: Vec = [290, 4, 0]
  position(g, a, 4, false)
  position(g, b, 2, true)
  position(g, c, 2 - take, true)
  path(g, [-186, 12, 0], [-104, 12, 0], true, backup)
  path(g, [104, 12, 0], [186, 12, 0], true, backup)
  const win = take === 1
  g.label([-290, 102, 0], backup ? 'You · B' : 'Your turn', g.ink, 23, 232)
  g.label([0, 102, 0], backup ? 'Opponent' : 'Their turn', g.ink, 23, 228)
  g.label([290, 102, 0], win ? 'Your turn' : 'Game over', g.ink, 23, 244)
  g.label([-290, -98, 0], backup ? (win ? 'Reward 1' : 'Reward 0') : 'Take 2', g.ink, 25, 248)
  g.label([0, -98, 0], backup ? (win ? 'Reward 0' : 'Reward 1') : 'Take ' + take, g.ink, 25, 240)
  g.label([290, -98, 0], win ? 'Take last' : 'They win', g.ink, 25, 236)
  g.heading(backup ? '←   Send the result back' : 'Simulate one reply   →', g.ink, 24, false)
  if (backup) g.heading('B now has ' + (win ? '2 wins' : '1 win') + ' / 3 visits', g.ink, 24, true)
}
const tree: ResearchLesson = {
  id: 'monte-carlo-tree-search',
  after: 'alpha-beta',
  title: 'Monte Carlo tree search',
  subtitle: 'Which move deserves the next simulation?',
  terms: ['Monte Carlo tree search', 'MCTS', 'UCT', 'Exploration', 'Rollout', 'Backup'],
  guide: {
    intro:
      'Your chess clock is running. One move looks strong, but you barely explored the other one. Try the same decision in a tiny game. Take one or two stones each turn. Whoever takes the last stone wins.',
    steps: [
      {
        tab: 'Situation',
        title: 'Can you trust a win rate after two tries?',
        view: [0.08, 0.36],
        height: 470,
        note: 'Each board is a position. The two paths are your legal moves. Imagine ten simulated games from this position. A won 6 of 8 and B won 1 of 2. A leads, but we know less about B.',
        draw: (g) => choice(g),
      },
      {
        tab: 'Select',
        title: 'Give less-tested moves a bonus',
        view: [0.08, 0.36],
        height: 470,
        control: ['Exploration strength', 0, 1, 0.1, 0.7],
        note: (c) => {
          const [a, b] = selection(c)
          return (
            'The platform rises by the bonus added to each win rate. ' +
            (a >= b
              ? 'A still leads. Increase exploration strength to 0.7.'
              : 'B gets the next simulation. Its smaller visit count earns a larger bonus.') +
            ' This score can exceed 1 because it chooses where to search.'
          )
        },
        draw: choice,
      },
      {
        tab: 'Simulate',
        title: 'Try the move that leaves two stones',
        view: [0.1, 0.48],
        control: ['Stones the opponent takes', 1, 2, 1, 2],
        note: (k) =>
          'Try B at strength 0.7. Follow a reply, adding it to the tree if it is new. Simulate to the end. ' +
          (k === 1
            ? 'They leave one stone. You take it and win. Would a careful opponent allow that?'
            : 'They can take both and win immediately. An average over weak replies can hide a forced loss.'),
        draw: (g, k) => branch(g, k, false),
      },
      {
        tab: 'Back up',
        title: 'Whose win did the search record?',
        view: [0.1, 0.48],
        note: (_, values) =>
          'For each edge, record the result for the player who chose it. ' +
          (values[2] === 1
            ? 'Your win raises B from 1/2 to 2/3. Their reply gets zero.'
            : 'Their winning reply gets 1. Your move B gets 0, lowering its average from 1/2 to 1/3.') +
          ' Each visited edge gains one visit. Repeat while time remains.',
        draw: (g, _, values) => branch(g, values[2], true),
      },
    ],
    recall: [
      [
        'Two moves have the same win rate. With a positive exploration bonus and more than one parent visit, which gets the higher score?',
        'The less visited move',
        'The more visited move',
        'The bonus shrinks as the move gathers visits.',
      ],
      [
        'Why can B win simulated games even though it leaves a forced win for the opponent?',
        'A simulated opponent may miss the winning reply',
        'Taking two is always best',
        'A simulation samples a continuation. A weak reply can inflate your estimated value.',
      ],
      [
        'An opponent takes the last stone. Under this player-relative rule, what reward goes to your preceding move?',
        '0',
        '1',
        'Their win is your loss. Count the visit for both edges and credit only the winner.',
      ],
    ],
  },
  review: ['Select', 'Simulate', 'Back up'],
  math: {
    title: 'Why does the bonus change the search?',
    explanation:
      'UCT applies an upper confidence rule at each position. N counts visits to the parent, n counts visits through this move, and W totals its rewards. The square root term grows slowly as the parent gets more visits and falls as this move gets more trials. Visit a new move before dividing by n.',
    formula: 'Selection score = W/n + c × √(ln N / n)',
    takeaway:
      'Use the bonus to choose a simulation. When the clock runs out, a common choice is the most visited root move. A short search gives no guarantee against perfect play. Here taking one leaves three and wins with perfect replies, which you can verify by minimax.',
  },
  experiment:
    'Predict which branch gets the next visit. Run with c = 0.7 and then c = 0. Change the opponent’s reply from two stones to one. Check who receives a win.',
  python: `from math import log, sqrt
c = 0.7
reply = 2
stats = {"A": [6, 8], "B": [1, 2]}
N = sum(n for w, n in stats.values())
scores = {m: w/n + c*sqrt(log(N)/n) for m, (w,n) in stats.items()}
chosen = max(scores, key=scores.get)
print("Search", chosen)
left = 4 - (1 if chosen == "A" else 2) - reply
won = int(left > 0)  # we take the last one or two if possible
stats[chosen][0] += won
stats[chosen][1] += 1
print("Our wins and visits", stats[chosen])
print("Reply reward", 1 - won)`,
  output: 'Search B\nOur wins and visits [1, 3]\nReply reward 1',
  check: [
    'The search budget ends just after B earned the largest exploration bonus. Your final rule picks the most visited move. Which should you play after B’s third visit?',
    'A with eight visits',
    'B because its uncertainty was higher',
    'The selection rule decides what to investigate. The final rule here uses visits. A still leads eight to three.',
  ],
  research: {
    question: 'When does exploration find a rare tactical reply too late?',
    method:
      'Solve small positions exactly with minimax. Run UCT from an empty tree using random legal continuations. Vary simulation budget and exploration strength separately. Record the fraction of seeds selecting an optimal move, time to discover the refutation and nodes expanded. Use the same positions across methods.',
    limitation:
      'Rollout quality and branching factor change the result. Win rates inside a growing tree use changing policies. The exploration bonus is a search heuristic, not a calibrated probability interval for winning a chess game.',
    papers: [
      [
        'Kocsis & Szepesvári · Bandit Based Monte-Carlo Planning (2006)',
        'https://aima.cs.berkeley.edu/~russell/classes/cs294/s11/readings/Kocsis%2BSzepesvari%3A2006.pdf',
      ],
    ],
  },
}

type Pixel = { x: number; y: number; truth: boolean; guess: boolean }
function mask(n: number, offset: number, width: number) {
  const cells: Pixel[] = []
  const inside = (x: number, y: number) =>
    x >= 0 && x < n && Math.min(x, n - 1 - x, y, n - 1 - y) < width
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n + offset; x++) {
      const truth = inside(x, y),
        guess = inside(x - offset, y)
      if (truth || guess) cells.push({ x, y, truth, guess })
    }
  const overlap = cells.filter((p) => p.truth && p.guess).length
  return { cells, overlap, union: cells.length, ratio: (overlap / cells.length).toFixed(3) }
}
function tileBoard(g: World, n: number, shift: number, d: number, cx: number, split = false) {
  const { cells, overlap, union } = mask(n, shift, d)
  const pitch = 328 / (n + shift)
  // A full-size solid face sorts in front of the distant half of the mask
  // in the painter's algorithm. Draw a separate base under each visible cell.
  for (const p of cells) {
    const x = cx + pitch * (p.x - (n + shift - 1) / 2),
      z = pitch * (p.y - (n - 1) / 2)
    const h = 8 + 12 * Math.max(0, 1 - Math.abs(g.phase * (n + shift + 3) - p.x - 1))
    const both = p.truth && p.guess
    if (!split || p.truth) g.box([x, -40, z], [pitch * 0.98, 14, pitch * 0.98], navy)
    if (split) {
      if (p.truth) g.box([x, -32 + h / 2, z], [pitch * 0.95, h, pitch * 0.95], blue)
      if (p.guess) g.box([x, 65 + 43 * pulse(g), z], [pitch * 0.95, 12, pitch * 0.95], amber)
    } else {
      const size = both ? h + 12 : h
      g.box(
        [x, -32 + size / 2, z],
        [pitch * 0.96, size, pitch * 0.96],
        both ? teal : p.truth ? blue : amber,
      )
    }
  }
  if (!split) g.label([cx, -86, (n * pitch) / 2], overlap + ' shared / ' + union, g.ink, 24, 335)
}
const camera: [number, number] = [0.1, 0.99]
function compareBands(g: World, d: number) {
  tileBoard(g, 8, 1, 4, -208)
  tileBoard(g, 8, 1, d, 208)
  g.label([-208, 75, -165], 'Whole · 0.778', g.ink, 24, 350)
  g.label([208, 75, -165], 'Edge · ' + mask(8, 1, d).ratio, g.ink, 24, 350)
}
const boundary: ResearchLesson = {
  id: 'boundary-iou',
  after: 'segmentation-training',
  title: 'Boundary IoU',
  subtitle: 'A mask can cover most of a part while missing its edge.',
  terms: ['Boundary IoU', 'Segmentation', 'Intersection over union', 'Erosion', 'Resolution'],
  guide: {
    intro:
      'A camera marks a square part for a cutting machine. The predicted outline slips one pixel to the right. Most of the part still overlaps. How much of the actual edge did the model find?',
    steps: [
      {
        tab: 'Situation',
        title: 'Line up the prediction and the true mask',
        view: [0.2, 0.63],
        height: 468,
        control: ['Offset in pixels', 0, 3, 1, 1],
        note: (n) =>
          'Blue is the true 8 × 8 part. Orange is the prediction, lifted so you can see both. Slide it sideways. ' +
          mask(8, n, 4).overlap +
          ' of the 64 true pixels still overlap. Return to one pixel for the comparison.',
        draw: (g, n) => {
          tileBoard(g, 8, n, 4, 0, true)
          g.heading('Orange prediction above the blue part', g.ink, 22, true)
        },
      },
      {
        tab: 'Overlap',
        title: 'Keep just the outer row of each mask',
        view: camera,
        height: 508,
        note: 'Fix the offset at one pixel. Teal pixels belong to both sets. Blue belongs only to the label and orange only to the prediction. The entire masks share 56 of 72 pixels in their union. Their one-pixel inner rims share only 14 of 42.',
        draw: (g) => compareBands(g, 1),
      },
      {
        tab: 'Width',
        title: 'What counts as an edge pixel?',
        view: camera,
        height: 508,
        control: ['Inner band width', 1, 4, 1, 2],
        note: (d) =>
          'Keep ' +
          d +
          ' pixel ' +
          (d === 1 ? 'layer' : 'layers') +
          ' inside each outline. The boundary score is ' +
          mask(8, 1, d).ratio +
          '. ' +
          (d === 4
            ? 'At width four there is no interior left to remove, so both scores agree.'
            : 'Widening the band includes more interior. The model made exactly the same prediction.'),
        draw: compareBands,
      },
      {
        tab: 'Resolution',
        title: 'Double the pixels, keep the same physical slip',
        view: camera,
        height: 508,
        control: ['Resolution multiplier', 1, 3, 1, 2],
        note: (r) =>
          'The part is ' +
          8 * r +
          ' pixels wide and the slip is ' +
          r +
          ' ' +
          (r === 1 ? 'pixel' : 'pixels') +
          '. Left keeps a one-pixel band. Right scales its width with the image. ' +
          (r === 1
            ? 'Try doubling the resolution.'
            : 'Scaling the band preserves this example’s original 0.333 score.'),
        draw: (g, r) => {
          tileBoard(g, 8 * r, r, 1, -208)
          tileBoard(g, 8 * r, r, r, 208)
          g.label([-208, 75, -165], 'Fixed · ' + mask(8 * r, r, 1).ratio, g.ink, 24, 350)
          g.label([208, 75, -165], 'Scaled · 0.333', g.ink, 24, 350)
        },
      },
    ],
    recall: [
      [
        'Which pixels count in the denominator of Boundary IoU?',
        'Pixels in either inner rim',
        'All image pixels',
        'Count the union of the two rims once. Background outside both has no vote.',
      ],
      [
        'The model stayed fixed while the band widened. Did a higher score prove the model improved?',
        'No',
        'Yes',
        'Changing the measurement changed the result. Compare models with the same band policy.',
      ],
    ],
  },
  review: ['Overlap', 'Width'],
  math: {
    title: 'Build the two rims independently',
    explanation:
      'Erode a mask by removing d outer layers, then subtract the eroded interior from the original mask. Call the remaining pixels its rim. Do this separately for the prediction P and the label G. Here the squares use a one-pixel border removed on all four sides per layer.',
    formula: 'Boundary IoU = |rim(P) ∩ rim(G)| ÷ |rim(P) ∪ rim(G)|',
    takeaway:
      'Each 8 × 8 square has 64 − 36 = 28 rim pixels at width one. Only seven on top and seven on the bottom coincide. The union contains 28 + 28 − 14 = 42. A perfect boundary score can hide interior errors. Report whole-mask IoU alongside it.',
  },
  experiment:
    'Run both measurements at three resolutions. Change the offset to zero in the second call to rim. Now try a fixed two-pixel offset at every size. Which comparison keeps the physical error constant?',
  python: `def rim(n, offset, width):
    return {(x + offset, y) for x in range(n) for y in range(n)
            if min(x, y, n - 1 - x, n - 1 - y) < width}

def iou(n, shift, width):
    a = rim(n, 0, width)
    b = rim(n, shift, width)
    return round(len(a & b) / len(a | b), 3)

for r in (1, 2, 3):
    n = 8 * r
    print(n, iou(n, r, n), iou(n, r, 1), iou(n, r, r))`,
  output: '8 0.778 0.333 0.333\n16 0.778 0.304 0.333\n24 0.778 0.296 0.333',
  check: [
    'Two teams evaluate the same images with bands of one and four pixels. Can the scores alone settle which model traces edges better?',
    'No, rerun both with one agreed rule',
    'Yes, compare the larger scores',
    'Choose a width tied to the image scale or the physical tolerance before evaluating either model. Measure both under that rule.',
  ],
  research: {
    question: 'Does channel and spatial attention improve edge accuracy on the smallest parts?',
    method:
      'Use the paired plain and CBAM U-Net predictions from the segmentation project. Freeze mask thresholds and the band policy on validation scenes. Separate small and large parts using a predefined area cutoff. Report paired changes in both scores and resample whole scenes to estimate uncertainty.',
    limitation:
      'Thin parts can lie entirely inside a narrow band. Report how empty masks are scored. Pixel overlap alone cannot state the largest physical displacement of a cutting path. Check edge distances and annotation agreement separately.',
    papers: [['Cheng et al. · Boundary IoU (CVPR 2021)', 'https://arxiv.org/abs/2103.16562']],
  },
}

export const researchVisionSearch: ResearchLesson[] = [tree, boundary]
