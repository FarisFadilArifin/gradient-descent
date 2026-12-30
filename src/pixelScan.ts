import { W, H } from './wing.ts'

export function patchPython(pixels: number[], filter: number[]) {
  const matrix = (values: number[]) =>
    '[\n' + [0, 3, 6].map((i) => '    [' + values.slice(i, i + 3).join(', ') + '],').join('\n') + '\n]'
  return `brightness = ${matrix(pixels)}
kernel = ${matrix(filter)}

total = 0
for row in range(3):
    for col in range(3):
        total += brightness[row][col] * kernel[row][col]
print(total)`
}

export type FilterDirection = 'vertical' | 'horizontal'
export function edgeFilter(direction: FilterDirection) {
  return direction === 'vertical' ? [-1, 0, 1, -1, 0, 1, -1, 0, 1] : [-1, -1, -1, 0, 0, 0, 1, 1, 1]
}

// Read the nine pixels around a center. The outermost row and column
// cannot be centers because this example uses no padding.
export function inspectPixel(gray: number[], x: number, y: number, filter: number[], rate = 1) {
  const patch = Array.from(
    { length: 9 },
    (_, i) => gray[(y + rate * (Math.floor(i / 3) - 1)) * W + x + rate * ((i % 3) - 1)],
  )
  const products = patch.map((p, i) => p * filter[i])
  const sum = products.reduce((a, b) => a + b, 0)
  return { patch, products, sum }
}

export function edgeImage(gray: number[], filter: number[], rate = 1) {
  const w = W - 2 * rate,
    h = H - 2 * rate
  const values = Array.from(
    { length: w * h },
    (_, i) => inspectPixel(gray, rate + (i % w), rate + Math.floor(i / w), filter, rate).sum,
  )
  const peak = Math.max(1, ...values.map(Math.abs))
  const pixels = new Uint8ClampedArray(values.length * 4)
  values.forEach((v, i) => {
    const level = Math.abs(v) / peak
    pixels.set(
      [8 + 230 * level ** 1.45, 21 + 224 * level ** 0.83, 47 + 208 * Math.min(1, level * 1.9), 255],
      4 * i,
    )
  })
  return { values, peak, pixels }
}
