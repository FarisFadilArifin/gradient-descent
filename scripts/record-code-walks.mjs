import { loadPyodide } from 'pyodide'
import { createRunner } from '../public/run-example.js'
import { specs } from '../src/walkLibrary.ts'
import { program, variables } from '../src/walkSpec.ts'
import { writeFileSync } from 'node:fs'

// Record chapter constants once so stepping is immediate, including offline.
// Re-run after editing a program. The test suite checks each recorded line.
const run = createRunner(await loadPyodide())
const data = {}
try {
  for (const [id, spec] of Object.entries(specs)) {
    data[id] = spec.options.map((_, index) => {
      const source = program(spec, index).join('\n')
      const inspect = '\nimport json\nprint(json.dumps([' + variables(spec).join(',') + ']))'
      try {
        const [output, values] = run(source + inspect)
          .trim()
          .split('\n')
        if (output.length > 10) console.warn(id, output)
        return { values: JSON.parse(values), output }
      } catch (e) {
        throw new Error(id + '\n' + source + '\n' + e)
      }
    })
  }
} finally {
  run.destroy()
}
writeFileSync(new URL('../src/walkValues.json', import.meta.url), JSON.stringify(data, null, 2) + '\n')
console.log('Recorded', Object.keys(data).length, 'walkthroughs')
