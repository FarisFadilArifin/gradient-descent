// The animated interpolation lives in the renderer. These are the values
// at completed steps, independent of timing, viewpoint and display size.
export function unrolledStates(weight: number) {
  let h = 0
  return [1, 0, 0, 0].map((input) => {
    const prev = h
    const raw = prev * weight + input
    h = Math.tanh(raw)
    return { input, prev, raw, h }
  })
}

export function memoryUpdate(forget: number) {
  const previous = 0.8
  const kept = previous * forget
  const write = 0.25 * 0.4
  const total = kept + write
  const output = 0.75 * Math.tanh(total)
  return { previous, kept, write, total, output }
}

export function audioWindows(peak: number) {
  const data = [0, 0.1, 0.2, peak, 0.3, 0]
  const response = (i: number) => data[i + 2] - data[i]
  return { data, response }
}
