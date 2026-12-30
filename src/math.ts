import { forward, softmax, type Example } from './model.ts'

export const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)
export const mean = (a: number[]) => sum(a) / a.length
const dot = (a: number[], b: number[]) => sum(a.map((v, i) => v * b[i]))
export const seq = (length: number) => Array.from({ length }, (_, i) => i)

// Prices in dollars. The optimizer uses hundreds of square meters as its input.
export const rents = [
  [16, 720],
  [20, 1020],
  [25, 890],
  [32, 1220],
  [37, 1070],
  [40, 1540],
  [45, 1350],
  [49, 1650],
  [53, 1410],
  [57, 1780],
  [62, 1830],
  [66, 1660],
  [70, 2180],
  [76, 2100],
  [79, 2420],
  [83, 2080],
  [86, 2520],
  [92, 2340],
  [98, 2830],
  [103, 2550],
  [109, 3020],
  [114, 2800],
]
export function regression(m: number, b: number, rate: number) {
  const errors = rents.map(([x, y]) => m * x + b - y)
  const loss = mean(errors.map((e) => e * e))
  const dm = 2 * mean(errors.map((e, i) => (e * rents[i][0]) / 100))
  const db = 2 * mean(errors)
  return { loss, dm, db, m: m - (rate * dm) / 100, b: b - rate * db }
}

export const fruit = [
  [6, 0],
  [12, 0],
  [19, 0],
  [24, 0],
  [30, 1],
  [35, 0],
  [40, 0],
  [46, 1],
  [50, 0],
  [55, 1],
  [60, 0],
  [65, 1],
  [71, 1],
  [77, 1],
  [84, 1],
  [93, 1],
]
export const probability = (x: number, slope: number, center: number) =>
  1 / (1 + Math.exp((-slope * (x - center)) / 100))
export function classify(slope: number, center: number, threshold: number) {
  const samples = fruit.map(([x, y]) => {
    const p = probability(x, slope, center)
    const predicted = Number(p >= threshold)
    return { x, y, p, predicted, correct: predicted === y }
  })
  const counts = [0, 0, 0, 0]
  samples.forEach((d) => counts[2 * d.y + d.predicted]++)
  return { samples, counts }
}

// Polynomial least squares via modified Gram-Schmidt, on x scaled to [-1,1].
export const training = [16, 28, 26, 50, 49, 65, 55, 58, 31, 33, 10]
export const validation = [19, 30, 43, 51, 56, 57, 54, 44, 32, 20]
export function polynomial(degree: number) {
  const bases: number[][] = []
  const columns: number[][] = []
  const coeff = seq(degree + 1).map(() => 0)
  for (let power = 0; power <= degree; power++) {
    let v = training.map((_, i) => ((i - 5) / 5) ** power)
    let c = coeff.map((_, j) => Number(power === j))
    for (const [i, base] of bases.entries()) {
      const proj = dot(base, v)
      v = v.map((x, j) => x - proj * base[j])
      c = c.map((x, j) => x - proj * columns[i][j])
    }
    const length = Math.sqrt(dot(v, v))
    bases.push(v.map((x) => x / length))
    columns.push(c.map((x) => x / length))
    const scale = dot(training, bases[power])
    columns[power].forEach((x, i) => (coeff[i] += x * scale))
  }
  const predict = (hour: number) => sum(coeff.map((c, i) => c * ((hour - 13) / 5) ** i))
  const mse = (data: number[], start: number) => mean(data.map((y, i) => (y - predict(start + i)) ** 2))
  return { predict, train: mse(training, 8), valid: mse(validation, 8.5), coeff }
}

export function backprop(model: Example, input: number[], label: number, rate: number) {
  const { values } = forward(model, input)
  const errors: number[][] = []
  const layers = [...model.layers]
  for (let l = layers.length - 1; l >= 0; l--) {
    errors[l] = values[l + 1].map((v, j) =>
      l === layers.length - 1
        ? v - Number(j === label)
        : v * (1 - v) * sum(errors[l + 1].map((d, k) => d * model.layers[l + 1].weights[k][j])),
    )
    const { weights, bias } = model.layers[l]
    layers[l] = {
      weights: weights.map((row, j) => row.map((w, k) => w - rate * errors[l][j] * values[l][k])),
      bias: bias.map((b, j) => b - rate * errors[l][j]),
    }
  }
  const next = { ...model, layers }
  const loss = -Math.log(values.at(-1)![label])
  const nextLoss = -Math.log(forward(next, input).values.at(-1)![label])
  return { errors, next, loss, nextLoss }
}

export const patterns = [
  ['0001000', '0011100', '0111110', '1111111', '0110110', '0110110', '0110110'],
  ['0000000', '0011100', '0100010', '0100010', '0100010', '0011100', '0000000'],
].map((rows) => rows.join('').split('').map(Number))
export const filters = [
  [-1, 0, 1, -1, 0, 1, -1, 0, 1],
  [-1, -1, -1, 0, 0, 0, 1, 1, 1],
  [0, -1, 0, -1, 4, -1, 0, -1, 0],
]
export function patch(i: number) {
  return seq(9).map((k) => (Math.floor(i / 5) + Math.floor(k / 3)) * 7 + (i % 5) + (k % 3))
}
export function convolution(pixels: number[], filter: number[]) {
  const raw = seq(25).map((i) =>
    dot(
      patch(i).map((k) => pixels[k]),
      filter,
    ),
  )
  const map = raw.map((x) => Math.max(0, x))
  const pooled = [0, 2, 10, 12].map((i) => Math.max(...[0, 1, 5, 6].map((k) => map[i + k])))
  return { raw, map, pooled }
}

// A tiny causal language model with hand-authored token representations.
// First pair tracks setting (indoor / outdoor), second pair tracks heat / cold.
export const vocabulary: Record<string, number[]> = {
  We: [0, 0, 0, 0],
  saw: [0.1, 0.1, 0, 0],
  a: [0, 0, 0, 0],
  fire: [1, 0, 2, 0],
  snowstorm: [0, 1, 0, 2],
  and: [0, 0, 0, 0],
  felt: [0.7, 0.7, 0.75, 0.75],
}
export const sentence = (cold: boolean) => ['We', 'saw', 'a', cold ? 'snowstorm' : 'fire', 'and', 'felt']
export function language(cold: boolean, temp: number, masked: boolean, head: number, query: number) {
  const words = sentence(cold)
  const vectors = words.map((w) => vocabulary[w])
  return { words, ...decodeVectors(vectors, temp, masked, head, query) }
}
export function decodeVectors(
  vectors: number[][],
  temp: number,
  masked: boolean,
  head: number,
  query: number,
) {
  function attend(i: number, h: number) {
    const keys = vectors.map((v) => v.slice(h * 2, h * 2 + 2))
    const scores = keys.map((k, j) =>
      masked && j > i ? -Infinity : dot(keys[i], k) / Math.sqrt(2) / temp,
    )
    const weights = softmax(scores)
    const context = [0, 1].map((d) =>
      dot(
        weights,
        keys.map((k) => k[d]),
      ),
    )
    return { keys, scores, weights, context }
  }
  const rows = vectors.map((_, i) => attend(i, head))
  const joined = [0, 1].flatMap((h) => attend(query, h).context)
  return { vectors, rows, joined, ...finishDecoder(joined, vectors[query]) }
}

export function finishDecoder(joined: number[], token: number[]) {
  const residual = joined.map((v, i) => v + token[i])
  const hidden = residual.map((x) => Math.max(0, x - 1))
  const output = residual.map((x, i) => x + 0.5 * hidden[i])
  const logits = [output[2] + 0.3 * output[0], output[3] + 0.3 * output[1], 1]
  return { residual, hidden, output, logits, predictions: softmax(logits) }
}
