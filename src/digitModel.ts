// Reuse a trained NumPy network for instant, offline drawing feedback.
// The four arrays have shapes (784,32), (32,), (32,10), (10,) in row order.
export const digitParameterCount = 784 * 32 + 32 + 32 * 10 + 10
export function classify(pixels: ArrayLike<number>, weights: Float32Array) {
  if (pixels.length !== 784 || weights.length !== digitParameterCount)
    throw Error('Check the model and input dimensions.')
  const hidden = Float64Array.from(weights.subarray(784 * 32, 785 * 32))
  for (let i = 0; i < 784; i++) {
    if (!pixels[i]) continue
    for (let j = 0; j < 32; j++) hidden[j] += (pixels[i] / 255) * weights[i * 32 + j]
  }
  const scores = Float64Array.from(weights.subarray(-10))
  for (let j = 0; j < 32; j++) {
    hidden[j] = Math.max(0, hidden[j])
    for (let k = 0; k < 10; k++) scores[k] += hidden[j] * weights[785 * 32 + j * 10 + k]
  }
  const peak = Math.max(...scores)
  const exp = scores.map((s) => Math.exp(s - peak))
  const total = exp.reduce((a, b) => a + b, 0)
  return { hidden, scores, probabilities: exp.map((t) => t / total), choice: scores.indexOf(peak) }
}

// Fit the ink in a 20-pixel box, then shift its center of mass to the image center.
export function centerInk(ink: Uint8ClampedArray, size: number) {
  let left = size,
    top = size,
    right = -1,
    bottom = -1
  for (let i = 0; i < ink.length; i++)
    if (ink[i]) {
      const x = i % size,
        y = Math.floor(i / size)
      left = Math.min(x, left)
      right = Math.max(x, right)
      top = Math.min(y, top)
      bottom = Math.max(y, bottom)
    }
  const pixels = new Uint8Array(784)
  if (right < 0) return pixels
  const scale = 20 / Math.max(right - left + 1, bottom - top + 1)
  let mass = 0,
    cx = 0,
    cy = 0
  for (let i = 0; i < ink.length; i++)
    if (ink[i]) {
      cx += ink[i] * ((i % size) + 0.5)
      cy += ink[i] * (Math.floor(i / size) + 0.5)
      mass += ink[i]
    }
  const dx = Math.min(27 - (right + 1) * scale, Math.max(1 - left * scale, 14 - (cx / mass) * scale))
  const dy = Math.min(27 - (bottom + 1) * scale, Math.max(1 - top * scale, 14 - (cy / mass) * scale))
  // Average samples across each output pixel so narrow strokes keep their gray edges.
  for (let y = 0; y < 28; y++)
    for (let x = 0; x < 28; x++) {
      let sum = 0
      for (let a = 0; a < 8; a++)
        for (let b = 0; b < 8; b++) {
          const sx = Math.floor((x + (a + 0.5) / 8 - dx) / scale),
            sy = Math.floor((y + (b + 0.5) / 8 - dy) / scale)
          if (sx >= 0 && sy >= 0 && sx < size && sy < size) sum += ink[sy * size + sx]
        }
      pixels[y * 28 + x] = Math.round(sum / 64)
    }
  return pixels
}
