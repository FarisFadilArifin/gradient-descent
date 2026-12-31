import { SizedText } from './SizedText'
import { useEffect, useRef, useState } from 'react'
import { Play, Square, Download, RotateCcw, ChevronDown } from 'lucide-react'

type Snippet = {
  code: string
  output: string
  interpretation: string
  exercise: string
  solution: string
}

export function PythonExample({ slug, lesson }: { slug: string; lesson: Snippet }) {
  return (
    <>
      <PythonEditor slug={slug} code={lesson.code} expected={lesson.output} />
      <p>{lesson.interpretation}</p>
      <div className="transferTask">
        <strong>Try a new case</strong>
        <p>{lesson.exercise}</p>
        <details>
          <summary>
            See the reasoning <ChevronDown />
          </summary>
          <p>{lesson.solution}</p>
        </details>
      </div>
    </>
  )
}

type EditorProps = {
  picture?: boolean
  slug: string
  code: string
  expected?: string
  onOutput?: (output: string, source: string) => void
  onReset?: () => void
}

export function usePythonRunner(
  source: string,
  onOutput?: EditorProps['onOutput'],
  numpy = false,
  capture?: (weights: Float32Array) => void,
) {
  const [result, setResult] = useState<{ output?: string; error?: string }>({})
  const [busy, setBusy] = useState(false)
  const worker = useRef<Worker | null>(null)
  const timer = useRef(0)
  function stop() {
    window.clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
  }
  useEffect(() => stop, [])
  function cancel(message?: string) {
    stop()
    setBusy(false)
    setResult(message ? { error: message } : {})
  }
  function run() {
    setBusy(true)
    setResult({})
    try {
      const thread = (worker.current ??= new Worker('/chapter-python.js', { type: 'module' }))
      // The first run also downloads the interpreter. Give it a separate deadline
      // so a slow connection never consumes the time allowed for the example.
      timer.current = window.setTimeout(
        () => cancel('Python took too long to load. Check your connection and try again.'),
        120000,
      )
      thread.onerror = () =>
        cancel('Couldn’t start Python. Retry or download the example to run locally.')
      thread.onmessage = ({ data }) => {
        window.clearTimeout(timer.current)
        if (data.phase === 'running') {
          timer.current = window.setTimeout(
            () => cancel('Run timed out. Check your loops and try again.'),
            numpy && source.includes('mnist-small.bin') ? 120000 : 30000,
          )
          return
        }
        setResult(data)
        if (typeof data.output === 'string') {
          if (data.weights) capture?.(data.weights)
          onOutput?.(data.output, source)
        }
        setBusy(false)
      }
      thread.postMessage(
        numpy
          ? { source, numpy: true, digits: source.includes('mnist-small.bin'), capture: !!capture }
          : source,
      )
    } catch {
      cancel('Python is unavailable. Download this example to run it locally.')
    }
  }
  return { run, cancel, busy, result, clearResult: () => setResult({}) }
}

export function PythonEditor({ slug, code, expected, onOutput, onReset, picture }: EditorProps) {
  const [source, edit] = useState(code)
  const { run, cancel, busy, result, clearResult } = usePythonRunner(source, onOutput)
  return (
    <>
      <div className="codeStudy">
        <div className="codeStudyBar">
          <b>Python</b>
          <a
            download={slug + '.py'}
            href={'data:text/plain;charset=utf-8,' + encodeURIComponent(source + '\n')}
          >
            <Download />
            Save .py
          </a>
          <button
            onClick={() => {
              cancel()
              edit(code)
              onReset?.()
            }}
          >
            <RotateCcw />
            Reset
          </button>
          <button className="runCode" onClick={() => (busy ? cancel('Stopped.') : run())}>
            {busy ? <Square /> : <Play />}
            <SizedText options={['Run', 'Stop']} active={Number(busy)} />
          </button>
        </div>
        <textarea
          aria-label={
            picture
              ? 'Edit the illustrated example'
              : onOutput
                ? 'Edit research code'
                : 'Editable Python example'
          }
          value={source}
          readOnly={busy}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          rows={Math.min(22, source.split('\n').length + 1)}
          wrap="soft"
          onChange={(e) => {
            edit(e.target.value)
            clearResult()
          }}
        />
        <div role="status" className="codeResult">
          {busy ? (
            'Running in this browser. The first run loads Python…'
          ) : result.error ? (
            <pre className="err">{result.error}</pre>
          ) : result.output !== undefined ? (
            <>
              <b>Output</b>
              <pre>{result.output || 'No output. Use print() to show a value.'}</pre>
            </>
          ) : (
            'Edit the example or run it as written. Python loads on first use.'
          )}
        </div>
        {expected && (
          <details>
            <summary>
              Expected output for the original code <ChevronDown />
            </summary>
            <pre>{expected}</pre>
          </details>
        )}
      </div>
    </>
  )
}
