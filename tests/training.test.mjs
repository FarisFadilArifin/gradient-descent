import test from 'node:test'
import assert from 'node:assert/strict'
import { training, trainingNotebook, trainingScript, verdict } from '../src/training.ts'
import { modules } from '../src/path.ts'

test('each PyTorch workshop exports exactly the six cells used for its training trace', () => {
  assert.deepEqual(Object.keys(training), modules[5].ids)
  for (const [slug, r] of Object.entries(training)) {
    const nb = JSON.parse(trainingNotebook(slug))
    const code = nb.cells.filter((c) => c.cell_type === 'code').map((c) => c.source)
    assert.equal(nb.nbformat, 4)
    assert.deepEqual(code.slice(0, 6), r.code)
    assert.equal(r.notes.length, 6)
    assert.equal(r.code.length, 6)
    assert.ok(r.notes.every((n) => n.length > 100))
    for (const cell of r.code) assert.ok(trainingScript(slug).includes(cell))
    assert.match(code[1], /class Model\(nn.Module\)/)
    assert.match(code[3], /loss.backward\(\)/)
    assert.match(code[4], /model.eval\(\)/)
    assert.match(code[5], /load_state_dict/)
  }
})
test('recorded CPU steps, selected validation checkpoints and baselines are consistent', () => {
  for (const [slug, { trace: t }] of Object.entries(training)) {
    assert.equal(t.counts.length, 3)
    assert.ok(t.parameters > 0 && t.norm > 0)
    assert.notEqual(t.before, t.after)
    assert.equal(t.history[t.best_epoch - 1][1], Math.min(...t.history.map((row) => row[1])))
    assert.ok(t.history.every((row) => row.length === 2 && row.every(Number.isFinite)))
    if (t.comparison.length) assert.equal(t.history.length, t.comparison.length)
    assert.ok(Number.isFinite(t.score) && Number.isFinite(t.baseline))
    if (slug === 'backpropagation') assert.ok(Math.abs(t.before - 0.2 * t.gradient - t.after) < 1e-6)
  }
  assert.match(verdict(training.contrastive), /baseline wins/)
  assert.match(verdict(training.recurrent), /beats the baseline/)
})
