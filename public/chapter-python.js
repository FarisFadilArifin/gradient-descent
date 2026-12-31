import { createRunner } from './run-example.js'
import { loadPyodide } from './python-runtime/pyodide.mjs'

const base = new URL('./python-runtime/', self.location.href).href
const ready = loadPyodide({ indexURL: base, packageBaseUrl: base }).then((py) => ({
  py,
  run: createRunner(py),
}))
let numpy
self.onmessage = async ({ data }) => {
  try {
    const { py, run } = await ready
    if (data.numpy) {
      numpy ??= py.loadPackage('numpy')
      await numpy
    }
    if (data.digits) {
      const response = await fetch('/digits/mnist-small.bin')
      if (!response.ok) throw Error('Could not load the digit examples. Please try again.')
      py.FS.writeFile('mnist-small.bin', new Uint8Array(await response.arrayBuffer()))
    }
    self.postMessage({ phase: 'running' })
    const output = run(typeof data === 'string' ? data : data.source, !!data.capture)
    const weights = data.capture ? new Float32Array(py.FS.readFile('learner.f32').buffer) : undefined
    self.postMessage({ output, weights })
  } catch (error) {
    numpy = undefined
    self.postMessage({ error: String(error.message).split('in chapter_run').pop().trim().slice(-2000) })
  }
}
