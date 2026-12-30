export const W = 60,
  H = 40
export const sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1]
export const sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1]
export function sample(gray: number[], x: number, y: number) {
  // Replicate the closest pixel at the boundary.
  const values = Array.from({ length: 9 }, (_, i) => {
    const u = Math.min(W - 1, Math.max(0, x + (i % 3) - 1))
    const v = Math.min(H - 1, Math.max(0, y + Math.floor(i / 3) - 1))
    return gray[u + v * W]
  })
  const dot = (filter: number[]) => values.reduce((s, v, i) => s + v * filter[i], 0)
  const gx = dot(sobelX),
    gy = dot(sobelY)
  return { values, gx, gy, strength: Math.hypot(gx, gy) }
}
export function scan(rgba: Uint8ClampedArray) {
  const gray = Array.from({ length: W * H }, (_, i) =>
    Math.round((299 * rgba[i * 4] + 587 * rgba[i * 4 + 1] + 114 * rgba[i * 4 + 2]) / 1000),
  )
  const edges = gray.map((_, i) => sample(gray, i % W, Math.floor(i / W)).strength)
  return { gray, edges, peak: Math.max(...edges) }
}
