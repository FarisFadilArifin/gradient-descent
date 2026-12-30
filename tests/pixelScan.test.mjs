import test from 'node:test'
import assert from 'node:assert/strict'
import { W, H } from '../src/wing.ts'
import { edgeImage, edgeFilter, inspectPixel } from '../src/pixelScan.ts'

test('the butterfly scan writes one output per complete window and preserves signed edge strength', () => {
  const gray = Array.from({ length: W * H }, (_, i) => (i % W >= 8 ? 255 : 0))
  const vertical = edgeFilter('vertical')
  const horizontal = edgeFilter('horizontal')
  const edge = inspectPixel(gray, 7, 1, vertical)
  assert.deepEqual(edge.patch, [0, 0, 255, 0, 0, 255, 0, 0, 255])
  assert.equal(edge.sum, 3 * 255)
  assert.equal(inspectPixel(gray, 7, 1, horizontal).sum, 0)
  assert.equal(
    inspectPixel(
      gray.map((v) => 255 - v),
      7,
      1,
      vertical,
    ).sum,
    -765,
  )
  assert.equal(inspectPixel(gray, W - 2, H - 2, vertical).sum, 0)
  const output = edgeImage(gray, vertical)
  assert.equal(output.values.length, (W - 2) * (H - 2))
  assert.equal(output.values[6], 765)
  assert.equal(output.pixels.length, 4 * output.values.length)
  assert.deepEqual(
    output.pixels,
    edgeImage(
      gray.map((v) => 255 - v),
      vertical,
    ).pixels,
  )
  assert.ok(output.pixels[24] > output.pixels[0])
})
test('a uniform image has no edges even at the corners', () => {
  for (const dir of ['vertical', 'horizontal']) {
    const map = edgeImage(Array(W * H).fill(180), edgeFilter(dir))
    assert.ok(map.values.every((x) => x === 0))
    assert.ok(map.pixels.every((n, i) => n === [8, 21, 47, 255][i % 4]))
  }
})

test('dilation changes the spacing, keeps nine samples and shrinks the valid map', () => {
  const gray = Array.from({ length: W * H }, (_, i) => (i % W) + Math.floor(i / W) * 2)
  for (const rate of [1, 2, 3, 4]) {
    const kernel = edgeFilter('vertical')
    const sample = inspectPixel(gray, 41, 16, kernel, rate)
    assert.deepEqual(
      sample.patch,
      [-3, -2, -1, -1, 0, 1, 1, 2, 3].map((offset) => 73 + rate * offset),
    )
    assert.equal(sample.sum, 6 * rate)
    const map = edgeImage(gray, kernel, rate)
    assert.equal(map.values.length, (W - 2 * rate) * (H - 2 * rate))
    assert.ok(map.values.every((value) => value === 6 * rate))
    assert.equal(map.peak, 6 * rate)
  }
})
