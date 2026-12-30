import test from 'node:test'
import assert from 'node:assert/strict'
import { deep } from '../src/deep.ts'
import { audioWindows, memoryUpdate, unrolledStates } from '../src/openingMath.ts'

test('recurrent and audio geometry reproduce every control position in the lesson', () => {
  for (const [id, values] of Object.entries({
    recurrent: (n) => unrolledStates(n).map((item) => item.h),
    lstm: (n) => {
      const { previous, kept, total, output } = memoryUpdate(n)
      return [previous, kept, total, output]
    },
    'audio-convolution': (n) => [0, 1, 2, 3].map(audioWindows(n).response),
  })) {
    const lesson = deep.find((entry) => entry.id === id)
    const [min, max, step] = lesson.range
    for (let i = 0; i <= Math.round((max - min) / step); i++) {
      const n = +(min + step * i).toFixed(8)
      const frames = lesson.run(n)
      const outputs = values(n)
      outputs.forEach((v, k) => {
        assert.ok(Math.abs(v - Number(frames[k][1])) <= 0.000500001, id + ' at ' + n + ' step ' + k)
      })
    }
  }
})

test('negative feedback reverses state, and reading an LSTM preserves its cell', () => {
  assert.deepEqual(
    unrolledStates(-0.9).map(({ h }) => Math.sign(h)),
    [1, -1, 1, -1],
  )
  assert.equal(unrolledStates(0)[3].h, 0)
  assert.equal(memoryUpdate(0).total, 0.1)
  assert.ok(Math.abs(memoryUpdate(1).total - 0.9) < 1e-10)
  const { total, output } = memoryUpdate(0.85)
  assert.ok(Math.abs(total - 0.78) < 1e-10)
  assert.ok(Math.abs(output - 0.75 * Math.tanh(0.78)) < 1e-10)
  assert.equal(audioWindows(0).response(2), audioWindows(1).response(2))
})
