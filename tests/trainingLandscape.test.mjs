import assert from 'node:assert/strict'
import test from 'node:test'
import { descent, sample } from '../src/trainingLandscape.ts'

test('the training example follows the negative gradient toward lower loss', () => {
  const h = 1e-5
  assert.ok(descent.length > 1)
  for (const [i, { x, y, value }] of descent.entries()) {
    assert.equal(value, sample(x, y).value)
    const next = descent[i + 1]
    if (!next) break
    const dx = (sample(x + h, y).value - sample(x - h, y).value) / (2 * h)
    const dy = (sample(x, y + h).value - sample(x, y - h).value) / (2 * h)
    assert.ok(Math.abs(next.x - (x - 0.054 * dx)) < 1e-7)
    assert.ok(Math.abs(next.y - (y - 0.054 * dy)) < 1e-7)
    assert.ok(next.value < value, 'loss should decrease after step ' + (i + 1))
  }
})
