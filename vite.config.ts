import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'

// Keep the interpreter out of the application bundle and fetch it only on Run.
function localPython(): Plugin {
  const types: Record<string, string> = {
    'pyodide.mjs': 'text/javascript',
    'pyodide.asm.mjs': 'text/javascript',
    'pyodide.asm.wasm': 'application/wasm',
    'pyodide-lock.json': 'application/json',
    'python_stdlib.zip': 'application/zip',
  }
  const read = (file: string) => readFileSync(new URL('./node_modules/pyodide/' + file, import.meta.url))
  return {
    name: 'local-python',
    configureServer(server) {
      server.middlewares.use('/python-runtime', (req, res, next) => {
        const file = req.url?.split('?')[0].slice(1)
        if (!file || !Object.hasOwn(types, file)) return next()
        res.setHeader('Content-Type', types[file])
        res.end(read(file))
      })
    },
    generateBundle() {
      for (const file of Object.keys(types))
        this.emitFile({ type: 'asset', fileName: 'python-runtime/' + file, source: read(file) })
    },
  }
}
export default defineConfig({
  plugins: [react(), localPython()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // Keep shared dependencies like React and the canvas tools independent.
          // Otherwise the home page also downloads every chapter walkthrough.
          includeDependenciesRecursively: false,
          groups: [
            { name: 'icons', test: /\/node_modules\/lucide-react\// },
            // The directory uses research titles on first load. Keep it independent
            // of the much larger collection of regular chapter animations.
            {
              name: 'research-lessons',
              test: /\/src\/research(?:Lessons|Methods|Networks|Practice|VisionSearch|Basics|Data)\.ts$/,
              priority: 10,
            },
            { name: 'chapter-walks', test: /\/src\/(?:chapterWalks|walk[A-Z]\w*)\.ts$/ },
            { name: 'chapter-principles', test: /\/src\/principles(?:Basics|Deep|Applied)\.ts$/ },
            { name: 'model-lessons', test: /\/src\/architecture(?:Vision|Sequence|Spec|Other|s)\.ts$/ },
            { name: 'course-map', test: /\/src\/(?:course|deep|tracks|path)\.ts$/ },
          ],
        },
      },
    },
  },
})
