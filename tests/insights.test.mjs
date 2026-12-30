import test from 'node:test'
import assert from 'node:assert/strict'
import { lessons } from '../src/course.ts'
import { lessonInsights } from '../src/insights.ts'
import { visuals, dilationFootprint, excitation, separable } from '../src/visuals.ts'
import { deep } from '../src/deep.ts'
import { classify, language, polynomial } from '../src/math.ts'
import { pronoun } from '../src/storyMath.ts'
import { monitor } from '../src/applied.ts'

test('each lesson and related clip has three compact, individually highlighted notes', () => {
  for (const { id } of [...lessons, ...visuals]) {
    const notes = lessonInsights(id)
    assert.ok(notes, id)
    assert.equal(notes.length, 3, id)
    assert.equal(new Set(notes).size, 3, id)
    for (const note of notes) {
      // The component splits each sentence at the two emphasis markers.
      assert.match(note, /^[^*]*\*[^*]+\*[^*]*$/, id)
    }
  }
})

test('neural network notes use reachable slider settings and the plotted precision', () => {
  function frame(id, setting, stage) {
    const lesson = deep.find((d) => d.id === id)
    const [min, max, step] = lesson.range
    const increments = (setting - min) / step
    assert.ok(setting >= min && setting <= max && Math.abs(increments - Math.round(increments)) < 1e-8)
    return Number(lesson.run(setting)[stage][1])
  }
  for (const [id, setting, stage] of [
    ['word-vectors', 2, 2],
    ['contrastive', 0.2, 3],
    ['policy-gradient', 3, 3],
  ]) {
    const percent = (frame(id, setting, stage) * 100).toFixed(1) + '%'
    assert.ok(
      lessonInsights(id).some((note) => note.includes(percent)),
      id,
    )
  }
  assert.equal(frame('lstm', 0.875, 2), 0.8)
  assert.equal(frame('graph-networks', 8, 3) - frame('graph-networks', 6, 3), 0.5)
  assert.equal(frame('diffusion', 0.5, 3), 0.8)
  assert.equal(frame('diffusion', 0.4, 3), 0.875)
  assert.equal(frame('diffusion', 0.6, 3), 0.725)
})

test('notes about switching to the experiment match the experiment data', () => {
  const validation = [2, 9].map((degree) => polynomial(degree).valid.toFixed(1))
  assert.ok(lessonInsights('overfitting')[1].includes(validation.join(' to ')))
  const counts = [0.5, 0.7].map((cutoff) => classify(9, 50, cutoff).counts)
  assert.equal(counts[0][1] - counts[1][1], 1) // One fewer orange in the apple bin
  assert.equal(counts[1][2] - counts[0][2], 1) // One more missed apple
  const [fire, snow] = [false, true].map((cold) => language(cold, 1, true, 1, 5).rows[5])
  assert.equal(fire.weights[3], snow.weights[3])
  assert.notDeepEqual(fire.context, snow.context)
  const box = pronoun(true, 3).weights[4]
  assert.ok(lessonInsights('attention-in-context')[1].includes(Math.round(box * 100) + '%'))
  const cold = language(true, 0.2, true, 1, 5).predictions[1]
  assert.ok(lessonInsights('transformers')[1].includes(Math.round(cold * 100) + '%'))
  for (const joint of [false, true]) {
    const reading = monitor(joint, 3).rows.find((r) => r.time === 84)
    assert.ok(reading.fault)
    assert.equal(reading.flag, joint)
  }
})

test('the vision tips describe the visible stripe and the same filter counts', () => {
  assert.equal(excitation(80).maps[0].filter(Boolean).length, 16)
  assert.ok(lessonInsights('squeeze')[0].includes(excitation(80).means[0].toFixed(2)))
  const { split, normal } = separable(64)
  for (const n of [split, normal]) {
    assert.ok(lessonInsights('depthwise')[1].includes(n.toLocaleString('en-US')))
  }
  assert.deepEqual(
    [1, 2].map((rate) => dilationFootprint(rate, 3).samples),
    [49, 49],
  )
})

test('the standalone and embedded routes to a vision clip share its explanation', () => {
  for (const { id, link } of visuals) {
    if (['cbam', 'unet', 'spatial-attention'].includes(link)) {
      assert.deepEqual(lessonInsights(id), lessonInsights(link))
    } else {
      assert.notDeepEqual(lessonInsights(id), lessonInsights(link))
    }
  }
})
