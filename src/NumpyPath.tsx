import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Download,
  Lightbulb,
  Play,
  Square,
  RotateCcw,
} from 'lucide-react'
import { recall, remember, useSaved } from './memory'
import { numpyLink, numpyTopics, numpyStages, numpyStage, numpyTitle } from './numpyPathInfo'
import { NumpyFigure } from './NumpyFigures'
import { DigitDataFigure } from './DigitDataFigures'
import { DigitMathFigure } from './DigitMathFigures'
import { DigitProjectFigure } from './DigitProjectFigures'
import { digitArchive } from './DigitAssets'
import { DigitPad, saveModel, encodeData } from './DigitPad'
import {
  digitCheckpoint,
  projectGuide,
  rebuildCheckpoint,
  rebuildStarter,
  rebuildTask,
} from './digitChecks'
import {
  projectCheckpoint,
  numpyLessons,
  numpyPass,
  checkedProgram,
  numpyNotebook,
  withDigitData,
} from './numpyLessons'
import { usePythonRunner } from './PythonExample'
import './numpyPath.css'

const num = (n: number) => String(n + 1).padStart(2, '0')
function DownloadCode({ id, source }: { id?: string; source?: string }) {
  const [status, set] = useState('')
  async function save() {
    set('Preparing…')
    try {
      const encoded =
        !source || source.includes('mnist-small.bin')
          ? encodeData(new Uint8Array(await digitArchive()))
          : ''
      const url = URL.createObjectURL(
        new Blob([id ? withDigitData(source ?? '', encoded) + '\n' : numpyNotebook(encoded)], {
          type: 'application/octet-stream',
        }),
      )
      const a = document.createElement('a')
      a.download = id ? id + '.py' : 'numpy-from-scratch.ipynb'
      a.href = url
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 30000)
      set('')
    } catch {
      set('Retry download')
    }
  }
  return (
    <button className="npDownload" disabled={status === 'Preparing…'} onClick={save}>
      <Download size={id ? 14 : 16} />
      {status || (id ? 'Save .py' : 'Download notebook')}
    </button>
  )
}
function Credit() {
  return (
    <p className="npCredit">
      Images from{' '}
      <a href="/digits/README.md" target="_blank" rel="noreferrer">
        MNIST
      </a>{' '}
      by Yann LeCun and Corinna Cortes. We selected 5,000 training and 1,000 test images and repacked
      them under{' '}
      <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">
        CC BY-SA 3.0
      </a>
      .
    </p>
  )
}
function ProjectsPreview() {
  const [digits, pick] = useState(true)
  return (
    <div className="padPreview">
      <div role="group" aria-label="Preview a project" className="padTabs">
        <button aria-pressed={!digits} onClick={() => pick(false)}>
          Switches
        </button>
        <button aria-pressed={digits} onClick={() => pick(true)}>
          Digit recognizer
        </button>
      </div>
      {digits ? <DigitPad compact /> : <Lamp />}
    </div>
  )
}
function LessonFigure({ index }: { index: number }) {
  const [failed, fail] = useState(false)
  useEffect(() => {
    const error = () => fail(true)
    window.addEventListener('digit-load-error', error)
    return () => window.removeEventListener('digit-load-error', error)
  }, [])
  if (failed)
    return (
      <p role="alert">
        The images couldn’t load. <button onClick={() => fail(false)}>Retry</button>
      </p>
    )
  if (index < 18) return <NumpyFigure index={index} />
  if (index < 23) return <DigitDataFigure index={index - 18} />
  if (index < 29) return <DigitMathFigure index={index - 23} />
  return <DigitProjectFigure index={index - 29} />
}

function Lamp() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(0)
  const signals = [Math.max(a - b, 0), Math.max(b - a, 0)]
  const on = a !== b
  return (
    <figure className="npLamp">
      <div className="npDrawing">
        <svg viewBox="0 0 330 158" aria-hidden>
          {[a, b].map((v, i) =>
            signals.map((s, j) => (
              <path
                key={i + ':' + j}
                className={v && s ? 'lit' : ''}
                d={
                  'M36 ' +
                  (41 + 76 * i) +
                  ' C98 ' +
                  (41 + 76 * i) +
                  ' 98 ' +
                  (41 + 76 * j) +
                  ' 158 ' +
                  (41 + 76 * j)
                }
              />
            )),
          )}
          {signals.map((s, j) => (
            <g key={j}>
              <path
                className={s ? 'lit' : ''}
                d={'M158 ' + (41 + 76 * j) + ' C225 ' + (41 + 76 * j) + ' 224 79 290 79'}
              />
              <circle className={s ? 'lit' : ''} cx={158} cy={41 + 76 * j} r={20} />
              <text x={158} y={46 + 76 * j} textAnchor="middle">
                {s}
              </text>
            </g>
          ))}
        </svg>
        <button aria-label="Switch A" aria-pressed={!!a} onClick={() => setA(1 - a)}>
          {a}
        </button>
        <button aria-label="Switch B" aria-pressed={!!b} onClick={() => setB(1 - b)}>
          {b}
        </button>
        <span className={on ? 'lit' : ''} role="status" aria-label={on ? 'Lamp on' : 'Lamp off'}>
          <Lightbulb aria-hidden size={30} />
        </span>
      </div>
      <figcaption>
        Try the switches. 0 means off and 1 means on. The goal is to light the lamp when exactly one
        switch is on.
      </figcaption>
    </figure>
  )
}

function feedback(message: string, source: string) {
  const detail = message.includes('AssertionError: ')
    ? message.split('AssertionError: ').pop()!
    : message.replace(/^.*?File "chapter.py", /s, '')
  if (message.includes('AssertionError: ')) return detail
  const lines = source.split('\n')
  const where = [...message.matchAll(/File "chapter.py", line (\d+)/g)]
    .map((m) => Number(m[1]))
    .filter((n) => n <= lines.length)
    .at(-1)
  const prefix = where ? 'Line ' + where + ' · ' : ''
  if (/IndentationError|TabError/.test(detail))
    return (
      prefix +
      'Check the spaces at the start of this line. Use four spaces inside a function and four more inside its loop.'
    )
  if (detail.includes('SyntaxError'))
    return (
      prefix +
      'Check for missing parentheses, a missing colon after def or for, or a symbol copied from math. Type *, / and - for multiply, divide and subtract.\n' +
      detail.split('\n').at(-1)
    )
  if (detail.includes('NameError'))
    return (
      prefix +
      detail.split('\n').at(-1) +
      '\nCheck spelling and capital letters. Give the name a value before using it.'
    )
  if (/broadcast|matmul|shapes .* aligned/.test(detail))
    return (
      prefix +
      'Check the shapes with .shape. For A @ B, the columns of A must match the rows of B.\n' +
      detail.split('\n').at(-1)
    )
  if (/NoneType/.test(detail))
    return (
      prefix +
      'A function gave back no value. Check that its return line is inside the function and runs after any loops.\n' +
      detail.split('\n').at(-1)
    )
  if (/IndexError/.test(detail))
    return (
      prefix +
      'Check the position you requested. Counting starts at 0, so a row with 10 values ends at position 9.\n' +
      detail.split('\n').at(-1)
    )
  if (/unpack|zip\(\) argument/.test(detail))
    return (
      prefix +
      'Check how many values you return and their order. For example, Z, H, P needs three values.\n' +
      detail.split('\n').at(-1)
    )
  return detail
}

function ProjectHelp({ focus }: { focus: number }) {
  const [index, select] = useState(focus)
  const part = projectGuide[index]
  return (
    <details className="npHelp">
      <summary>Need a hint?</summary>
      <select aria-label="Project step" value={index} onChange={(e) => select(Number(e.target.value))}>
        {projectGuide.map((step, n) => (
          <option key={step.name} value={n}>
            {n + 1}. {step.name}
          </option>
        ))}
      </select>
      <p>{part.hint}</p>
      <a href={numpyLink(part.lesson - 1)}>
        Review lesson {part.lesson} · {numpyTopics[part.lesson - 1][1]}
      </a>
      <details key={part.name}>
        <summary>Compare just this step</summary>
        <pre>{part.code}</pre>
      </details>
    </details>
  )
}
function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text.split('\n\n').map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </>
  )
}

function Exercise({ i, complete, done }: { i: number; complete: () => void; done: boolean }) {
  const [id, title] = numpyTopics[i]
  const lesson = numpyLessons[i]
  const final = id === 'recognizer'
  const [guided, editGuided] = useSaved('np-draft-' + id, lesson.starter)
  const [independent, setIndependent] = useState<boolean>(
    () => final && done && recall('np-rebuild', false),
  )
  const [draft, setDraft] = useState(() => (final ? recall('np-draft-rebuild', rebuildStarter) : ''))
  const source = independent ? draft : guided
  const starter = independent ? rebuildStarter : lesson.starter
  const heading = useRef<HTMLHeadingElement>(null)
  const editor = useRef<HTMLTextAreaElement>(null)
  const [missing, warn] = useState(false)
  const [backup, undo] = useState<string>()
  const checkpoint =
    id === 'project'
      ? projectCheckpoint(source)
      : independent
        ? rebuildCheckpoint(source)
        : final
          ? digitCheckpoint(source)
          : undefined
  const [trained, setModel] = useState<Float32Array>()
  const pad = useRef<HTMLDivElement>(null)
  const { run, busy, result, cancel, clearResult } = usePythonRunner(
    checkpoint?.program ?? checkedProgram(lesson, source),
    (out) => {
      if (out.trimEnd().endsWith(numpyPass)) complete()
    },
    i >= 4,
    final && !checkpoint
      ? (weights) => {
          saveModel(weights)
          setModel(weights)
        }
      : undefined,
  )
  const passed = result.output?.trimEnd().endsWith(numpyPass)
  const output = passed ? result.output?.trimEnd().slice(0, -numpyPass.length).trimEnd() : result.output
  const error = result.error ? feedback(result.error, source) : undefined
  const blanks = source.split('...').length - 1
  function change(value: string) {
    clearResult()
    warn(false)
    if (independent) {
      setDraft(value)
      remember('np-draft-rebuild', value)
    } else editGuided(value)
  }
  function switchDraft() {
    clearResult()
    warn(false)
    undo(undefined)
    remember('np-rebuild', !independent)
    setIndependent(!independent)
    requestAnimationFrame(() => {
      if (editor.current) editor.current.scrollTop = 0
      heading.current?.scrollIntoView({ block: 'start' })
    })
  }
  function locate(focus = true) {
    const box = editor.current,
      index = source.indexOf('...')
    if (box && index >= 0) {
      if (focus) {
        box.focus({ preventScroll: true })
        box.setSelectionRange(index, index + 3)
      }
      const measure = box.cloneNode(false) as HTMLTextAreaElement
      measure.value = source.slice(0, index + 3)
      measure.style.cssText =
        'height:0;min-height:0;visibility:hidden;position:absolute;width:' + box.offsetWidth + 'px'
      box.after(measure)
      box.scrollTop = measure.scrollHeight - box.clientHeight / 2
      measure.remove()
      if (focus) box.scrollIntoView({ block: 'center' })
    }
  }
  // Keep long, prewritten setup code available above the exercise.
  // Only position the view on entry, never while the learner is typing.
  useEffect(() => {
    if (
      editor.current &&
      !independent &&
      source.includes('...') &&
      editor.current.scrollHeight > editor.current.clientHeight
    )
      locate(false)
  }, [independent])
  function execute() {
    if (busy) cancel()
    else if (blanks && !checkpoint) {
      warn(true)
      locate()
    } else run()
  }
  const next = numpyTopics[i + 1]
  return (
    <article className="npArticle">
      <div className="npEyebrow">
        Lesson {num(i)} / {numpyTopics.length} · {numpyStages[numpyStage(i)].title}
      </div>
      <h1>{title}</h1>
      <Paragraphs text={lesson.idea} />
      <pre className="npExample">{lesson.example}</pre>
      <Paragraphs text={lesson.explain} />
      {final ? (
        <div ref={pad} style={{ scrollMarginTop: 90 }}>
          <DigitPad learned={trained} />
        </div>
      ) : (
        <LessonFigure index={i} />
      )}
      {lesson.deeper && (
        <details className="npHelp">
          <summary>Why does the slope equal P − Y?</summary>
          <Paragraphs text={lesson.deeper} />
        </details>
      )}
      <h2 ref={heading}>
        {independent ? 'Rebuild from memory' : i === 17 || final ? 'Build the model' : 'Your turn'}
      </h2>
      <Paragraphs text={independent ? rebuildTask : lesson.task} />
      {independent && (
        <details className="npBrief">
          <summary>Function names and inputs</summary>
          <p className="npTip">
            Use seed 42 for shuffling. Return W, b, V, c from initialize and train, Z, H, P from forward
            and dW, db, dV, dc from backward. Aim for at least 70% correct.
          </p>
          <ol>
            {projectGuide.map((step) => (
              <li key={step.name}>
                <code>{step.signature}</code>
              </li>
            ))}
          </ol>
        </details>
      )}
      {(i === 17 || (final && !independent)) && (
        <p className="npTip">
          Work from the top. Run a check after each function, even while the other blanks are empty.
          Enter keeps the spaces at the start of a line. Use Backspace to move back out of a loop.
        </p>
      )}
      {final && done && (!passed || independent) && (
        <button disabled={busy} className="npTry" onClick={switchDraft}>
          {independent ? 'Return to guided draft' : 'Rebuild from memory in a separate draft'}{' '}
          <ArrowRight size={16} />
        </button>
      )}
      <div className="npCode">
        <div>
          <span>{i < 4 ? 'Python' : 'Python · NumPy'}</span>
          {source.includes('...') && (
            <button onClick={() => locate()}>{blanks > 1 ? 'Find next blank' : 'Find blank'}</button>
          )}
          <button
            disabled={busy || (source === starter && backup === undefined)}
            onClick={() => {
              if (backup !== undefined) {
                change(backup)
                undo(undefined)
              } else {
                undo(source)
                change(starter)
              }
            }}
          >
            <RotateCcw size={14} />
            {backup !== undefined ? 'Undo' : 'Reset'}
          </button>
          <DownloadCode id={independent ? 'recognizer-rebuild' : id} source={source} />
        </div>
        <textarea
          ref={editor}
          rows={independent ? 20 : Math.min(20, Math.max(3, lesson.starter.split('\n').length))}
          wrap="soft"
          autoCapitalize="off"
          aria-label="Python exercise"
          readOnly={busy}
          spellCheck={false}
          value={source}
          onChange={(e) => {
            undo(undefined)
            change(e.target.value)
          }}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault()
              execute()
            } else if (e.key === 'Enter' && !busy && !e.nativeEvent.isComposing) {
              const box = e.currentTarget
              const line = source.slice(0, box.selectionStart).split('\n').at(-1)!
              const indent = line.match(/^ */)![0] + (line.trimEnd().endsWith(':') ? '    ' : '')
              if (indent) {
                e.preventDefault()
                box.setRangeText('\n' + indent, box.selectionStart, box.selectionEnd, 'end')
                undo(undefined)
                change(box.value)
              }
            }
          }}
        />
      </div>
      <div className="npTools">
        <button className="npPrimary" onClick={execute}>
          {busy ? <Square size={15} /> : <Play size={15} />} {busy ? 'Stop' : 'Run & check'}
        </button>
        <span>
          {busy
            ? final && !checkpoint
              ? 'Training and checking your model…'
              : 'Running Python…'
            : missing
              ? 'Replace the selected dots with your code.'
              : checkpoint && !result.output && !error
                ? 'Ready to check ' + checkpoint.name + '.'
                : blanks > 0 && !error
                  ? blanks === 1
                    ? 'Replace the three dots with your code.'
                    : blanks + ' blanks left. Replace each ... with code.'
                  : !passed && !error
                    ? 'Your code saves in this browser.'
                    : ''}
        </span>
      </div>
      <div role="status">
        {error && (
          <div className="npError">
            <strong>Try again</strong>
            <pre>{error}</pre>
          </div>
        )}
        {output && <pre className="npResult">{output}</pre>}
        {checkpoint && result.output && blanks > 0 && (
          <button className="npContinue" onClick={() => locate()}>
            Go to the next blank <ArrowRight size={16} />
          </button>
        )}
        {passed && (
          <div className="npSuccess">
            <strong>
              <Check size={18} />{' '}
              {independent
                ? 'Independent build complete'
                : i === 17 || final
                  ? 'Project complete'
                  : 'Correct'}
            </strong>
            <p>{lesson.takeaway}</p>
            {final && trained && (
              <button className="npTry" onClick={() => pad.current?.scrollIntoView({ block: 'start' })}>
                Draw with your model <ArrowRight size={16} />
              </button>
            )}
            {final && !independent && (
              <p className="npTip">
                Ready to try without the starter functions? Your guided work stays saved.
                <br />
                <button className="npTry" onClick={switchDraft}>
                  Rebuild from memory <ArrowRight size={16} />
                </button>
              </p>
            )}
          </div>
        )}
      </div>
      {!passed && final && !independent && (
        <ProjectHelp
          key={blanks + '-' + !!error}
          focus={Math.min(7, Math.max(0, 8 - blanks - (error ? 1 : 0)))}
        />
      )}
      {!passed && !final && (
        <details className="npHelp">
          <summary>Need a hint?</summary>
          <p>{lesson.hint}</p>
          <details>
            <summary>Compare with a solution</summary>
            <pre>{lesson.solution}</pre>
          </details>
        </details>
      )}
      {i >= 18 && <Credit />}
      <nav className="npLinks" aria-label="Lesson navigation">
        <a href={numpyLink(i - 1)}>
          <ArrowLeft size={16} />
          {i ? 'Previous' : 'Overview'}
        </a>
        <a className={passed ? 'npPrimary' : ''} href={numpyLink(i + 1)}>
          {next ? (passed ? 'Next · ' : 'Skip to ') + next[1] : 'Path overview'}
          <ArrowRight size={16} />
        </a>
      </nav>
    </article>
  )
}
export default function NumpyPath({ step }: { step?: string }) {
  const i = numpyTopics.findIndex(([id]) => id === step)
  const [done, setDone] = useState(() => numpyTopics.map(([id]) => recall('np-passed-' + id, false)))
  const count = done.filter(Boolean).length
  const next = done.indexOf(false)
  const sidebar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const rail = sidebar.current
    const current = rail?.querySelector<HTMLElement>('a[aria-current]')
    if (rail && current) {
      const offset = current.getBoundingClientRect().top - rail.getBoundingClientRect().top
      const available = Math.min(
        rail.clientHeight,
        window.innerHeight - rail.getBoundingClientRect().top,
      )
      if (offset < 38 || offset + current.offsetHeight > available - 20)
        rail.scrollTop += offset - available / 2
    }
  }, [i])
  const progress = (
    <div className="npProgress">
      <progress aria-label="NumPy lessons complete" value={count} max={numpyTopics.length} />
      <span>
        {count} of {numpyTopics.length} complete
      </span>
    </div>
  )
  const outline = (
    <nav className="npOutline" aria-label="NumPy lessons">
      {numpyStages.map(({ title, first }, s) => (
        <section key={title}>
          <h2>
            <span>{num(s)}</span>
            {title}
          </h2>
          <div>
            {numpyTopics.map(([id, name], n) =>
              numpyStage(n) === s ? (
                <a key={id} href={numpyLink(n)} aria-current={n === i ? 'step' : undefined}>
                  <span>{done[n] ? <Check size={16} aria-label="Completed" /> : num(n)}</span>
                  {name}
                  <ChevronRight size={16} />
                </a>
              ) : null,
            )}
          </div>
        </section>
      ))}
    </nav>
  )
  return (
    <div className={'npPath ' + (i < 0 ? 'npHome' : 'npReader')}>
      <div className="npTop">
        <a href={i < 0 ? '#home' : numpyLink(-1)}>
          <ArrowLeft size={16} />
          {i < 0 ? 'Home' : 'All lessons'}
        </a>
        {i < 0 ? <DownloadCode /> : progress}
      </div>
      {i < 0 ? (
        <>
          <div className="npHero">
            <div>
              <div className="npEyebrow">Beginner path · {numpyTopics.length} lessons</div>
              <h1>{numpyTitle}</h1>
              <p>
                Start with addition. Train a network to light a lamp, then build one that reads your
                handwriting. Run Python in your browser, with no setup or prior coding experience needed.
              </p>
              <a className="npPrimary" href={numpyLink(next < 0 ? numpyTopics.length - 1 : next)}>
                {next < 0
                  ? 'Review your project'
                  : count
                    ? 'Continue · ' + numpyTopics[next][1]
                    : 'Start lesson 1'}
                <ArrowRight size={17} />
              </a>
              {progress}
            </div>
            <ProjectsPreview />
          </div>
          {outline}
          <Credit />
        </>
      ) : (
        <div className="npGrid">
          <div className="npSide" ref={sidebar}>
            {outline}
          </div>
          <Exercise
            key={i}
            i={i}
            done={done[i]}
            complete={() => {
              remember('np-passed-' + numpyTopics[i][0], true)
              setDone((old) => old.map((v, n) => n === i || v))
            }}
          />
        </div>
      )}
    </div>
  )
}
