import { useState } from 'react'
import { ArrowRight, Check, ChevronDown, Lightbulb, RotateCcw, X } from 'lucide-react'
import { basicStories } from './storyBasics'
import { deepStories } from './storyDeep'
import { appliedStories } from './storyApplied'
import { researchStories } from './storyResearch'
import { modelStories } from './storyModels'
import { reveal } from './StudyShortcuts'
import './lessonStory.css'
import './lessonFlow.css'

export const stories = {
  ...basicStories,
  ...deepStories,
  ...appliedStories,
  ...researchStories,
  ...modelStories,
}

export function AnswerMark({ selected, correct }: { selected: boolean; correct: boolean }) {
  const Icon = correct ? Check : X
  return (
    <span className="answerMark" aria-hidden="true">
      {selected && <Icon size={14} strokeWidth={3} />}
    </span>
  )
}

// Keep guesses local to this visit. A prediction is an invitation, never a progress requirement.
export function FirstGuess({ route }: { route: string }) {
  const { question, answer, other, why } = stories[route]
  const [choice, choose] = useState('')
  const choices = question.length % 2 ? [answer, other] : [other, answer]
  return (
    <details className="firstGuess">
      <summary className="guessLabel">
        <Lightbulb size={16} aria-hidden="true" /> Take a guess{' '}
        <ChevronDown size={14} aria-hidden="true" />
      </summary>
      <p id="guess-prompt">{question}</p>
      <div role="group" aria-labelledby="guess-prompt">
        {choices.map((option) => (
          <button
            key={option}
            aria-pressed={choice === option}
            data-wrong={choice === option && choice !== answer}
            onClick={() => choose(option)}
          >
            <AnswerMark selected={choice === option} correct={option === answer} />
            {option}
          </button>
        ))}
      </div>
      <div role="status">
        {choice && (
          <p>
            <strong>
              {choice === answer ? 'That’s right.' : 'A better fit here is “' + answer + '”.'}
            </strong>{' '}
            {why}
          </p>
        )}
      </div>
    </details>
  )
}

export function StoryRecap({
  route,
  tabs,
  replay,
}: {
  route: string
  tabs: string[]
  replay: (step: number) => void
}) {
  const { path, transfer, why, focus } = stories[route]
  const steps = [0, tabs.indexOf(focus), tabs.length - 1]
  return (
    <section id="recap" className="storyRecap" aria-labelledby="recap-title">
      <div className="recapIdea">
        <h2 id="recap-title">Recap</h2>
        <p>{why}</p>
        <div className="storyPath" role="group" aria-label="Revisit the example">
          <span>
            <RotateCcw size={14} aria-hidden="true" />
            Replay
          </span>
          {path.map((label, i) => (
            <div key={label}>
              <button
                title={'Replay · ' + tabs[steps[i]]}
                onClick={(e) => {
                  replay(steps[i])
                  reveal('walkthrough', e.currentTarget.closest('article'))
                }}
              >
                {label}
              </button>
              {i < 2 && <ArrowRight size={16} aria-hidden="true" />}
            </div>
          ))}
        </div>
      </div>
      <div className="storyTransfer">
        <h3>Try a different example</h3>
        <p>{transfer[0]}</p>
        <details>
          <summary>
            <span>Show answer</span>
            <span>Hide answer</span> <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <p>{transfer[1]}</p>
        </details>
      </div>
    </section>
  )
}
