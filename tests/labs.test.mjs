import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  regression,
  classify,
  polynomial,
  backprop,
  patch,
  convolution,
  filters,
  language,
  sum,
  seq,
} from '../src/math.ts'
import { examples, forward } from '../src/model.ts'

function near(actual, expected, epsilon = 1e-7) {
  assert.ok(Math.abs(actual - expected) < epsilon, actual + ' differs from ' + expected)
}

test('one full batch moves both rent parameters and reduces loss', () => {
  const initial = regression(15, 350, 0.2)
  near(initial.b, 570)
  near(initial.m, 16.64852727272727)
  near(initial.loss, 370565.9090909091)
  let state = initial
  for (let i = 0; i < 60; i++) {
    const updated = regression(state.m, state.b, 0.2)
    assert.ok(updated.loss < state.loss)
    state = updated
  }
  assert.ok(state.loss < 30000)
  const overshoot = regression(15, 350, 0.9)
  assert.ok(regression(overshoot.m, overshoot.b, 0.9).loss > initial.loss)
})

test('changing the threshold preserves probability and changes the confusion matrix', () => {
  const a = classify(9, 50, 0.5),
    b = classify(9, 50, 0.75)
  assert.deepEqual(
    a.samples.map((s) => s.p),
    b.samples.map((s) => s.p),
  )
  assert.equal(a.samples.find((s) => s.x === 50).predicted, 1)
  assert.deepEqual(b.counts, [8, 0, 3, 5])
  assert.ok(b.counts[1] < a.counts[1])
})

test('least squares selects the quadratic on held-out observations', () => {
  const fits = seq(9).map((i) => polynomial(i + 1))
  assert.equal(Math.min(...fits.map((f) => f.valid)), fits[1].valid)
  near(fits[1].valid, 3.0995074365)
  assert.ok(fits[8].train < fits[1].train && fits[8].valid > fits[1].valid)
})

test('every backpropagated weight and bias gradient matches a finite difference', () => {
  const e = examples[0],
    eps = 0.00001
  const { next } = backprop(e, e.initial, 1, 1)
  const loss = (model) => -Math.log(forward(model, model.initial).values[3][1])
  for (const [l, layer] of e.layers.entries()) {
    for (const [j, weights] of layer.weights.entries()) {
      for (const k of [-1, ...weights.keys()]) {
        const get = (m) => (k === -1 ? m.layers[l].bias[j] : m.layers[l].weights[j][k])
        const perturb = (delta) => {
          const copy = structuredClone(e)
          if (k === -1) copy.layers[l].bias[j] += delta
          else copy.layers[l].weights[j][k] += delta
          return loss(copy)
        }
        near(get(e) - get(next), (perturb(eps) - perturb(-eps)) / (2 * eps))
      }
    }
  }
})

test('both examples can learn their corrected target without changing the originals', () => {
  for (const [i, example] of examples.entries()) {
    const original = structuredClone(example)
    let e = example
    for (let j = 0; j < 10; j++) {
      const bp = backprop(e, e.initial, 1 - i, 0.25)
      assert.ok(bp.nextLoss < bp.loss)
      e = bp.next
    }
    assert.ok(backprop(e, e.initial, 1 - i, 0.25).loss < 0.3)
    assert.deepEqual(original, example)
  }
})

test('convolution uses valid windows and signed responses before ReLU and pooling', () => {
  assert.deepEqual(patch(24), [32, 33, 34, 39, 40, 41, 46, 47, 48])
  const pixels = seq(49).map((i) => Number(i % 7 === 2))
  const result = convolution(pixels, filters[0])
  assert.deepEqual(result.raw.slice(0, 5), [3, 0, -3, 0, 0])
  assert.deepEqual(result.map.slice(0, 5), [3, 0, 0, 0, 0])
  assert.deepEqual(result.pooled, [3, 0, 3, 0])
})

test('masked heads normalize over the prefix and never leak future words', () => {
  for (const h of [0, 1])
    for (const temp of [0.2, 1, 2]) {
      const a = language(false, temp, true, h, 5),
        b = language(true, temp, true, h, 5)
      a.rows.forEach((r, i) => {
        near(sum(r.weights), 1)
        assert.ok(r.weights.slice(i + 1).every((w) => w === 0))
        if (i < 3) assert.deepEqual(r.context, b.rows[i].context)
      })
    }
  assert.ok(language(false, 1, false, 1, 0).rows[0].weights[5] > 0)
})

test('miniature decoder flips its prediction and both language goals are reachable', () => {
  const fire = language(false, 0.2, true, 1, 5),
    snow = language(true, 0.2, true, 1, 5)
  assert.ok(fire.rows[5].weights[3] > 0.75)
  assert.ok(fire.predictions[0] > 0.75 && snow.predictions[1] > 0.75)
  near(sum(fire.predictions), 1)
  near(sum(snow.predictions), 1)
})
