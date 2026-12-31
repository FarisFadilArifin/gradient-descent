import { useContext } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  RotateCcw,
} from 'lucide-react'
import { decisions } from './decisions'
import { DecisionProgress } from './decisionProgress'
import { useSaved } from './memory'
import { reveal } from './StudyShortcuts'
import { quizIds } from './readingOrder'
import { SizedText } from './SizedText'
import './decisionLesson.css'

export function DecisionLesson({
  slug,
  earlierCheck,
}: {
  slug: string
  earlierCheck?: 'progress' | 'worked'
}) {
  const d = decisions[slug]
  const { checked, reviewed, review, completed } = useContext(DecisionProgress)
  const [draft, save] = useSaved('decision-draft-' + slug, {
    choice: '',
    plan: '',
    evidence: '',
    compare: false,
  })
  const { choice, plan, evidence, compare } = draft
  const hasPlan = !!plan.trim()
  const hasEvidence = !!evidence.trim()
  const prompt =
    !hasPlan && !hasEvidence
      ? 'Answer both prompts to compare your reasoning.'
      : !hasPlan
        ? 'Add your approach to compare your reasoning.'
        : !hasEvidence
          ? 'Add the evidence that could change your mind.'
          : 'Your draft is ready to compare.'
  const solved = choice === d.test
  const ChoiceIcon = solved ? Check : RotateCcw
  const options = d.symptom.length % 2 ? [d.test, d.distractor] : [d.distractor, d.test]
  const hasCheck = quizIds.includes(slug)
  return (
    <section className="decisionLesson" id="decide" aria-labelledby="decision-title">
      <h2 id="decision-title">When to use it</h2>
      <p>{d.why}</p>
      <dl className="dlCompare">
        <div>
          <dt>Use it when</dt>
          <dd>{d.use}</dd>
        </div>
        <div>
          <dt>When to avoid it</dt>
          <dd>{d.avoid}</dd>
        </div>
        <div>
          <dt>Another option</dt>
          <dd>{d.alternative}</dd>
        </div>
      </dl>
      <div className="caseReview">
        <div className="dlCase" id="diagnose">
          <span className="lessonKicker">Case review · 1 of 2</span>
          <h3>Diagnose a failure</h3>
          <p>{d.symptom}</p>
          <p className="dlPrompt">What would you check first?</p>
          <div className="dlChoices" role="group" aria-label="Choose a diagnostic test">
            {options.map((option, i) => (
              <button
                key={option}
                aria-pressed={choice === option}
                data-state={choice === option ? (solved ? 'correct' : 'retry') : undefined}
                onClick={() => save({ ...draft, choice: option })}
              >
                <b aria-hidden="true">{choice === option ? <ChoiceIcon size={16} /> : 'AB'[i]}</b>
                <span>{option}</span>
              </button>
            ))}
          </div>
          <div className="dlFeedback" role="status">
            {choice &&
              (solved ? (
                <>
                  <p>
                    <strong>What the test reveals</strong> {d.result}
                  </p>
                  <p>
                    <strong>Why this test first</strong> {d.reason}
                  </p>
                  <p>
                    <strong>Fix and verify</strong> {d.fix}
                  </p>
                  <button
                    className="dlJump"
                    onClick={(e) =>
                      reveal(
                        compare ? 'decision-comparison' : 'defend',
                        e.currentTarget.closest('article'),
                      )
                    }
                  >
                    <SizedText
                      options={['Defend your decision', 'Return to your comparison']}
                      active={Number(compare)}
                    />
                    <ArrowRight size={15} />
                  </button>
                </>
              ) : (
                <p>
                  <strong>Try another check.</strong> {d.reason}
                </p>
              ))}
          </div>
        </div>
        <div className="dlTransfer" id="defend">
          <span className="lessonKicker">Case review · 2 of 2</span>
          <h3>Defend your decision</h3>
          <p>{d.challenge}</p>
          <div className="dlDraft">
            <label>
              Your approach and why
              <textarea
                rows={2}
                required
                value={plan}
                onChange={(e) => save({ ...draft, plan: e.target.value, compare: false })}
              />
            </label>
            <label>
              What evidence could change your mind?
              <textarea
                rows={2}
                required
                value={evidence}
                onChange={(e) => save({ ...draft, evidence: e.target.value, compare: false })}
              />
            </label>
          </div>
          <small>
            <span id="decision-hint" role="status">
              {prompt}
            </span>{' '}
            <span className="savedDraft">Drafts stay in this browser.</span>
          </small>
          <button
            className="dlAction"
            disabled={!hasPlan || !hasEvidence}
            aria-describedby="decision-hint"
            aria-expanded={compare}
            aria-controls={compare ? 'decision-comparison' : undefined}
            onClick={() => save({ ...draft, compare: !compare })}
          >
            <SizedText options={['Compare reasoning', 'Hide comparison']} active={Number(compare)} />
            <ChevronDown size={17} aria-hidden="true" />
          </button>
          {compare && (
            <div className="dlAnswer" id="decision-comparison">
              <strong>One way to reason through it</strong>
              <p>{d.answer}</p>
              <p>
                Did you account for the constraint, explain the trade-off and name a test that could
                disprove your choice?
              </p>
              {!solved && !reviewed && (
                <button
                  className="dlJump"
                  onClick={(e) => reveal('diagnose', e.currentTarget.closest('article'))}
                >
                  Solve the diagnosis first <ArrowUp size={15} />
                </button>
              )}
              {(solved || reviewed) && (
                <button className="dlAction" disabled={reviewed} onClick={review}>
                  <SizedText
                    options={['I checked my reasoning', 'Case reviewed']}
                    active={Number(reviewed)}
                  />
                  <CheckCircle2 size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {/* If the check follows this case, its own summary is the next action. */}
      {(earlierCheck || reviewed || !hasCheck) && (
        <div className="dlProgress" role="status">
          {hasCheck ? (
            <>
              {(completed || reviewed || checked) && (
                <strong>
                  <SizedText
                    options={['Case reviewed', 'Chapter complete', 'Quiz passed', '']}
                    active={completed ? 1 : reviewed ? 0 : checked ? 2 : 3}
                  />
                </strong>
              )}
              {earlierCheck && (
                <button
                  className="dlJump"
                  onClick={(e) => reveal(earlierCheck, e.currentTarget.closest('article'))}
                >
                  <SizedText
                    options={['Take the check', 'Revisit the check']}
                    active={Number(checked)}
                  />{' '}
                  <ArrowUp size={15} />
                </button>
              )}
            </>
          ) : (
            <strong>
              {reviewed
                ? 'Case reviewed'
                : 'Solve the diagnosis and review your decision to finish the case.'}
            </strong>
          )}
        </div>
      )}
    </section>
  )
}

export function FurtherPractice({ arrows = false }: { arrows?: boolean }) {
  const arrow = arrows && <ArrowUpRight />
  return (
    <nav className="furtherPractice" aria-label="Further practice">
      <a href="#compare-methods">Compare methods{arrow}</a>
      <a href="#debug-lab">Debug a model{arrow}</a>
      <a href="#design-challenges">Design a solution{arrow}</a>
      <a href="#skill-check">My learning plan{arrow}</a>
    </nav>
  )
}
