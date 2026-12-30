import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPyodide } from 'pyodide'
import { createRunner } from '../public/run-example.js'
import { modules } from '../src/path.ts'
import { lessons } from '../src/course.ts'
import { chapterQuestions } from '../src/chapterQuestions.ts'
import { firstPass } from '../src/firstPass.ts'
import { codeWalks } from '../src/codeWalks.ts'
import { order } from '../src/readingOrder.ts'
import { architectures } from '../src/architectures.ts'
import { visuals } from '../src/visuals.ts'
import { variables, displayValue, operators } from '../src/walkSpec.ts'
import { specs } from '../src/walkLibrary.ts'
import { studyQuestions, studyQuestion } from '../src/studyQuestions.ts'
import { readFileSync } from 'node:fs'
import { plotChoices } from '../src/plotChoices.ts'
import { exerciseGuides } from '../src/exerciseGuides.ts'
import basics from '../src/plotsBasics.ts'
import deep from '../src/plotsDeep.ts'
import applied from '../src/plotsApplied.ts'
import { introPlot, sample } from '../src/experiments.ts'
import { patchPython, edgeFilter } from '../src/pixelScan.ts'

test('each suggested comparison uses two real positions on the slider', () => {
  const plots = { ...basics, ...deep, ...applied, 'first-lab': introPlot }
  assert.deepEqual(Object.keys(plots).sort(), Object.keys(plotChoices).sort())
  for (const [slug, spec] of Object.entries(plots)) {
    const [a, b, l, r, task] = plotChoices[slug]
    const { xs } = sample(spec)
    assert.ok(xs.includes(a) && xs.includes(b), slug)
    assert.notEqual(a, b, slug)
    assert.ok(l && r && l !== r && task.length > 15, slug)
  }
})

const chapters = modules.flatMap((m) => m.ids)
test('every comparison explains both plotted values at every slider position', () => {
  const plots = { ...basics, ...deep, ...applied, 'first-lab': introPlot }
  assert.deepEqual(Object.keys(exerciseGuides).sort(), Object.keys(plots).sort())
  for (const [id, spec] of Object.entries(plots)) {
    const guide = exerciseGuides[id]
    assert.ok(guide.question && guide.setup, id)
    assert.equal(new Set(guide.labels).size, spec.series.length, id)
    const { xs, ys } = sample(spec)
    xs.forEach((x, i) => {
      const [answer, reason] = guide.observe(x, ys[0][i], ys[1][i])
      assert.ok(answer && reason, id)
      assert.doesNotMatch(answer + reason, /undefined|NaN|Infinity/, id)
    })
  }
})
test('the two forget gates cross half on the days the exercise highlights', () => {
  const { xs, ys } = sample(deep.lstm)
  const [blue, green] = ys.map((row) => xs.find((_, i) => row[i] < 50))
  assert.deepEqual([blue, green], [14, 69])
  const describe = (x) => exerciseGuides.lstm.observe(x, ys[0][x], ys[1][x])
  assert.match(describe(blue)[0], /blue tank falls below half/)
  assert.match(describe(green)[0], /green tank falls below half/)
  assert.match(describe(green)[1], /55 more days/)
  assert.equal(ys[0][2], 90.25)
})
const standard = chapters.filter((id) => id !== 'transformers')
test('the curriculum, guide and visual examples agree on the chapter', () => {
  assert.deepEqual(Object.keys(chapterQuestions).sort(), [...chapters].sort())
  assert.deepEqual(Object.keys(firstPass).sort(), [...standard].sort())
  for (const l of lessons) {
    assert.equal(l.subtitle, chapterQuestions[l.id])
    assert.match(l.subtitle, /\?$/, l.id)
  }
  for (const slug of standard) {
    const card = firstPass[slug]
    assert.equal(new Set(card.frames).size, 4, slug)
    for (const frame of card.frames) assert.ok(frame && frame.length < 150, slug + frame)
    assert.ok(card.idea && card.edit, slug)
  }
})
test('each research question refers to the actual first and middle settings', () => {
  const values = JSON.parse(readFileSync(new URL('../src/studyRuns.json', import.meta.url), 'utf8'))
  assert.deepEqual(Object.keys(studyQuestions).sort(), Object.keys(values).sort())
  for (const [s, rows] of Object.entries(values)) {
    const a = rows[0][0],
      b = rows[Math.floor(rows.length / 2)][0]
    const q = studyQuestion(s, a, b)
    assert.ok(q.includes(String(a)) && q.includes(String(b)) && !/[@~]/.test(q), s)
    assert.ok(studyQuestions[s].includes('~') && studyQuestions[s].includes('@'), s)
  }
})
test('every illustrated example runs in the browser Python runtime and prints the stated result', async (t) => {
  const run = createRunner(await loadPyodide())
  t.after(() => run.destroy())
  const patch = [10, 20, 30, 40, 50, 60, 70, 80, 90]
  assert.equal(run(patchPython(patch, edgeFilter('vertical'))).trim(), '60')
  assert.equal(run(patchPython(patch, edgeFilter('horizontal'))).trim(), '180')
  const failed = []
  for (const [s, lesson] of Object.entries(firstPass)) {
    try {
      const result = run(lesson.code).trim()
      if (result !== lesson.output) failed.push([s, result, lesson.output])
    } catch (error) {
      failed.push([s, String(error)])
    }
  }
  assert.deepEqual(failed, [])
})

test('walkthrough diagrams show the values computed by the displayed Python for every input', async (t) => {
  const run = createRunner(await loadPyodide())
  t.after(() => run.destroy())
  // Read variables back from Python so a matching final answer alone cannot
  // hide an incorrect intermediate value in a diagram.
  const probes = {
    'first-lab': '{ "grams": grams, "actual": actual }',
    python: '{ "ids": ids, "prices": paid }',
    'gradient-descent': '{ "target": w }',
    'linear-regression': '{ "area": area, "rent": rent }',
    bayes: '{ "bad": bad, "hits": hits, "falseAlarms": noise }',
    'neural-networks': '{ "red": x, "z": z }',
    convolution: '{ "row": row }',
    attention: '{ "score": score, "share": share }',
    transformers: '{ "tokens": tokens, "i": i }',
  }
  const routes = [
    ...order,
    ...visuals.map((v) => 'visual-' + v.id),
    ...architectures.map((m) => 'model-' + m.id),
  ]
  assert.deepEqual(Object.keys(codeWalks).sort(), routes.sort())
  assert.deepEqual(
    Object.keys(codeWalks)
      .filter((id) => !specs[id])
      .sort(),
    Object.keys(probes).sort(),
  )
  const titles = new Set()
  const programs = new Set()
  for (const [slug, walk] of Object.entries(codeWalks)) {
    assert.equal(titles.has(walk.title), false, slug)
    titles.add(walk.title)
    assert.equal(new Set(walk.choices).size, 3, slug)
    assert.ok(walk.choices[walk.initial], slug)
    for (const [i, name] of walk.choices.entries()) {
      const { lines, output, scene } = walk.trace(i)
      const label = slug + ' ' + name
      assert.equal(lines.length, 6, label)
      for (const [code, value, explanation] of lines) {
        assert.ok(code && value && explanation, label)
        assert.doesNotMatch(code + value + explanation, /undefined|NaN|Infinity/, label)
      }
      const source = lines.map(([code]) => code).join('\n')
      assert.equal(programs.has(source), false, label)
      programs.add(source)
      assert.equal(run(source).trim(), output, label)
      if (scene.kind === 'plot') {
        const { spec, runs, selected } = scene
        const names = variables(spec)
        assert.equal(selected, i, label)
        assert.equal(new Set(names).size, 5, label)
        assert.equal(spec.steps.filter(([code]) => code.includes('@')).length, 1, label)
        assert.ok(
          spec.diagram.slice(1).every((name) => names.includes(name)),
          label,
        )
        assert.doesNotMatch(source, /@/, label)
        // Read back each named assignment, independently of the recording script.
        const result = run(
          source +
            '\nimport json\nprint(json.dumps({key:globals()[key] for key in ' +
            JSON.stringify(names) +
            '}))',
        )
        const actual = JSON.parse(result.trim().split('\n').at(-1))
        assert.deepEqual(
          names.map((key) => actual[key]),
          runs[i].values,
          label,
        )
        names.forEach((key, k) =>
          assert.ok(lines[k][1].includes(displayValue(actual[key])), label + ' ' + key),
        )
        const [chart, ...fields] = spec.diagram
        const [a, b, c] = fields.map((key) => actual[key])
        if (chart in operators && chart !== 'fork') {
          const expected = {
            mix: a + b,
            subtract: a - b,
            min: Math.min(a, b),
            max: Math.max(a, b),
            mean: (a + b) / 2,
            greater: a > b,
          }[chart]
          if (typeof expected === 'boolean') assert.equal(c, expected, label)
          else assert.ok(Math.abs(c - expected) < 0.00051, label)
        }
        if (chart === 'tiles') assert.ok(Array.isArray(a) && Array.isArray(b), label)
        if (chart === 'trend') assert.equal(typeof a, 'number', label)
        assert.equal(lines[5][1], output, label)
        for (const [, , note] of lines) assert.doesNotMatch(note, /\{\w+\}/, label)
        continue
      }
      const result = run(source + '\nimport json\nprint(json.dumps(' + probes[slug] + '))')
      const actual = JSON.parse(result.trim().split('\n').at(-1))
      const { kind, ...values } = scene
      assert.ok(kind, label)
      for (const key of Object.keys(values)) {
        if (typeof values[key] === 'number') {
          assert.ok(Math.abs(values[key] - actual[key]) < 1e-10, label + ' ' + key)
        } else {
          assert.deepEqual(values[key], actual[key], label + ' ' + key)
        }
      }
    }
  }
})
