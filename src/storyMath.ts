import { mean, sum, seq, training, validation } from './math.ts'
import { softmax } from './model.ts'

export function downhill(x: number, steepness: number, rate: number, double = false) {
  const loss = (u: number) => (double ? (u * u - 1) ** 2 / 4 + 0.12 * u + 0.15 : (steepness * u * u) / 2)
  const gradient = double ? x ** 3 - x + 0.12 : steepness * x
  return { loss: loss(x), gradient, next: x - rate * gradient }
}

export const activationNames = ['ReLU', 'Leaky ReLU', 'Sigmoid', 'Tanh', 'GELU', 'Linear']
export function activate(i: number, z: number) {
  const s = 1 / (1 + Math.exp(-z)),
    t = Math.tanh(z)
  const c = Math.sqrt(2 / Math.PI),
    g = Math.tanh(c * (z + 0.044715 * z ** 3))
  const results = [
    [Math.max(0, z), Number(z > 0)],
    [z >= 0 ? z : 0.1 * z, z > 0 ? 1 : z === 0 ? 0 : 0.1],
    [s, s * (1 - s)],
    [t, 1 - t * t],
    [0.5 * z * (1 + g), 0.5 * (1 + g) + 0.5 * z * (1 - g * g) * c * (1 + 3 * 0.044715 * z * z)],
    [z, 1],
  ]
  const [value, slope] = results[i]
  return { value, slope, corner: z === 0 && i < 2 }
}

function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (1664525 * state + 1013904223) >>> 0
    return state / 2 ** 32
  }
}
export const methods = ['SGD', 'Momentum', 'Nesterov', 'RMSProp', 'Adam']
export function optimize(method: number, rate: number, batch: number, narrow: boolean, seed = 17) {
  const rng = random(seed)
  const curvature = narrow ? 10 : 1
  const pos = [-2.6, 1.8],
    v = [0, 0],
    s = [0, 0]
  const rows = []
  for (let t = 1; t <= 81; t++) {
    const grad = pos.map((x, j) => {
      const look = method === 2 ? x - rate * 0.9 * v[j] : x
      const noise = mean(seq(batch).map(() => 4 * (rng() - 0.5)))
      return look * (j ? curvature : 1) + noise
    })
    const updates = grad.map((g, j) => {
      v[j] = 0.9 * v[j] + (method === 4 ? 0.1 : 1) * g
      const beta = method === 4 ? 0.999 : 0.9
      s[j] = beta * s[j] + (1 - beta) * g * g
      if (method === 4)
        return (rate * v[j]) / (1 - 0.9 ** t) / (Math.sqrt(s[j] / (1 - beta ** t)) + 1e-8)
      if (method === 3) return (rate * g) / (Math.sqrt(s[j]) + 1e-8)
      return rate * (method === 0 ? g : v[j])
    })
    const [x, y] = pos
    rows.push({ x, y, loss: (x * x + curvature * y * y) / 2, grad, updates })
    updates.forEach((d, j) => (pos[j] -= d))
  }
  return rows
}

export function boost(n: number, rate: number) {
  const base = mean(training)
  let fit = training.map(() => base),
    held = validation.map(() => base)
  const mse = (pred: number[], actual: number[]) => mean(pred.map((p, i) => (p - actual[i]) ** 2))
  const history = []
  for (let t = 0; t <= n; t++) {
    const residual = training.map((y, i) => y - fit[i])
    const choices = seq(training.length - 1).map((k) => {
      const left = mean(residual.slice(0, k + 1)),
        right = mean(residual.slice(k + 1))
      const stump = (x: number) => (x <= k + 0.5 ? left : right)
      const error = mse(
        training.map((_, i) => stump(i)),
        residual,
      )
      return { left, right, stump, error, split: k + 0.5 }
    })
    const best = choices.reduce((a, b) => (b.error < a.error ? b : a))
    history.push({
      fit,
      held,
      residual,
      train: mse(fit, training),
      valid: mse(held, validation),
      ...best,
    })
    fit = fit.map((v, i) => v + rate * best.stump(i))
    held = held.map((v, i) => v + rate * best.stump(i + 0.5))
  }
  return history
}

// Orthogonal standardized columns make these penalized least-squares solutions exact.
export const factors = ['Area', 'Transit', 'Floor', 'Paint', 'View', 'Noise']
export const observed = [1.8, 1.1, 0.35, -0.22, 0.52, -0.9],
  signal = [1.6, 0.9, 0, 0, 0.48, -0.8]
export function regularize(lambda: number, lasso: boolean) {
  const weights = observed.map((w) =>
    lasso ? Math.sign(w) * Math.max(Math.abs(w) - lambda, 0) : w / (1 + lambda),
  )
  const error = (target: number[]) => sum(weights.map((w, i) => (w - target[i]) ** 2))
  const penalty = lambda * sum(weights.map((w) => (lasso ? Math.abs(w) : (w * w) / 2)))
  return {
    weights,
    active: weights.filter((w) => Math.abs(w) > 1e-8).length,
    train: error(observed),
    test: error(signal),
    penalty,
  }
}

export function tuning(seed: number, focus: number) {
  const rng = random(seed)
  // Illustrative validation response. The hidden optimum is .37 and .66.
  const score = (x: number, y: number) =>
    0.45 + 0.5 * Math.exp(-((x - 0.37) ** 2 * 23 + (y - 0.66) ** 2 * focus))
  const trials = (grid: boolean) =>
    seq(25).map((i) => {
      const x = grid ? (i % 5) / 4 : rng(),
        y = grid ? Math.floor(i / 5) / 4 : Math.floor(rng() * 5) / 4
      return { x, y, score: score(x, y) }
    })
  return { grid: trials(true), random: trials(false), score }
}

export function pronoun(heavy: boolean, strength: number) {
  const tokens = ['A', 'robot', 'lifted', 'a', 'box', 'because', 'it', 'was', heavy ? 'heavy' : 'tired']
  // A previous context-reading stage supplies the adjective cue to the query.
  const query = heavy ? [0.2, strength] : [strength, 0.2]
  const keys = tokens.map((_, i) => (i === 1 ? [2, 0.1] : i === 4 ? [0.1, 2] : [0, 0]))
  const values = tokens.map((_, i) => (i === 1 ? [1, 0.2, -0.7] : i === 4 ? [-0.5, 0.8, 1] : [0, 0, 0]))
  const scores = keys.map(([a, b]) => (a * query[0] + b * query[1]) / Math.SQRT2)
  const weights = softmax(scores)
  const context = seq(3).map((j) => sum(values.map((v, i) => v[j] * weights[i])))
  return { tokens, query, keys, values, scores, weights, context }
}
