import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  activate,
  boost,
  downhill,
  methods,
  optimize,
  pronoun,
  regularize,
  tuning,
} from '../src/storyMath.ts'
import { sum, training, mean, backprop } from '../src/math.ts'
import { examples, forward } from '../src/model.ts'

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' != ' + b)
test('gradient descent crosses, oscillates, diverges, and finds separate basins', () => {
  near(downhill(-2, 2, 0.8).next, 1.2)
  near(downhill(-2, 2, 1).next, 2)
  assert.ok(downhill(-2, 2, 1.1).next > 2)
  const settle = (x) => {
    for (let i = 0; i < 40; i++) x = downhill(x, 2, 0.2, true).next
    return x
  }
  assert.ok(settle(-1) < -1 && settle(1) > 0)
})
test('activation slopes agree with finite differences away from corners', () => {
  for (let i = 0; i < 6; i++)
    for (const z of [-3, -0.1, 0.2, 1, 3]) {
      const d = (activate(i, z + 1e-5).value - activate(i, z - 1e-5).value) / 2e-5
      near(activate(i, z).slope, d)
    }
  assert.ok(activate(0, 0).corner)
  near(activate(1, -2).slope, 0.1)
})
test('optimizers share noise and correctly apply momentum and Adam corrections', () => {
  const runs = methods.map((_, i) => optimize(i, 0.12, 4, true))
  for (const run of runs) {
    assert.deepEqual(run[0].grad, runs[0][0].grad)
    assert.ok(run.every((p) => Number.isFinite(p.loss)))
  }
  near(runs[4][0].updates[0], -0.12)
  near(runs[1][1].updates[1], 0.12 * (0.9 * runs[1][0].grad[1] + runs[1][1].grad[1]))
  assert.ok(runs[4][80].loss < 0.05)
  assert.notEqual(runs[1][1].grad[0], runs[2][1].grad[0])
})
test('boosting fits training residuals and late validation loss rises', () => {
  const run = boost(32, 0.4)
  near(run[0].fit[0], mean(training))
  for (const [i, r] of run.slice(1).entries()) {
    const prev = run[i]
    assert.ok(r.train <= prev.train)
    near(r.fit[4], prev.fit[4] + 0.4 * prev.stump(4))
    near(sum(r.residual), 0)
  }
  assert.ok(run[12].valid < 60 && run[32].valid > run[12].valid)
})
test('Lasso zeros weak features while ridge retains six', () => {
  assert.equal(regularize(0.35, true).active, 4)
  assert.equal(regularize(0.35, false).active, 6)
  near(regularize(1, false).weights[0], 0.9)
  assert.deepEqual(regularize(0, true).weights, regularize(0, false).weights)
})
test('search compares distinct settings within the same domain', () => {
  const t = tuning(3, 0.12)
  assert.equal(new Set(t.grid.map((p) => p.x)).size, 5)
  assert.equal(new Set(t.random.slice(0, 9).map((p) => p.x)).size, 9)
  assert.ok(t.random.every((p) => Number.isInteger(p.y * 4)))
  assert.ok(
    Math.max(...t.random.slice(0, 9).map((p) => p.score)) > Math.max(...t.grid.map((p) => p.score)),
  )
})
test('the adjective cue changes the context vector and the dominant noun', () => {
  const box = pronoun(true, 3),
    robot = pronoun(false, 3)
  near(sum(box.weights), 1)
  near(box.weights[4], robot.weights[1])
  assert.ok(box.weights[4] > 0.8 && robot.context[0] > box.context[0])
})
test('50 training cycles stay finite for both targets at supported rates', () => {
  for (const model of examples)
    for (const rate of [0.05, 0.25, 1])
      for (const label of [0, 1]) {
        let current = model
        for (let i = 0; i < 50; i++) current = backprop(current, model.initial, label, rate).next
        assert.ok(forward(current, model.initial).values[3][label] > 0.5)
      }
})
