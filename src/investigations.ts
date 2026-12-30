import foundations from './studiesFoundations.ts'
import models from './studiesModels.ts'
import networks from './studiesNetworks.ts'
import projects from './studiesProjects.ts'
import type { Investigation } from './investigation.ts'

export const investigations: Record<string, Investigation> = {
  ...foundations,
  ...models,
  ...networks,
  ...projects,
}
export type Row = [input: number, first: number, second: number]
export function readRows(output: string): Row[] {
  const rows = output
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim().split(/\s+/).map(Number))
  if (
    rows.length < 2 ||
    rows.length > 60 ||
    rows.some((r, i) => r.length !== 3 || !r.every(Number.isFinite) || (i > 0 && rows[i - 1][0] >= r[0]))
  )
    throw new Error(
      'Print 2 to 60 lines with three numbers each. Put the input first, in increasing order, then the two results.',
    )
  return rows as Row[]
}
export function compareGuess(answer: number, expected: number, trap: number) {
  const near = (n: number) => Math.abs(answer - n) < 1e-9 * Math.max(1, Math.abs(n))
  return near(expected) ? 'correct' : near(trap) ? 'trap' : 'retry'
}
