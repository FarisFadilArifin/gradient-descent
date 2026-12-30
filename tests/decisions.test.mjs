import test from 'node:test'
import assert from 'node:assert/strict'
import { decisions } from '../src/decisions.ts'
import { codeWalks } from '../src/codeWalks.ts'
import { probes, startingPlan } from '../src/placement.ts'
import { order } from '../src/readingOrder.ts'

test('Every Python walkthrough has a distinct decision guide, diagnosis and transfer case', () => {
  assert.deepEqual(Object.keys(decisions).sort(), Object.keys(codeWalks).sort())
  for (const field of [
    'why',
    'use',
    'avoid',
    'alternative',
    'symptom',
    'test',
    'distractor',
    'reason',
    'result',
    'fix',
    'challenge',
    'answer',
  ]) {
    const seen = new Set()
    for (const [id, d] of Object.entries(decisions)) {
      assert.ok(d[field]?.trim(), id + ' missing ' + field)
      assert.ok(!seen.has(d[field]), id + ' repeats ' + field)
      seen.add(d[field])
      assert.notEqual(d.test, d.distractor, id)
    }
  }
})

test('Assessment recommendations only cover missed and uncertain concepts, without duplicates', () => {
  const correct = probes.map((p) => p.right)
  assert.deepEqual(startingPlan(correct), { gaps: [], routes: [] })
  for (const [i, p] of probes.entries()) {
    assert.ok(p.options[p.right] && p.explanation)
    assert.equal(new Set(p.options).size, 3)
    assert.ok(p.route.length && p.route.every((id) => order.includes(id)))
    for (const choice of [0, 1, 2, 3].filter((n) => n !== p.right)) {
      const answers = correct.with(i, choice)
      assert.deepEqual(startingPlan(answers), { gaps: [p], routes: p.route })
    }
  }
  const unsure = startingPlan(probes.map(() => 3))
  assert.deepEqual(unsure.gaps, probes)
  assert.equal(unsure.routes.length, new Set(unsure.routes).size)
})
