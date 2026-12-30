import assert from 'node:assert/strict'
import test from 'node:test'
import { architectures } from '../src/architectures.ts'
import { modelResearch } from '../src/ModelResearchData.ts'

test('each architecture experiment has a changing comparison across its full control range', () => {
  assert.deepEqual(Object.keys(modelResearch).sort(), architectures.map((m) => m.id).sort())
  for (const [id, lab] of Object.entries(modelResearch)) {
    const [min, max, step, x] = lab.range
    assert.ok(max > min && step > 0 && min <= x && x <= max, id)
    assert.ok(lab.derive && lab.check && lab.metric && lab.setup, id)
    assert.equal(new Set(lab.labels).size, 2, id)
    const results = new Set()
    for (let i = 0; i <= Math.round((max - min) / step); i++) {
      const at = +(min + i * step).toFixed(9)
      const pair = lab.values(at)
      assert.equal(pair.length, 2, id)
      assert.ok(pair.every(Number.isFinite), id)
      const note = lab.explain(at, ...pair)
      assert.ok(note, id)
      assert.doesNotMatch(note, /NaN|undefined|Infinity/, id)
      results.add(JSON.stringify(pair))
    }
    assert.ok(results.size > 1, id)
  }
})

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' vs ' + b)
function derivative(f, x) {
  const h = 1e-5
  return (f(x + h) - f(x - h)) / (2 * h)
}
test('Transformer and LSTM gradient predictions agree with finite differences', () => {
  for (const d of [1, 4, 16, 64, 144]) {
    const [raw, scaled] = modelResearch.transformer.values(d)
    const share = (x) => Math.exp(x) / (1 + Math.exp(x))
    close(raw, derivative(share, Math.sqrt(d)))
    close(
      scaled,
      derivative((x) => share(x / Math.sqrt(d)), Math.sqrt(d)),
    )
  }
  for (const w of [-12, 0, 6, 12]) {
    const h = (c) => 0.75 * Math.tanh(c)
    const bias = Math.log(0.85 / 0.15) - w * h(0.8)
    const next = (c) => c / (1 + Math.exp(-(w * h(c) + bias))) + 0.1
    close(modelResearch.lstm.values(w)[1], derivative(next, 0.8))
  }
})
test('a GRU reset commutes with a swap for equal gates and a residual branch can cancel the shortcut', () => {
  const [a, b] = modelResearch.gru.values(0.2)
  close(a, b)
  assert.notEqual(modelResearch.gru.values(0.8)[0], b)
  close(modelResearch.resnet.values(-1)[0], 0)
  close(modelResearch.resnet.values(0)[0], 1)
  close(modelResearch.resnet.values(-0.9)[1], 0)
})
