type Trace = [string, (x: number) => number]
export type Experiment = {
  title: string
  prompt: string
  control: string
  range: [number, number, number, number]
  series: Trace[]
  read: (x: number) => string
}
export function plot(
  title: string,
  prompt: string,
  control: string,
  range: Experiment['range'],
  series: Trace[],
  read: Experiment['read'],
): Experiment {
  return { title, prompt, control, range, series, read }
}
export const fmt = (n: number) => String(+n.toFixed(3))

export const introPlot = plot(
  'How much should a wrong guess cost?',
  'Pick a probability for teal. Before moving from 50% to 99%, predict which line will rise. Each line assumes a different true color.',
  'Chance of teal (%)',
  [1, 99, 1, 80],
  [
    ['Loss if teal', (x) => -Math.log(x / 100)],
    ['Loss if blue', (x) => -Math.log(1 - x / 100)],
  ],
  (x) =>
    'Your model assigns the true color ' +
    Math.min(x, 100 - x) +
    '% probability in the worse case. ' +
    (x > 50
      ? 'A blue dot would surprise it more.'
      : x < 50
        ? 'A teal dot would surprise it more.'
        : 'At even odds the two penalties coincide.') +
    ' Cutting the probability of the true color in half always adds about 0.693 to this loss.',
)

export function sample(plot: Experiment) {
  const [min, max, step] = plot.range
  const xs = Array.from(
    { length: 1 + Math.round((max - min) / step) },
    (_, i) => +(min + step * i).toFixed(9),
  )
  const ys = plot.series.map(([, f]) => xs.map((x) => f(x)))
  return { xs, ys }
}

export function convolve(pixels: number[], kernel: number[], offset: number) {
  const products = pixels.map((v, i) => (v + offset) * kernel[i])
  const sum = products.reduce((a, b) => a + b, 0)
  return { products, sum, activation: Math.max(0, sum) }
}

export function attentionRow(scores: number[], values: number[], last: number, temperature: number) {
  const max = Math.max(...scores.slice(0, last + 1))
  const mass = scores.map((s, i) => (i <= last ? Math.exp((s - max) / temperature) : 0))
  const total = mass.reduce((a, b) => a + b, 0)
  const weights = mass.map((m) => m / total)
  const contributions = weights.map((w, i) => w * values[i])
  return { max, mass, total, weights, contributions, output: contributions.reduce((a, b) => a + b, 0) }
}
