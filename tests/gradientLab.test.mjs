import test from 'node:test'
import assert from 'node:assert/strict'
import { cases, train, measure, initialWeights, readings } from '../src/gradientLab.ts'

test('eight individual weight gradients agree with centered finite differences', () => {
  for (const trial of Object.keys(cases)) {
    const weights = initialWeights(trial).map((w, i) => w - 0.003 * i)
    const report = measure(trial, weights)
    for (const [i, w] of weights.entries()) {
      const loss = (change) => measure(trial, weights.with(i, w + change)).loss
      const numerical = (loss(1e-5) - loss(-1e-5)) / 2e-5
      assert.ok(Math.abs(numerical - report.dw[i]) < 1e-7, trial + ' ' + i)
    }
  }
})
test('the state gradient traces follow the local derivatives and differ from the weight gradients', () => {
  const { rms, loss } = train('grow', 0, false)
  assert.ok(Math.abs(rms[8] ** 2 - 2 * loss) < 1e-10)
  rms.forEach((v, i) => assert.ok(Math.abs(v - rms[8] * 1.35 ** (8 - i)) < 1e-10))
  const dead = train('dead', 60, false)
  assert.deepEqual(dead.dw, Array(8).fill(0))
  assert.ok(dead.rms[8] > 0 && dead.rms[7] === 0)
  assert.equal(
    dead.loss,
    readings.reduce((v, x) => v + (0.65 * x) ** 2 / (2 * readings.length), 0),
  )
})
test('the lesson can reproduce the large first update, clipping and shortcut comparisons', () => {
  for (const trial of Object.keys(cases)) {
    for (const clip of [true, false])
      for (const steps of [0, 1, 60]) {
        const result = train(trial, steps, clip)
        assert.equal(result.stopped, 0)
        assert.ok([result.loss, ...result.weights, ...result.dw, ...result.rms].every(Number.isFinite))
        assert.ok(result.rms.every((x) => x === 0 || (x >= 1e-14 && x <= 100)))
      }
  }
  assert.deepEqual(train('fade', 60, false), train('fade', 60, true))
  assert.ok(train('fade', 0, false).rms[0] < 0.01)
  assert.ok(train('grow', 1, false).weights[0] < 0.05)
  assert.ok(train('grow', 60, true).loss < train('grow', 60, false).loss / 100)
  assert.ok(train('skip', 0, false).loss > train('fade', 0, false).loss)
  assert.ok(train('skip', 60, false).loss < train('fade', 60, false).loss / 100)
})
