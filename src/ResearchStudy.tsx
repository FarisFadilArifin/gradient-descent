import { useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CodeXml,
  RotateCcw,
} from 'lucide-react'
import { useSaved } from './memory'
import { PythonEditor } from './PythonExample'
import { investigations, readRows, compareGuess, type Row } from './investigations'
import type { Investigation } from './investigation'
import runs from './studyRuns.json'
import { studyQuestion } from './studyQuestions'
import { StudyLayer } from './StudyLayer'
import './investigation.css'
import { RunContrast } from './RunContrast'

const measurements = runs as Record<string, number[][]>
const fmt = (num: number) => Number(num.toPrecision(7)).toString()
const tick = (num: number) => Number(num.toPrecision(3)).toString()
const signed = (num: number) => (num > 0 ? '+' : '') + fmt(num)
function axisTicks(min: number, max: number) {
  if (min === max) return [min + 1, min, min - 1]
  return [max, min < 0 && max > 0 ? 0 : (min + max) / 2, min]
}

function PredictChange({ spec, rows, slug }: { spec: Investigation; rows: Row[]; slug: string }) {
  const [choice, setChoice] = useState<number | null>(null)
  // Take the measurements a learner will actually see. Some controls
  // sweep through a turning point and end exactly where they started.
  const from = rows[0]
  const to = rows[Math.floor(rows.length / 2)]
  const column = 1
  const delta = to[column] - from[column]
  const correct = Math.sign(delta)
  return (
    <div className="ixPredict">
      <p>{studyQuestion(slug, from[0], to[0])}</p>
      <div role="group" aria-label="Predict the change">
        {['Falls', 'Stays the same', 'Rises'].map((label, i) => (
          <button key={label} aria-pressed={choice === i - 1} onClick={() => setChoice(i - 1)}>
            {label}
          </button>
        ))}
      </div>
      <div role="status">
        {choice !== null && (
          <p>
            <strong>{choice === correct ? 'Correct. ' : 'Check the two settings. '}</strong>
            {fmt(from[column])} → {fmt(to[column])} {spec.unit}.{' '}
            {delta === 0
              ? 'These two measurements agree. Check whether the rest do too.'
              : 'Look at the other set of bars. Does it move in the same direction?'}
          </p>
        )}
      </div>
    </div>
  )
}

function Comparison({
  spec,
  rows,
  original,
  edited,
}: {
  spec: Investigation
  rows: Row[]
  original: Row[]
  edited: boolean
}) {
  const [index, select] = useState(Math.floor(rows.length / 2))
  const [x, a, b] = rows[index]
  const ref = original.find((r) => r[0] === x)
  const all = rows.flatMap((r) => r.slice(1))
  const low = Math.min(0, ...all),
    high = Math.max(0, ...all)
  const ticks = axisTicks(low, high)
  const top = (v: number) => (100 * (ticks[0] - v)) / (ticks[0] - ticks[2])
  const labels = spec.series
  const differenceUnit = spec.unit.startsWith('%') ? 'percentage points' : spec.unit
  return (
    <div className="ixPlot">
      <div className="ixHeading">
        <b>{edited ? 'Your run' : 'Original run'}</b>
        <span>{spec.unit}</span>
      </div>
      <div className="ixNumbers" aria-live="polite">
        {[a, b].map((v, j) => (
          <div key={j}>
            <span>
              <i />
              {labels[j]}
            </span>
            <strong>{fmt(v)}</strong>
            {edited && ref && <small>{signed(v - ref[j + 1])} vs original</small>}
          </div>
        ))}
      </div>
      <div className="ixBars" style={{ '--count': rows.length } as CSSProperties}>
        {ticks.map((t, i) => (
          <div className="ixTick" key={i} style={{ top: top(t) + '%' }}>
            <span>{tick(t)}</span>
          </div>
        ))}
        <div className="ixSamples" role="group" aria-label="Select a measurement">
          {rows.map(([input, v, w], i) => (
            <button
              key={i}
              aria-label={
                spec.axis + ' ' + input + ', ' + labels[0] + ' ' + v + ', ' + labels[1] + ' ' + w
              }
              aria-pressed={index === i}
              onClick={() => select(i)}
              title={input + ' · ' + v + ' / ' + w}
            >
              {[v, w].map((value, j) => (
                <i
                  key={j}
                  style={{
                    height: Math.abs(top(0) - top(value)) + '%',
                    top: Math.min(top(0), top(value)) + '%',
                  }}
                />
              ))}
              {(rows.length <= 7 ||
                i === 0 ||
                i === rows.length - 1 ||
                i === Math.floor(rows.length / 2)) && <span>{fmt(input)}</span>}
            </button>
          ))}
        </div>
      </div>
      <div className="ixScrub">
        <button aria-label="Previous measurement" disabled={!index} onClick={() => select(index - 1)}>
          <ChevronLeft size={17} />
        </button>
        <label>
          {spec.axis} <strong>{x}</strong>
          <input
            type="range"
            min={0}
            max={rows.length - 1}
            value={index}
            aria-label={spec.axis}
            aria-valuetext={String(x)}
            onChange={(e) => select(e.target.valueAsNumber)}
            style={{ '--pos': (index * 100) / (rows.length - 1) + '%' } as CSSProperties}
          />
        </label>
        <button
          aria-label="Next measurement"
          disabled={index === rows.length - 1}
          onClick={() => select(index + 1)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="ixGap">
        <span>
          {labels[0]} {a === b ? 'matches' : a > b ? 'is higher than' : 'is lower than'} {labels[1]}
          {a !== b && (
            <>
              {' '}
              by {fmt(Math.abs(a - b))} {differenceUnit}
            </>
          )}
        </span>
        <b>
          {fmt(a)} − {b < 0 ? '(' + fmt(b) + ')' : fmt(b)} = {signed(a - b)}
        </b>
      </div>
      <details className="ixRows">
        <summary>
          All {rows.length} measurements <ChevronDown size={16} />
        </summary>
        <table>
          <thead>
            <tr>
              <th>{spec.axis}</th>
              <th>{labels[0]}</th>
              <th>{labels[1]}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} data-current={i === index}>
                {r.map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

function StudyRunner({ spec, slug }: { spec: Investigation; slug: string }) {
  const figure = useRef<HTMLElement>(null)
  const original = measurements[slug] as Row[]
  const [step, pick] = useState(0)
  const [edit, toggle] = useState(false)
  const [report, update] = useState<{ rows: Row[]; source: string } | null>(null)
  const [message, warn] = useState('')
  const parts = spec.code.split(/\n\s*\n/)
  const changed = report && report.source !== spec.code
  const rows = report?.rows ?? original
  function reset() {
    update(null)
    warn('')
  }
  function received(output: string, source: string) {
    try {
      const data = readRows(output)
      update({ rows: data, source })
      warn('')
    } catch (error) {
      warn((error as Error).message + ' The graph still shows the previous valid run.')
    }
  }
  return (
    <figure className="ixRunner" ref={figure}>
      <Comparison
        key={JSON.stringify(rows)}
        spec={spec}
        rows={rows}
        original={original}
        edited={!!changed}
      />
      <RunContrast
        key={'contrast-' + JSON.stringify(rows)}
        rows={rows}
        spec={spec}
        source={report?.source ?? spec.code}
        edited={!!changed}
        slug={slug}
      />
      <div className="ixMode">
        <div role="group" aria-label="Research workspace">
          <button aria-pressed={!edit} onClick={() => toggle(false)}>
            Walkthrough
          </button>
          <button aria-pressed={edit} onClick={() => toggle(true)}>
            <CodeXml size={16} /> Edit & run
          </button>
        </div>
        <span>Python</span>
      </div>
      <div hidden={edit}>
        <div className="ixParts" role="group" aria-label="Inspect the original script">
          {['Set up', 'Calculate', 'Compare'].map((s, i) => (
            <button key={s} aria-pressed={step === i} onClick={() => pick(i)}>
              <b>{i + 1}</b>
              {s}
            </button>
          ))}
        </div>
        <pre tabIndex={0} aria-label="Original Python step">
          {parts[step]}
        </pre>
        <div className="ixExplanation" aria-live="polite">
          <p>{spec.trace[step]}</p>
          <button onClick={() => (step < 2 ? pick(step + 1) : toggle(true))}>
            {step < 2 ? 'Next step' : 'Edit the script'} <ArrowRight size={15} />
          </button>
        </div>
      </div>
      <div hidden={!edit} className="ixEditor">
        <p>
          Change one assumption and run the full script. Print three numbers per row, with{' '}
          {spec.axis.toLowerCase()} first and the two results after it. Keep the input in increasing
          order.
        </p>
        <PythonEditor
          slug={slug + '-investigation'}
          code={spec.code}
          onOutput={received}
          onReset={reset}
        />
        {message && <p role="alert">{message}</p>}
        {report && !message && (
          <button
            className="ixRestore"
            onClick={() => figure.current?.scrollIntoView({ block: 'start' })}
          >
            See the updated chart <ArrowUpRight size={15} />
          </button>
        )}
      </div>
      {changed && (
        <button className="ixRestore" onClick={reset}>
          <RotateCcw size={15} /> Show original chart
        </button>
      )}
      <figcaption>
        {changed
          ? 'The chart shows your last valid run. The walkthrough and interpretation describe the original script.'
          : 'The chart uses the original Python output. Select any pair of bars to inspect it, or edit the script and run your own comparison.'}
      </figcaption>
    </figure>
  )
}

export default function ResearchStudy({ slug }: { slug: string }) {
  const spec = investigations[slug]
  return (
    <StudyLayer id="study" label="Research" title={spec.question}>
      <h2 id="research">What will we change?</h2>
      <p>{spec.bridge}</p>
      <details className="answerFold">
        <summary>
          How to set up the comparison <ChevronDown />
        </summary>
        <p>{spec.design}</p>
      </details>
      <PredictChange spec={spec} rows={measurements[slug] as Row[]} slug={slug} />
      <StudyRunner spec={spec} slug={slug} />
      <h2 id="evidence">What can we conclude?</h2>
      <p>{spec.finding}</p>
      <details className="answerFold">
        <summary>
          How would you challenge this result? <ChevronDown />
        </summary>
        <p>{spec.limit}</p>
      </details>
      {spec.source && (
        <a className="paperLink" href={spec.source[1]} target="_blank" rel="noreferrer">
          {spec.source[0]} <ArrowUpRight />
        </a>
      )}
      <h2 id="check">Extra practice</h2>
      <TransferCheck slug={slug} />
    </StudyLayer>
  )
}

function TransferCheck({ slug }: { slug: string }) {
  const spec = investigations[slug]
  const [first, record] = useSaved<'correct' | 'trap' | 'retry' | null>('study-first-' + slug, null)
  const [value, input] = useState('')
  const [grade, set] = useState<ReturnType<typeof compareGuess>>()
  const [revealed, reveal] = useState(false)
  return (
    <form
      className="ixTest"
      onSubmit={(event) => {
        event.preventDefault()
        const answer = Number(value)
        if (!value.trim() || !Number.isFinite(answer)) return
        const rounded =
          slug === 'trees'
            ? Number(answer.toFixed(3))
            : slug === 'linear-regression'
              ? Number(answer.toFixed(2))
              : answer
        const outcome = compareGuess(rounded, spec.answer, spec.trap)
        if (!first) record(outcome)
        set(outcome)
      }}
    >
      <p>{spec.challenge}</p>
      <div>
        <input
          aria-label="Your numerical answer"
          type="number"
          required
          step="any"
          placeholder="Your answer"
          value={value}
          onChange={(e) => {
            input(e.target.value)
            set(undefined)
            reveal(false)
          }}
        />
        <button type="submit">Check answer</button>
      </div>
      <div role="status">
        {grade && (
          <p>
            <strong>
              {grade === 'correct'
                ? 'Correct. '
                : grade === 'trap'
                  ? 'Check this step. '
                  : 'Try again. '}
            </strong>
            {grade === 'correct'
              ? spec.solution
              : grade === 'trap'
                ? spec.hint
                : 'Check the units and the requested quantity. Use full precision until the final step.'}
          </p>
        )}
      </div>
      {grade && grade !== 'correct' && (
        <details open={revealed} onToggle={(e) => reveal(e.currentTarget.open)}>
          <summary>
            See the calculation <ChevronDown size={16} />
          </summary>
          <p>{spec.solution}</p>
        </details>
      )}
      <small>
        {first
          ? 'First attempt · ' + (first === 'correct' ? 'Correct' : 'Needed practice')
          : 'Enter a number without units. Retry anytime. Your first try stays on this device and does not affect course progress.'}
      </small>
    </form>
  )
}
