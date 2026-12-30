import { useRef } from 'react'
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react'
import { PracticeLinks, type practicePages } from './PracticeLinks'
import DecisionGuides from './DecisionGuides'
import DebugPlayground from './DebugPlayground'
import DesignChallenges from './DesignChallenges'
import { probes, startingPlan } from './placement'
import { SizedText } from './SizedText'
import { useSaved } from './memory'
import { studyTopic } from './studyHistory'
import './practiceHub.css'

type Page = (typeof practicePages)[number]
const blank = { index: 0, answers: [] as number[] }
const unsure = 'I’m not sure yet'

function Placement({ passed }: { passed: Set<string> }) {
  const [{ index, answers }, set] = useSaved('placement-v1', blank)
  const focus = useRef<HTMLHeadingElement>(null)
  function show(next: number) {
    set({ index: next, answers: next === 0 && !probes[index] ? [] : answers })
    requestAnimationFrame(() => {
      const title = focus.current
      title?.focus({ preventScroll: true })
      if (title && (title.getBoundingClientRect().top < 80 || !probes[next]))
        title.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
  }
  const item = probes[index]
  if (item)
    return (
      <div className="placement">
        <p>
          Ten short cases will help you decide what to revisit before deep learning. Pick “I’m not sure
          yet” to add a topic to your plan. Your answers stay in this browser and never change chapter
          progress.
        </p>
        <div className="pTest">
          <div className="pTrack">
            Case {index + 1} of {probes.length}
            <progress max={probes.length} value={answers.length} aria-label="Questions answered" />
          </div>
          <h2 ref={focus} tabIndex={-1}>
            <SizedText options={probes.map((p) => p.prompt)} active={index} />
          </h2>
          <div className="pChoices" role="group" aria-label={item.prompt}>
            {[...item.options, unsure].map((option, i) => (
              <button
                key={i}
                aria-pressed={answers[index] === i}
                aria-label={option}
                onClick={() => {
                  const update = answers.slice()
                  update[index] = i
                  set({ index, answers: update })
                }}
              >
                <span>{['A', 'B', 'C', '?'][i]}</span>
                {i === 3 ? (
                  unsure
                ) : (
                  <SizedText options={probes.map((p) => p.options[i])} active={index} />
                )}
              </button>
            ))}
          </div>
          <div className="pSteps">
            <button disabled={!index} onClick={() => show(index - 1)}>
              <ArrowLeft size={16} /> Back
            </button>
            <button disabled={answers[index] === undefined} onClick={() => show(index + 1)}>
              <SizedText
                options={['Next case', 'See my plan']}
                active={Number(index === probes.length - 1)}
              />
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    )

  const { gaps, routes } = startingPlan(answers)
  return (
    <div className="placement pPlan">
      <h2 ref={focus} tabIndex={-1}>
        Your learning plan
      </h2>
      <p>
        You answered {probes.length - gaps.length} of {probes.length} cases correctly.{' '}
        {gaps.length
          ? 'Start with the ideas behind the questions you missed or marked unsure. Finish each lesson with its diagnosis and written case.'
          : 'Try a case without hints. Explain your choice before comparing it with the worked solution.'}
      </p>
      {routes.length > 0 && (
        <ol>
          {routes.map((id) => (
            <li key={id}>
              <a href={'#' + id}>
                {studyTopic(id)?.title}
                {passed.has(id) ? (
                  <span>
                    <Check size={15} /> Passed · Revisit
                  </span>
                ) : (
                  <ArrowRight size={17} />
                )}
              </a>
            </li>
          ))}
        </ol>
      )}
      <h3>Put it together</h3>
      <div className="pPath">
        <a href="#debug-lab">
          Find a hidden training fault <ArrowRight size={16} />
        </a>
        <a href="#design-challenges">
          Make an independent design choice <ArrowRight size={16} />
        </a>
        <a href="#project-6">
          Test your reasoning on real code in Project 6 <ArrowRight size={16} />
        </a>
      </div>
      <h3>Review your answers</h3>
      {probes.map((p, i) => (
        <details key={p.topic}>
          <summary>
            {p.topic} · {answers[i] === p.right ? 'Correct' : answers[i] === 3 ? 'Unsure' : 'Revisit'}
          </summary>
          <p>{p.prompt}</p>
          <p>
            <strong>You chose</strong> {p.options[answers[i]] ?? unsure}
          </p>
          <p>
            <strong>Best answer</strong> {p.options[p.right]}
          </p>
          <p>{p.explanation}</p>
        </details>
      ))}
      <button className="pRetake" onClick={() => show(0)}>
        <RotateCcw size={16} /> Retake the assessment
      </button>
    </div>
  )
}

export default function PracticeHub({ page, passed }: { page: Page; passed: Set<string> }) {
  const emphasis = page.title.lastIndexOf(' ') + 1
  return (
    <div className="practiceHub">
      <PracticeLinks current={page.id} />
      <h1>
        {page.title.slice(0, emphasis)}
        <em>{page.title.slice(emphasis)}</em>
      </h1>
      {page.id === 'skill-check' ? (
        <Placement passed={passed} />
      ) : page.id === 'compare-methods' ? (
        <DecisionGuides />
      ) : page.id === 'debug-lab' ? (
        <DebugPlayground />
      ) : (
        <DesignChallenges />
      )}
    </div>
  )
}
