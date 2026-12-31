import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPyodide } from 'pyodide'
import { createRunner } from '../public/run-example.js'
import {
  batchGradient,
  initialNetwork,
  learningRate,
  meanLoss,
  scratchOutput,
  scratchPython,
  trace,
  train,
  trainingSteps,
  xorRows,
} from '../src/scratchNetwork.ts'

test('the worked XOR row and full-batch update use different gradients', () => {
  const row = trace(initialNetwork, 2)
  assert.deepEqual(row.x, [1, 0])
  assert.equal(row.y, 1)
  assert.deepEqual(row.z, [1, -1])
  assert.deepEqual(row.h, [1, 0])
  assert.equal(row.prediction, 0.5)
  assert.equal(row.error, -0.5)
  assert.equal(row.loss, 0.125)
  assert.deepEqual(row.dz, [-0.25, 0])
  assert.equal(row.gradient.v[0], -0.5)
  assert.equal(row.gradient.w[0][0], -0.25)
  assert.equal(batchGradient(initialNetwork).v[0], -0.0625)
  assert.equal(batchGradient(initialNetwork).w[0][0], 0)
  assert.equal(meanLoss(initialNetwork), 0.09375)
  const next = train(initialNetwork)
  assert.equal(next.v[0], 0.53125)
  assert.equal(next.w[0][1], -0.53125)
  assert.ok(trace(next, 3).loss > trace(initialNetwork, 3).loss)
  assert.ok(meanLoss(next) < meanLoss(initialNetwork))
})

test('all nine derivatives match small nudges on each row and on the mean', () => {
  // Break the mirror symmetry so swapped units or transposed weights cannot pass by accident.
  const network = {
    w: [
      [1.4, -0.4],
      [-0.7, 1.3],
    ],
    b: [-0.25, -0.4],
    v: [0.6, -0.2],
    c: 0.12,
  }
  const paths = [
    ['w', 0, 0],
    ['w', 0, 1],
    ['w', 1, 0],
    ['w', 1, 1],
    ['b', 0],
    ['b', 1],
    ['v', 0],
    ['v', 1],
    ['c'],
  ]
  const cases = xorRows.map((_, i) => [trace(network, i).gradient, (n) => trace(n, i).loss])
  cases.push([batchGradient(network), meanLoss])
  for (const [gradient, loss] of cases) {
    for (const path of paths) {
      const perturb = (change) => {
        const copy = structuredClone(network)
        const parent = path.slice(0, -1).reduce((obj, key) => obj[key], copy)
        parent[path.at(-1)] += change
        return loss(copy)
      }
      const numerical = (perturb(1e-5) - perturb(-1e-5)) / 2e-5
      const analytic = path.reduce((obj, key) => obj[key], gradient)
      assert.ok(Math.abs(numerical - analytic) < 1e-8, path.join('.'))
    }
  }
})

test('a closed gate blocks its local gradient even at zero', () => {
  const network = structuredClone(initialNetwork)
  network.w[0][0] = 0.5
  const row = trace(network, 2)
  assert.equal(row.z[0], 0)
  assert.equal(row.dz[0], 0)
  assert.equal(row.gradient.w[0][0], 0)
  assert.equal(row.gradient.c, -1)
})

test('the lesson can restart, pause and resume without changing its starting parameters', () => {
  const original = structuredClone(initialNetwork)
  assert.deepEqual(train(initialNetwork, 0), original)
  assert.deepEqual(train(initialNetwork, trainingSteps, 0), original)
  const final = train(initialNetwork, trainingSteps)
  assert.deepEqual(train(train(initialNetwork), trainingSteps - 1), final)
  assert.deepEqual(initialNetwork, original)
  assert.ok(meanLoss(final) < 0.00004)
  for (const [i, row] of xorRows.entries()) {
    assert.ok(Math.abs(trace(final, i).prediction - row.y) < 0.01)
  }
})

test('the browser Python example reproduces the displayed scores, weights and gradients', async (t) => {
  const run = createRunner(await loadPyodide())
  t.after(() => run.destroy())
  assert.equal(run(scratchPython).trim(), scratchOutput)
  for (const [steps, rate] of [
    [0, learningRate],
    [1, learningRate],
    [trainingSteps, learningRate],
    [10, 0.1],
    [50, 0],
  ]) {
    const code = scratchPython
      .replace('steps = 50', 'steps = ' + steps)
      .replace('rate = 0.5', 'rate = ' + rate)
    const result = JSON.parse(
      run(
        code +
          `
import json
print(json.dumps([[w, b, v, c], batch_gradient(), [forward(x) for x, y in rows], mean_loss()]))
`,
      )
        .trim()
        .split('\n')
        .at(-1),
    )
    const network = train(initialNetwork, steps, rate)
    const values = ({ w, b, v, c }) => [w, b, v, c]
    const rows = xorRows.map((_, i) => {
      const { z, h, prediction } = trace(network, i)
      return [z, h, prediction]
    })
    assert.deepEqual(result, [values(network), values(batchGradient(network)), rows, meanLoss(network)])
  }
})
