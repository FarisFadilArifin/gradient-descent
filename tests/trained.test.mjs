import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { trials } from '../src/trialSpec.ts'
import { architectures } from '../src/architectures.ts'
import { predictGru } from '../src/gruInference.ts'
import { gruStep } from '../src/gruMath.ts'

const file = (name) => new URL('../public/trials/' + name, import.meta.url)
const read = (id) => JSON.parse(readFileSync(file(id + '.json'), 'utf8'))
test('every trained comparison has matched checkpoints, complete metrics and controls', () => {
  assert.deepEqual(Object.keys(trials).sort(), [...architectures.map((a) => a.id), 'descent'].sort())
  for (const [id, spec] of Object.entries(trials)) {
    const data = read(id)
    assert.equal(data.id, id)
    assert.ok(data.train > 0 && data.heldOut > 0, id)
    assert.ok(data.dataset && data.unit && data.objective && data.training && data.split, id)
    assert.match(data.source, /^https:\/\//)
    assert.doesNotMatch(
      spec.join(' '),
      /digit classification|handwritten|digit segmentation|digit localization|row tokens/i,
    )
    for (const input of data.files) assert.ok(statSync(file(input)).size > 0, input)
    if (data.samples)
      for (const sample of data.samples) {
        assert.equal(sample.pixels.length, 768, id)
        assert.ok(
          sample.pixels.every((x) => Number.isInteger(x) && x >= 0 && x <= 255),
          id,
        )
      }
    if (data.textSample)
      assert.ok(data.textSample.prompt && data.textSample.target && data.runs.every((r) => r.answer), id)
    if (data.months) {
      assert.equal(data.months[0], '1959-01')
      assert.equal(data.months.at(-1), '1960-12')
      for (const run of data.runs) {
        assert.equal(run.forecast.length, data.heldOut)
        const error =
          run.forecast.reduce((sum, v, i) => sum + Math.abs(v - data.actual[i]), 0) / data.heldOut
        assert.ok(Math.abs(error - run.test) < 1e-4, id)
      }
    }
    if (data.graph) {
      assert.equal(data.graph.points.length, data.train + data.heldOut)
      assert.equal(data.graph.edges.length, 78)
    }
    assert.ok(statSync(file(id + '.pt')).size > 1024, id)
    assert.deepEqual(
      data.runs.map((r) => r.seed),
      [7, 17, 37],
    )
    const settings = data.runs[0].rows.map((r) => r[0])
    assert.ok(spec[6] >= 0 && spec[6] < settings.length, id)
    assert.ok(
      settings.every((x, i) => i === 0 || settings[i - 1] < x),
      id,
    )
    for (const r of data.runs) {
      assert.deepEqual(
        r.rows.map((a) => a[0]),
        settings,
      )
      assert.ok(
        r.rows.every((a) => a.length === 3 && a.every(Number.isFinite) && a[1] >= 0 && a[2] >= 0),
        id,
      )
      assert.ok(r.after !== r.before && [r.before, r.after, r.test, r.params].every(Number.isFinite), id)
    }
  }
})
test('GRU diagram accounts for both routes through the old state', () => {
  const a = gruStep(0, 0.8, 'reset')
  assert.ok(Math.abs(a.state - 0.5) < 1e-10)
  assert.equal(a.r, 0)
  assert.ok(Math.abs(gruStep(0, 0.8, 'both').state + 0.4) < 1e-10)
  for (const x of [-1, 0, 1]) {
    assert.equal(gruStep(x, 0.5, 'both').state, gruStep(x, -0.5, 'both').state)
    const q = gruStep(x, 0.8)
    assert.equal(q.carried + q.written, q.state)
    assert.ok(q.z > 0 && q.z < 1 && q.r > 0 && q.r < 1)
  }
})
test('browser GRU matches held-out PyTorch forecasts and state shifts across three checkpoints and five gate placements', () => {
  const { states, inputs, actual, baseline: reference } = read('gru-live')
  const { runs } = read('gru')
  assert.equal(inputs.length, 24)
  states.forEach((w, k) => {
    const baseline = inputs.map((x) => predictGru(w, x, 0))
    for (const [alpha, mae, delta] of runs[k].rows) {
      let error = 0,
        shift = 0
      inputs.forEach((x, i) => {
        const pred = predictGru(w, x, alpha)
        const count = pred.factor * reference[i]
        if (alpha === 0) assert.ok(Math.abs(count - runs[k].forecast[i]) < 1e-4)
        error += Math.abs(count - actual[i])
        pred.trace.forEach(({ h }, j) =>
          h.forEach((v, t) => {
            shift += Math.abs(v - baseline[i].trace[j].h[t])
          }),
        )
      })
      assert.ok(Math.abs(mae - error / inputs.length) < 1e-4)
      assert.ok(Math.abs(delta - shift / (128 * inputs.length)) < 1e-6)
    }
  })
})
