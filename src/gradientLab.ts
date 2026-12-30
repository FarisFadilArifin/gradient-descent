// A full batch of signed sensor readings. Every layer has its own trainable
// scalar weight. Fixed offsets make the inactive ReLU case reproducible.
export const cases = {
  fade: 'Fading',
  grow: 'Exploding',
  dead: 'Dead ReLU',
  skip: 'Shortcut',
}
export type Trial = keyof typeof cases
export const readings = [-0.9, -0.7, -0.45, -0.2, 0.2, 0.45, 0.7, 0.9]
export const initialWeights = (trial: Trial) =>
  Array<number>(8).fill(trial === 'grow' ? 1.35 : trial === 'dead' ? 1 : 0.55)
export function measure(trial: Trial, weights: number[]) {
  const depth = weights.length
  const dw = weights.map(() => 0)
  const squared = Array<number>(depth + 1).fill(0)
  let loss = 0
  for (const x of readings) {
    const h = [x],
      local: number[] = [],
      branch: number[] = []
    for (const w of weights) {
      const input = h[h.length - 1]
      const z = w * input
      const tanh = Math.tanh(z)
      const slope = trial === 'grow' ? 1 : trial === 'dead' ? Number(z > 1) : 1 - tanh * tanh
      const value = trial === 'grow' ? z : trial === 'dead' ? Math.max(0, z - 1) : tanh
      h.push(value + (trial === 'skip' ? input : 0))
      branch.push(input * slope)
      local.push(w * slope + (trial === 'skip' ? 1 : 0))
    }
    let g = h[depth] - 0.65 * x
    loss += (g * g) / (2 * readings.length)
    squared[depth] += g * g
    for (let j = depth - 1; j >= 0; j--) {
      dw[j] += (g * branch[j]) / readings.length
      g *= local[j]
      squared[j] += g * g
    }
  }
  return { loss, dw, norm: Math.hypot(...dw), rms: squared.map((v) => Math.sqrt(v / readings.length)) }
}
export const rate = 0.04
export function train(trial: Trial, steps: number, clip: boolean) {
  let weights = initialWeights(trial)
  for (let t = 0; t < steps; t++) {
    const { dw, norm } = measure(trial, weights)
    const scale = clip ? 1 / Math.max(1, norm) : 1
    const next = weights.map((w, i) => w - rate * scale * dw[i])
    if (next.some((w) => !Number.isFinite(w) || Math.abs(w) > 1e4))
      return { weights, stopped: t + 1, ...measure(trial, weights) }
    weights = next
  }
  return { weights, stopped: 0, ...measure(trial, weights) }
}

export const gradientCheck = `# One path, with an independent weight at each step
from math import tanh, prod

weights = [0.55] * 8
x = 0.7
target = 0.65 * x
skip = False

def forward(x):
    slopes = []
    for w in weights:
        branch = tanh(w * x)
        slopes.append(w * (1 - branch ** 2) + int(skip))
        x = branch + (x if skip else 0)
    return x, slopes

def loss(x):
    prediction, _ = forward(x)
    return (prediction - target)**2 / 2

prediction, slopes = forward(x)
analytic = (prediction - target) * prod(slopes)
eps = 1e-5
numerical = (loss(x + eps) - loss(x - eps)) / (2 * eps)
print("Chain rule", round(analytic, 8))
print("Small nudge", round(numerical, 8))
print("Match", abs(analytic - numerical) < 1e-6)`

export const clipCheck = `from math import hypot
gradients = [3, 4, 0.0001]
limit = 1
norm = hypot(*gradients)
scale = min(1, limit / norm) if norm else 1
used = [g * scale for g in gradients]
print("Scale", round(scale, 6))
print("After clipping", [round(g, 6) for g in used])
print("New norm", round(hypot(*used), 6))`
