import { useContext } from 'react'
import { ArrowRight, CheckCircle2, Compass, CornerDownRight, Microscope, PenLine } from 'lucide-react'
import { decisions } from './decisions'
import { DecisionProgress } from './decisionProgress'
import { useSaved } from './memory'
import { reveal } from './StudyShortcuts'
import { byResearchId } from './researchLessons'
import { flowChapter, quizIds } from './readingOrder'
import { SizedText } from './SizedText'
import './decisionLesson.css'

export function DecisionLesson({ slug }: { slug: string }) {
  const d = decisions[slug]
  const { checked, reviewed, review, completed } = useContext(DecisionProgress)
  const [draft, save] = useSaved('decision-draft-' + slug, {
    choice: '',
    plan: '',
    evidence: '',
    compare: false,
  })
  const { choice, plan, evidence, compare } = draft
  const solved = choice === d.test
  const options = d.symptom.length % 2 ? [d.test, d.distractor] : [d.distractor, d.test]
  const hasCheck = quizIds.includes(slug)
  const checkId = slug === flowChapter.id ? 'challenge' : byResearchId.has(slug) ? 'worked' : 'progress'
  return (
    <section className="decisionLesson" id="decide" aria-labelledby="decision-title">
      <div className="dlLabel">
        <Compass size={17} /> Decision guide
      </div>
      <h2 id="decision-title">When does this approach make sense?</h2>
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
      <div className="dlCase" id="diagnose">
        <div className="dlLabel">
          <Microscope size={17} /> Diagnose a failure · Example data
        </div>
        <h3>What would you check first?</h3>
        <p>{d.symptom}</p>
        <div className="dlChoices" role="group" aria-label="Choose a diagnostic test">
          {options.map((option, i) => (
            <button
              key={option}
              aria-pressed={choice === option}
              onClick={() => save({ ...draft, choice: option })}
            >
              <b>{i ? 'B' : 'A'}</b>
              {option}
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
              </>
            ) : (
              <p>
                <strong>Try another check.</strong> {d.reason}
              </p>
            ))}
        </div>
      </div>
      <div className="dlTransfer" id="defend">
        <div className="dlLabel">
          <PenLine size={16} /> Independent practice
        </div>
        <h3>Defend your decision</h3>
        <p>{d.challenge}</p>
        <div className="dlDraft">
          <label>
            Your approach and why
            <textarea
              rows={3}
              value={plan}
              onChange={(e) => save({ ...draft, plan: e.target.value, compare: false })}
            />
          </label>
          <label>
            What evidence could change your mind?
            <textarea
              rows={3}
              value={evidence}
              onChange={(e) => save({ ...draft, evidence: e.target.value, compare: false })}
            />
          </label>
        </div>
        <small>Saved in this browser. Compare your reasoning yourself. Other answers can work.</small>
        <button
          className="dlAction"
          disabled={!plan.trim() || !evidence.trim()}
          aria-expanded={compare}
          onClick={() => save({ ...draft, compare: !compare })}
        >
          <SizedText options={['Compare reasoning', 'Hide comparison']} active={Number(compare)} />
          <CornerDownRight size={16} />
        </button>
        {compare && (
          <div className="dlAnswer">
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
                Solve the diagnosis first <ArrowRight size={15} />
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
      <div className="dlProgress" role="status">
        {hasCheck ? (
          <>
            <strong>
              <SizedText
                active={Number(completed)}
                options={['Complete both parts', 'Chapter complete']}
              />
            </strong>
            <span>
              <SizedText options={['○ Knowledge check', '✓ Knowledge check']} active={Number(checked)} />
            </span>
            <span>
              <SizedText options={['○ Case review', '✓ Case review']} active={Number(reviewed)} />
            </span>
            <button
              className="dlJump"
              onClick={(e) => reveal(checkId, e.currentTarget.closest('article'))}
            >
              <SizedText options={['Take the check', 'Revisit the check']} active={Number(checked)} />{' '}
              <ArrowRight size={15} />
            </button>
          </>
        ) : (
          <strong>
            {reviewed
              ? 'Case reviewed'
              : 'Solve the diagnosis and review your decision to finish the case.'}
          </strong>
        )}
      </div>
      <nav aria-label="Further practice">
        <a href="#compare-methods">Compare methods</a>
        <a href="#debug-lab">Debug a model</a>
        <a href="#design-challenges">Design a solution</a>
        <a href="#skill-check">My learning plan</a>
      </nav>
    </section>
  )
}
