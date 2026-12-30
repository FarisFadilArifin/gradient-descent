import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  epochs,
  estimate,
  initialize,
  measure,
  samples,
  traceNeuron,
  train,
  update,
  validation,
} from '../src/moonModel.ts'

test('hidden activations reproduce both layers and the predicted probability for each dot', () => {
  const history = train('network')
  for (const i of [0, 51, epochs]) {
    const { model } = history[i]
    for (const point of validation) {
      for (const layer of [0, 1]) {
        model[layer].forEach((row, neuron) => {
          const trace = traceNeuron(model, point, layer, neuron)
          assert.deepEqual(trace.inputs, layer === 0 ? [point.x, point.y] : trace.hidden[0])
          assert.deepEqual(trace.weights, row.slice(0, -1))
          assert.equal(trace.bias, row.at(-1))
          const sum = trace.inputs.reduce((z, v, j) => z + v * trace.weights[j], trace.bias)
          assert.equal(trace.z, sum)
          assert.equal(trace.activation, Math.tanh(sum))
          assert.equal(trace.hidden[layer][neuron], trace.activation)
          const output = trace.hidden[1].reduce((z, v, j) => z + v * model[2][0][j], model[2][0].at(-1))
          assert.equal(trace.mint, 1 / (1 + Math.exp(-output)))
          assert.equal(trace.mint, estimate(model, point.x, point.y))
        })
      }
    }
  }
})

test('first lab uses disjoint, balanced training and validation moons', () => {
  assert.equal(samples.length, 128)
  assert.equal(validation.length, 60)
  for (const set of [samples, validation]) {
    assert.equal(set.filter(({ label }) => label === 1).length, set.length / 2)
    assert.ok(set.every(({ x, y }) => Math.abs(x) < 1.8 && Math.abs(y) < 1.1))
  }
  assert.equal(
    new Set([...samples, ...validation].map((p) => JSON.stringify(p))).size,
    samples.length + validation.length,
  )
})

for (const shape of ['line', 'network']) {
  test(shape + ' gradients match finite differences for every weight and bias', () => {
    const model = initialize(shape)
    const data = samples.slice(0, 11)
    const next = update(model, data, 1)
    const h = 1e-5
    model.forEach((layer, l) =>
      layer.forEach((row, j) =>
        row.forEach((v, i) => {
          row[i] = v + h
          const plus = measure(model, data).loss
          row[i] = v - h
          const minus = measure(model, data).loss
          row[i] = v
          const derivative = (plus - minus) / (2 * h)
          assert.ok(Math.abs(derivative - (v - next[l][j][i])) < 1e-8, [l, j, i].join(','))
        }),
      ),
    )
    assert.deepEqual(model, initialize(shape))
  })
}

test('network bends around the two moons and improves held-out predictions', () => {
  const line = train('line')
  const network = train('network')
  for (const history of [line, network]) {
    assert.equal(history.length, epochs + 1)
    assert.ok(history.every((s) => Number.isFinite(s.loss)))
    assert.ok(history[epochs].loss < history[0].loss)
    assert.deepEqual(history[1].model, update(history[0].model, samples))
  }
  assert.equal(line[epochs].misses, 14)
  assert.equal(network[epochs].misses, 0)
  assert.equal(measure(line[epochs].model, validation).misses, 7)
  assert.equal(measure(network[epochs].model, validation).misses, 1)
})
