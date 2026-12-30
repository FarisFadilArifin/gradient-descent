import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight, Braces, Download, Play, RotateCcw, Square, Terminal } from 'lucide-react'
import { usePythonRunner } from './PythonExample'
import { CodeDiagram } from './CodeDiagram'
import { SizedText } from './SizedText'
import { codeWalks, type Walk } from './codeWalks'
import './codeWalkthrough.css'

// All examples are straight-line programs. Stepping previews a line, while
// Run executes the exact text shown here with the chapter's Python worker.
function PythonLine({ text }: { text: string }) {
  const tokens = text.split(
    /(f?"[^"]*"|\b(?:from|import|in|for|if|else|and|not|True|False|sum|print|exp|round|set|sorted|max|min|split|abs|int|len|index)\b|(?:\b\d+\.?\d*|\.\d+)\b)/g,
  )
  return (
    <code>
      {tokens.map((token, i) => {
        if (i % 2 === 0) return token
        const type = token.includes('"')
          ? 'string'
          : /^[.\d]/.test(token)
            ? 'number'
            : /^(from|import|in|for|if|else|and|not|True|False)$/.test(token)
              ? 'keyword'
              : 'function'
        return (
          <span key={i} data-token={type}>
            {token}
          </span>
        )
      })}
    </code>
  )
}

export function CodeWalkthrough({ slug }: { slug: string }) {
  return <Walkthrough key={slug} walk={codeWalks[slug]} slug={slug} />
}

function Walkthrough({ walk, slug }: { walk: Walk; slug: string }) {
  const [selected, choose] = useState(walk.initial)
  const [guess, predict] = useState('')
  const [step, go] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  const variants = useMemo(() => walk.choices.map((_, i) => walk.trace(i)), [walk])
  const { scene, lines } = variants[selected]
  const last = lines.length - 1
  const source = lines.map(([code]) => code).join('\n')
  const { busy, result, run, cancel, clearResult } = usePythonRunner(source, () => go(last))
  const actual = result.output?.trim()
  const prediction = guess.trim().toLowerCase()
  const matches =
    actual !== undefined &&
    (prediction === actual.toLowerCase() || (prediction !== '' && Number(actual) === Number(prediction)))
  const stopped = result.error === 'Stopped.'
  const error = result.error?.startsWith('Run timed out')
    ? 'Run timed out. Try again.'
    : 'Retry or download .py'
  function navigate(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const next =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? last
          : e.key === 'ArrowUp'
            ? Math.max(i - 1, 0)
            : e.key === 'ArrowDown'
              ? Math.min(i + 1, last)
              : null
    if (next === null) return
    e.preventDefault()
    go(next)
    list.current?.querySelectorAll('button')[next].focus({ preventScroll: true })
  }
  return (
    <section id="code-walk" className="codeWalk" aria-labelledby="walk-title">
      <div className="cwKicker">
        <Braces size={17} /> Python walkthrough
      </div>
      <h2 id="walk-title">{walk.title}</h2>
      <div className="cwSettings">
        <span>{walk.input}</span>
        <div role="group" aria-label={walk.input}>
          {walk.choices.map((name, i) => (
            <button
              key={name}
              aria-pressed={selected === i}
              onClick={() => {
                if (selected !== i) {
                  if (busy) cancel()
                  else clearResult()
                  predict('')
                  choose(i)
                }
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="cwPrediction">
        <label>
          Predict the output
          <input
            type="text"
            value={guess}
            autoComplete="off"
            spellCheck={false}
            placeholder="Optional"
            disabled={busy}
            onChange={(e) => {
              predict(e.target.value)
              if (actual !== undefined) clearResult()
            }}
          />
        </label>
        <span role="status">
          <SizedText
            options={[
              'Run to check your prediction.',
              'Matched the Python output.',
              'Different result. Trace the lines.',
            ]}
            active={!prediction || actual === undefined ? 0 : matches ? 1 : 2}
          />
        </span>
      </div>
      <div className="cwBody">
        <div className="cwProgram">
          <div className="cwToolbar">
            <span>Pick a Python line</span>
            <a
              download={slug + '-walkthrough.py'}
              href={'data:text/plain;charset=utf-8,' + encodeURIComponent(source + '\n')}
              aria-label="Download walkthrough as Python"
              title="Download .py"
            >
              <Download size={16} />
            </a>
            <button className="cwRun" onClick={() => (busy ? cancel('Stopped.') : run())}>
              {busy ? <Square size={14} /> : <Play size={14} fill="currentColor" />}
              <SizedText options={['Run', 'Stop']} active={Number(busy)} />
            </button>
          </div>
          <div className="cwLines" role="group" aria-label="Python lines" ref={list}>
            {lines.map(([code], i) => (
              <button
                key={i}
                aria-label={'Line ' + (i + 1) + ', ' + code}
                aria-pressed={step === i}
                tabIndex={i === step ? 0 : -1}
                onKeyDown={(e) => navigate(e, i)}
                onClick={() => go(i)}
              >
                <span aria-hidden="true">{i + 1}</span>
                <PythonLine text={code} />
              </button>
            ))}
          </div>
          <div className="cwOutput" role="status" title={result.error}>
            <Terminal size={16} />
            {busy
              ? 'Running Python…'
              : result.error
                ? stopped
                  ? 'Stopped'
                  : error
                : result.output !== undefined
                  ? 'Output   ' + result.output.trim()
                  : 'Output   —'}
          </div>
        </div>
        <div className="cwScene">
          <CodeDiagram scene={scene} step={step} />
          <div className="cwValue">{lines[step][1]}</div>
        </div>
      </div>
      <div className="cwControls">
        <strong>
          Line {step + 1} <span>of {lines.length}</span>
        </strong>
        <button aria-label="Previous line" disabled={step === 0} onClick={() => go(step - 1)}>
          <ArrowLeft size={16} />
        </button>
        <button className="cwNext" onClick={() => go(step === last ? 0 : step + 1)}>
          <SizedText options={['Next line', 'Restart']} active={Number(step === last)} />
          {step === last ? <RotateCcw size={15} /> : <ArrowRight size={16} />}
        </button>
      </div>
      <div className="cwNote" aria-live="polite" aria-atomic="true">
        <span className="srOnly">
          Line {step + 1}. {lines[step][1]}.{' '}
        </span>
        <SizedText
          options={variants.flatMap((v) => v.lines.map((line) => line[2]))}
          active={selected * lines.length + step}
        />
      </div>
    </section>
  )
}
