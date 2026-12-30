import test from 'node:test'
import assert from 'node:assert/strict'
import { lessons } from '../src/course.ts'
import { names, terms } from '../src/terms.ts'
import { dataset, modules } from '../src/path.ts'
import { notebook } from '../src/notebooks.ts'
import { derivations } from '../src/derivations.ts'
import { foundations } from '../src/learning.ts'
import {
  cluster,
  customers,
  evaluate,
  flags,
  forecast,
  funnel,
  hypothesis,
  margin,
  split,
  surveys,
} from '../src/caseMath.ts'

test('curriculum contains every lesson once with complete explanations, quizzes and glossary references', () => {
  const ids = modules.flatMap((m) => m.ids)
  assert.equal(modules.length, 12)
  assert.equal(ids.length, 59)
  assert.equal(new Set(ids).size, 59)
  assert.deepEqual(ids.toSorted(), lessons.map((l) => l.id).sort())
  assert.equal(names.length, 152)
  for (const term of ['Vanishing gradient', 'Exploding gradient', 'Gradient clipping', 'Saturation'])
    assert.equal(terms[term].length, 3)
  assert.equal(foundations.length, 19)
  for (const l of foundations) assert.ok(derivations[l.id][1].length > 100)
  for (const l of lessons) {
    assert.equal(l.steps.length, 4, l.id)
    for (const step of l.steps) assert.ok(step[0] && step[1])
    assert.ok(l.answers[l.correct] && l.why)
    for (const term of l.terms) assert.equal(terms[term].length, 3)
  }
})
test('project datasets align with notebook content and all three exercises', () => {
  const counts = [53, 80, 4, 300, 400, 600, 9, 84, 5, 256, 30, 144]
  modules.forEach((m, i) => {
    const csv = dataset(i)
    const [head, ...rows] = csv.split('\n')
    assert.equal(rows.length, counts[i])
    assert.ok(rows.every((row) => row.split(',').length === head.split(',').length))
    const nb = JSON.parse(notebook(i))
    assert.equal(nb.nbformat, 4)
    assert.ok(nb.cells[1].source.includes(csv))
    assert.equal(m.tasks.length, 3)
    for (const task of m.tasks) assert.ok(nb.cells.some((c) => c.source.includes(task)))
  })
})
test('deduplicated order-level revenue matches reference analysis', () => {
  const orders = [...new Set(dataset(0).split('\n').slice(1))].map((r) => r.split(','))
  assert.equal(orders.length, 50)
  assert.deepEqual(
    orders.filter((row) => !row[2]).map((row) => row[0]),
    ['23', '46'],
  )
  assert.equal(
    orders.reduce((s, [, , v, u]) => s + Number(v) / (u === 'cents' ? 100 : 1), 0),
    1626,
  )
})
test('funnel and Bayes branches preserve their denominators', () => {
  assert.deepEqual(funnel(32, 60), { starts: 3200, buyers: 1920, earnings: 34560 })
  assert.equal(funnel(40, 60).buyers, funnel(30, 80).buyers)
  assert.deepEqual(flags(1, 5), { trueFlags: 95, falseFlags: 495, precision: 95 / 590 })
})
test('Wilson intervals are valid, deterministic and narrower for larger samples', () => {
  const small = surveys(20),
    large = surveys(1000)
  assert.deepEqual(small, surveys(20))
  for (const { lo, hi, covered } of small.concat(large)) {
    assert.ok(lo >= 0 && hi <= 1 && hi >= lo)
    assert.equal(covered, lo <= 0.6 && hi >= 0.6)
  }
  assert.ok(large[0].hi - large[0].lo < small[0].hi - small[0].lo)
})
test('two-sided p-values are symmetric and power is independent of observed z', () => {
  const { p, power } = hypothesis(2, 2.8)
  assert.ok(Math.abs(p - 0.0455) < 0.00001)
  assert.ok(Math.abs(power - 0.799547) < 0.000001)
  assert.ok(hypothesis(2, 2.9).power > 0.8)
  assert.equal(hypothesis(-2, 2.8).p, p)
  assert.equal(hypothesis(0, 2.8).power, power)
  assert.ok(Math.abs(hypothesis(0, 0).power - 0.05) < 0.00001)
  assert.ok(margin(2000) > 1.93 && margin(2000) < 1.94)
  assert.ok(margin(12000) < 1)
})
test('the tree and review cost goals are attainable', () => {
  const gains = Array.from({ length: 15 }, (_, i) => split(i + 1).gain)
  assert.equal(gains.indexOf(Math.max(...gains)) + 1, 6)
  const costs = Array.from({ length: 17 }, (_, i) => evaluate(10 + i * 5))
  assert.equal(Math.min(...costs.map((r) => r.cost)), 40)
  for (const { tp, tn, fp, fn } of costs) assert.equal(tp + tn + fp + fn, 20)
})
test('k-means assignments converge and squared distance never rises', () => {
  const rounds = Array.from({ length: 6 }, (_, i) => cluster(i))
  for (const [i, r] of rounds.entries()) {
    assert.equal(r.ids.length, customers.length)
    if (i > 0) assert.ok(r.error <= rounds[i - 1].error)
  }
  assert.deepEqual(rounds[3].ids, rounds[4].ids)
})
test('weekly reference uses only prior days and reaches the lesson goal', () => {
  const days = Array.from({ length: 35 }, (_, i) => forecast(i + 7))
  assert.ok(days.some((v) => Math.abs(v.actual - v.seasonal) < 5 && Math.abs(v.actual - v.mean) > 20))
  for (let i = 7; i < days.length; i++) assert.equal(days[i].seasonal, days[i - 7].actual)
})
