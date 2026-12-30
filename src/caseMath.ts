// Standard normal CDF approximation, evaluated on the positive half by symmetry.
export function normalCdf(z: number) {
  const x = Math.abs(z),
    t = 1 / (1 + 0.2316419 * x)
  const tail =
    (Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)) *
    t *
    (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return z === 0 ? 0.5 : z < 0 ? tail : 1 - tail
}
export function hypothesis(z: number, shift: number) {
  return { p: 2 * normalCdf(-Math.abs(z)), power: normalCdf(-1.96 - shift) + normalCdf(shift - 1.96) }
}
export function surveys(n: number) {
  let seed = 17
  return Array.from({ length: 28 }, () => {
    let yes = 0
    for (let i = 0; i < n; i++) {
      seed = (seed * 16807) % 2147483647
      if (seed / 2147483647 < 0.6) yes++
    }
    const p = yes / n,
      z = 1.96,
      d = 1 + (z * z) / n
    const mid = (p + (z * z) / (2 * n)) / d,
      half = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / d
    return { p, lo: mid - half, hi: mid + half, covered: mid - half <= 0.6 && mid + half >= 0.6 }
  })
}
export function split(day: number) {
  const labels = [1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]
  const groups = [labels.slice(0, day), labels.slice(day)]
  function impurity(a: number[]) {
    const p = a.filter(Boolean).length / a.length
    return 2 * p * (1 - p)
  }
  const gain =
    impurity(labels) - groups.reduce((sum, g) => sum + (impurity(g) * g.length) / labels.length, 0)
  return { groups, gain }
}
export function evaluate(cutoff: number) {
  const scores = [95, 90, 85, 80, 76, 72, 69, 63, 58, 54, 47, 44, 40, 37, 34, 30, 27, 22, 15, 10]
  const issues = [1, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0]
  const confusion = [0, 0, 0, 0]
  scores.forEach((p, i) => {
    confusion[(p >= cutoff ? 0 : 2) + (1 - issues[i])]++
  })
  const [tp, fp, fn, tn] = confusion
  return { tp, fp, fn, tn, cost: fp * 5 + fn * 30 }
}
export const customers = Array.from({ length: 42 }, (_, i) => [
  (i % 2) * 2.8 + Math.sin(i * 4) * 1.65 + Math.cos(i * 0.5) * 0.35,
  (i % 2) * 1.7 + Math.cos(i * 9) * 1.5,
])
export function cluster(steps: number) {
  let centers = [customers[0], customers[2]]
  const distance = (p: number[], q: number[]) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
  function assign() {
    return customers.map((p) => +(distance(p, centers[0]) > distance(p, centers[1])))
  }
  for (let i = 0; i < steps; i++) {
    const ids = assign()
    centers = centers.map((c, j) => {
      const group = customers.filter((_, k) => ids[k] === j)
      return group.length
        ? [0, 1].map((axis) => group.reduce((v, p) => v + p[axis], 0) / group.length)
        : c
    })
  }
  const ids = assign()
  return { centers, ids, error: customers.reduce((v, p, i) => v + distance(p, centers[ids[i]]), 0) }
}
export const demand = Array.from({ length: 42 }, (_, i) =>
  Math.round(89 + Math.sin(1.71 * i) * 6 + (i % 7 > 4 ? 52 : 0) + (i > 24 ? 17 : 0)),
)
export function forecast(day: number) {
  const past = demand.slice(day - 7, day)
  return { actual: demand[day], mean: past.reduce((a, b) => a + b, 0) / 7, seasonal: past[0] }
}
export const margin = (n: number) => 196 * Math.sqrt((0.1 * 0.9 + 0.12 * 0.88) / n)
export function funnel(checkout: number, complete: number) {
  const buyers = checkout * complete
  return { buyers, starts: checkout * 100, earnings: 18 * buyers }
}
export function flags(rate: number, alarm: number) {
  const trueFlags = rate * 95,
    falseFlags = (100 - rate) * alarm
  return { trueFlags, falseFlags, precision: trueFlags / (trueFlags + falseFlags) }
}
