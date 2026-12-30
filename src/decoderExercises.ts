import { decodeVectors, language, sentence, vocabulary } from './math.ts'
import { softmax } from './model.ts'

// A deliberately visible positional signal, isolated from the main forward pass.
export function positionProbe(cold: boolean, swap: boolean, positions: boolean) {
  const words = sentence(cold)
  if (swap) [words[1], words[3]] = [words[3], words[1]]
  const vectors = words.map((w, i) =>
    vocabulary[w].map((v, d) => v + (positions && i === 3 && d >= 2 ? 0.5 : 0)),
  )
  return { words, ...decodeVectors(vectors, 1, true, 1, 5) }
}

export function biasStep(cold: boolean, rate: number) {
  const { predictions, logits } = language(cold, 1, true, 1, 5)
  const other = language(!cold, 1, true, 1, 5)
  const target = Number(cold)
  const gradient = predictions.map((v, i) => v - Number(i === target))
  const bias = gradient.map((g) => -rate * g)
  const apply = (scores: number[]) => softmax(scores.map((z, i) => z + bias[i]))
  return {
    gradient,
    bias,
    before: predictions,
    after: apply(logits),
    otherBefore: other.predictions,
    otherAfter: apply(other.logits),
  }
}

// Scores are logs so the softmax ratios are recoverable by hand.
export const tasks = [
  { mass: [1, 3, 6], values: [8, 4, 12] },
  { mass: [4, 1, 5], values: [2, 12, 6] },
  { mass: [2, 3, 5], values: [12, 2, 10] },
]
export function checkMix(index: number, answer: number) {
  const { mass, values } = tasks[index]
  const total = mass[0] + mass[1]
  const sum = mass[0] * values[0] + mass[1] * values[1]
  const near = (x: number) => Math.abs(answer - x) < 1e-9
  if (near(sum / total)) return 'correct'
  if (near(sum)) return 'sum'
  if (near(sum / (total + mass[2]))) return 'denominator'
  if (near((sum + mass[2] * values[2]) / (total + mass[2]))) return 'future'
  if (near((values[0] + values[1]) / 2)) return 'mean'
  return 'retry'
}
