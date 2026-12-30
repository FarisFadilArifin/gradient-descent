import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadPyodide } from 'pyodide'
import { createRunner } from '../public/run-example.js'
import { decoderExample, decoderTraining } from '../src/decoderCode.ts'
import { language } from '../src/math.ts'

test('the Python decoder reproduces both heads, logits and probabilities in the chapter', async (t) => {
  const run = createRunner(await loadPyodide())
  t.after(() => run.destroy())
  const { code, output } = decoderExample
  assert.equal(run(code).trim(), output)
  assert.match(run(code.replace('masked = True', 'masked = False')), /change at "a" = 0\.383/)
  assert.match(run(code.replace('clue = "fire"', 'clue = "snowstorm"')), /cold 59\.9%/)
  assert.throws(() => run(code.replace('temperature = 1.0', 'temperature = 0')), /AssertionError/)
  const observed = JSON.parse(
    run(
      code +
        `
import json
assert softmax([10000.0, 10000.0, -inf]) == [0.5, 0.5, 0]
results = []
for word in ("fire", "snowstorm"):
    for temperature in (1, 0.2, 2):
        for masked in (True, False):
            for i in range(6):
                results.append([word, temperature, masked, i, decode(word, i)])
print(json.dumps(results))
`,
    )
      .trim()
      .split('\n')
      .at(-1),
  )
  assert.equal(observed.length, 72)
  for (const [word, temperature, masked, query, result] of observed) {
    const { joined, logits, predictions } = language(word === 'snowstorm', temperature, masked, 1, query)
    assert.deepEqual(
      result.map((row) => row.length),
      [4, 3, 3],
    )
    const expected = [...joined, ...logits, ...predictions]
    result.flat().forEach((value, i) => {
      assert.ok(
        Math.abs(value - expected[i]) < 1e-12,
        JSON.stringify({ word, temperature, masked, query, i, value, expected: expected[i] }),
      )
    })
  }
  // Syntax-check the standalone download without requiring torch in the browser.
  run(`compile(${JSON.stringify(decoderTraining)}, 'train_decoder.py', 'exec')`)
})

test('the published training example and chapter download use the same script', () => {
  const file = new URL('../materials/pytorch/train_decoder.py', import.meta.url)
  assert.equal(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), decoderTraining)
})
