import { W, H } from './wing.ts'
export type Position = [number, number]

// Orthographic camera. The near corner is at the bottom left. Height is
// proportional to the magnitude of the response, including negative edges.
export function plate(output: boolean, tilt: number) {
  return camera(
    output ? W - 2 : W,
    output ? H - 2 : H,
    output ? 693 : 207,
    output ? 188 : 177,
    308,
    tilt,
  )
}

export function camera(w: number, h: number, cx: number, cy: number, width: number, tilt: number) {
  const yaw = 0.15 + tilt * 0.5
  const pitch = 1.14 - tilt * 0.67
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw)
  const depth = Math.sin(pitch),
    up = Math.cos(pitch)
  const unit = width / w
  function project(x: number, y: number, z = 0): Position {
    x = (x - w / 2) * unit
    y = (y - h / 2) * unit
    return [cx + cos * x + sin * y, cy + depth * (cos * y - sin * x) - z * up]
  }
  function inverse([u, v]: Position, z = 0): Position {
    const x = u - cx,
      y = (v - cy + up * z) / depth
    return [(cos * x - sin * y) / unit + w / 2, (sin * x + cos * y) / unit + h / 2]
  }
  return { w, h, unit, project, inverse, cx, cy, up, depth }
}
export type Plate = ReturnType<typeof plate>
export function pickColumn(camera: Plate, point: Position, heights?: number[]) {
  const { inverse, w, h } = camera
  // Walk the view ray from the tallest possible voxel down to the board.
  // Intersect x/y slabs at each cell boundary to include exposed side faces.
  const [x, y] = inverse(point)
  const cell = (v: number, limit: number) => Math.min(limit - 1, Math.max(0, Math.floor(v)))
  if (heights) {
    const [x1, y1] = inverse(point, 1)
    const dx = x1 - x,
      dy = y1 - y
    let z = 100
    while (z >= 0) {
      const i = Math.floor(x + z * dx),
        j = Math.floor(y + z * dy)
      const bottom = Math.max(0, (i + 1 - x) / dx, (j - y) / dy)
      if (i >= 0 && i < w && j >= 0 && j < h && heights[i + w * j] >= bottom) return [i, j]
      z = bottom - 0.00001
    }
  }
  return [cell(x, w), cell(y, h)]
}
