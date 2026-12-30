export type GuidedPractice = {
  question: string
  setup: string
  control: string
  range: [number, number, number, number]
  stops: [number, string][]
  labels: [string, string]
  values: (x: number) => [number, number]
  unit?: string
  explain: (x: number, a: number, b: number) => [string, string]
  quiz: [string, string[], number, string]
  intuition: string
}
