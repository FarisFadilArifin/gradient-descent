export type Sample = { x: number; y: number; label: 0 | 1 }
export type Model = number[][][]
export type Shape = 'line' | 'network'

// Fixed seeds give every replay the same training examples and initial weights.
function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

function moons(count: number, seed: number): Sample[] {
  const rand = random(seed)
  const jitter = () => (rand() + rand() + rand() - 1.5) * 0.16
  return Array.from({ length: count }, (_, i) => {
    const t = ((Math.floor(i / 2) + rand()) * Math.PI) / (count / 2)
    const direction = i % 2 ? -1 : 1
    return {
      x: direction * (Math.cos(t) - 0.5) + jitter(),
      y: direction * (Math.sin(t) - 0.25) + jitter(),
      label: i % 2 ? 1 : 0,
    }
  })
}

export const samples = moons(128, 81)
export const validation = moons(60, 370)
export const epochs = 180

export function initialize(shape: Shape): Model {
  if (shape === 'line') return [[[-1, -0.3, 0.1]]]
  const rand = random(43)
  const widths = [2, 6, 4, 1]
  return widths
    .slice(1)
    .map((units, l) =>
      Array.from({ length: units }, () =>
        Array.from({ length: widths[l] + 1 }, () => (rand() - 0.5) * 1.6),
      ),
    )
}

function weightedSum(row: number[], input: number[]) {
  let z = row[input.length] // bias
  for (let i = 0; i < input.length; i++) z += row[i] * input[i]
  return z
}

function forward(model: Model, x: number, y: number) {
  const layers = [[x, y]]
  model.forEach((weights, l) => {
    const input = layers[l]
    layers.push(
      weights.map((row) => {
        const z = weightedSum(row, input)
        return l === model.length - 1 ? 1 / (1 + Math.exp(-z)) : Math.tanh(z)
      }),
    )
  })
  return layers
}

export function traceNeuron(model: Model, point: Sample, layer: 0 | 1, neuron: number) {
  const layers = forward(model, point.x, point.y)
  const inputs = layers[layer]
  const row = model[layer][neuron]
  return {
    hidden: [layers[1], layers[2]],
    mint: layers[3][0],
    inputs,
    weights: row.slice(0, -1),
    bias: row[inputs.length],
    z: weightedSum(row, inputs),
    activation: layers[layer + 1][neuron],
  }
}

export function estimate(model: Model, x: number, y: number) {
  return forward(model, x, y)[model.length][0]
}

// One full-batch gradient descent step on binary cross-entropy.
export function update(model: Model, data: Sample[], rate = 0.4): Model {
  const next = model.map((layer) => layer.map((row) => [...row]))
  for (const { x, y, label } of data) {
    const layers = forward(model, x, y)
    let error = [layers[model.length][0] - label]
    for (let l = model.length - 1; l >= 0; l--) {
      const input = layers[l]
      const previous = input.map(() => 0)
      model[l].forEach((row, j) => {
        const delta = (rate * error[j]) / data.length
        input.forEach((a, i) => {
          next[l][j][i] -= delta * a
          previous[i] += error[j] * row[i] * (1 - a * a)
        })
        next[l][j][input.length] -= delta
      })
      error = previous
    }
  }
  return next
}

export function measure(model: Model, data: Sample[]) {
  let total = 0
  const mistakes = data.map(({ x, y, label }) => {
    const p = estimate(model, x, y)
    total -= Math.log(label ? p : 1 - p)
    return (p >= 0.5 ? 1 : 0) !== label
  })
  return { loss: total / data.length, mistakes, misses: mistakes.filter(Boolean).length }
}

export function train(shape: Shape) {
  let model = initialize(shape)
  return Array.from({ length: epochs + 1 }, (_, i) => {
    if (i) model = update(model, samples)
    return { model, ...measure(model, samples) }
  })
}
