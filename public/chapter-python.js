import { createRunner } from './run-example.js'
import { loadPyodide } from './python-runtime/pyodide.mjs'

const ready = loadPyodide({ indexURL: new URL('./python-runtime/', self.location.href).href }).then(
  createRunner,
)
self.onmessage = async ({ data }) => {
  try {
    const run = await ready
    self.postMessage({ phase: 'running' })
    self.postMessage({ output: run(data) })
  } catch (error) {
    self.postMessage({ error: String(error.message).split('in chapter_run').pop().trim().slice(-2000) })
  }
}
