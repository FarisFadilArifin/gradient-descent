import test from 'node:test'
import assert from 'node:assert/strict'
import { language } from '../src/math.ts'
import { softmax } from '../src/model.ts'
import { positionProbe, checkMix, biasStep } from '../src/decoderExercises.ts'

test('the clue changes values while leaving the entire temperature map fixed', () => {
  const fire = language(false, 1, true, 1, 5)
  const snow = language(true, 1, true, 1, 5)
  assert.deepEqual(
    fire.rows.map((r) => r.weights),
    snow.rows.map((r) => r.weights),
  )
  for (const model of [fire, snow]) {
    const { keys, weights, context } = model.rows[5]
    for (const d of [0, 1]) assert.equal(context[d], weights[3] * keys[3][d] + weights[5] * keys[5][d])
  }
  assert.deepEqual(fire.rows[5].context, snow.rows[5].context.slice().reverse())
})

test('the final row is invariant to reordering earlier pairs until the position intervention', () => {
  for (const cold of [false, true]) {
    const reference = language(cold, 1, true, 1, 5)
    assert.deepEqual(positionProbe(cold, false, false).logits, reference.logits)
    assert.deepEqual(positionProbe(cold, true, false).logits, reference.logits)
    const changed = positionProbe(cold, true, true)
    const original = positionProbe(cold, false, true)
    assert.ok(Math.abs(changed.predictions[Number(cold)] - original.predictions[Number(cold)]) > 0.1)
    assert.deepEqual(language(cold, 1, true, 1, 5).vectors, reference.vectors)
  }
})

test('bias gradients agree with central differences and improve only the chosen ending', () => {
  for (const cold of [false, true]) {
    const t = Number(cold)
    const { logits } = language(cold, 1, true, 1, 5)
    const zero = biasStep(cold, 0)
    assert.deepEqual(zero.before, zero.after)
    assert.deepEqual(zero.otherBefore, zero.otherAfter)
    zero.gradient.forEach((value, i) => {
      const cost = (eps) => -Math.log(softmax(logits.map((z, j) => z + (i === j ? eps : 0)))[t])
      assert.ok(Math.abs(value - (cost(1e-5) - cost(-1e-5)) / 2e-5) < 1e-8)
    })
    for (const rate of [0.1, 1, 4]) {
      const step = biasStep(cold, rate)
      assert.ok(step.after[t] > step.before[t])
      assert.ok(step.otherAfter[1 - t] < step.otherBefore[1 - t])
    }
  }
})

test('all three transfer sets diagnose the mass, future, mean and normalization mistakes separately', () => {
  for (const [i, row] of [
    [5, 20, 2, 9.2, 6],
    [4, 20, 2, 5, 7],
    [6, 30, 3, 8, 7],
  ].entries()) {
    assert.deepEqual(
      row.map((n) => checkMix(i, n)),
      ['correct', 'sum', 'denominator', 'future', 'mean'],
    )
    assert.equal(checkMix(i, 1000), 'retry')
  }
})
