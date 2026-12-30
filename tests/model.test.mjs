import { test } from 'node:test'
import assert from 'node:assert/strict'
import { examples, forward, softmax } from '../src/model.ts'

test('fruit example computes the weighted sum and sigmoid before passing values on', () => {
  const { scores, values } = forward(examples[0], examples[0].initial)
  assert.ok(Math.abs(scores[0][0] - 1.4) < 1e-10)
  assert.ok(Math.abs(values[1][0] - 0.8021838886) < 1e-9)
  assert.deepEqual(
    values.map((layer) => layer.length),
    [3, 4, 3, 2],
  )
})

test('softmax stays finite and symmetric with large equal scores', () => {
  assert.deepEqual(softmax([1000, 1000]), [0.5, 0.5])
})

for (const example of examples) {
  test(example.title + ' gives valid probabilities throughout the input range', () => {
    for (const x of [0, 0.5, 1])
      for (const y of [0, 0.5, 1])
        for (const z of [0, 0.5, 1]) {
          const { values } = forward(example, [x, y, z])
          assert.ok(values.flat().every((value) => value >= 0 && value <= 1))
          assert.ok(Math.abs(values[3][0] + values[3][1] - 1) < 1e-12)
        }
  })
}

test('the two challenges reverse the predicted classes', () => {
  const first = (i, input = examples[i].initial) => forward(examples[i], input).values[3][0] > 0.5
  assert.ok(first(0) && !first(0, [0.1, 0.6, 0.1]))
  assert.ok(!first(1) && first(1, [0.25, 0.95, 0.95]))
})
