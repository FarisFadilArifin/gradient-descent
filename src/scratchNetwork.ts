export type Pair = [number, number]

// Unit j reads the two inputs through row w[j]. v connects both units to the output.
export type Network = { w: [Pair, Pair]; b: Pair; v: Pair; c: number }

export const xorRows: { x: Pair; y: number }[] = [
  { x: [0, 0], y: 0 },
  { x: [0, 1], y: 1 },
  { x: [1, 0], y: 1 },
  { x: [1, 1], y: 0 },
]

export const initialNetwork: Network = {
  w: [
    [1.5, -0.5],
    [-0.5, 1.5],
  ],
  b: [-0.5, -0.5],
  v: [0.5, 0.5],
  c: 0,
}
export const learningRate = 0.5
export const trainingSteps = 50

function dot(a: Pair, b: Pair) {
  return a[0] * b[0] + a[1] * b[1]
}

export function trace(network: Network, rowIndex: number) {
  const { w, b, v, c } = network
  const { x, y } = xorRows[rowIndex]
  const z: Pair = [dot(w[0], x) + b[0], dot(w[1], x) + b[1]]
  const h: Pair = [Math.max(0, z[0]), Math.max(0, z[1])]
  const prediction = dot(v, h) + c
  const error = prediction - y
  const loss = error ** 2 / 2

  // d(loss)/d(prediction) for half squared error. Choose a slope of zero at the ReLU kink.
  const delta = error
  const dz: Pair = [z[0] > 0 ? delta * v[0] : 0, z[1] > 0 ? delta * v[1] : 0]
  const gradient: Network = {
    w: [
      [dz[0] * x[0], dz[0] * x[1]],
      [dz[1] * x[0], dz[1] * x[1]],
    ],
    b: dz,
    v: [delta * h[0], delta * h[1]],
    c: delta,
  }
  return { x, y, z, h, prediction, error, loss, delta, dz, gradient }
}

export function meanLoss(network: Network) {
  return xorRows.reduce((sum, _, i) => sum + trace(network, i).loss, 0) / xorRows.length
}

export function batchGradient(network: Network) {
  const mean: Network = {
    w: [
      [0, 0],
      [0, 0],
    ],
    b: [0, 0],
    v: [0, 0],
    c: 0,
  }
  for (let i = 0; i < xorRows.length; i++) {
    const { gradient } = trace(network, i)
    mean.c += gradient.c / xorRows.length
    for (let j = 0; j < 2; j++) {
      mean.v[j] += gradient.v[j] / xorRows.length
      mean.b[j] += gradient.b[j] / xorRows.length
      for (let k = 0; k < 2; k++) mean.w[j][k] += gradient.w[j][k] / xorRows.length
    }
  }
  return mean
}

export function train(network: Network, steps = 1, rate = learningRate) {
  const next: Network = {
    w: [[...network.w[0]], [...network.w[1]]],
    b: [...network.b],
    v: [...network.v],
    c: network.c,
  }
  for (let step = 0; step < steps; step++) {
    const g = batchGradient(next)
    next.c -= rate * g.c
    for (let j = 0; j < 2; j++) {
      next.v[j] -= rate * g.v[j]
      next.b[j] -= rate * g.b[j]
      for (let k = 0; k < 2; k++) next.w[j][k] -= rate * g.w[j][k]
    }
  }
  return next
}

export const scratchPython = `# XOR gives 1 when the two input bits differ.
rows = [([0, 0], 0), ([0, 1], 1), ([1, 0], 1), ([1, 1], 0)]

# Two hidden units. Each has two weights and a bias.
w = [[1.5, -0.5], [-0.5, 1.5]]
b = [-0.5, -0.5]
# One output with two weights and a bias.
v = [0.5, 0.5]
c = 0.0
rate = 0.5
steps = 50

def forward(x):
    z, h = [], []
    for j in range(2):
        total = w[j][0] * x[0] + w[j][1] * x[1] + b[j]
        z.append(total)
        h.append(max(0, total))  # ReLU
    score = v[0] * h[0] + v[1] * h[1] + c
    return z, h, score

def mean_loss():
    total = 0.0
    for x, y in rows:
        z, h, score = forward(x)
        total += (score - y) ** 2 / 2
    return total / len(rows)

def batch_gradient():
    # Start fresh. Keep all nine parameters fixed for these four rows.
    dw = [[0.0, 0.0], [0.0, 0.0]]
    db, dv, dc = [0.0, 0.0], [0.0, 0.0], 0.0
    for x, y in rows:
        z, h, score = forward(x)
        # Divide each row's contribution by four to average the gradients.
        delta = score - y
        dc += delta / len(rows)
        for j in range(2):
            dv[j] += delta * h[j] / len(rows)
            dz = delta * v[j] if z[j] > 0 else 0.0
            db[j] += dz / len(rows)
            for k in range(2):
                dw[j][k] += dz * x[k] / len(rows)
    return dw, db, dv, dc

print("Start", round(mean_loss(), 6))
for step in range(1, steps + 1):
    dw, db, dv, dc = batch_gradient()
    c -= rate * dc
    for j in range(2):
        v[j] -= rate * dv[j]
        b[j] -= rate * db[j]
        for k in range(2):
            w[j][k] -= rate * dw[j][k]
    if step == 1 or step == steps:
        print("Step", step, "mean loss", f"{mean_loss():.8f}")

# Test all four training rows. The raw score can be outside [0, 1].
correct = 0
for x, y in rows:
    z, h, score = forward(x)
    guess = int(score >= 0.5)
    print(x, round(score, 4), "->", guess, "target", y)
    if guess == y:
        correct += 1
print("Correct", correct, "of", len(rows))`

export const scratchOutput = `Start 0.09375
Step 1 mean loss 0.08102465
Step 50 mean loss 0.00003372
[0, 0] 0.0084 -> 0 target 0
[0, 1] 0.9919 -> 1 target 1
[1, 0] 0.9919 -> 1 target 1
[1, 1] 0.0084 -> 0 target 0
Correct 4 of 4`
