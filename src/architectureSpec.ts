export type Architecture = {
  id: string
  family:
    | 'Vision'
    | 'Detection & segmentation'
    | 'Sequence memory'
    | 'Language'
    | 'Generation'
    | 'Graphs'
    | 'Representation learning'
  title: string
  problem: string
  mechanism: string
  example: string
  control: string
  range: [min: number, max: number, step: number, initial: number]
  labels: [string, string]
  values: (x: number) => [number, number]
  explain: (x: number) => string
  formula: string
  code: string
  question: string
  answer: string
  paper: string
  source: string
}

export const n = (v: number) => (+v.toFixed(4)).toLocaleString('en-US', { maximumFractionDigits: 4 })
export const pct = (p: number) => n(p * 100) + '%'
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
export const paper = (id: string) => 'https://arxiv.org/abs/' + id
