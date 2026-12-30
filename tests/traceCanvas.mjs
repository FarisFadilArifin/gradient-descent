import assert from 'node:assert/strict'
// Record canvas geometry without snapshots, fonts or a native canvas dependency.
// Changes to captions alone cannot satisfy the geometry assertions.
export function trace(draw, turn, height, time = 1.1) {
  let commands = 0,
    hash = 2166136261
  function record(...args) {
    commands++
    for (const arg of args) {
      if (typeof arg !== 'number') continue
      if (!Number.isFinite(arg)) throw new Error('Invalid drawing coordinate')
      hash = Math.imul(hash ^ Math.round(arg * 100), 16777619) >>> 0
    }
  }
  const gradient = () => ({ addColorStop() {} })
  const ctx = new Proxy(
    {
      canvas: { width: 900, height },
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      measureText: (t) => ({ width: String(t).length * 12 }),
      createRadialGradient: gradient,
      createLinearGradient: gradient,
      fillText(v) {
        assert.doesNotMatch(String(v), /undefined|Infinity|NaN/)
      },
      strokeText() {},
    },
    { get: (o, k) => (k in o ? o[k] : record) },
  )
  draw({
    ctx,
    height,
    tilt: 0.42,
    time,
    dt: 0.016,
    dark: false,
    compact: false,
    yaw: turn ? 0.4 : 0,
    pitch: turn ? 0.17 : 0,
  })
  return { commands, hash }
}
