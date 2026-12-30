import { useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import type { Guide, Question, Stage } from './guideSpec'
import { SpatialStage } from './SpatialStage'
import { worldScene } from './world'
import { keepDiagramPosition, useReducedMotion } from './motion'
import { reveal } from './StudyShortcuts'
import './gruGuide.css'
import { useSaved } from './memory'

type Navigation = { step: number; go: (index: number) => void }
export function GuideTabs({ step, go, labels }: { labels: string[] } & Navigation) {
  return (
    <div
      className="guideTabs"
      role="group"
      aria-label="Walkthrough"
      onClickCapture={keepDiagramPosition}
    >
      {labels.map((label, i) => (
        <button key={i} aria-label={label} aria-pressed={step === i} onClick={() => go(i)}>
          <span aria-hidden="true">{i + 1}</span>
          <b>{label}</b>
        </button>
      ))}
    </div>
  )
}
export function GuideNav({ step, go, next, reset }: Navigation & { next?: string; reset?: () => void }) {
  return (
    <div className="guideNav">
      {(step > 0 || reset) && (
        <button
          onClickCapture={keepDiagramPosition}
          onClick={() => {
            if (step) go(step - 1)
            else reset?.()
          }}
        >
          {step ? (
            <>
              <ArrowLeft size={16} />
              Back
            </>
          ) : (
            <>
              <RotateCcw size={15} />
              Reset
            </>
          )}
        </button>
      )}
      <button
        onClickCapture={next ? keepDiagramPosition : undefined}
        onClick={(e) => {
          if (!next) return reveal('recall', e.currentTarget.closest('article'))
          go(step + 1)
        }}
      >
        {next ?? 'Test your memory'}
        <ArrowRight size={16} />
      </button>
    </div>
  )
}

export const sceneHeight = (step: Stage) => step.height ?? (step.render ? 458 : 440)

export function GuideScene({
  guide,
  index,
  values,
  blocked,
}: {
  guide: Guide
  index: number
  values?: number[]
  blocked: boolean
}) {
  const reduced = useReducedMotion()
  const step = guide.steps[index]
  const inputs = values ?? guide.steps.map((s) => s.control?.[4] ?? 0)
  const x = inputs[index]
  const note = typeof step.note === 'string' ? step.note : step.note(x, inputs)
  const [yaw, pitch] = step.view ?? [0.24, 0.38]
  return (
    <SpatialStage
      key={index}
      height={sceneHeight(step)}
      sequence={!!step.render}
      active={!blocked && !reduced}
      compactScene
      label={step.title + ' ' + note}
      draw={(v) =>
        step.render
          ? step.render(v, x, inputs)
          : worldScene(v, (g) => step.draw(g, x, inputs), yaw, pitch)
      }
    >
      {note}
    </SpatialStage>
  )
}
export function ModelGuide({
  guide,
  blocked,
  route,
}: {
  guide: Guide
  blocked: boolean
  route: string
}) {
  const [stored, go] = useSaved('step-' + route, 0)
  const step = Number.isInteger(stored) && guide.steps[stored] ? stored : 0
  const [values, setValues] = useSaved<Record<number, number>>('inputs-' + route, {})
  const inputs = guide.steps.map(({ control }, i) => {
    if (!control) return 0
    const value = values[i]
    return Number.isFinite(value) && value >= control[1] && value <= control[2] ? value : control[4]
  })
  const tallest = Math.max(...guide.steps.map(sceneHeight))
  return (
    <div className="modelViewer">
      <GuideTabs labels={guide.steps.map((s) => s.tab)} step={step} go={go} />
      <div className="guideQuestion" aria-live="polite">
        {guide.steps.map(({ title }, i) => (
          <span key={i} aria-hidden={i !== step}>
            {title}
          </span>
        ))}
      </div>
      <div className="guideFrame" style={{ '--scene-ratio': tallest / 900 } as CSSProperties}>
        <GuideScene guide={guide} index={step} values={inputs} blocked={blocked} />
      </div>
      <div className="guideDetail">
        <div className="guideNotes">
          {guide.steps.map(({ note, control }, i) => {
            const x = inputs[i]
            return (
              <div key={i} className="guideNote" inert={i !== step}>
                {control && (
                  <label>
                    {control[0]}
                    <b>{x}</b>
                    <input
                      type="range"
                      min={control[1]}
                      max={control[2]}
                      step={control[3]}
                      value={x}
                      aria-label={control[0]}
                      style={
                        {
                          '--pos': (100 * (x - control[1])) / (control[2] - control[1]) + '%',
                        } as CSSProperties
                      }
                      onChange={(e) => setValues({ ...values, [i]: e.currentTarget.valueAsNumber })}
                    />
                  </label>
                )}
                <p role="status">{typeof note === 'function' ? note(x, inputs) : note}</p>
              </div>
            )
          })}
        </div>
        <GuideNav
          step={step}
          go={go}
          next={step + 1 < guide.steps.length ? 'Next · ' + guide.steps[step + 1].tab : undefined}
          reset={Object.keys(values).length ? () => setValues({}) : undefined}
        />
      </div>
    </div>
  )
}

export function Recall({
  questions,
  practice = false,
}: {
  questions: Question[]
  practice?: boolean | 'trace' | 'progress'
}) {
  const [i, next] = useState(0)
  const [choice, pick] = useState('')
  const [round, repeat] = useState(0)
  const [prompt, answer, other, why] = questions[i]
  const right = choice === answer
  const last = i === questions.length - 1
  return (
    <section className="gruRecall" id="recall">
      <div className="recallHeading">
        <h2>Try it from memory</h2>
        <span>
          {i + 1} / {questions.length}
        </span>
      </div>
      <p aria-live="polite">{prompt}</p>
      <div className="gruButtons">
        {((i + prompt.length + round) % 2 ? [other, answer] : [answer, other]).map((a) => (
          <button
            key={a}
            onClick={() => pick(a)}
            aria-pressed={choice === a}
            data-wrong={choice === a && !right}
          >
            {a}
          </button>
        ))}
      </div>
      {choice && (
        <p role="status">
          <b>{right ? 'Correct. ' : 'Try again. '}</b>
          {why}
        </p>
      )}
      {practice && right && last && (
        <button
          className="walkPractice"
          onClick={(e) =>
            reveal(practice === true ? 'worked' : practice, e.currentTarget.closest('article'))
          }
        >
          {practice === 'trace'
            ? 'Try it in Python'
            : practice === 'progress'
              ? 'Try a new case'
              : 'Open practice'}{' '}
          <ArrowRight size={15} />
        </button>
      )}
      {right && (
        <button
          className={last ? 'repeatRecall' : undefined}
          onClick={() => {
            pick('')
            next(last ? 0 : i + 1)
            if (last) repeat(round + 1)
          }}
        >
          {last ? 'Review again' : 'Next question'}
          <ArrowRight size={15} />
        </button>
      )}
    </section>
  )
}
