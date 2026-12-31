import { useState } from 'react'
import { ChevronDown, ArrowRight, CheckCircle2, ScanSearch } from 'lucide-react'
import { PythonEditor } from './PythonExample'
import { depthChallenges } from './depthChallenges'
import { depthBasics } from './depthBasics'
import { depthApplied } from './depthApplied'
import type { Question } from './guideSpec'
import { reveal, ReviewReminder } from './StudyShortcuts'
import { useSaved } from './memory'

export const challenges = { ...depthBasics, ...depthApplied, ...depthChallenges }

export function Prediction({
  question,
  pass,
  practiceOnly = false,
}: {
  question: Question
  pass?: () => void
  practiceOnly?: boolean
}) {
  const [prompt, answer, alternative, reason] = question
  const [choice, select] = useState('')
  const answers = prompt.length % 2 ? [answer, alternative] : [alternative, answer]
  return (
    <div className="predictCase">
      <h3>{prompt}</h3>
      <div role="group" aria-label={prompt}>
        {answers.map((text, i) => (
          <button
            key={text}
            aria-pressed={choice === text}
            data-result={choice !== text ? undefined : text === answer ? 'correct' : 'retry'}
            onClick={() => {
              select(text)
              if (text === answer) pass?.()
            }}
          >
            <span>{i ? 'B' : 'A'}</span>
            {text}
          </button>
        ))}
      </div>
      {choice && (
        <p role="status">
          <strong>{choice === answer ? 'Correct. ' : 'Try the other explanation. '}</strong>
          {reason}
        </p>
      )}
      {pass && !practiceOnly && <ReviewReminder />}
    </div>
  )
}

export function ChallengeLab({ route }: { route: string }) {
  const challenge = challenges[route]
  const [tested, record] = useSaved('challenge-tested-' + route, false)
  const [answered, mark] = useSaved('challenge-answered-' + route, false)
  const [show, set] = useState(false)
  if (!challenge) return null
  const complete = answered && tested
  return (
    <details className="challengeLab" id="challenge">
      <summary>
        {complete ? <CheckCircle2 size={20} /> : <ScanSearch size={20} />}
        <span>
          <small>{complete ? 'Challenge completed' : 'Challenge lab'}</small>
          <strong>{challenge.title}</strong>
        </span>
        <ChevronDown size={17} />
      </summary>
      <div className="challengeBody">
        <p>{challenge.setup}</p>
        <Prediction question={challenge.question} pass={() => mark(true)} practiceOnly />
        {!show ? (
          <button
            className="verifyExample"
            onClick={(e) => {
              const root = e.currentTarget.closest('article')
              set(true)
              requestAnimationFrame(() => reveal('test-prediction', root))
            }}
          >
            Test in Python <ArrowRight size={16} />
          </button>
        ) : (
          <div id="test-prediction">
            <h3>Test the prediction</h3>
            <p>Run the example once, then change one thing and compare the outputs.</p>
            {challenge.python && (
              <PythonEditor
                slug={'challenge-' + route}
                code={challenge.python}
                onOutput={(result) => {
                  if (result.trim()) record(true)
                }}
              />
            )}
            <p className="challengeStatus" role="status">
              {complete
                ? 'Prediction and Python run complete.'
                : tested
                  ? 'Now answer the prediction above to finish.'
                  : answered
                    ? 'Run the Python experiment to finish.'
                    : 'Answer the prediction and run the code to finish.'}
            </p>
            <h3>Change the experiment</h3>
            <p>{challenge.test}</p>
            <p className="applyResult">
              <strong>What to watch for</strong>
              {challenge.takeaway}
            </p>
          </div>
        )}
      </div>
    </details>
  )
}
