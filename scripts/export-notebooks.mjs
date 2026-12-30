import { mkdirSync, writeFileSync } from 'node:fs'
import { notebook } from '../src/notebooks.ts'
import { modules } from '../src/path.ts'
import { training, trainingNotebook } from '../src/training.ts'
const dir = new URL('../materials/', import.meta.url)
mkdirSync(dir, { recursive: true })
modules.forEach((m, i) => {
  const path = new URL(m.ids[0] + '.ipynb', dir)
  try {
    writeFileSync(path, notebook(i), { flag: 'wx' })
    console.log('Created', m.title)
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    console.log('Kept existing notebook', m.title)
  }
})
const workshop = new URL('pytorch/', dir)
mkdirSync(workshop, { recursive: true })
for (const slug of Object.keys(training)) {
  const path = new URL(slug + '-pytorch.ipynb', workshop)
  try {
    writeFileSync(path, trainingNotebook(slug), { flag: 'wx' })
    console.log('Created PyTorch notebook', slug)
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    console.log('Kept existing PyTorch notebook', slug)
  }
}
