// Positions are fractions of the viewport, measured from the center.
// Keeping the camera independent of device pixels preserves the exact pixel
// under the pointer through resizing, zooming and fullscreen changes.
export type Camera = { yaw: number; pitch: number; zoom: number; x: number; y: number }
export type XY = [number, number]
export const startCamera: Camera = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0 }
export const near = 0.5,
  far = 4
export function zoomAt(c: Camera, scale: number, from: XY = [0, 0], to: XY = from): Camera {
  const zoom = Math.min(far, Math.max(near, scale))
  const bound = Math.max(0, (zoom - 1) / 2)
  if (!bound) return { ...c, zoom, x: 0, y: 0 }
  const pan = (v: number, i: number) =>
    Math.max(-bound, Math.min(bound, to[i] - ((from[i] - v) * zoom) / c.zoom))
  return { ...c, zoom, x: pan(c.x, 0), y: pan(c.y, 1) }
}
export function unproject(c: Camera, p: XY): XY {
  return [(p[0] - c.x) / c.zoom + 0.5, (p[1] - c.y) / c.zoom + 0.5]
}
export function projection(c: Camera, width: number, height: number) {
  return { zoom: c.zoom, dx: width * (0.5 + c.x - c.zoom / 2), dy: height * (0.5 + c.y - c.zoom / 2) }
}
