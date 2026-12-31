// The same two inputs, two hidden units and one linear output as the exercises.
// Keep the intermediate values so diagrams can follow an individual row.
export const switches = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
]
export const initialWeights = [
  [1.5, -0.5],
  [-0.5, 1.5],
]
export function traceNetwork(match = false, firstWeight = match ? -0.5 : 0.5, steps = 50) {
  const W = initialWeights.map((row) => row.slice())
  const b = [-0.5, -0.5]
  const V = [firstWeight, match ? -0.5 : 0.5]
  let c = match ? 1 : 0
  function snapshot() {
    const rows = switches.map((x) => {
      const target = Number(match ? x[0] === x[1] : x[0] !== x[1])
      const z = b.map((offset, j) => x[0] * W[0][j] + x[1] * W[1][j] + offset)
      const h = z.map((t) => Math.max(t, 0))
      const score = h[0] * V[0] + h[1] * V[1] + c
      const loss = (score - target) ** 2 / 2
      const d = (score - target) / switches.length
      const g = z.map((t, j) => (t > 0 ? d * V[j] : 0))
      return { x, target, z, h, score, loss, d, g }
    })
    const sum = (f: (row: (typeof rows)[number]) => number) =>
      rows.reduce((total, row) => total + f(row), 0)
    return {
      rows,
      loss: sum((r) => r.loss) / rows.length,
      dW: W.map((row, i) => row.map((_, j) => sum((r) => r.x[i] * r.g[j]))),
      db: b.map((_, j) => sum((r) => r.g[j])),
      dV: V.map((_, j) => sum((r) => r.h[j] * r.d)),
      dc: sum((r) => r.d),
    }
  }
  const history = [snapshot()]
  for (let step = 0; step < steps; step++) {
    const { dW, db, dV, dc } = history[step]
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 2; i++) W[i][j] -= 0.5 * dW[i][j]
      b[j] -= 0.5 * db[j]
      V[j] -= 0.5 * dV[j]
    }
    c -= 0.5 * dc
    history.push(snapshot())
  }
  return history
}
export const training = traceNetwork()
export const initial = training[0]
