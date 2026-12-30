export const operators = {
  mix: '+',
  subtract: '−',
  fork: 'or',
  mean: 'mean',
  min: 'min',
  max: 'max',
  greater: '>',
} as const

type Diagram =
  | ['bars' | 'trail', string, string, ...string[]]
  | [keyof typeof operators, string, string, string]
  | ['line', string]
  | ['line' | 'timeline', string, string]
  | ['tiles' | 'split', string, string]
  | ['trend' | 'grid' | 'dense' | 'patch' | 'window' | 'maskgrid' | 'pin' | 'overlap' | 'boxes', string]
export type WalkSpec = {
  title: string
  input: string
  options: number[]
  choices?: string[]
  diagram: Diagram
  caption: string
  steps: [assignment: string, explanation: string][]
  finish: string
}
export type Reading = number | boolean | string | number[]
export type Recording = { values: Reading[]; output: string }
export type Plot = {
  kind: 'plot'
  spec: WalkSpec
  runs: Recording[]
  selected: number
}

export function variables(spec: WalkSpec) {
  return spec.steps.map(([code]) => code.split(' = ')[0])
}

export function program(spec: WalkSpec, index: number) {
  const source = spec.steps.map(([code]) => code.replace('@', String(spec.options[index])))
  return [...source, 'print(' + variables(spec).at(-1) + ')']
}

export function displayValue(value: Reading): string {
  if (Array.isArray(value)) return '[' + value.map(displayValue).join(', ') + ']'
  if (typeof value === 'boolean') return value ? 'True' : 'False'
  if (typeof value === 'number') return String(Number(value.toFixed(4)))
  return value
}
