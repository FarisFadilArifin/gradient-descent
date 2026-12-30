import type { Vec, World } from './world'

type Cell = {
  top: string
  height: number
  front?: string
  side?: string
}
type Options = {
  cx: number
  cy: number
  width: number
  depth: number
  skew: number
  slope: number
  size: number
  rows?: number
  cells: Cell[]
  edge?: string
  rim?: number
  // Practice panels each keep their own readout below them while turning.
  separate?: boolean
}

// Recover the depth axis of the resting drawing. A point has precisely the
// authored screen coordinates at zero rotation. Its height is perpendicular
// to the front-to-back axis, so an edge-on view reveals the relief.
export function relief(world: World, options: Options) {
  const {
    cx,
    cy,
    width,
    depth,
    skew,
    slope,
    size,
    rows = size,
    cells,
    edge = '#b2e4ff80',
    rim = 10,
    separate,
  } = options
  const { yaw = 0, pitch = 0, height = 458 } = world.view
  const baseX = cx - 450,
    baseY = height / 2 - cy
  const c = Math.sqrt(1 - slope * slope)
  const ox = separate ? baseX * Math.cos(yaw) : baseX
  const oz = separate ? -baseX * Math.sin(yaw) : 0
  const point = (x: number, y: number, h: number): Vec => {
    const v = depth * (y / rows - 0.5)
    return [
      ox + width * (x / size - 0.5) - skew * v,
      baseY + h - slope * v,
      oz + c * v + (h * slope) / c,
    ]
  }
  // Express the camera direction in grid coordinates. Emit only exterior
  // surfaces facing the viewer, even when orbiting underneath the platform.
  const towardRow = c * Math.cos(yaw) * Math.cos(pitch) - slope * Math.sin(pitch)
  const towardCol = Math.sin(yaw) * Math.cos(pitch) + skew * towardRow
  const above = Math.sin(pitch) + slope * towardRow > 0
  const sx = towardCol > 0 ? 1 : -1,
    sy = towardRow > 0 ? 1 : -1
  const lineWidth = size > 20 ? 0.5 : 1
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < size; x++) {
      const index = y * size + x
      const cell = cells[index]
      const h = cell.height
      const frontRow = y + (sy > 0 ? 1 : 0),
        sideCol = x + (sx > 0 ? 1 : 0)
      const lowerY = frontRow === 0 || frontRow === rows ? -rim : cells[index + sy * size].height
      const lowerX = sideCol === 0 || sideCol === size ? -rim : cells[index + sx].height
      const wall = (x1: number, y1: number, x2: number, y2: number, low: number, fill: string) => {
        if (low < 0) {
          world.face(
            [point(x1, y1, -rim), point(x2, y2, -rim), point(x2, y2, 0), point(x1, y1, 0)],
            '#143876',
            1,
            '#78afe2',
            0.6,
          )
        }
        const floor = Math.max(0, low)
        if (floor >= h) return
        world.face(
          [point(x1, y1, floor), point(x2, y2, floor), point(x2, y2, h), point(x1, y1, h)],
          fill,
          1,
          '#29518d9c',
          lineWidth,
        )
      }
      wall(x, frontRow, x + 1, frontRow, lowerY, cell.front ?? '#2155ad')
      wall(sideCol, y, sideCol, y + 1, lowerX, cell.side ?? '#133b80')
      const t = above ? h : -rim
      world.face(
        [point(x, y, t), point(x + 1, y, t), point(x + 1, y + 1, t), point(x, y + 1, t)],
        above ? cell.top : '#173a70',
        1,
        above ? edge : '#2c5992',
        lineWidth,
      )
    }
  return { point, above }
}
