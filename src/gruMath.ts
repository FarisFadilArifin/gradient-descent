// One-dimensional Cho cell. Parameters match the first step of ArchitectureDive.
export type Intervention = 'learned' | 'reset' | 'carry' | 'both'
export function gruStep(x: number, old = 0.8, mode: Intervention = 'learned') {
  const sigmoid = (a: number) => 1 / (1 + Math.exp(-a))
  const r = mode === 'reset' || mode === 'both' ? 0 : sigmoid(0.5 * x + old)
  const z = mode === 'carry' || mode === 'both' ? 0 : sigmoid(Math.log(3) + 0.5 * (old - 0.8) - x)
  const candidate = Math.tanh(Math.atanh(-0.4) + x + r * old)
  const carried = z * old,
    written = (1 - z) * candidate
  return { r, z, candidate, carried, written, state: carried + written }
}
