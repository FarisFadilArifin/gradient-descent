import test from 'node:test'
import assert from 'node:assert/strict'
import { changes, inspectNeuron, runDebug, stepCount } from '../src/debugEngine.ts'

test('one change at a time distinguishes each sensor fault on unseen readings', () => {
  for (const fault of Object.keys(changes)) {
    const original = runDebug(fault)
    assert.equal(original.history.length, stepCount + 1)
    assert.ok(original.final.validation.loss > 0.02)
    for (const change of Object.keys(changes)) {
      const trial = runDebug(fault, change)
      const context = fault + ' / ' + change
      assert.deepEqual(trial, runDebug(fault, change))
      for (const { weights, training, validation } of trial.history) {
        assert.ok(
          [training.loss, validation.loss, ...weights, ...training.gradient].every(Number.isFinite),
        )
        assert.equal(training.predictions.length, 8)
        assert.equal(validation.predictions.length, 8)
      }
      const ratio = trial.final.validation.loss / original.final.validation.loss
      assert.ok(fault === change ? ratio < 0.02 : ratio > 0.95, context)
      if (change === 'units') {
        assert.deepEqual(trial.final.weights, original.final.weights)
        assert.deepEqual(trial.final.training, original.final.training)
      }
    }
  }
})

test('loss gradients agree with finite differences and drive actual full-batch updates', () => {
  for (const fault of Object.keys(changes)) {
    const { history, rate } = runDebug(fault, 'shape')
    const { training, weights } = history[1]
    weights.forEach((w, i) => {
      const loss = (h) => inspectNeuron(training.predictions, weights.with(i, w + h)).loss
      const slope = (loss(1e-5) - loss(-1e-5)) / 2e-5
      assert.ok(Math.abs(slope - training.gradient[i]) < 1e-8)
      assert.equal(history[2].weights[i], w - rate * training.gradient[i])
    })
  }
})

test('measurements support the four diagnoses shown to learners', () => {
  const overshoot = runDebug('rate').history
  const quiet = runDebug('bias').history
  for (let i = 1; i <= stepCount; i++) {
    const a = overshoot[i - 1].training
    const b = overshoot[i].training
    assert.ok(a.gradient[0] * b.gradient[0] < 0 && a.loss < b.loss)
    assert.deepEqual(quiet[i].training.gradient, [0, 0])
    assert.ok(quiet[i].validation.predictions.every((p) => p.guess === 0))
  }
  const units = runDebug('units').final
  assert.ok(units.training.loss < 1e-8 && units.validation.loss > 7)
  assert.ok(units.validation.predictions.every((p) => p.unit === 'mm'))
  const curved = runDebug('shape').final
  assert.ok(Math.abs(curved.weights[0]) < 1e-8)
  assert.ok(Math.abs(curved.weights[1] - 5) < 1e-8)
})
