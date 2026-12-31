import { trainingWalks } from './walkNeuralTraining'
import { signalWalks } from './walkNeuralSignals'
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
  violet,
  gold,
  tag,
  move,
  deck,
  tile,
  send,
  arc,
  n,
  volume,
  ring,
  cylinder,
} from './walkNeuralKit'
import { decoderBlock, transformerScene } from './transformSpace'
import { language } from './math'

const share = (gap: number) => 1 / (1 + Math.exp(-gap))
const pct = (x: number) => Math.round(x * 100) + '%'
function book(g: World, p: Vec, ocean: boolean) {
  const color = ocean ? blue : orange
  g.box(move(p, 0, -16), [152, 7, 203], color)
  g.box(p, [146, 29, 196], white)
  g.box(move(p, 0, 17), [152, 6, 203], color)
  g.box(move(p, -72, 0), [11, 38, 203], navy)
  if (ocean) {
    for (let j = -1; j <= 1; j++)
      for (let i = -10; i < 10; i++) {
        const point = (t: number) => move(p, 5.7 * t, 23, 27 * j + Math.sin(t * 0.55 + g.time * 3) * 9)
        g.line(point(i), point(i + 1), white, 4)
      }
  } else
    for (let i = -1; i <= 1; i++) {
      const c = move(p, i * 34, 24, 0)
      g.box(c, [29, 9, 113 - i * 18], gold)
      for (let k = -2; k <= 2; k++) g.box(move(c, 0, 7, k * 17), [14, 8, 8], white)
    }
}
function vectors(g: World, score: number, second: boolean) {
  const origin: Vec = [-163, -55, 131]
  const point = (x: number, y: number): Vec => move(origin, 169 * x, 0, -140 * y)
  deck(g, [0, -64, 0], 733, 364)
  for (let i = -1; i <= 3; i++) g.line(point(i, -0.24), point(i, 2.2), white, 2)
  for (let j = 0; j < 3; j++) g.line(point(-1, j), point(3, j), white, 2)
  const p = point(score, 1.55)
  send(g, origin, p, teal, 7)
  send(g, origin, point(1, 0), blue, 7)
  g.label(move(p, 0, 44), 'Waves', g.ink, 25, 156)
  g.label(move(point(1, 0), 0, -25, 65), 'ocean', g.ink, 25, 144)
  g.line(p, point(score, 0), teal, 3, 0.76)
  g.ball(point(score, 0), 10, teal)
  g.label(move(point(score, 0), 0, 35), 'Score ' + n(score), g.ink, 20, 112)
  if (second) {
    const q = move(point(1, 0.45), 0, 99)
    send(g, origin, q, orange, 6)
    g.line(q, point(1, 0), orange, 2)
    g.label(move(q, 0, 45), 'Cities · 1', g.ink, 23, 175)
  }
}
const wordVectors: Guide = {
  intro:
    'At the library, a search for “ocean” brings up a book called Waves. The word “ocean” is missing from the title. What could a search engine be matching?',
  steps: [
    {
      tab: 'Situation',
      title: 'Compare meanings behind the titles',
      view: [0.13, 0.72],
      note: 'A model can learn a list of numbers for each word or title. That list is an embedding. We can draw a short list as an arrow.',
      draw(g) {
        book(g, [-218, 0, 0], true)
        book(g, [218, 0, 0], false)
        tile(g, [0, 0, 0], 'ocean', teal, 120)
        arc(g, [-61, 10, 0], [-139, 10, 0], 86)
        arc(g, [61, 10, 0], [139, 10, 0], 86, 0, orange)
        tag(g, -218, -93, 'Waves', 180, 97)
        tag(g, 218, -93, 'Cities', 180, 97)
      },
    },
    {
      tab: 'Projection',
      title: 'Look at the part pointing along the query',
      control: ['Waves coordinate along “ocean”', -1, 3, 0.5, 2],
      view: [0.04, 0.82],
      note: (x) =>
        'The blue query is one unit long. Its dot product with Waves is ' +
        x +
        '. Follow the teal guide line down to the query axis. The sideways component adds nothing.',
      draw: (g, x) => vectors(g, x, false),
    },
    {
      tab: 'Compare',
      title: 'Both books compete for the same search',
      view: [0.04, 0.8],
      note: (_, v) =>
        'Cities scores 1. Waves scores ' +
        v[1] +
        '. ' +
        (v[1] === 1
          ? 'They tie, even though the arrows differ.'
          : v[1] > 1
            ? 'Waves ranks first.'
            : 'Cities ranks first. A poor embedding can miss the right book.'),
      draw: (g, _, v) => vectors(g, v[1], true),
    },
    {
      tab: 'Result',
      title: 'What can a click teach the model?',
      note: (_, v) =>
        'Softmax gives Waves ' +
        pct(share(v[1] - 1)) +
        ' of the two-book probability. If Waves is the correct title, the loss slope for its score is ' +
        n(share(v[1] - 1) - 1) +
        '. Training pushes that score up.',
      draw(g, _, v) {
        const p = share(v[1] - 1)
        for (let i = 0; i < 2; i++) {
          const x = i ? 202 : -202
          book(g, [x, 47, -48], !i)
          volume(g, x, i ? 1 - p : p, i ? orange : teal, 260, -71)
          tag(g, x, -144, (i ? 'Cities · ' : 'Waves · ') + pct(i ? 1 - p : p))
        }
      },
      view: [0.09, 0.57],
    },
  ],
  recall: [
    [
      'Why can Waves match “ocean”?',
      'Their vectors align',
      'Both titles contain “ocean”',
      'Learned features can match even when the words differ.',
    ],
    [
      'Two books get equal scores. What share goes to Waves?',
      '50%',
      '100%',
      'Softmax assigns equal shares to equal scores.',
    ],
  ],
}
function fire(g: World, x: number) {
  deck(g, [x, -75, 0], 203, 164)
  for (let i = -1; i <= 1; i++) g.box([x, -57, i * 32], [147, 26, 27], navy)
  for (let i = 0; i < 11; i++) {
    const t = (g.phase * 2 + i * 0.27) % 1
    const c: Vec = [x + Math.sin(i * 2) * 39 * (1 - t), -25 + 149 * t, Math.cos(i * 3) * 32]
    g.ball(c, 35 - 25 * t, i % 2 ? orange : gold, 1 - 0.55 * t)
  }
}
function warmHead(g: World, gap: number, stage: number) {
  const a: Vec = [-245, 63, -62],
    b: Vec = [246, 63, -62],
    q: Vec = [0, -72, 83]
  const p = share(gap)
  tile(g, a, 'fire', orange)
  tile(g, b, 'and', blue)
  tile(g, q, stage === 2 ? n(2 * p - 1) : 'felt', teal, 149)
  for (const [j, c] of [a, b].entries()) {
    const w = j ? 1 - p : p,
      from = move(c, 0, -23, 16),
      to = move(q, j ? 73 : -73, 15, -12)
    send(g, stage ? from : to, stage ? to : from, j ? blue : orange, stage ? 3 + w * 20 : 5)
    tag(
      g,
      c[0],
      c[1] + 75,
      stage === 0 ? 'Match ' + (j ? 0 : gap) : stage === 1 ? pct(w) : pct(w) + ' × ' + (j ? '−1' : '+1'),
      204,
      c[2],
    )
  }
  tag(g, 0, -148, stage === 2 ? 'Mixed message' : stage ? 'Attention' : 'Query', 208, 65)
}
const attention: Guide = {
  intro:
    'Your keyboard needs to finish “We saw a fire and felt …”. It has six words to look back at. How does it give the right earlier clue more influence?',
  steps: [
    {
      tab: 'Situation',
      title: 'Which earlier word hints at warmth?',
      note: '“Fire” carries a temperature clue. “And” tells us little about temperature. To see how attention works, we’ll compare just these two words.',
      draw(g) {
        fire(g, -258)
        tile(g, [0, 0, 0], 'and', blue)
        tile(g, [267, 0, 0], 'felt …', teal)
        arc(g, [-175, 11, 0], [194, 11, 0], 124, -34, orange, 8)
        arc(g, [59, 0, 0], [194, 0, 0], 44)
        tag(g, -258, -124, 'fire')
        tag(g, 267, -124, 'Next word?')
      },
    },
    {
      tab: 'Match',
      title: 'Ask a question at “felt”',
      note: '“Felt” asks which word hints at temperature. Its question is a list of numbers called a query. Each word offers another list called a key. Here the query scores “fire” at 2 and “and” at 0.',
      draw: (g) => warmHead(g, 2, 0),
    },
    {
      tab: 'Shares',
      title: 'Turn matches into shares',
      control: ['Match for “fire”', -2, 4, 0.25, 2],
      note: (x) =>
        'Softmax turns the matches into positive shares totaling 100%. Fire gets ' +
        pct(share(x)) +
        ' and “and” gets ' +
        pct(1 - share(x)) +
        '. Make both matches zero to split them evenly.',
      draw: (g, x) => warmHead(g, x, 1),
    },
    {
      tab: 'Result',
      title: 'Each word sends a value back',
      note: (_, v) =>
        'The information a word sends is its value. We use +1 and −1 to show how opposite signals mix. The minus sign is just a test value for “and”. Multiply each value by its share and add to get ' +
        n(2 * share(v[2]) - 1) +
        ' at “felt”.',
      draw: (g, _, v) => warmHead(g, v[2], 2),
    },
  ],
  recall: [
    [
      'What decides a match score?',
      'A query and a key',
      'Two values',
      'A query compares with keys. Values carry the messages.',
    ],
    [
      'If both values become +1, what is the mixture?',
      '+1',
      'Zero',
      'The shares always add to one, regardless of the matches.',
    ],
  ],
}
function objects(g: World, verb: string) {
  const p: Vec = [-266, -52, 0],
    q: Vec = [266, -52, 0]
  deck(g, p, 162, 155)
  deck(g, q, 162, 155)
  const scale = verb === 'melted' ? 1 - 0.47 * g.phase : 1
  g.box(move(p, 0, 51 * scale), [101 * scale, 101 * scale, 101 * scale], cyan, 0.72)
  g.box(move(p, -17, 65 * scale, 11), [31 * scale, 31 * scale, 28 * scale], white, 0.4)
  if (verb === 'melted') cylinder(g, p, 65, 9 * g.phase, teal)
  cylinder(g, q, 55, 116, orange)
  ring(g, move(q, 0, 115), 54, gold, 8)
  cylinder(g, move(q, 0, 115), 47, 3, navy)
  for (let j = 0; j < 20; j++) {
    const at = (t: number): Vec =>
      move(q, 54 + 34 * Math.sin((t * Math.PI) / 20), 59 + 34 * Math.cos((t * Math.PI) / 20))
    g.line(at(j), at(j + 1), orange, 10)
  }
  tile(g, [0, 0, 0], 'It ' + verb, teal, verb === 'shattered' ? 190 : 163)
  const suggested = verb === 'melted' ? -1 : verb === 'shattered' ? 1 : 0
  for (const x of [-1, 1])
    arc(
      g,
      [85 * x, 0, 0],
      [192 * x, 0, 0],
      73,
      -35,
      suggested && x !== suggested ? ice : blue,
      x === suggested ? 11 : 4,
    )
  tag(g, -266, -116, 'ice')
  tag(g, 266, -116, 'cup')
}
// A hypothetical change in scores, not a measurement from a trained model.
function nounScores(values: number[]) {
  const [iceMatch, cupMatch] = values[1] ? [1, values[2]] : [values[2], 1]
  return { iceMatch, cupMatch, p: share(iceMatch - cupMatch) }
}
const context: Guide = {
  intro:
    'A friend texts “The ice hit the cup. It melted.” What does “it” refer to? Covering the last word makes the answer less obvious.',
  steps: [
    {
      tab: 'Situation',
      title: 'Stop before the final verb',
      note: 'At “it”, both nouns are available. A model predicting the next word cannot use the verb yet. Its causal mask blocks future words.',
      draw: (g) => objects(g, '…'),
    },
    {
      tab: 'Context',
      title: 'Now let the model read the entire text',
      control: ['Final verb', 0, 1, 1, 0],
      note: (x) =>
        (x ? '“Shattered” makes the cup plausible.' : '“Melted” points to the ice.') +
        ' Swap the verb above. A model reading both ways can use this clue to update “it” before comparing the nouns in a later layer.',
      draw: (g, x) => objects(g, x ? 'shattered' : 'melted'),
    },
    {
      tab: 'Compete',
      title: 'Which noun matches the cue?',
      control: ['Match for the suggested noun', -1, 5, 0.5, 3],
      note: (_, v) =>
        'Adjust the match for ' +
        (v[1] ? 'cup' : 'ice') +
        '. The other match stays at 1. Turning those scores into shares gives ice ' +
        pct(nounScores(v).p) +
        ' of the attention between these nouns. This conversion is called softmax.',
      draw(g, _, v) {
        const { p, iceMatch, cupMatch } = nounScores(v)
        tile(g, [0, -83, 65], 'it', violet)
        for (let j = 0; j < 2; j++) {
          const k = j ? 1 : -1,
            c = j ? orange : blue
          tile(g, [235 * k, 47, -54], j ? 'cup' : 'ice', c)
          send(g, [235 * k, 18, -44], [72 * k, -67, 57], c, 4 + 21 * (j ? 1 - p : p))
          tag(g, 235 * k, 135, 'Match ' + (j ? cupMatch : iceMatch))
          tag(g, 208 * k, -108, pct(j ? 1 - p : p))
        }
      },
    },
    {
      tab: 'Result',
      title: 'Compare two possible endings',
      note: (_, v) =>
        'With “' +
        (v[1] ? 'shattered' : 'melted') +
        '”, ice gets ' +
        pct(nounScores(v).p) +
        '. Changing the verb swaps our example scores. A tie stays a tie. These numbers illustrate a possibility. Attention alone cannot prove a model’s reasoning.',
      draw(g, _, v) {
        const left = nounScores(v).p
        for (let j = 0; j < 2; j++) {
          const x = j ? 204 : -204,
            p = j ? 1 - left : left
          tile(g, [x, 91, -23], j === v[1] ? 'melted' : 'shattered', j ? orange : blue, 197)
          tankBar(g, x, p)
          tag(g, x, -111, 'Ice ' + pct(p) + ' · Cup ' + pct(1 - p), 288)
        }
      },
    },
  ],
  recall: [
    [
      'Can a causal decoder read “melted” while predicting it?',
      'No',
      'Yes',
      'Only the words through “it” can inform that prediction.',
    ],
    [
      'If both matches rise by 3, do the shares change?',
      'No',
      'Yes',
      'Softmax compares the difference between these scores.',
    ],
  ],
}
function tankBar(g: World, x: number, p: number) {
  deck(g, [x, -32, 0], 299, 91)
  g.box([x - 145 + 145 * p, -8, 0], [290 * p, 39, 76], blue)
  g.box([x + 145 * p, -8, 0], [290 * (1 - p), 39, 76], orange)
  g.ball([x - 145 + 290 * p, 18, 72 * g.phase - 36], 7, white)
}

function decoder(snow: number, q = 5) {
  return language(!!snow, 1, true, 1, q)
}
const transformers: Guide = {
  intro:
    'A writing app must complete “We saw a fire and felt …”. Replace fire with snowstorm. How can a single word change the prediction several places later?',
  steps: [
    {
      tab: 'Situation',
      title: 'Which word breaks the tie?',
      control: ['Temperature clue', 0, 1, 1, 0],
      note: (x) =>
        'Each word here is one token. Our hand-built model gives each token four numbers. “Felt” starts with equal heat and cold signals. How does “' +
        (x ? 'snowstorm' : 'fire') +
        '” make “' +
        (x ? 'cold' : 'warm') +
        '” the favorite?',
      view: [0.09, 0.47],
      draw: (g, x) => transformerScene(g, decoder(x), 0, !!x, 5),
    },
    {
      tab: 'Mask',
      title: 'Look back from one word at a time',
      control: ['Reading position', 1, 6, 1, 6],
      note: (x, v) =>
        'At “' +
        decoder(v[0]).words[x - 1] +
        '” the model can read this word and earlier words. A causal mask hides later words. ' +
        (x < 4 ? 'The clue is hidden. Try position 6.' : 'The clue is visible. Try position 3.'),
      view: [0.09, 0.43],
      draw: (g, x, v) => transformerScene(g, decoder(v[0], x - 1), 1, !!v[0], x - 1),
    },
    {
      tab: 'Heads',
      title: 'Same share, different message',
      note: (_, v) =>
        'One part of the model, an attention head, mixes temperature clues. At “felt” it gives ' +
        (100 * decoder(v[0]).rows[5].weights[3]).toFixed(1) +
        '% of its attention to “' +
        decoder(v[0]).words[3] +
        '”. Swap the clue. The share stays the same. Which bar grows taller?',
      view: [0.12, 0.52],
      draw: (g, _, v) => transformerScene(g, decoder(v[0]), 2, !!v[0], 5),
    },
    {
      tab: 'Add',
      title: 'What does “felt” keep?',
      note: (_, v) => {
        const m = decoder(v[0])
        const feature = v[0] ? 3 : 2
        return (
          'Follow the ' +
          (v[0] ? 'cold' : 'heat') +
          ' number at “felt”. The blue shortcut keeps the original ' +
          m.vectors[5][feature] +
          '. Add the mixed message of ' +
          m.joined[feature].toFixed(3) +
          ' to get ' +
          m.residual[feature].toFixed(3) +
          '. This shortcut is called a residual connection.'
        )
      },
      view: [0.15, 0.3],
      draw: (g, _, v) => transformerScene(g, decoder(v[0]), 3, !!v[0], 5),
    },
    {
      tab: 'Block',
      title: 'Gather clues, then refine each word',
      note: 'Follow “felt” from left to right. Attention mixes clues across words along the blue paths. A feed-forward network then edits each word separately. Add the two orange shortcuts and you have one transformer block.',
      view: [0.11, 0.69],
      draw: (g, _, v) =>
        decoderBlock(
          g,
          5,
          Array.from({ length: 6 }, (_, i) => decoder(v[0], i)),
        ),
    },
    {
      tab: 'Result',
      title: 'Back to the missing word',
      note: (_, v) => {
        const chances = decoder(v[0]).predictions
        return (
          'The model scores three endings using the updated numbers at “felt”. Softmax turns scores into chances. Warm gets ' +
          (100 * chances[0]).toFixed(1) +
          '%, cold ' +
          (100 * chances[1]).toFixed(1) +
          '% and tired ' +
          (100 * chances[2]).toFixed(1) +
          '%. To keep writing, append a chosen token and predict again.'
        )
      },
      view: [0.09, 0.47],
      draw: (g, _, v) => transformerScene(g, decoder(v[0]), 0, !!v[0], 5),
    },
  ],
  recall: [
    [
      'Can swapping “fire” for “snowstorm” change the numbers at “a”?',
      'No, the clue comes later',
      'Yes, all words see it',
      'At “a”, the causal mask only lets the model see “We saw a”. Both sentences start the same way.',
    ],
    [
      'What does 31.7% measure in the temperature head?',
      'Attention paid to the clue',
      'Chance of the next word',
      'That share controls how much of the clue reaches “felt”. The model scores possible endings after combining the messages.',
    ],
  ],
}
export const neuralWalks: Record<string, Guide> = {
  ...trainingWalks,
  ...signalWalks,
  'word-vectors': wordVectors,
  attention,
  'attention-in-context': context,
  transformers,
}
