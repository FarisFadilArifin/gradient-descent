import checkpoint from './checkpoint.json' with { type: 'json' }
export { checkpoint }
// Decoder output 7 responds to skip detail on the inspection frame.
// Its index is independent of the encoder and bridge channels on display.
export const decoderExample = 6
type Weights = Record<string, number[]>
const range = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i))
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
const relu = (x: number) => Math.max(0, x)
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length
// PyTorch stores 2D kernels in output, input, row, column order.
function conv(input: number[][], weights: Weights, key: string, k: number, positive = true) {
  const size = Math.sqrt(input[0].length),
    pad = Math.floor(k / 2),
    kernel = weights[key + '.weight']
  return weights[key + '.bias'].map((bias, o) => {
    const result = Array<number>(size * size).fill(bias)
    input.forEach((plane, i) => {
      for (let r = 0; r < k; r++)
        for (let c = 0; c < k; c++) {
          const wt = kernel[((o * input.length + i) * k + r) * k + c],
            dy = r - pad,
            dx = c - pad
          const right = Math.min(size, size - dx),
            bottom = Math.min(size, size - dy)
          for (let y = Math.max(0, -dy); y < bottom; y++)
            for (let x = Math.max(0, -dx); x < right; x++)
              result[y * size + x] += wt * plane[(y + dy) * size + x + dx]
        }
    })
    return positive ? result.map(relu) : result
  })
}
export const lowIndex = (i: number) => Math.floor(i / 64) * 16 + Math.floor((i % 32) / 2)
function pool(f: number[]) {
  return range(256, (i) => {
    const j = Math.floor(i / 16) * 64 + (i % 16) * 2
    return Math.max(f[j], f[j + 1], f[j + 32], f[j + 33])
  })
}
export function infer(image: number[], mode: 'cbam' | 'plain' | 'bypass' = 'cbam', skipScale = 1) {
  const w: Weights = mode === 'plain' ? checkpoint.plain : checkpoint.cbam
  const skip = conv([image.map((x) => x / 255)], w, 'encoder', 3)
  const low = conv(skip.map(pool), w, 'bridge', 3)
  const avg = low.map(mean),
    max = low.map((f) => Math.max(...f))
  function linear(input: number[], layer: number) {
    const key = 'cbam.mlp.' + layer
    return w[key + '.bias'].map((b, i) =>
      input.reduce((s, v, j) => s + v * w[key + '.weight'][i * input.length + j], b),
    )
  }
  function mlp(v: number[]) {
    return linear(linear(v, 0).map(relu), 2)
  }
  const a = mode === 'cbam' ? mlp(avg) : avg.map(() => 0)
  const b = mode === 'cbam' ? mlp(max) : avg.map(() => 0)
  const channels = a.map((x, i) => (mode === 'cbam' ? sigmoid(x + b[i]) : 1))
  const refined = low.map((f, i) => f.map((x) => x * channels[i]))
  const spatialAvg = range(256, (i) => mean(refined.map((f) => f[i])))
  const spatialMax = range(256, (i) => Math.max(...refined.map((f) => f[i])))
  const gates =
    mode === 'cbam'
      ? conv([spatialAvg, spatialMax], w, 'cbam.spatial', 7, false)[0].map(sigmoid)
      : range(256, () => 1)
  const gated = refined.map((f) => f.map((v, i) => v * gates[i]))
  const up = gated.map((f) => range(1024, (i) => f[lowIndex(i)]))
  // Attenuate only the copy entering the decoder. The encoder and bridge
  // still see the original input, so this isolates the skip connection.
  const detail = skipScale === 1 ? skip : skip.map((f) => f.map((v) => v * skipScale))
  const decoded = conv([...up, ...detail], w, 'decoder', 3)
  const logits = conv(decoded, w, 'head', 1, false)[0]
  return {
    skip,
    low,
    avg,
    max,
    a,
    b,
    channels,
    refined,
    spatialAvg,
    spatialMax,
    gates,
    gated,
    decoded,
    logits,
    prob: logits.map(sigmoid),
  }
}
export function measure(prob: number[], target: number[], threshold: number) {
  let tp = 0,
    fp = 0,
    fn = 0
  const mask = prob.map((v) => Number(v >= threshold))
  const errors = mask.map((p, i) => {
    if (p && target[i]) {
      tp++
      return 1
    }
    if (p) {
      fp++
      return 2
    }
    if (target[i]) {
      fn++
      return 3
    }
    return 0
  })
  const dice = 2 * tp + fp + fn ? (2 * tp) / (2 * tp + fp + fn) : 1
  const iou = tp + fp + fn ? tp / (tp + fp + fn) : 1
  return { mask, errors, tp, fp, fn, dice, iou }
}
