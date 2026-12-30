import test from 'node:test'
import assert from 'node:assert/strict'
import { gradient, loss, milestones, path, ravineFrames } from '../src/ravine.ts'
import { foundationLessons } from '../src/practiceFoundations.ts'

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' differs from ' + expected)
}

test('the ravine gradient matches independent finite differences in both directions', () => {
  const h = 1e-5
  for (const x of [-3, -0.7, 0, 0.6, 2]) {
    for (const y of [-2.6, -1, 0, 1.2, 2.8]) {
      const [dx, dy] = gradient(x, y)
      near(dx, (loss(x + h, y) - loss(x - h, y)) / (2 * h), 1e-7)
      near(dy, (loss(x, y + h) - loss(x, y - h)) / (2 * h), 1e-7)
    }
  }
  near(loss(0, 0), 0)
  assert.deepEqual(gradient(0, 0), [0, 0])
})

test('the marker takes 65 simultaneous updates and reports the true loss at every milestone', () => {
  assert.deepEqual(path[0], [2, -1.62])
  assert.equal(path.length, 66)
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1]
    const [dx, dy] = gradient(x, y)
    near(path[i][0], x - 0.22 * dx)
    near(path[i][1], y - 0.22 * dy)
    assert.ok(loss(...path[i]) < loss(x, y), 'unexpected rise on the demonstrated path at step ' + i)
  }
  assert.ok(loss(...path.at(-1)) < 0.01)
  assert.deepEqual(milestones, [0, 1, 25, 65])
  assert.equal(ravineFrames.length, milestones.length)
  milestones.forEach((step, i) => {
    const [x, y] = path[step]
    const frame = ravineFrames[i]
    assert.equal(frame[1], loss(x, y).toFixed(3))
    for (const value of [x, y, loss(x, y)]) assert.ok(frame[3].includes(value.toFixed(3)))
  })
})

test('the practice curve is the y = 0 slice of the terrain, with y held fixed through the update', () => {
  const lesson = foundationLessons['gradient-descent']
  const [min, max, step] = lesson.range
  const [dx, dy] = gradient(2, 0)
  near(dx, 4)
  assert.notEqual(dy, 0)
  for (let i = 0; i <= Math.round((max - min) / step); i++) {
    const rate = min + i * step
    const x = 2 - rate * dx
    near(loss(x, 0), x * x)
    near(gradient(x, 0)[0], 2 * x)
    const [before, after] = lesson.values(rate)
    near(before, loss(2, 0))
    near(after, loss(x, 0))
  }
})
