import { specs } from './walkLibrary.ts'
import {
  displayValue,
  program,
  variables,
  type Plot,
  type Recording,
  type WalkSpec,
} from './walkSpec.ts'
import walkValues from './walkValues.json' with { type: 'json' }

// The diagram, explanation and runnable source share each example's inputs.
type Line = [source: string, value: string, explanation: string]
export type Scene =
  | Plot
  | { kind: 'apple'; grams: number; actual: boolean }
  | { kind: 'receipts'; ids: string[]; prices: Record<string, number> }
  | { kind: 'loss'; target: number }
  | { kind: 'rent'; area: number; rent: number }
  | { kind: 'alarms'; bad: number; hits: number; falseAlarms: number }
  | { kind: 'neuron'; red: number; z: number }
  | { kind: 'edge'; row: number[] }
  | { kind: 'attention'; score: number; share: number }
  | { kind: 'mask'; tokens: string[]; i: number }

export type Trace = { lines: Line[]; scene: Scene; output: string }
export type Walk = {
  title: string
  input: string
  choices: string[]
  initial: number
  trace: (choice: number) => Trace
}

const bool = (x: boolean) => (x ? 'True' : 'False')
const fixed = (x: number, digits = 2) => Number(x.toFixed(digits))
const quoted = (a: string[]) => '[' + a.map((x) => '"' + x + '"').join(', ') + ']'
const pct = (x: number) => fixed(x * 100, 1) + '%'

const illustratedWalks: Record<string, Walk> = {
  'first-lab': {
    title: 'Can a heavier apple still be small?',
    input: 'Apple weight',
    choices: ['140 g', '160 g', '180 g'],
    initial: 1,
    trace(choice) {
      const grams = [140, 160, 180][choice]
      const actual = [true, false, true][choice]
      const large = grams >= 150
      const output = bool(large === actual)
      return {
        scene: { kind: 'apple', grams, actual },
        output,
        lines: [
          [
            'grams = ' + grams,
            grams + ' g',
            'The scale gives Python one clue about the apple. The equals sign stores that reading under the name grams.',
          ],
          [
            'cutoff = 150',
            'cutoff = 150 g',
            'The sorter uses 150 grams as its dividing line. Anything on the line counts as large.',
          ],
          [
            'large = grams >= cutoff',
            'large = ' + bool(large),
            grams +
              ' is ' +
              (large ? 'at least' : 'below') +
              ' 150, so the model guesses ' +
              (large ? 'large' : 'small') +
              '. The comparison gives a yes or no answer.',
          ],
          [
            'actual = ' + bool(actual),
            'actual = ' + bool(actual),
            'A person measured this apple and labeled it ' +
              (actual ? 'large' : 'small') +
              '. We only reveal that label after the guess.',
          ],
          [
            'correct = large == actual',
            'correct = ' + output,
            'The double equals sign compares the guess with the label. ' +
              (large === actual
                ? 'They agree on this apple.'
                : 'They disagree. Weight alone can be misleading.'),
          ],
          [
            'print(correct)',
            output,
            large === actual
              ? 'The guess was right. Try 160 g and check it again.'
              : 'False means the guess was wrong. Compare 140 g and 160 g. Which one did the person call large?',
          ],
        ],
      }
    },
  },
  python: {
    title: 'Did the register count a sale twice?',
    input: 'Receipt IDs',
    choices: ['A A B', 'A B B', 'A A A'],
    initial: 0,
    trace(choice) {
      const ids = ['AAB', 'ABB', 'AAA'][choice].split('')
      const prices: Record<string, number> = { A: 12, B: 8 }
      const unique = [...new Set(ids)].sort()
      const bill = unique.map((id) => prices[id])
      const total = bill.reduce((a, b) => a + b, 0)
      const raw = ids.reduce((sum, id) => sum + prices[id], 0)
      return {
        scene: { kind: 'receipts', ids, prices },
        output: String(total),
        lines: [
          [
            'ids = ' + quoted(ids),
            '3 messages',
            'The register sometimes resends a receipt. A repeated ID refers to the same sale, even if the messages arrive apart.',
          ],
          [
            'paid = {"A": 12, "B": 8}',
            'A → $12   B → $8',
            'A dictionary pairs each order ID with its price in dollars. Looking up paid["A"] gives 12.',
          ],
          [
            'seen = sorted(set(ids))',
            quoted(unique),
            'A set keeps each ID once. Sorting the result gives a predictable order for the next line.',
          ],
          [
            'bill = [paid[k] for k in seen]',
            'bill = [' + bill.join(', ') + ']',
            'Read this from the loop outward. For each ID k in seen, look up its price and add it to a new list.',
          ],
          [
            'total = sum(bill)',
            'total = $' + total,
            'Adding every message would give $' +
              raw +
              '. Summing one price per order removes $' +
              (raw - total) +
              ' in repeat charges.',
          ],
          [
            'print(total)',
            '$' + total,
            unique.length === 1
              ? 'The same sale arrived three times. Compare that with A A B. How much does one new order add?'
              : 'A A B and A B B both print 20. The repeated receipt changes, but the two unique sales are still A and B.',
          ],
        ],
      }
    },
  },
  'gradient-descent': {
    title: 'Can a bigger step make the error worse?',
    input: 'Learning rate',
    choices: ['0.5', '0.8', '1.1'],
    initial: 1,
    trace(choice) {
      const rate = [0.5, 0.8, 1.1][choice]
      const target = fixed(2 - rate * 4)
      const output = (target * target).toFixed(2)
      return {
        scene: { kind: 'loss', target },
        output,
        lines: [
          [
            'w = 2',
            'w = 2',
            'The dot starts at weight 2. Its height is the loss, w squared. We want to reach the bottom of the bowl.',
          ],
          [
            'rate = ' + rate,
            'rate = ' + rate,
            'The learning rate sets how much of the slope to use. Try a different rate without changing the starting point.',
          ],
          [
            'slope = 2 * w',
            'slope = 4',
            'The slope of w squared is twice w. At 2 the slope is positive, so the way downhill is to the left.',
          ],
          [
            'step = rate * slope',
            'step = ' + rate * 4,
            rate +
              ' × 4 gives a move of ' +
              rate * 4 +
              ' units. The bottom is only 2 units away. Where will the dot land?',
          ],
          [
            'w = w - step',
            'w = ' + target,
            'Python calculates the right side using the old weight, then replaces it with ' +
              target +
              '. ' +
              (target === 0 ? 'That lands exactly at the minimum.' : 'The step crosses zero.'),
          ],
          [
            'print(f"{w**2:.2f}")',
            'loss = ' + output,
            'The **2 squares w. The .2f keeps two decimal places. Loss went from 4.00 to ' +
              output +
              '. ' +
              (target < -2
                ? 'The dot climbed higher than it started.'
                : 'Try 1.1 and watch the landing height.'),
          ],
        ],
      }
    },
  },
  bayes: {
    title: 'When the scanner beeps, how often is it right?',
    input: 'Faulty parts in 10,000',
    choices: ['100', '500', '1,000'],
    initial: 0,
    trace(choice) {
      const bad = [100, 500, 1000][choice]
      const hits = bad * 0.95,
        falseAlarms = (10000 - bad) * 0.05
      const rate = hits / (hits + falseAlarms)
      const output = (rate * 100).toFixed(1)
      return {
        scene: { kind: 'alarms', bad, hits, falseAlarms },
        output,
        lines: [
          [
            'bad = ' + bad,
            bad + ' faults',
            'Start with 10,000 parts. The scanner will see very different numbers of good and faulty parts.',
          ],
          [
            'good = 10000 - bad',
            10000 - bad + ' good parts',
            'Subtract the faulty parts from the whole batch. Every good part is another chance for a false alarm.',
          ],
          [
            'hits = bad * 0.95',
            hits + ' true alarms',
            'The scanner catches 95% of faults. That tells us how often it beeps when a part really is faulty.',
          ],
          [
            'noise = good * 0.05',
            falseAlarms + ' false alarms',
            'The scanner also flags 5% of good parts. That small percentage creates ' +
              falseAlarms +
              ' extra beeps.',
          ],
          [
            'rate = hits / (hits + noise)',
            hits + ' ÷ ' + (hits + falseAlarms),
            'Now start with the beeps. Divide the true alarms by all alarms to find the fraction that signal a real fault.',
          ],
          [
            'print(round(100 * rate, 1))',
            output + '%',
            'Of all flagged parts, ' +
              output +
              '% are faulty. Change the number of faults. The scanner settings stay exactly the same.',
          ],
        ],
      }
    },
  },
  'linear-regression': {
    title: 'Is the apartment priced above the line?',
    input: 'Floor area',
    choices: ['40 m²', '50 m²', '60 m²'],
    initial: 1,
    trace(choice) {
      const area = [40, 50, 60][choice],
        rent = 300 + 22 * area,
        gap = 1500 - rent
      return {
        scene: { kind: 'rent', area, rent },
        output: String(gap),
        lines: [
          [
            'area = ' + area,
            area + ' m²',
            'The listing costs $1,500 a month. Its floor area gives the model one clue about the rent.',
          ],
          [
            'base = 300',
            'base = $300',
            'The intercept is the starting height of the line. It adds the same $300 to every prediction.',
          ],
          [
            'space = 22 * area',
            'space = $' + 22 * area,
            'The slope is $22 per square meter. Multiply that by ' + area + ' to price the space.',
          ],
          [
            'rent = base + space',
            'rent = $' + rent,
            'Add the fixed amount and the cost of the space. That puts the predicted price on the blue line.',
          ],
          [
            'gap = 1500 - rent',
            'gap = ' + gap,
            'Subtract the prediction from the listing. This signed difference is the residual. The vertical segment shows its size.',
          ],
          [
            'print(gap)',
            String(gap),
            'The listing is $' +
              Math.abs(gap) +
              (gap < 0 ? ' below' : ' above') +
              ' the prediction. Compare 50 and 60 m². Why does the sign flip?',
          ],
        ],
      }
    },
  },
  'neural-networks': {
    title: 'When does a neuron go quiet?',
    input: 'Redness',
    choices: ['0.2', '0.5', '0.8'],
    initial: 2,
    trace(choice) {
      const red = [0.2, 0.5, 0.8][choice]
      const z = fixed(2 * red - 0.5),
        signal = Math.max(0, z)
      return {
        scene: { kind: 'neuron', red, z },
        output: signal.toFixed(2),
        lines: [
          [
            'x = ' + red,
            'x = ' + red,
            'The camera turns a color into a number. A reading near 1 means the fruit looks very red.',
          ],
          [
            'weight = 2',
            'weight = 2',
            'The weight scales the input. Doubling this reading gives ' +
              2 * red +
              ' before the offset.',
          ],
          [
            'bias = -0.5',
            'bias = −0.5',
            'The bias shifts the signal down by 0.5. The input has to overcome this offset to get through.',
          ],
          [
            'z = weight * x + bias',
            'z = ' + z,
            'Multiplication comes first. Twice ' +
              red +
              ' minus 0.5 gives ' +
              z +
              '. This is the value just before the gate.',
          ],
          [
            'signal = max(0, z)',
            'signal = ' + signal,
            'This gate is called ReLU. It chooses the larger of zero and ' +
              z +
              ', so ' +
              (z > 0 ? 'the positive value passes through.' : 'the negative value becomes zero.'),
          ],
          [
            'print(f"{signal:.2f}")',
            signal.toFixed(2),
            'The neuron sends this value to the next layer. It can exceed 1 because it represents signal strength.',
          ],
        ],
      }
    },
  },
  convolution: {
    title: 'Which way does the edge face?',
    input: 'Bright column',
    choices: ['Right', 'Left', 'Center'],
    initial: 0,
    trace(choice) {
      const row = [
        [0, 0, 1],
        [1, 0, 0],
        [0, 1, 0],
      ][choice]
      const delta = row[2] - row[0],
        edge = 3 * delta
      return {
        scene: { kind: 'edge', row },
        output: String(edge),
        lines: [
          [
            'row = [' + row.join(', ') + ']',
            '3 identical rows',
            'Each square is a pixel. A zero is dark and a one is bright. This tiny image repeats the same row three times.',
          ],
          [
            'left = row[0]',
            'left = ' + row[0],
            'Python counts from zero. Index 0 picks the left pixel. The filter gives this column a negative weight.',
          ],
          [
            'right = row[2]',
            'right = ' + row[2],
            'Index 2 picks the right pixel. The center has weight zero, so we can skip it.',
          ],
          [
            'delta = right - left',
            'delta = ' + delta,
            'Subtract the left brightness from the right. ' +
              (delta === 0
                ? 'The two sides match, even though the middle is bright.'
                : 'The sign tells us which side is brighter.'),
          ],
          [
            'edge = 3 * delta',
            'edge = ' + edge,
            'The filter adds one difference per row. All three rows match, so multiplying by three gives the same result.',
          ],
          [
            'print(edge)',
            String(edge),
            edge === 0
              ? 'The bright stripe is invisible to this filter at this position. Try lighting just one side.'
              : 'The ' +
                (edge > 0 ? 'positive' : 'negative') +
                ' response means light is on the ' +
                (edge > 0 ? 'right' : 'left') +
                '. Mirror the pattern to reverse the sign.',
          ],
        ],
      }
    },
  },
  attention: {
    title: 'Which clue gets the louder voice?',
    input: 'Fire score',
    choices: ['−2', '0', '+2'],
    initial: 2,
    trace(choice) {
      const score = [-2, 0, 2][choice],
        fire = Math.exp(score),
        share = fire / (fire + 1),
        heat = share - (1 - share)
      return {
        scene: { kind: 'attention', score, share },
        output: heat.toFixed(2),
        lines: [
          [
            'from math import exp',
            'exp(0) = 1',
            'Now replace the neutral word “and” with a rival clue, snow. The exponential function turns each match score into a positive weight.',
          ],
          [
            'score = ' + score,
            'fire = ' + score + '   snow = 0',
            'The fire score can change. The snow score stays at zero. A higher score means a stronger match with “felt”.',
          ],
          [
            'fire = exp(score)',
            'fire ≈ ' + fire.toFixed(2),
            'Exponentiating the fire score gives ' +
              fire.toFixed(2) +
              '. Snow still has a weight of 1 because its score is zero.',
          ],
          [
            'share = fire / (fire + 1)',
            pct(share) + ' to fire',
            'Divide by the combined weight. This is softmax for two clues. Snow gets the remaining ' +
              pct(1 - share) +
              '.',
          ],
          [
            'heat = share - (1 - share)',
            'heat ≈ ' + heat.toFixed(2),
            'Fire sends +1 and snow sends −1. Multiplying each message by its share and adding gives a signed heat signal.',
          ],
          [
            'print(f"{heat:.2f}")',
            heat.toFixed(2),
            score === 0
              ? 'The two clues cancel because their weights match. Both clues still contributed.'
              : 'The result leans toward ' +
                (heat > 0 ? 'warmth' : 'cold') +
                '. Set the score to zero and predict what happens when the clues tie.',
          ],
        ],
      }
    },
  },
  transformers: {
    title: 'Can a word peek into the future?',
    input: 'Read at',
    choices: ['We', 'a', 'fire'],
    initial: 1,
    trace(choice) {
      const tokens = ['We', 'saw', 'a', 'fire'],
        i = [0, 2, 3][choice]
      const output = bool(i === 3)
      return {
        scene: { kind: 'mask', tokens, i },
        output,
        lines: [
          [
            'words = "We saw a fire"',
            'We saw a fire',
            'A decoder learns from a whole sentence. To practice predicting the next word, it must hide later words at every position.',
          ],
          [
            'tokens = words.split()',
            '4 tokens',
            'For this example, split at spaces. Each word gets a row and a column. A real tokenizer can also split a word into pieces.',
          ],
          [
            'i = ' + i,
            'tokens[' + i + '] = “' + tokens[i] + '”',
            'Count from zero to select the row for “' +
              tokens[i] +
              '”. This is the position doing the reading.',
          ],
          [
            'seen = tokens[:i + 1]',
            tokens.slice(0, i + 1).join(' '),
            'A slice stops before its end index. Adding one includes the current word. This models which positions a causal mask permits.',
          ],
          [
            'visible = "fire" in seen',
            'visible = ' + output,
            'The in operator checks whether “fire” is visible. ' +
              (i === 3
                ? 'It is the current word, so the model may use it.'
                : 'The mask blocks that column here.'),
          ],
          [
            'print(visible)',
            output,
            i === 3
              ? 'At the last word, all four tokens are available. Switch back to “a” to see which connection disappears.'
              : 'The model has to predict what comes next without reading “fire”. Now move the reader to the last row.',
          ],
        ],
      }
    },
  },
}

function recordedWalk(spec: WalkSpec, runs: Recording[]): Walk {
  const names = variables(spec)
  return {
    title: spec.title,
    input: spec.input,
    choices: spec.choices ?? spec.options.map(String),
    initial: 1,
    trace(selected) {
      const { values, output } = runs[selected]
      const source = program(spec, selected)
      const explain = (text: string) =>
        text.replace(/\{(\w+)\}/g, (_, name) => displayValue(values[names.indexOf(name)]))
      const lines: Line[] = spec.steps.map(([, note], i) => {
        const value = displayValue(values[i])
        const label = names[i] + ' = ' + value
        return [source[i], label.length > 24 ? value : label, explain(note)]
      })
      lines.push([source.at(-1)!, output, explain(spec.finish)])
      return { scene: { kind: 'plot', spec, runs, selected }, lines, output }
    },
  }
}

const recordings: Record<string, Recording[]> = walkValues
export const codeWalks: Record<string, Walk> = {
  ...illustratedWalks,
  ...Object.fromEntries(
    Object.entries(specs).map(([id, spec]) => [id, recordedWalk(spec, recordings[id])]),
  ),
}
