// Same recurrent bias placement as public/trials/time_lab.py::gru_trace.
type Weights = {
  'head.weight': number[][]
  'head.bias': number[]
  'core.weight_ih_l0': number[][]
  'core.weight_hh_l0': number[][]
  'core.bias_ih_l0': number[]
  'core.bias_hh_l0': number[]
}
export type Checkpoints = {
  inputs: number[][][]
  months: string[]
  actual: number[]
  baseline: number[]
  states: Weights[]
}
const dot = (w: number[], v: number[]) => w.reduce((s, a, i) => s + a * v[i], 0)
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
export function predictGru(w: Weights, rows: number[][], alpha: number) {
  const ih = w['core.weight_ih_l0'],
    hh = w['core.weight_hh_l0']
  const bi = w['core.bias_ih_l0'],
    bh = w['core.bias_hh_l0']
  const trace = []
  let h: number[] = Array(16).fill(0)
  for (const x of rows) {
    const gate = (i: number) => sigmoid(dot(ih[i], x) + bi[i] + dot(hh[i], h) + bh[i])
    const r = h.map((_, i) => gate(i)),
      z = h.map((_, i) => gate(i + 16))
    const masked = h.map((v, i) => r[i] * v)
    const candidate = h.map((_, i) => {
      const k = i + 32
      const after = r[i] * (dot(hh[k], h) + bh[k])
      const before = dot(hh[k], masked) + r[i] * bh[k]
      return Math.tanh(dot(ih[k], x) + bi[k] + (1 - alpha) * after + alpha * before)
    })
    h = h.map((v, i) => v * z[i] + (1 - z[i]) * candidate[i])
    trace.push({ h, r, z, candidate })
  }
  const growth = dot(w['head.weight'][0], h) + w['head.bias'][0]
  return { factor: Math.exp(growth), trace }
}
