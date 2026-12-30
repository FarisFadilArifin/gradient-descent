export const changes = {
  rate: ['Steps are too large', 'Quarter the step size'],
  units: ['The input units differ', 'Convert mm to cm'],
  shape: ['The model misses a bend', 'Add distance from zero'],
  bias: ['The ReLU stays off', 'Raise initial bias by 2'],
} as const

export type Change = keyof typeof changes
export const stepCount = 24

// Both sets measure signed displacement. The second sensor can report mm.
// Targets always come from physical displacement in cm, before any encoding.
const positions = [-1.6, -1.2, -0.8, -0.4, 0.4, 0.8, 1.2, 1.6]
const validationPositions = [-1.5, -1.1, -0.7, -0.3, 0.3, 0.7, 1.1, 1.5]

function samples(xs: number[], fault: Change, change?: Change, validation = false) {
  return xs.map((cm) => {
    const mm = validation && fault === 'units'
    const raw = mm ? cm * 10 : cm
    return {
      raw,
      unit: mm ? 'mm' : 'cm',
      x: mm && change === 'units' ? raw / 10 : raw,
      target: 4.5 + 0.5 * (fault === 'shape' ? Math.abs(cm) : cm),
    }
  })
}

type Samples = ReturnType<typeof samples>

export function inspectNeuron(rows: Samples, weights: number[]) {
  const gradient = weights.map(() => 0)
  let loss = 0
  const predictions = rows.map((row) => {
    const inputs = [row.x, 1, Math.abs(row.x)]
    const z = weights.reduce((sum, w, i) => sum + w * inputs[i], 0)
    const guess = Math.max(0, z)
    const error = guess - row.target
    loss += error ** 2 / (2 * rows.length)
    if (z > 0) {
      for (let i = 0; i < weights.length; i++) gradient[i] += (error * inputs[i]) / rows.length
    }
    return { ...row, guess }
  })
  return { predictions, gradient, loss }
}

export function runDebug(fault: Change, change?: Change) {
  const rate = (fault === 'rate' ? 1.7 : 0.65) / (change === 'rate' ? 4 : 1)
  const initialBias = (fault === 'bias' ? -1 : 4.5) + (change === 'bias' ? 2 : 0)
  let weights = [0, initialBias]
  if (change === 'shape') weights.push(0)
  const train = samples(positions, fault, change)
  const valid = samples(validationPositions, fault, change, true)
  const history = []
  for (let step = 0; step <= stepCount; step++) {
    const training = inspectNeuron(train, weights)
    const validation = inspectNeuron(valid, weights)
    history.push({ weights, training, validation })
    weights = weights.map((w, i) => w - rate * training.gradient[i])
  }
  return { rate, initialBias, history, final: history[stepCount] }
}
