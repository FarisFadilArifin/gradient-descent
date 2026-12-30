import test from 'node:test'
import assert from 'node:assert/strict'
import { zoomAt, projection, unproject, startCamera } from '../src/camera.ts'
import { contrast, valley, rootRadius } from '../src/workbench.ts'

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b)
test('zoom, pinch and pan preserve the picked point on both canvas and SVG', () => {
  const from = [0.16, -0.23],
    to = [0.21, -0.19]
  const c = zoomAt({ ...startCamera, yaw: 0.2 }, 2, from)
  const pinched = zoomAt(c, 3, from, to)
  const moved = zoomAt(pinched, 3, to, [0.07, 0.02])
  for (const [cam, point] of [
    [c, from],
    [pinched, to],
    [moved, [0.07, 0.02]],
  ]) {
    assert.equal(cam.yaw, 0.2)
    const p = unproject(cam, point)
    for (const [w, h] of [
      [900, 402],
      [290, 234],
    ]) {
      const { dx, dy, zoom } = projection(cam, w, h)
      close(p[0], from[0] + 0.5)
      close(p[1], from[1] + 0.5)
      close(dx + zoom * w * p[0], w * (point[0] + 0.5))
      close(dy + zoom * h * p[1], h * (point[1] + 0.5))
    }
  }
})
test('camera bounds keep the picture reachable and reset translation at 100%', () => {
  const c = zoomAt(startCamera, 16, [0.5, -0.5])
  assert.deepEqual([c.zoom, c.x, c.y], [4, -1.5, 1.5])
  assert.deepEqual(zoomAt(c, 1), startCamera)
  const near = zoomAt(c, 0)
  assert.equal(near.zoom, 0.5)
  close(near.x, 0)
  close(near.y, 0)
})
test('two settings catch an order reversal inside the sample, not just at the ends', () => {
  const rows = [
    [0, 2, 3],
    [1, 6, 4],
    [2, 5, 5],
    [3, 7, 10],
  ]
  const d = contrast(rows, 0, 3)
  assert.deepEqual([d.da, d.db, d.gapA, d.gapB, d.swing], [5, 7, -1, -3, -2])
  assert.ok(d.crosses && d.tie)
  assert.equal(contrast(rows, 3, 0).swing, 2)
  assert.equal(contrast(rows, 1, 2).crosses, false)
  assert.equal(
    contrast(
      [
        [1, 0.1 + 0.2, 0.3],
        [2, 0.3, 0.3],
      ],
      0,
      1,
    ).swing,
    0,
  )
})
test('spectral radius handles real and complex roots and the stability boundary', () => {
  close(rootRadius(0.2, 12, 0), 1.4)
  close(rootRadius(0.2, 12, 0.65), Math.sqrt(0.65))
  for (const b of [0, 0.3, 0.65, 0.95]) {
    const limit = (2 * (1 + b)) / 15
    close(rootRadius(limit, 15, b), 1)
    assert.ok(rootRadius(limit - 0.001, 15, b) < 1)
    assert.ok(rootRadius(limit + 0.001, 15, b) > 1)
  }
})

test('valley follows the exact gradient at zero momentum and oscillates at the boundary', () => {
  for (const [i, { x, y, loss }] of valley(10, 0.2, 0, 30).entries()) {
    close(x, 0.8 * (-1) ** i)
    close(y, 1.8 * 0.8 ** i)
    close(loss, 5 * x * x + 0.5 * y * y)
  }
  const plain = valley(12, 0.2, 0, 30),
    carry = valley(12, 0.2, 0.65, 30)
  assert.deepEqual(plain[1], carry[1])
  assert.ok(plain.at(-1).loss > 1e6)
  assert.ok(carry.at(-1).loss < 0.001)
  assert.ok(valley(20, 0.32, 0.95, 30).every((p) => Number.isFinite(p.loss)))
})
