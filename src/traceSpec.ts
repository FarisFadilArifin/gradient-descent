export type Trace = {
  title: string // short question or invitation
  setup: string // concrete givens + what to try, 1-2 sentences
  control: string // what we change, including unit
  range: [min: number, max: number, step: number, start: number]
  steps: (x: number) => [name: string, math: string, result: number, unit: string, why: string][] // 3-5 linked steps
  read: (x: number) => string // concise interpretation, varies with input, include a boundary case or insight
}
// Each step displays "name", "math ≈ result unit", and "why" when selected.
// Aim for <40-character math that shows substitution, e.g. '0.4 × ' + x.
// Use values that are legible to ~5 significant digits. All numeric results must be finite.
// UI will offer a linked before/after, including original at range[3], and select any step for more.
// No React, no external dependencies. Export default {...} satisfies Record<string,Trace>.
// For display in equations only
export const short = (n: number) => String(Number(n.toPrecision(5)))
