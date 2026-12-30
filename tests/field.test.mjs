import test from 'node:test'
import assert from 'node:assert/strict'
import { W, H, sample, scan } from '../src/wing.ts'
import { restore, positions, breakdown } from '../src/engine.ts'

test('a flat patch stays flat at the corners of the specimen', () => {
  const result = scan(new Uint8ClampedArray(W * H * 4).fill(255))
  assert.equal(result.peak, 0)
  assert.equal(result.edges.length, W * H)
  assert.deepEqual(sample(result.gray, 0, 0).values, Array(9).fill(255))
  assert.deepEqual(sample(result.gray, W - 1, H - 1).values, Array(9).fill(255))
})

test('the magnified patch, signed filters and displayed edge strength agree', () => {
  const rgba = new Uint8ClampedArray(W * H * 4)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v = x * 2 + y * 3
      rgba.set([v, v, v, 255], (x + y * W) * 4)
    }
  }
  const result = scan(rgba)
  const { gx, gy, strength, values } = sample(result.gray, 4, 5)
  assert.deepEqual(values, [18, 20, 22, 21, 23, 25, 24, 26, 28])
  assert.deepEqual([gx, gy], [16, 24])
  assert.equal(strength, Math.hypot(16, 24))
  assert.equal(result.edges[4 + 5 * W], strength)
  assert.equal(sample(result.gray, 0, 0).gx, 8)
})

test('a dark-to-light boundary and its reverse have equal strength', () => {
  const plane = Array.from({ length: W * H }, (_, i) => (i % W < 30 ? 0 : 255))
  const normal = sample(plane, 29, 21)
  const reversed = sample(
    plane.map((v) => 255 - v),
    29,
    21,
  )
  assert.equal(normal.gx, 1020)
  assert.equal(normal.gy, 0)
  assert.equal(reversed.gx, -1020)
  assert.equal(normal.strength, reversed.strength)
})

test('the board walkthrough uses legal continuations and the capture flips the evaluation', () => {
  const start = restore(positions[1].fen, ['e4', 'e5'])
  start.undo()
  start.undo()
  assert.equal(start.fen(), positions[1].fen)
  assert.equal(restore(positions[3].fen, ['Re3']).get('e3').type, 'r')
  const material = (moves) => breakdown(restore(positions[0].fen, moves), 4).material
  assert.equal(material(['Qxd5']) - material([]), 500)
  assert.equal(material(['Qxd5', 'exd5']) - material(['Qxd5']), -900)
  assert.ok(material(['Qxd5', 'exd5']) < 0)
})
