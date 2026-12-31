import { useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import type { Guide, Question, Stage } from './guideSpec'
import { SpatialStage } from './SpatialStage'
import { worldScene } from './world'
import { useReducedMotion } from './motion'
import { reveal } from './StudyShortcuts'
import './gruGuide.css'
import './recall.css'
import { useSaved } from './memory'
import { FirstGuess, StoryRecap, AnswerMark } from './LessonStory'
import type { Prefix } from './AttentionTerrain'

import { GuideNav, GuideTabs } from './GuideControls'

export const sceneHeight = (step: Stage) => step.height ?? (step.render ? 458 : 440)

export function GuideScene({
  guide,
  index,
  values,
  walkthrough = false,
  blocked,
}: {
  guide: Guide
  index: number
  values?: number[]
  walkthrough?: boolean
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
      compactScene={walkthrough ? 'walkthrough' : true}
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
  prefix,
}: {
  guide: Guide
  blocked: boolean
  route: string
  prefix?: Prefix
}) {
  const [stored, go] = useSaved('step-' + route, 0)
  const step = Number.isInteger(stored) && guide.steps[stored] ? stored : 0
  const [values, setValues] = useSaved<Record<number, number>>('inputs-' + route, {})
  const inputs = guide.steps.map(({ control }, i) => {
    if (prefix && i === 0) return Number(prefix.cold)
    if (!control) return 0
    const value = values[i]
    return Number.isFinite(value) && value >= control[1] && value <= control[2] ? value : control[4]
  })
  const tallest = Math.max(...guide.steps.map(sceneHeight))
  const context = route === 'attention-in-context'
  const last = guide.steps.length - 1
  const tabs = guide.steps.map((s) => s.tab)
  const reset = () => {
    setValues({})
    prefix?.setCold(false)
  }
  return (
    <>
      <FirstGuess route={route} />
      <div className="modelViewer" id="walkthrough" data-split="">
        <GuideTabs labels={tabs} step={step} go={go} />
        {prefix && (
          <div className="storySentence">
            We saw a
            <span role="group" aria-label="Temperature clue">
              {['fire', 'snowstorm'].map((word, i) => (
                <button
                  key={word}
                  aria-pressed={inputs[0] === i}
                  onClick={() => prefix.setCold(i === 1)}
                >
                  {word}
                </button>
              ))}
            </span>
            and felt{' '}
            <strong aria-live="polite">{step === last ? (prefix.cold ? 'cold' : 'warm') : '___'}</strong>
          </div>
        )}
        {context && (
          <div className="storySentence">
            The ice hit the cup. It
            {step === 0 ? (
              ' ___'
            ) : (
              <span role="group" aria-label="Final verb">
                {['melted', 'shattered'].map((word, i) => (
                  <button
                    key={word}
                    aria-pressed={inputs[1] === i}
                    onClick={() => setValues({ ...values, 1: i })}
                  >
                    {word}
                  </button>
                ))}
              </span>
            )}
          </div>
        )}
        <div className="guideQuestion" aria-live="polite">
          {guide.steps.map(({ title }, i) => (
            <span key={i} aria-hidden={i !== step}>
              {title}
            </span>
          ))}
        </div>
        <div className="guideFrame" style={{ '--scene-ratio': tallest / 900 } as CSSProperties}>
          <GuideScene walkthrough guide={guide} index={step} values={inputs} blocked={blocked} />
        </div>
        <div className="guideDetail">
          <div className="guideNotes">
            {guide.steps.map(({ note, control }, i) => {
              const x = inputs[i]
              return (
                <div key={i} className="guideNote" inert={i !== step}>
                  {control && !(prefix && i === 0) && !(context && i === 1) && (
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
            total={tabs.length}
            next={step < last ? 'Next · ' + tabs[step + 1] : undefined}
            reset={prefix || guide.steps.some((s) => s.control) ? reset : undefined}
            changed={
              !!prefix?.cold || guide.steps.some(({ control }, i) => control && inputs[i] !== control[4])
            }
          />
        </div>
      </div>
      <StoryRecap route={route} tabs={tabs} replay={go} />
    </>
  )
}

export function Recall({
  questions,
  practice = false,
}: {
  questions: Question[]
  practice?: boolean | 'trace' | 'progress' | 'math'
}) {
  const question = useRef<HTMLParagraphElement>(null)
  const [deck, setDeck] = useState(questions)
  const [missed, setMissed] = useState<Question[]>([])
  const [i, next] = useState(0)
  const [choice, pick] = useState('')
  const [round, repeat] = useState(0)
  const [prompt, answer, other, why] = deck[i]
  const right = choice === answer
  const last = i === deck.length - 1
  const retry = last && missed.length > 0
  function advance() {
    if (last) {
      setDeck(retry ? missed : questions)
      setMissed([])
      repeat(round + 1)
    }
    pick('')
    next(last ? 0 : i + 1)
    requestAnimationFrame(() => question.current?.focus())
  }
  return (
    <section className="gruRecall" id="recall" aria-labelledby="recall-title">
      <div className="recallHeading">
        <h2 id="recall-title">Quick check</h2>
        <span id="recall-count">
          {deck !== questions && 'Retry · '}
          {i + 1} of {deck.length}
        </span>
      </div>
      <p id="recall-question" tabIndex={-1} ref={question} aria-describedby="recall-count">
        {prompt}
      </p>
      <div className="gruButtons" role="group" aria-labelledby="recall-question">
        {((i + prompt.length + round) % 2 ? [other, answer] : [answer, other]).map((a) => (
          <button
            key={a}
            onClick={() => {
              if (choice) return
              pick(a)
              if (a !== answer) setMissed([...missed, deck[i]])
            }}
            aria-disabled={!!choice}
            tabIndex={choice ? -1 : 0}
            aria-pressed={choice === a}
            data-wrong={choice === a && !right}
            data-answer={!!choice && a === answer}
          >
            <AnswerMark selected={choice === a || (!!choice && a === answer)} correct={a === answer} />
            {a}
          </button>
        ))}
      </div>
      <p role="status" aria-atomic="true">
        {choice && (
          <>
            <b>{right ? 'Correct. ' : 'The answer is “' + answer + '”. '}</b>
            {why}
          </>
        )}
      </p>
      {choice && (
        <div className="recallActions">
          {!last && (
            <button onClick={advance}>
              Next question <ArrowRight size={16} />
            </button>
          )}
          {retry && (
            <button onClick={advance}>
              <RotateCcw size={15} />
              Retry missed
            </button>
          )}
          {practice && last && (
            <button
              className="walkPractice"
              onClick={(e) =>
                reveal(practice === true ? 'worked' : practice, e.currentTarget.closest('article'))
              }
            >
              {practice === 'math'
                ? 'Work through the math'
                : practice === 'trace'
                  ? 'Try it in Python'
                  : practice === 'progress'
                    ? 'Try a new case'
                    : 'Open practice'}{' '}
              <ArrowRight size={16} />
            </button>
          )}
          {last && !retry && (
            <button className="repeatRecall" onClick={advance}>
              Review again
            </button>
          )}
        </div>
      )}
    </section>
  )
}
