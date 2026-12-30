import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadPyodide } from 'pyodide'
import { createRunner } from '../public/run-example.js'
import { modules } from '../src/path.ts'
import { traces } from '../src/traces.ts'
import { investigations, readRows, compareGuess } from '../src/investigations.ts'

const chapters = ['first-lab', ...modules.flatMap((m) => m.ids)].filter(
  (slug) => slug !== 'transformers',
)
const results = JSON.parse(readFileSync(new URL('../src/studyRuns.json', import.meta.url), 'utf8'))
test('every chapter outside the decoder pilot has a distinct calculation, research experiment and scored transfer question', () => {
  for (const data of [traces, investigations, results])
    assert.deepEqual(Object.keys(data).sort(), chapters.slice().sort())
  for (const key of ['question', 'code', 'challenge', 'hint', 'solution'])
    assert.equal(new Set(Object.values(investigations).map((s) => s[key])).size, chapters.length, key)
  for (const [slug, i] of Object.entries(investigations)) {
    assert.equal(i.code.split(/\n\s*\n/).length, 3, slug)
    assert.equal(i.trace.length, 3, slug)
    assert.equal(compareGuess(i.answer, i.answer, i.trap), 'correct', slug)
    assert.equal(compareGuess(i.trap, i.answer, i.trap), 'trap', slug)
    assert.equal(compareGuess(i.answer + Math.PI, i.answer, i.trap), 'retry', slug)
    for (const field of [
      i.axis,
      i.unit,
      i.bridge,
      i.design,
      i.finding,
      i.limit,
      ...i.series,
      ...i.trace,
    ])
      assert.ok(field.trim().length, slug)
  }
})
test('each slider covers a finite sequence of linked calculations with a stable row count and changing output', () => {
  let count = 0
  for (const [slug, t] of Object.entries(traces)) {
    const [lo, hi, step, start] = t.range
    const base = t.steps(start)
    assert.ok(step > 0 && hi > lo && start >= lo && start <= hi, slug)
    assert.ok(base.length >= 3 && base.length <= 5, slug)
    const states = new Set()
    for (let i = 0; i <= Math.round((hi - lo) / step); i++) {
      const value = +(lo + i * step).toFixed(10)
      const rows = t.steps(value)
      const where = slug + ' at ' + value
      assert.equal(base.length, rows.length, where)
      assert.doesNotMatch(t.read(value), /NaN|undefined|Infinity/, where)
      for (const [name, expr, result, unit, why] of rows) {
        assert.ok(name && expr && why && typeof unit === 'string' && Number.isFinite(result), where)
        assert.doesNotMatch(expr + ' ' + why, /NaN|undefined|Infinity/, where)
      }
      states.add(JSON.stringify(rows.map((r) => r[2])))
      count++
    }
    assert.ok(states.size > 1, slug)
  }
  console.log(count, 'calculation states checked')
})
test('all default research charts reproduce output from their actual Python scripts', async (t) => {
  const run = createRunner(await loadPyodide())
  t.after(() => run.destroy())
  let count = 0
  for (const slug of chapters) {
    const rows = readRows(run(investigations[slug].code))
    assert.deepEqual(JSON.parse(JSON.stringify(rows)), results[slug], slug)
    assert.ok(rows.length >= 3 && rows.length <= 12, slug)
    assert.ok(new Set(rows.map((r) => r.slice(1).join(','))).size > 1, slug)
    count += rows.length
  }
  console.log(count, 'paired measurements reproduced')
})
test('experimental runs reject malformed or non-numeric chart results', () => {
  assert.deepEqual(readRows('1 0 1\n2 2.5 -1\n'), [
    [1, 0, 1],
    [2, 2.5, -1],
  ])
  for (const x of [
    '',
    '1 2 3',
    '0 0 0\n1 2',
    '1 2 3\n1 3 4',
    '1 2 3\n2 1 inf',
    '2 2 3\n1 3 4',
    '1 2 3\n2 NaN 2',
  ])
    assert.throws(() => readRows(x), /three numbers/)
})
test('the queue, ranking and prediction investigations retain their independent numerical anchors', () => {
  assert.equal(traces.trees.steps(2)[3][2].toFixed(5), (1 / 18).toFixed(5))
  assert.equal(traces['gradient-boosting'].steps(0.5)[3][2], 13.5)
  assert.equal(traces.forecast.steps(6)[2][2], 2)
  assert.deepEqual(
    results.attention.find((r) => r[0] === 2),
    [2, 0, 0.66667],
  )
  assert.deepEqual(
    results.retrieval.find((r) => r[0] === 90),
    [90, 2, 3],
  )
  assert.deepEqual(
    results['linear-regression'].find((r) => r[0] === 40),
    [40, 10, 13.5],
  )
  assert.deepEqual(
    results.evaluation.find((r) => r[0] === 3),
    [3, 26.5, 35.5],
  )
  assert.deepEqual(results['chess-engine'].at(-1), [4, 7059, 6786])
})
