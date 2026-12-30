import test from 'node:test'
import assert from 'node:assert/strict'
import { plate, pickColumn } from '../src/voxel.ts'

test('every projected pixel selects the same cell at all camera presets', () => {
  for (const tilt of [0, 0.42, 1]) {
    for (const output of [true, false]) {
      const cam = plate(output, tilt)
      const heights = new Array(cam.w * cam.h).fill(20)
      for (let j = 0; j < cam.h; j++)
        for (let i = 0; i < cam.w; i++) {
          const point = cam.project(i + 0.5, j + 0.5, output ? 20 : 0)
          assert.deepEqual(pickColumn(cam, point, output ? heights : undefined), [i, j])
        }
    }
  }
})
test('the visible face of a peak takes priority over cells behind it', () => {
  for (const tilt of [0, 0.42, 1]) {
    const cam = plate(true, tilt)
    const heights = new Array(cam.w * cam.h).fill(0)
    heights[17 * cam.w + 29] = 94
    for (const point of [
      cam.project(29, 17.5, 40),
      cam.project(29.5, 18, 50),
      cam.project(29.5, 17.5, 94),
    ]) {
      assert.deepEqual(pickColumn(cam, point, heights), [29, 17])
    }
  }
})
