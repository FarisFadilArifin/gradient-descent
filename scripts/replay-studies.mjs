import { writeFileSync } from 'node:fs'
import { loadPyodide } from 'pyodide'
import { createRunner } from '../public/run-example.js'
import { investigations, readRows } from '../src/investigations.ts'
import { modules } from '../src/path.ts'
import assert from 'node:assert/strict'

const ids = ['first-lab', ...modules.flatMap((m) => m.ids)].filter((s) => s !== 'transformers')
const run = createRunner(await loadPyodide())
const results = {}
try {
  for (const slug of ids) {
    const study = investigations[slug]
    assert.ok(study, slug)
    const rows = readRows(run(study.code))
    assert.ok(rows.length >= 3 && rows.length <= 12, slug)
    console.log(slug, rows.length, rows[0], rows.at(-1))
    results[slug] = rows
  }
} finally {
  run.destroy()
}
writeFileSync(new URL('../src/studyRuns.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
