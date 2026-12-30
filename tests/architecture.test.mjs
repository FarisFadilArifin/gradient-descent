import test from 'node:test'
import assert from 'node:assert/strict'
import { modules } from '../src/path.ts'
import { diagnostics } from '../src/diagnostics.ts'
import { studies } from '../src/modelCases.ts'
import { sample } from '../src/experiments.ts'
import runs from '../src/ablationRuns.json' with { type: 'json' }

test('one diagnostic with an explanation and independent check for every chapter', () => {
  const ids = ['first-lab', ...modules.flatMap((m) => m.ids)]
  assert.deepEqual(Object.keys(diagnostics).sort(), ids.sort())
  for (const id of ids) {
    const [question, answer, check] = diagnostics[id]
    assert.ok(question.endsWith('?'), id)
    assert.ok(answer.length > 50 && check.length > 30, id)
  }
})
test('architecture studies link back to the course and cover all controls', () => {
  assert.equal(new Set(studies.map((s) => s.id)).size, 20)
  for (const s of studies) {
    assert.ok(diagnostics[s.chapter], s.chapter)
    assert.equal(new Set(s.choices).size, 3)
    assert.ok(s.choices[s.key])
    assert.ok(s.paper && s.check && s.mechanism && s.limit)
    if (s.id === 'resnet') continue
    const { xs, ys } = sample(s.experiment)
    assert.ok(xs.includes(s.experiment.range[3]))
    assert.ok(ys.flat().every(Number.isFinite))
    for (const x of xs) assert.doesNotMatch(s.experiment.read(x), /NaN|Infinity|undefined/)
  }
})
test('reference points for cache, patches, sampling, attention, alignment and graph decay', () => {
  const at = (id, x) => studies.find((s) => s.id === id).experiment.series.map(([, f]) => f(x))
  assert.deepEqual(at('gqa', 8), [4, 1])
  assert.deepEqual(at('patches', 1), [785 / 197, (785 / 197) ** 2])
  assert.deepEqual(at('sampling', 50), [100, 50])
  assert.deepEqual(at('sampling', 51), [5000 / 75, 50])
  assert.deepEqual(at('flash', 0), [0.5, 0.5])
  assert.deepEqual(at('ctc', 4), [0, 1])
  assert.deepEqual(at('ctc', 5), [1, 9])
  assert.equal(at('smoothing', 10)[0], 2 / 1024)
  assert.deepEqual(at('double-q', 2), [1, 0])
  assert.deepEqual(at('lora', 0), [0, 6])
  assert.deepEqual(at('dpo', 10), [60, 50])
})
test('paired ablations record every subset with intact baselines and honest counterexamples', () => {
  assert.deepEqual(
    runs.map((r) => r.seed),
    [7, 19, 43],
  )
  for (const run of runs)
    for (const net of [run.plain, run.residual]) {
      assert.equal(net.length, 32)
      assert.equal(net[0][1], 0)
      for (const [correct, flipped] of net) {
        assert.ok(correct >= 0 && correct <= 800 && flipped >= 0 && flipped <= 800)
        assert.ok(Math.abs(net[0][0] - correct) <= flipped)
      }
    }
  assert.equal(runs[0].residual[16][0], 760)
  assert.equal(runs[0].residual[4][0], 293)
  assert.ok(runs.some((r) => r.residual[1][0] < r.plain[1][0]))
})
