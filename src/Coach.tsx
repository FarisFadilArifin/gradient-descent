import { useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDown, ArrowRight, RotateCcw } from 'lucide-react'
import { reveal, ReviewReminder } from './StudyShortcuts'
import { StudyLayer } from './StudyLayer'
import { useSaved } from './memory'
import { useReducedMotion } from './motion'
import { visualChecks, plan } from './lessonPlan'
import { SpatialStage } from './SpatialStage'
import { paintPractice } from './practiceScenes'
import { visuals } from './visuals'
import { LiveExperiment } from './LiveExperiment'
import './coach.css'

export function formatReading(v: number, unit = '') {
  const clean = Math.abs(v) < 1e-10 ? 0 : v
  const text = clean.toLocaleString('en-US', {
    maximumFractionDigits: Math.abs(clean) < 0.01 && clean !== 0 ? 6 : 3,
  })
  return unit === '$' ? '$' + text : text + unit
}
export function GuidedExercise({
  slug,
  blocked = false,
  scene,
}: {
  slug: string
  blocked?: boolean
  scene?: (x: number, a: number, b: number) => ReactNode
}) {
  const lesson = plan[slug]
  const [min, max, step, initial] = lesson.range
  const [x, set] = useState(initial)
  const reduced = useReducedMotion()
  const [a, b] = lesson.values(x)
  const [answer, why] = lesson.explain(x, a, b)
  const readings = [a, b].map((v) => formatReading(v, lesson.unit))
  const summary = lesson.labels.map((l, i) => l + ' ' + readings[i]).join('. ')
  return (
    <div className="experiment">
      <div className="experimentBar">
        <strong>{lesson.question}</strong>
        <button onClick={() => set(initial)} aria-label="Reset experiment" title="Reset experiment">
          <RotateCcw />
        </button>
      </div>
      <p>{lesson.setup}</p>
      <div className="practiceModel">
        {scene ? (
          scene(x, a, b)
        ) : (
          <SpatialStage
            compactScene
            active={!reduced && !blocked}
            height={slug === 'gradient-descent' ? 384 : 262}
            label={summary}
            draw={(view) => paintPractice(view, slug, x, a, b, lesson)}
          >
            {summary}
          </SpatialStage>
        )}
        <div className="readPair">
          {lesson.labels.map((l, i) => (
            <div key={l}>
              <span>{l}</span>
              <strong>{readings[i]}</strong>
            </div>
          ))}
        </div>
      </div>
      <div className="readingChoices" role="group" aria-label="Try a setting">
        {lesson.stops.map(([v, label]) => (
          <button key={v} onClick={() => set(v)} aria-pressed={Math.abs(x - v) < 1e-8}>
            {label}
          </button>
        ))}
      </div>
      <label className="liveDial">
        <span>{lesson.control}</span>
        <b>{formatReading(x)}</b>
        <input
          type="range"
          value={x}
          min={min}
          max={max}
          step={step}
          aria-label={lesson.control}
          style={{ '--pos': (100 * (x - min)) / (max - min) + '%' } as CSSProperties}
          onChange={(e) => set(e.currentTarget.valueAsNumber)}
        />
      </label>
      <div className="labReading" aria-live="polite" aria-atomic="true">
        <strong>{answer}</strong>
        {why}
      </div>
    </div>
  )
}

export function NewProblem({ slug }: { slug: string }) {
  return (
    <details className="studyLayer anotherProblem">
      <summary>
        <span>Practice</span>
        <strong>Try a different example</strong>
        <ArrowRight size={17} />
      </summary>
      <p>Start fresh here. The numbers and assumptions can change.</p>
      {slug === 'evaluation' && (
        <p>
          Assume unlimited review capacity for the cost comparison. With 25 slots, model B would be over
          capacity.
        </p>
      )}
      {slug === 'gradient-boosting' && (
        <p>
          Here each tree predicts the entire remaining gap. Half of 20 adds 10. The original tree
          suggested only 16, so it added 8.
        </p>
      )}
      {slug === 'lstm' && (
        <p>
          Now change how much memory survives each day. Keep new input off and measure what remains as a
          percentage of the starting amount.
        </p>
      )}
      <LiveExperiment slug={slug} />
    </details>
  )
}

export function Checkpoint({
  slug,
  clip = -1,
  pass,
  next,
  previouslyPassed = false,
}: {
  slug: string
  clip?: number
  pass?: () => void
  next?: [string, string]
  previouslyPassed?: boolean
}) {
  const variant = visuals[clip]
  const [question, answers, correct, why] = variant ? visualChecks[variant.id] : plan[slug].quiz
  const [choice, select] = useSaved('guided-check-' + (variant?.id ?? slug), -1)
  const [practice, setPractice] = useState<HTMLDetailsElement | null>(null)
  const experimentId = variant?.id === 'normalization' ? 'norm-practice' : 'experiment'
  const checkId = variant ? 'visual-check' : 'progress'
  const right = choice === correct
  return (
    <>
      {practice &&
        createPortal(
          <div className="returnToCheck">
            <span>{question}</span>
            <button
              className="dlJump"
              onClick={(e) => {
                const article = e.currentTarget.closest('article')
                setPractice(null)
                // Scroll after removing this row, which sits above the question.
                requestAnimationFrame(() => reveal(checkId, article))
              }}
            >
              Back to question <ArrowDown size={16} aria-hidden="true" />
            </button>
          </div>,
          practice,
        )}
      <StudyLayer
        id={checkId}
        passed={previouslyPassed || right}
        label={
          previouslyPassed
            ? 'Passed'
            : right
              ? 'Check passed'
              : variant
                ? 'Quick check'
                : 'Chapter check'
        }
        title={question}
      >
        <div className="readQuiz">
          {answers.map((a, i) => (
            <button
              key={i}
              aria-pressed={choice === i}
              className={choice === i && right ? 'good' : ''}
              onClick={() => {
                setPractice(null)
                select(i)
                if (i === correct && !variant) pass?.()
              }}
            >
              <span>{String.fromCharCode(65 + i)}</span>
              {a}
            </button>
          ))}
          {choice >= 0 && (
            <p role="status">
              <strong>{right ? 'Correct. ' : 'Try again. '}</strong>
              {why}
              {!right && (
                <a
                  className="revisitModel"
                  href={'#' + experimentId}
                  onClick={(e) => {
                    e.preventDefault()
                    const article = e.currentTarget.closest('article')
                    setPractice(article?.querySelector('#' + experimentId)?.closest('details') ?? null)
                    reveal(experimentId, article)
                  }}
                >
                  Try it again in the model ↑
                </a>
              )}
            </p>
          )}
        </div>
      </StudyLayer>
      {!variant && <ReviewReminder />}
      {variant ? (
        <a className="nextLesson" href={'#' + slug}>
          Back to the main chapter <ArrowRight size={17} />
        </a>
      ) : (
        next && (
          <a className="nextLesson" hidden={!previouslyPassed} href={'#' + next[0]}>
            <span>{right || previouslyPassed ? 'Continue' : 'Next lesson'}</span>
            {next[1]}
            <ArrowRight size={17} />
          </a>
        )
      )}
    </>
  )
}
