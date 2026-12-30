// A teaching objective with an analytic gradient and a unique global minimum.
export type Setting = [number, number]
export function loss(x: number, y: number) {
  return (x - 0.86 * Math.sin(1.55 * y)) ** 2 + 0.17 * y * y
}
export function gradient(x: number, y: number): Setting {
  const dx = 2 * (x - 0.86 * Math.sin(1.55 * y))
  return [dx, 0.34 * y - dx * 0.86 * 1.55 * Math.cos(1.55 * y)]
}
export const path: Setting[] = [[2, -1.62]]
for (let i = 0; i < 65; i++) {
  const [x, y] = path[i],
    [dx, dy] = gradient(x, y)
  path.push([x - 0.22 * dx, y - 0.22 * dy])
}
export const milestones = [0, 1, 25, 65]
export const ravineFrames = milestones.map((k, i) => {
  const [x, y] = path[k]
  return [
    ['Start', 'Step 1', 'Step 25', 'Step 65'][i],
    loss(x, y).toFixed(3),
    [
      'Each place on the map is a pair of weights. High ground means more error. Follow the orange marker into the blue valley.',
      'The steepest way down changes both weights at once. One step cuts the loss from 6.732 to 1.253.',
      'The valley bends. The model measures the slope again after every step, so it can turn the corner.',
      'On gentler ground the gradient gets smaller. The same learning rate now gives tiny steps toward the lowest point.',
    ][i],
    'Step ' +
      k +
      '   ·   x = ' +
      x.toFixed(3) +
      '    y = ' +
      y.toFixed(3) +
      '    loss = ' +
      loss(x, y).toFixed(3),
  ]
})
