import test from 'node:test'
import assert from 'node:assert/strict'
import basics from '../src/principlesBasics.ts'
import deep from '../src/principlesDeep.ts'
import applied from '../src/principlesApplied.ts'
import basicPlots from '../src/plotsBasics.ts'
import deepPlots from '../src/plotsDeep.ts'
import appliedPlots from '../src/plotsApplied.ts'
import { sample, introPlot, attentionRow, convolve } from '../src/experiments.ts'
import { modules } from '../src/path.ts'
import { filters } from '../src/math.ts'
import { furtherReading } from '../src/furtherReading.ts'

const ids = modules.flatMap((m) => m.ids)
const lessons = { ...basics, ...deep, ...applied }
const plots = { ...basicPlots, ...deepPlots, ...appliedPlots, 'first-lab': introPlot }

test('each chapter teaches, derives, applies and sets a new problem', () => {
  assert.deepEqual(Object.keys(lessons).sort(), [...ids].sort())
  assert.deepEqual(Object.keys(furtherReading).sort(), [...ids, 'first-lab'].sort())
  for (const id of ids) {
    const lesson = lessons[id]
    for (const field of ['goals', 'foundations', 'reasoning'])
      assert.ok(lesson[field].length >= 2, id + ' ' + field)
    for (const field of [
      'origin',
      'derivation',
      'formula',
      'application',
      'setup',
      'code',
      'output',
      'interpretation',
      'exercise',
      'solution',
    ])
      assert.ok(lesson[field].trim(), id + ' ' + field)
    assert.match(lesson.code, /print\(/, id)
  }
})

test('all chapter experiments cover each selectable value with two finite traces or a custom model', () => {
  const custom = ['convolution', 'attention', 'attention-in-context', 'transformers']
  assert.deepEqual([...Object.keys(plots), ...custom].sort(), [...ids, 'first-lab'].sort())
  for (const [id, plot] of Object.entries(plots)) {
    const { xs, ys } = sample(plot)
    const [min, max, , initial] = plot.range
    assert.equal(xs[0], min, id)
    assert.equal(xs.at(-1), max, id)
    assert.ok(xs.includes(initial), id)
    assert.equal(ys.length, 2, id)
    assert.ok(ys.flat().every(Number.isFinite), id)
    assert.ok(new Set(ys.flat()).size > 1, id)
    for (const x of xs) {
      assert.ok(plot.read(x).length > 10, id)
      assert.doesNotMatch(plot.read(x), /NaN|Infinity|undefined/, id)
    }
  }
})
test('changing step size crosses the minimum and the original loss', () => {
  const [after, before] = plots['gradient-descent'].series.map(([, fn]) => fn)
  assert.equal(after(0.5), 0)
  assert.equal(after(1), before(1))
  assert.ok(after(1.25) > before(1.25))
})
test('edge filters reject a constant offset, reverse sign and lose negative responses after ReLU', () => {
  const x = [0, 0, 4, 0, 0, 4, 0, 0, 4]
  for (let offset = 0; offset <= 4; offset++) {
    assert.equal(convolve(x, filters[0], offset).sum, 12)
    assert.equal(convolve(x, filters[1], offset).sum, 0)
    const opposite = convolve([...x].reverse(), filters[0], offset)
    assert.equal(opposite.sum, -12)
    assert.equal(opposite.activation, 0)
  }
})
test('causal masking keeps a future token out of both the numerator and denominator', () => {
  const row = (last, score) => attentionRow([2, 0, score], [1, 0, -1], last, 1)
  assert.deepEqual(row(1, 4), row(1, 4000))
  assert.ok(row(1, 4).output > 0)
  assert.ok(row(2, 4).output < 0)
  assert.equal(row(1, 4).weights[2], 0)
  assert.ok(Math.abs(row(1, 4).weights[0] + row(1, 4).weights[1] - 1) < 1e-12)
  const a = attentionRow([0, 6, 1], [1, 0, 4], 2, 0.5)
  assert.ok(a.weights[1] > 0.99)
  assert.equal(a.contributions[1], 0)
})

test('all Python exercises print their expected answers in the bundled interpreter', async () => {
  const { loadPyodide } = await import('pyodide')
  const { createRunner } = await import('../public/run-example.js')
  const { introCode } = await import('../src/introCode.ts')
  const run = createRunner(await loadPyodide())
  try {
    for (const [id, example] of Object.entries({ 'first-lab': introCode, ...lessons })) {
      assert.equal(run(example.code).trim(), example.output.trim(), id)
    }
    const { foundationTopics } = await import('../src/foundationTopics.ts')
    const { researchLessons } = await import('../src/researchLessons.ts')
    for (const study of researchLessons) {
      assert.equal(run(study.python).trim(), study.output.trim(), study.id)
    }
    const { gradientCheck, clipCheck } = await import('../src/gradientLab.ts')
    const { gradientProbes } = await import('../src/gradientProbes.ts')
    for (const [id, probe] of Object.entries(gradientProbes))
      assert.equal(run(probe.code).trim(), probe.output, id)
    assert.match(run(gradientCheck), /Match True/)
    assert.match(run(gradientCheck.replace('skip = False', 'skip = True')), /Match True/)
    assert.match(run(clipCheck), /After clipping \[0.6, 0.8, 2e-05\]/)
    assert.match(run(foundationTopics['features-labels'].python), /\(3, 12\)/)
    assert.match(run(foundationTopics['learning-from-error'].python), /36[\s\S]*9[\s\S]*0/)
    assert.match(run(foundationTopics['honest-splits'].python), /Test miss in minutes 1\.5/)
    const { depthBasics } = await import('../src/depthBasics.ts')
    const { depthApplied } = await import('../src/depthApplied.ts')
    const { depthChallenges } = await import('../src/depthChallenges.ts')
    for (const [id, c] of Object.entries({ ...depthBasics, ...depthApplied, ...depthChallenges })) {
      const output = run(c.python).trim()
      assert.ok(output, id)
      assert.doesNotMatch(output, /\b(?:nan|infinity|undefined)\b/i, id)
      if (id === 'neighbor-scores') {
        assert.equal(
          output,
          'signed cannot divide by zero\nabsolute 4.0\nsigned 162.0\nabsolute 4.0\nsigned cannot divide by zero\nabsolute 3',
        )
      }
    }
    run('previous_value=1')
    assert.throws(() => run('print(previous_value)'), /NameError/)
    assert.throws(() => run('print("x"*17000)'), /Output exceeds/)
    assert.equal(run('print(1+1)').trim(), '2')
  } finally {
    run.destroy()
  }
})
