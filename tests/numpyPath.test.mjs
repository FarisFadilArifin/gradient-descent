import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { loadPyodide } from 'pyodide'
import { createRunner } from '../public/run-example.js'
import { numpyTopics } from '../src/numpyPathInfo.ts'
import { training, traceNetwork } from '../src/numpyTrace.ts'
import {
  digitCheckpoint,
  projectGuide,
  rebuildCheckpoint,
  rebuildStarter,
  reportCheck,
} from '../src/digitChecks.ts'
import { digitSetup, digitFunctions, digitTrain } from '../src/digitSetup.ts'
import { classify } from '../src/digitModel.ts'
import { gunzipSync } from 'node:zlib'
import {
  numpyExample,
  numpyLessons,
  numpyNotebook,
  numpyPass,
  checkedProgram,
  withDigitData,
  projectCheckpoint,
} from '../src/numpyLessons.ts'

test('NumPy exercises run with the shipped wheel, from arithmetic through handwritten digits', async (t) => {
  const info = JSON.parse(
    readFileSync(new URL('../node_modules/pyodide/pyodide-lock.json', import.meta.url)),
  ).packages.numpy
  const path = fileURLToPath(new URL('../public/python-runtime/' + info.file_name, import.meta.url))
  assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), info.sha256)
  const py = await loadPyodide({
    packageCacheDir: fileURLToPath(new URL('../public/python-runtime/', import.meta.url)),
  })
  await py.loadPackage('numpy')
  assert.equal(py.runPython('import numpy; numpy.__version__'), info.version)
  const run = createRunner(py)
  const bytes = readFileSync(new URL('../public/digits/mnist-small.bin', import.meta.url))
  py.FS.writeFile('mnist-small.bin', bytes)
  const cells = JSON.parse(numpyNotebook()).cells.filter((c) => c.cell_type === 'code')
  const notebooks = cells.filter((c) => !c.metadata.tags)
  assert.equal(cells.length, 68)
  assert.equal(numpyLessons.length, 35)
  assert.equal(numpyLessons.length, numpyTopics.length)
  assert.deepEqual(
    notebooks.map((c) => c.source),
    numpyLessons.map((l) => l.starter),
  )
  for (const [i, lesson] of numpyLessons.entries()) {
    await t.test(numpyTopics[i][1], () => {
      assert.ok(lesson.starter.includes('...'))
      assert.ok(!lesson.solution.includes('...'))
      assert.throws(() => run(checkedProgram(lesson, lesson.starter)))
      const output = run(checkedProgram(lesson, lesson.solution), i === 34)
      assert.ok(output.trimEnd().endsWith(numpyPass))
      if (i >= 2) assert.ok(run(lesson.solution + '\n' + cells[i * 2 - 1].source).includes('Correct'))
      if (i === 17) assert.match(output, /Classes \[1 0 0 1\]/)
      if (i === 34) {
        assert.match(output, /89\.0/)
        const weights = new Float32Array(py.FS.readFile('learner.f32').buffer)
        const example = new Float32Array(
          Uint8Array.from(readFileSync(new URL('../public/digits/example.f32', import.meta.url))).buffer,
        )
        const data = gunzipSync(bytes)
        let correct = 0
        for (let k = 5000; k < 6000; k++) {
          const pixels = data.subarray(6000 + k * 784, 6000 + (k + 1) * 784)
          const result = classify(pixels, weights)
          assert.equal(result.choice, classify(pixels, example).choice)
          if (result.choice === data[k]) correct++
        }
        assert.equal(correct, 890)
      }
    })
  }
  assert.match(run(numpyExample), /Classes \[0 1 1 0\]/)
  await t.test('All 51 slider positions and both numerical probes match the Python network', () => {
    const setup = numpyExample.split('W, b, V, c = train(')[0]
    const script = `
import json
for step in range(51):
    Z, H, S = forward(X,W,b,V,c)
    dW, db, dV, dc = backward(X,Y,Z,H,S,V)
    print(json.dumps([S.flatten().tolist(), float(np.mean((S-Y)**2)/2), dV.flatten().tolist()]))
    W,b,V,c = train(X,Y,W,b,V,c,1,0.5)
`
    const rows = run(setup + script)
      .trim()
      .split('\n')
      .map((s) => JSON.parse(s))
    assert.equal(training.length, rows.length)
    const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, a + ' vs ' + b)
    training.forEach((state, step) => {
      const [scores, loss, gradients] = rows[step]
      close(state.loss, loss)
      state.rows.forEach((r, i) => close(r.score, scores[i]))
      state.dV.forEach((v, i) => close(v, gradients[i]))
    })
    for (const h of [0.01, 0.001, 0.00001]) {
      const cost = (sign) => traceNetwork(false, 0.5 + sign * h, 0)[0].loss
      close((cost(1) - cost(-1)) / (2 * h), training[0].dV[0])
    }
  })
  await t.test(
    'Project gives feedback on each finished function without awarding early completion',
    () => {
      const project = numpyLessons[17]
      let source = project.starter
      assert.equal(projectCheckpoint(source), undefined)
      for (const name of ['forward', 'backward', 'train']) {
        const body = project.solution
          .split('def ' + name + '(')[1]
          .split('\n\n')[0]
          .split('\n')
          .slice(1)
          .join('\n')
        source = source.replace('    ...', body)
        const part = projectCheckpoint(source)
        assert.equal(part.name, name)
        assert.match(run(part.program), /Checks passed/)
        assert.ok(!run(part.program).includes(numpyPass))
        assert.throws(
          () => run(projectCheckpoint(source.replace('H @ V + c', 'H @ V')).program),
          /output bias/,
        )
      }
      assert.equal(projectCheckpoint(project.solution), undefined)
    },
  )
  await t.test('Digit project checks each function before training, including a wrong softmax', () => {
    const lesson = numpyLessons[34]
    let code = lesson.starter
    assert.equal(digitCheckpoint(code), undefined)
    for (const name of ['initialize', 'softmax', 'forward', 'one_hot', 'loss', 'backward', 'train']) {
      const body = lesson.solution
        .split('def ' + name + '(')[1]
        .split('\n\n')[0]
        .split('\n')
        .slice(1)
        .join('\n')
      code = code.replace('    ...', body)
      const partial = digitCheckpoint(code)
      assert.equal(partial.name, name)
      assert.match(run(partial.program), /Passed through/)
      assert.ok(!partial.program.includes(numpyPass))
      if (name === 'softmax')
        assert.throws(
          () =>
            run(digitCheckpoint(code.replace('exp.sum(axis=1, keepdims=True)', 'exp.sum()')).program),
          /each row/,
        )
    }
    assert.equal(digitCheckpoint(lesson.solution), undefined)
  })
  await t.test('Independent work starts with raw data and checks the split before any training', () => {
    assert.equal(projectGuide.length, 8)
    assert.doesNotMatch(rebuildStarter, /def |X_train|\.\.\./)
    assert.throws(() => run(rebuildCheckpoint(rebuildStarter).program), /Prepare X_train/)
    assert.throws(
      () => run(rebuildCheckpoint(digitSetup.replace(' / 255', '')).program),
      /Divide by 255/,
    )
    assert.throws(
      () => run(rebuildCheckpoint(digitSetup.replace('labels[5000:]', 'labels[:1000]')).program),
      /test labels/,
    )
    assert.match(run(rebuildCheckpoint(digitSetup).program), /Next, write initialize/)
    const program = [digitSetup, digitFunctions, digitTrain].join('\n\n')
    const part = rebuildCheckpoint(program)
    assert.match(run(part.program), /Passed through train/)
    assert.throws(
      () =>
        run(
          rebuildCheckpoint(
            program.replace(
              'range(0, len(X), batch_size)',
              'range(0, len(X) - batch_size + 1, batch_size)',
            ),
          ).program,
        ),
      /last one/,
    )
    assert.equal(rebuildCheckpoint(numpyLessons.at(-1).solution), undefined)
    const report = (value) =>
      run('_digit_accuracy=0.89\n_out=' + JSON.stringify(value) + '\n' + reportCheck)
    for (const value of ['89%', '0.89', 'My accuracy is 89.0 %'])
      assert.doesNotThrow(() => report(value))
    for (const value of ['Done', 'Accuracy 0.1', '-89%'])
      assert.throws(() => report(value), /Print the accuracy/)
  })
  await t.test(
    'Functions taught in earlier exercises compose into a working recognizer without the final solution',
    () => {
      const earlier = (number, name) => {
        const code = numpyLessons[number - 1].solution
          .match(/^def [^\n]+(?:\n .*)+/gm)
          .find((block) => block.startsWith('def ' + name + '('))
        assert.ok(code, name)
        return code
      }
      const student = [
        rebuildStarter,
        earlier(23, 'prepare'),
        'X_train = prepare(images[:5000])\nX_test = prepare(images[5000:])\ny_train, y_test = labels[:5000], labels[5000:]',
        earlier(24, 'initialize'),
        earlier(26, 'softmax'),
        earlier(26, 'forward'),
        earlier(27, 'one_hot'),
        earlier(28, 'loss'),
        earlier(29, 'backward'),
        earlier(31, 'train'),
        earlier(32, 'predict'),
        earlier(33, 'accuracy'),
        'W, b, V, c = initialize(784, 32, 10)',
        'W, b, V, c = train(X_train, y_train, W, b, V, c)',
        'Z, H, P = forward(X_test, W, b, V, c)',
        'print(accuracy(predict(P), y_test))',
      ].join('\n\n')
      assert.equal(rebuildCheckpoint(student), undefined)
      const result = run(checkedProgram(numpyLessons.at(-1), student), true)
      assert.ok(result.endsWith(numpyPass + '\n'))
      assert.ok(Number(result.split('\n')[0]) >= 0.7)
      t.diagnostic('Accuracy using earlier lesson functions: ' + result.split('\n')[0])
    },
  )
  await t.test('Downloaded exercises and notebook run with embedded images', () => {
    const encoded = bytes.toString('base64')
    const bundle = JSON.parse(numpyNotebook(encoded))
    const setup = bundle.cells.find((c) => c.metadata.tags?.includes('dataset'))
    const example = numpyLessons[20]
    py.FS.unlink('mnist-small.bin')
    const downloaded = withDigitData(example.solution, encoded)
    assert.doesNotThrow(() => run(downloaded + '\n' + example.tests))
    const notebookCode = example.solution.replace('"mnist-small.bin"', 'io.BytesIO(_mnist)')
    assert.doesNotThrow(() => run(setup.source + '\n' + notebookCode + '\n' + example.tests))
  })
  run.destroy()
})
