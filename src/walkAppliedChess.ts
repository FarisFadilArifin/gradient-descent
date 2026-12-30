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
  track,
  move,
  arc,
  mix,
  cylinder,
  deck,
  tau,
} from './modelSceneKit'

type Piece = 'king' | 'rook' | 'pawn' | 'queen'
function piece(g: World, p: Vec, kind: Piece, black = false) {
  const body = black ? navy : kind === 'rook' ? ice : white,
    trim = black ? teal : blue
  const at = (h: number) => move(p, 0, h)
  cylinder(g, p, 20, 5, trim)
  cylinder(g, at(5), 17, 6, body)
  cylinder(g, at(10), 10, kind === 'pawn' ? 18 : 31, body)
  cylinder(g, at(14), 13, 4, trim)
  if (kind === 'pawn') {
    g.ball(at(29), 13, body)
    return
  }
  cylinder(g, at(36), 15, 6, trim)
  if (kind === 'king') {
    g.ball(at(44), 13, body)
    g.box(at(60), [6, 24, 6], trim)
    g.box(at(63), [21, 6, 6], trim)
  } else if (kind === 'queen') {
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5
      const c = move(p, 16 * Math.cos(a), 54, 16 * Math.sin(a))
      g.line(at(35), c, body, 7)
      g.ball(c, 5, gold)
    }
  } else {
    cylinder(g, at(42), 17, 7, body)
    for (const x of [-11, 11]) for (const z of [-11, 11]) g.box(move(p, x, 52, z), [9, 10, 9], body)
  }
}
const sq = (file: number, rank: number): Vec => [-144 + 54 * (file - 3.5), -12, (4.5 - rank) * 54]
function board(g: World, pin: boolean) {
  const c: Vec = [-144, -19, 0]
  deck(g, c, 440, 440)
  for (let file = 0; file < 8; file++)
    for (let rank = 1; rank <= 8; rank++) {
      const p = sq(file, rank)
      const lit = pin ? file === 4 : file === 3 && rank <= 5
      g.box(move(p, 0, -4), [53, 8, 53], lit ? '#80cfff' : (rank + file) % 2 ? '#5179b3' : '#e6f3ff')
    }
  piece(g, sq(6, 8), 'king', true)
  if (!pin) piece(g, sq(6, 1), 'king')
  for (const file of pin ? [4, 5] : [3, 4])
    g.label(move(sq(file, 1), 0, 0, 55), 'abcdefgh'[file], g.ink, 23)
  for (const r of pin ? [1, 2, 8] : [1, 5, 6]) g.label(move(sq(0, r), -48), String(r), g.ink, 21)
}
function card(g: World, name: string, value: string, note: string, color: string) {
  const p: Vec = [242, 25, -100]
  deck(g, move(p, 0, -52), 199, 109)
  g.label(move(p, 0, 122), name, g.ink, 22, 220)
  g.label(move(p, 0, 42), value, g.ink, 30, 228)
  g.label(move(p, 0, -191), note, g.ink, 22, 224)
  g.box(move(p, 0, -21), [151, 15, 18], color)
  const t = move(p, 75 * Math.sin(tau * g.phase), -8)
  g.ball(t, 8, color)
}
function pinScene(g: World, step: number, file = 5) {
  board(g, true)
  piece(g, sq(4, 1), 'king')
  piece(g, sq(4, 8), 'rook', true)
  const origin = sq(4, 2),
    dest = sq(file, 2)
  const crossing =
    step === 1
      ? Math.min(1, g.phase * 2)
      : step === 2
        ? 1
        : step === 3
          ? Math.max(0, 1 - g.phase * 2)
          : 0
  const rook = mix(origin, dest, crossing)
  piece(g, rook, 'rook')
  // The rook and king share a file. Point to the blocker even as the
  // pieces overlap in projection, keeping the ray to its right clear.
  const pointer = move(rook, -110, 81, -4)
  g.arrow(pointer, move(rook, -18, 43), blue, 4)
  g.label(move(pointer, -32, 21), 'Rook', g.ink, 22, 81)
  const open = Math.abs(rook[0] - origin[0]) > 24
  const hit = move(sq(4, open ? 1 : 2), 0, 18, -22)
  const start = move(sq(4, 8), 0, 18, 22)
  track(g, [start, hit], open ? orange : teal, 7)
  if (step === 1 || step === 3) {
    const from = move(step === 1 ? origin : dest, 0, 12)
    const to = move(step === 1 ? dest : origin, 0, 12)
    g.arrow(from, to, blue, 5)
  }
  if (!step) card(g, 'White rook', 'e2', 'Blocks the file', teal)
  else if (step === 1) card(g, 'Trial move', 'e2 → ' + 'abcdefgh'[file] + '2', 'Test king safety', blue)
  else if (step === 2) card(g, 'Black attacks', 'e1', 'Illegal move', orange)
  else card(g, 'Undo', 'Back to e2', 'King shielded', teal)
}
function capture(g: World, ply: number) {
  board(g, false)
  const q = sq(3, 1),
    r = sq(3, 5),
    p = sq(4, 6)
  if (ply === 0) {
    piece(g, q, 'queen')
    piece(g, r, 'rook', true)
    piece(g, p, 'pawn', true)
    arc(g, move(q, 0, 24), move(r, 0, 24), 72, 0, blue, 5)
  }
  if (ply === 1) {
    piece(g, r, 'queen')
    piece(g, p, 'pawn', true)
    arc(g, move(p, 0, 36), move(r, 0, 39), 40, 0, orange, 5)
  }
  if (ply === 2) {
    piece(g, r, 'pawn', true)
    track(g, [move(p, 0, 13), move(r, 0, 13)], orange, 5)
  }
  card(
    g,
    ['Before', 'After White', 'After Black'][ply],
    ['9 − 5 = 4', '9 − 0 = 9', '0 − 0 = 0'][ply],
    ['Queen vs rook', 'Gain 5', 'Lose 9'][ply],
    ply === 2 ? orange : blue,
  )
}
const signed = (x: number) => (x > 0 ? '+' + x : String(x))
function node(g: World, p: Vec, text: string, col: string, w = 126) {
  g.box(move(p, 0, -11), [w, 15, 59], navy)
  g.box(p, [w, 12, 58], col)
  g.label(move(p, 0, 24), text, g.ink, 24, w + 16)
}
function tree(g: World, stage: number, prune: boolean, value: number) {
  const root: Vec = [0, 119, -52]
  const top: Vec[] = [
    [-199, 7, -7],
    [199, 7, -7],
  ]
  const leaves: Vec[] = [
    [-309, -114, 57],
    [-99, -114, 57],
    [99, -114, 57],
    [309, -114, 57],
  ]
  const scores = prune ? [3, 5, value, 8] : [5, value, 1, 2]
  const results = [Math.min(scores[0], scores[1]), Math.min(scores[2], scores[3])]
  const skip = prune && value <= 3
  const best = results[0] >= results[1] ? 0 : 1
  for (let i = 0; i < 2; i++) {
    const current = top[i]
    const show = stage >= 2 || (stage === 1 && i === 0)
    const color = i === best && stage === 3 ? teal : blue
    if (stage === 3 && i === best) track(g, [current, root], teal, 7)
    else track(g, [root, current], stage === 3 ? ice : blue, 4, i * 0.5)
    const prefix = prune ? ['A', 'B'][i] : ['Take', 'Wait'][i]
    const score = prune && i === 1 && skip ? '≤ ' + value : signed(results[i])
    node(g, current, prefix + (show ? '  ' + score : ''), color, 161)
    for (let j = 2 * i; j < 2 * i + 2; j++) {
      const hidden = skip && j === 3 && stage >= 2
      const seen = stage > 0 && (!prune || i === 0 || stage >= 2)
      const lower = seen && show && scores[j] === results[i]
      const from = leaves[j]
      if (hidden) g.line(current, from, ice, 2)
      else if (lower) track(g, [from, current], teal, 6)
      else track(g, [current, from], ice, 3, j / 4)
      node(
        g,
        from,
        hidden ? 'Skipped' : !seen ? '?' : signed(scores[j]),
        hidden ? ice : lower ? teal : seen ? orange : ice,
        119,
      )
      if (hidden) g.line(move(from, -42, 16, -10), move(from, 42, 16, 16), orange, 4)
    }
  }
  node(
    g,
    root,
    stage === 3 ? 'White  ' + signed(results[best]) : 'White',
    stage === 3 ? teal : blue,
    156,
  )
  if (prune && stage >= 1) g.label([-252, 119, -54], 'α = 3', g.ink, 25)
  if (prune && stage >= 2) g.label([252, 119, -54], 'β = ' + value, g.ink, 25)
}
const view: [number, number] = [0.38, 0.9]
const treeView: [number, number] = [0.07, 0.37]
export const chessWalks: Record<string, Guide> = {
  'chess-engine': {
    intro:
      'Your chess app refuses to move a rook sideways, even though the path is clear. Look down the e-file, the column that leads to your king.',
    steps: [
      {
        tab: 'Situation',
        title: 'Which piece is shielding the king?',
        note: 'White’s rook on e2 blocks Black’s rook on e8. White’s king sits directly behind the blocker on e1.',
        view,
        draw(g) {
          pinScene(g, 0)
        },
      },
      {
        tab: 'Try a move',
        title: 'Slide the rook on a temporary board',
        note: (x) =>
          'A rook can reach ' +
          'abcdefgh'[x] +
          '2 in a straight line. Watch what happens on the blue column as the rook moves away.',
        control: ['Destination file (5 = f, 6 = g, 7 = h)', 5, 7, 1, 5],
        view,
        draw(g, x) {
          pinScene(g, 1, x)
        },
      },
      {
        tab: 'Check',
        title: 'Does Black now attack the king?',
        note: 'Follow the orange line all the way to e1. White cannot end a turn in check. The rook is pinned to the king.',
        view,
        draw(g, _, v) {
          pinScene(g, 2, v[1])
        },
      },
      {
        tab: 'Result',
        title: 'Reject the move and restore the board',
        note: 'The engine returns the rook to e2 and restores White’s turn. It can test another move from the same position. Moving along the file could still block the attack.',
        view,
        draw(g, _, v) {
          pinScene(g, 3, v[1])
        },
      },
    ],
    recall: [
      [
        'Why is e2 to f2 illegal?',
        'It exposes the king',
        'A rook cannot move sideways',
        'A legal move must leave your king safe.',
      ],
      [
        'Before testing another move, what must the engine restore?',
        'Board and turn',
        'Only the moved piece’s color',
        'Every candidate starts from the same position and player to move.',
      ],
    ],
  },
  'chess-evaluation': {
    intro:
      'Your queen can take a rook on d5. You are about to gain five points. Is the queen safe once it lands?',
    steps: [
      {
        tab: 'Situation',
        title: 'Count the two pieces being traded',
        note: 'Use rough values in pawns. White’s queen is worth nine and Black’s rook five. These two pieces give White a four-point edge. Other material stays fixed.',
        view,
        draw(g) {
          capture(g, 0)
        },
      },
      {
        tab: 'Capture',
        title: 'The rook disappears. What can Black do?',
        note: 'White’s queen takes the rook on d5. The temporary gain is five. The orange arc shows a pawn on e6 that can capture diagonally.',
        view,
        draw(g) {
          capture(g, 1)
        },
      },
      {
        tab: 'Reply',
        title: 'Slide through both turns',
        control: ['Moves played', 0, 2, 1, 2],
        note: (x) =>
          [
            'The two pieces contribute +4 to White’s score.',
            'White takes the rook. The contribution rises to +9.',
            'Black takes the queen. Both traded pieces are gone. Their contribution is zero.',
          ][x],
        view,
        draw(g, x) {
          capture(g, x)
        },
      },
      {
        tab: 'Result',
        title: 'Measure the change from the starting position',
        note: 'The complete exchange gains five and loses nine. That leaves White four points worse off. Search through immediate recaptures before accepting a score.',
        draw(g) {
          const a: Vec = [-254, -42, 0],
            b: Vec = [0, -42, 0],
            c: Vec = [254, -42, 0]
          for (const p of [a, b, c]) deck(g, p, 148, 125)
          piece(g, a, 'rook', true)
          piece(g, b, 'queen')
          for (let i = 0; i < 4; i++) cylinder(g, move(c, 0, i * 14), 30, 11, orange)
          arc(g, move(a, 43, 37), move(b, -45, 37), 50)
          arc(g, move(b, 47, 37), move(c, -44, 37), 50, 0, orange)
          g.label(move(a, 0, -83), 'Gain 5', g.ink, 24)
          g.label(move(b, 0, -83), 'Lose 9', g.ink, 24)
          g.label(move(c, 0, -83), 'Net −4', g.ink, 24)
        },
      },
    ],
    recall: [
      [
        'Why does checking only White’s move mislead us?',
        'It misses the recapture',
        'The rook has no value',
        'Black can take the queen on the next move.',
      ],
      [
        'What does −4 measure?',
        'Change in White’s material',
        'The value of a pawn',
        'The queen cost nine and the rook gained five.',
      ],
    ],
  },
  minimax: {
    intro:
      'In a chess puzzle you can take a piece or play quietly. Your opponent sees the same board. Which choice holds up against the strongest reply?',
    steps: [
      {
        tab: 'Situation',
        title: 'Each move gives Black a choice',
        note: 'Start at White. Each branch represents one move. The two endings beneath it represent Black’s possible replies. Every score is from White’s perspective.',
        view: treeView,
        draw(g) {
          tree(g, 0, false, -4)
        },
      },
      {
        tab: 'Minimize',
        title: 'Give Black the lower score',
        control: ['Score after the second reply', -5, 5, 1, -4],
        note: (x) =>
          'After the capture, White could get +5 or ' +
          signed(x) +
          '. Black can hold White to ' +
          signed(Math.min(5, x)) +
          '. Change the second reply to see when the capture improves.',
        view: treeView,
        draw(g, x) {
          tree(g, 1, false, x)
        },
      },
      {
        tab: 'Compare',
        title: 'Apply the same rule to the quiet move',
        note: (_, v) =>
          'Black chooses +1 over +2 after the quiet move. Compare that +1 with ' +
          signed(v[1]) +
          ' after the capture. These are the worst outcomes for White in this tree.',
        view: treeView,
        draw(g, _, v) {
          tree(g, 2, false, v[1])
        },
      },
      {
        tab: 'Result',
        title: 'White takes the larger guarantee',
        note: (_, v) =>
          (v[1] === 1
            ? 'The moves tie. This example takes the piece.'
            : v[1] > 1
              ? 'Taking the piece now has the stronger guarantee.'
              : 'The quieter move protects White better.') +
          ' Minimax alternates these choices. Deeper replies might change the answer.',
        view: treeView,
        draw(g, _, v) {
          tree(g, 3, false, v[1])
        },
      },
    ],
    recall: [
      [
        'Why choose the smaller score at Black’s turn?',
        'Scores favor White',
        'Black always makes mistakes',
        'Black tries to reduce White’s result.',
      ],
      [
        'Does the result guarantee a win beyond this tree?',
        'No',
        'Yes',
        'A deeper search may reveal replies beyond the evaluated positions.',
      ],
    ],
  },
  'alpha-beta': {
    intro:
      'Your chess clock is running down. You already found a reasonable move. How soon can you prove that another move cannot improve it?',
    steps: [
      {
        tab: 'Situation',
        title: 'Which endings actually need a score?',
        note: 'White wants the higher score. Black chooses the lower reply. Explore A first so you have a result to compare against B.',
        view: treeView,
        draw(g) {
          tree(g, 0, true, 2)
        },
      },
      {
        tab: 'Alpha',
        title: 'Move A guarantees three points',
        note: 'Black can choose 3 or 5. The lower score is 3. White can already secure that much. This lower bound is called alpha, written α.',
        view: treeView,
        draw(g) {
          tree(g, 1, true, 2)
        },
      },
      {
        tab: 'Beta',
        title: 'Try the first reply under B',
        control: ['First reply to B', 0, 7, 1, 2],
        note: (x) =>
          'Black has a reply worth ' +
          x +
          ' to White. This gives an upper bound called beta, written β. ' +
          (x <= 3
            ? 'B cannot beat 3, so skip the other reply.'
            : 'B could beat 3. Inspect the other reply, worth 8.'),
        view: treeView,
        draw(g, x) {
          tree(g, 2, true, x)
        },
      },
      {
        tab: 'Result',
        title: 'Stop only when the bounds meet or cross',
        note: (_, v) =>
          v[2] <= 3
            ? 'White keeps A. Even a brilliant hidden ending for White would be optional for Black. The skipped score cannot change the best value.'
            : 'White chooses B. Its lower reply is worth ' +
              v[2] +
              '. All four endings were needed in this order.',
        view: treeView,
        draw(g, _, v) {
          tree(g, 3, true, v[2])
        },
      },
    ],
    recall: [
      [
        'When can we stop searching B here?',
        'β ≤ α',
        'β > α',
        'An upper limit no higher than our guarantee cannot improve that guarantee.',
      ],
      [
        'What does good move ordering change at fixed depth?',
        'How many replies we inspect',
        'The best minimax value',
        'Ordering can expose a cutoff sooner without changing the best score.',
      ],
    ],
  },
}
