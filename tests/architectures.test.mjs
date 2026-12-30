import test from 'node:test'
import assert from 'node:assert/strict'
import { architectures } from '../src/architectures.ts'

const byId = new Map(architectures.map((model) => [model.id, model]))

test('the architecture library has distinct routes, a worked case and a primary reference for each model', () => {
  const ids =
    'lenet alexnet vgg inception resnet densenet mobilenet efficientnet convnext cbam vit swin yolo unet sam rnn lstm gru wavenet mamba word2vec transformer bert gpt llama moe vae gan diffusion gcn gat simclr clip'.split(
      ' ',
    )
  assert.equal(byId.size, architectures.length)
  for (const id of ids) assert.ok(byId.has(id), id)
  for (const m of architectures) {
    assert.match(m.id, /^[a-z0-9-]+$/)
    for (const key of [
      'title',
      'family',
      'problem',
      'mechanism',
      'example',
      'control',
      'formula',
      'question',
      'answer',
      'code',
      'paper',
    ]) {
      assert.ok(m[key].trim(), m.id + ' ' + key)
    }
    assert.match(m.question, /\?$/, m.id)
    assert.match(m.code, /print\(/, m.id)
    const { protocol, hostname, pathname } = new URL(m.source)
    assert.equal(protocol, 'https:', m.id)
    assert.ok(['arxiv.org', 'doi.org', 'proceedings.neurips.cc'].includes(hostname), m.id)
    assert.ok(pathname.length > 5, m.id)
  }
})

test('each architecture control changes the calculation and stays finite across its full range', () => {
  for (const m of architectures) {
    const [min, max, step, initial] = m.range
    assert.ok(min < max && step > 0 && initial >= min && initial <= max, m.id)
    const count = (max - min) / step
    assert.ok(Math.abs(count - Math.round(count)) < 1e-7, m.id)
    let defaultSeen = false
    const distinct = new Set()
    assert.equal(new Set(m.labels).size, 2, m.id)
    for (let i = 0; i <= Math.round(count); i++) {
      const setting = +(min + i * step).toFixed(8)
      if (setting === initial) defaultSeen = true
      const pair = m.values(setting)
      const label = m.id + ' ' + setting
      assert.equal(pair.length, 2, label)
      assert.ok(pair.every(Number.isFinite), label)
      const reading = m.explain(setting)
      assert.ok(reading.trim(), label)
      assert.doesNotMatch(reading, /Infinity|NaN|undefined/, label)
      distinct.add(JSON.stringify(pair))
    }
    assert.ok(defaultSeen, m.id)
    assert.ok(distinct.size > 1, m.id)
  }
})

test('the shortcut, recurrent gates and attention respond to the intended interventions', () => {
  assert.deepEqual(byId.get('resnet').values(0), [0, 0.8])
  assert.deepEqual(byId.get('resnet').values(1), [0.2, 1])
  const [stored, shown] = byId.get('lstm').values(0.85)
  assert.ok(Math.abs(stored - 0.78) < 1e-10)
  assert.ok(Math.abs(shown - 0.75 * Math.tanh(0.78)) < 1e-10)
  assert.deepEqual(byId.get('gru').values(0), [0, -0.4])
  assert.deepEqual(byId.get('gru').values(1), [0.8, 0.8])
  assert.deepEqual(byId.get('cbam').values(0), [0.72, 0])
  assert.deepEqual(byId.get('transformer').values(1), [0.5, 4])
  assert.deepEqual(byId.get('gpt').values(8), [8, 36])
  assert.deepEqual(byId.get('llama').values(4), [8, 2])
  assert.deepEqual(byId.get('vit').values(8), [36, 1296])
})
