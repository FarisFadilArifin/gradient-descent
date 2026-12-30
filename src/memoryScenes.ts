import { type Studio, type Point, blue, teal, num, mix, shape, oval, seq } from './sceneKit'
import { camera } from './voxel'
import { slab } from './edgeTerrain'

// A small night landscape with an illuminated window at the measured pixel.
// All pixels use the same coefficients. The selected pixel has the chapter's
// exact signal and noise. Elsewhere the estimator has a proportional error.
const cols = 24,
  rows = 16,
  focus = 10 * cols + 14
const image = seq(cols * rows, (i) => {
  const x = i % cols,
    y = Math.floor(i / cols)
  if (i === focus) return 0.8
  if (x >= 11 && x <= 17 && y >= 9 && y <= 12) return (x === 12 || x === 16) && y === 10 ? 0.92 : 0.18
  if (y >= 6 && y <= 9 && Math.abs(x - 14) <= y - 5) return 0.08
  if (y > 12) return 0.34 + (y - 13) * 0.07
  if (y >= Math.abs(x - 5) + 5 || y >= 0.7 * Math.abs(x - 21) + 6) return 0.27
  if ((x - 17) ** 2 + (y - 3) ** 2 < 6) return 0.98
  return 0.78 - 0.035 * y
})
const noise = seq(image.length, (i) =>
  i === focus ? 0.5 : Math.sin(43 * i + 0.3) * Math.cos(167 * i + 1.4),
)
export function scenery(g: Studio, t: number, level: number) {
  const { n, s, c } = g
  const intensity = (i: number) => {
    const z = noise[i],
      v = image[i],
      y = 0.8 * v + 0.6 * z,
      q = y - 0.6 * z * (n / 0.5)
    return [v, mix(0.8 * v, y, t), mix(y, q, t), mix(q, q / 0.8, t)][s]
  }
  const points: Point[] = []
  for (const side of [0, 1]) {
    const cam = camera(cols, rows, side ? 682 : 218, 209, 304, g.view.tilt)
    slab(c, cam, g.view.dark)
    const p = cam.project
    for (let j = 0; j < rows; j++)
      for (let i = cols - 1; i >= 0; i--) {
        const k = i + cols * j,
          v = Math.min(1, Math.max(0, side ? intensity(k) : image[k]))
        const z = v * 16,
          face = [p(i, j, z), p(i + 1, j, z), p(i + 1, j + 1, z), p(i, j + 1, z)]
        shape(c, [face[0], p(i, j), p(i, j + 1), p(i + 1, j + 1), face[2], face[3]], '#133675')
        shape(
          c,
          face,
          'hsl(' + (225 - 23 * v) + ' 85% ' + (9 + 85 * v) + '%)',
          k === focus ? '#ff9b15' : '#bbe9ff42',
          k === focus ? 3 : 0.7,
        )
      }
    const h = side ? Math.max(0, Math.min(1, level)) : image[focus]
    const pt = p(14.5, 10.5, h * 16)
    points.push(pt)
    g.text(
      cam.cx,
      370,
      (side
        ? t < 1
          ? ['Copy', 'Adding noise', 'Subtracting', 'Rescaling'][s]
          : ['Copy', 'Noisy', 'Remainder', 'Estimate'][s]
        : 'Original') +
        ' · ' +
        num(side ? level : 0.8, 3),
      22,
      g.ink,
      340,
    )
  }
  const [a, b] = points
  for (const pt of points) oval(c, pt, 11, 9, '#ffa62780', '#fff', 2)
  g.link(a, [450, 124], g.during(0, 0.45), blue, 70)
  g.link([450, 124], b, g.during(0.45, 1), teal, 45)
  g.cylinder(450, 150, 53, 29, '#1753bf')
  g.text(450, 121, ['0.8', '+ noise', '− guess', '÷ 0.8'][s], 18, 'white', 94)
  if (level > 1) g.text(450, 331, 'Clipped at 1', 17, g.amber)
}
