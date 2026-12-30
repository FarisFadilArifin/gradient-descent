export type Probe = {
  title: string
  setup: string
  control: string
  range: [min: number, max: number, step: number, initial: number]
  metric: string
  labels: [string, string]
  values: (x: number) => [number, number]
  explain: (x: number, a: number, b: number) => string
  derive: string
  check: string
  reference?: [string, string]
  discrete?: boolean
}
export function number(n: number) {
  if (n === 0) return '0'
  if (Math.abs(n) < 0.0001) return n.toExponential(2)
  return (+n.toPrecision(4)).toLocaleString('en-US', { maximumSignificantDigits: 5 })
}
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
export const paper = (id: string, title: string): [string, string] => [
  title,
  'https://arxiv.org/abs/' + id,
]
