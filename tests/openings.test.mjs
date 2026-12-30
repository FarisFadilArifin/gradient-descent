import test from 'node:test'
import assert from 'node:assert/strict'
import { lessons } from '../src/course.ts'
import { examples } from '../src/examples.ts'
import { visuals } from '../src/visuals.ts'
import { deep, deepExample } from '../src/deep.ts'
import { predictions } from '../src/predictions.ts'
import { samples } from '../src/moonModel.ts'
import basics from '../src/chaptersBasics.ts'
import advanced from '../src/chaptersDeep.ts'
import applied from '../src/chaptersApplied.ts'
import { modules } from '../src/path.ts'

test('every curriculum entry has an integrated example with four explained scenes', () => {
  const ids = lessons.map((l) => l.id)
  const provided = [...Object.keys(examples), ...deep.map((d) => d.id), ...visuals.map((v) => v.link)]
  assert.deepEqual([...new Set(provided)].sort(), ids.sort())
  assert.equal(modules[5].ids.length, 15)
  for (const [slug, ex] of Object.entries(examples)) {
    assert.equal(ex.frames.length, 4, slug)
    assert.ok(ex.title)
    for (const [label, value, math, body] of ex.frames) {
      assert.ok(label && math && body.length > 35, slug)
      if (['bars', 'trend'].includes(ex.kind)) assert.ok(Number.isFinite(value), slug)
    }
  }
})
test('deep learning examples remain finite across all slider positions and have reachable challenges', () => {
  const goals = {
    'word-vectors': (v) => v[2] > 0.9,
    recurrent: (v) => v[3] > 0.5,
    lstm: (v) => v[2] === 0.6,
    'audio-convolution': (v) => v[1] > 0.6,
    autoencoders: (v) => v[3] === 0,
    variational: (v) => v[3] === 0.5,
    diffusion: (v) => v[3] === 0.8,
    'graph-networks': (v) => v[3] === 4,
    contrastive: (v) => v[3] > 0.95,
    'policy-gradient': (v) => v[3] < 0.5,
  }
  for (const d of deep) {
    const [min, max, step, initial] = d.range
    const answers = []
    for (let i = 0; i <= Math.round((max - min) / step); i++) {
      const x = Number((min + i * step).toFixed(5))
      const { frames } = deepExample(d, x)
      assert.equal(frames.length, 4)
      assert.doesNotMatch(JSON.stringify(frames), /NaN|Infinity|undefined|null/)
      answers.push(goals[d.id](frames.map((r) => r[1])))
    }
    assert.ok(answers.includes(true) && answers.includes(false), d.id)
    assert.ok(!goals[d.id](d.run(initial).map((r) => r[1])), d.id + ' should start unsolved')
  }
})
test('reference cases for sequence, audio, generative, graph and policy labs', () => {
  const result = (slug, x) =>
    deep
      .find((d) => d.id === slug)
      .run(x)
      .map((r) => r[1])
  assert.deepEqual(result('audio-convolution', 0.9), [0.2, 0.8, 0.1, -0.9])
  assert.deepEqual(result('recurrent', 0), [0.762, 0, 0, 0])
  assert.equal(result('lstm', 1)[2], 0.9)
  assert.equal(result('word-vectors', 1)[2], 0.5)
  assert.equal(result('autoencoders', 10)[3], 9)
  assert.equal(result('variational', -2)[3], 0)
  assert.equal(result('diffusion', 0.5)[3], 0.8)
  assert.equal(result('graph-networks', 8)[3], 4)
  assert.equal(result('contrastive', 0.5)[3], 0.769)
  assert.equal(result('policy-gradient', 1)[3], 0.5)
})

test('every core example and alternate clip has a distinct prediction and reveal', () => {
  const slugs = [...Object.keys(examples), ...deep.map((d) => d.id), ...visuals.map((v) => v.id)]
  assert.deepEqual(Object.keys(predictions).sort(), slugs.sort())
  for (const slug of slugs) {
    const p = predictions[slug]
    assert.ok(p.question && p.clue && p.why, slug)
    assert.equal(p.options.length, 2)
    assert.notEqual(p.options[0], p.options[1])
    assert.ok(p.options[p.correct], slug)
    assert.notEqual(p.before, p.after, slug)
    for (const index of [p.before, p.after])
      assert.ok(Number.isInteger(index) && index >= 0 && index < 4, slug)
  }
})

test('the first prediction can be explained by the five closest neighbors', () => {
  const target = samples[36]
  const distance = (p) => Math.hypot(p.x - target.x, p.y - target.y)
  const closest = samples
    .filter((p) => p !== target)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, 5)
  assert.equal(target.label, 0)
  assert.deepEqual(
    closest.map((p) => p.label),
    [0, 0, 0, 0, 0],
  )
})

test('each chapter has its own introduction, explanation and practical takeaway in course order', () => {
  const course = { ...basics, ...advanced, ...applied }
  assert.deepEqual(
    Object.keys(course),
    modules.flatMap((m) => m.ids),
  )
  const headings = new Set()
  for (const [id, chapter] of Object.entries(course)) {
    for (const key of ['lead', 'heading', 'story', 'reasoning', 'takeaway'])
      assert.ok(chapter[key]?.trim(), id + ' ' + key)
    assert.ok(!headings.has(chapter.heading), id)
    headings.add(chapter.heading)
  }
})
