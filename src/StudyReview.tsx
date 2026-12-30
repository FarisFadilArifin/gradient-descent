import { lazy, useState } from 'react'
import { LoadPanel } from './Loading'
import { ArrowRight, ArrowUpRight, CheckCircle2, RotateCcw } from 'lucide-react'
import { guides } from './guideRegistry'
import { gruRecall } from './GruGuide'
import { chapterWalks } from './chapterWalks'
import { studyTopic } from './studyHistory'
import { recall, remember } from './memory'
const Hint = lazy(() => import('./VisualHint'))

function questionsFor(id: string) {
  if (id === 'model-gru') return gruRecall
  return (id.startsWith('model-') ? guides[id.slice(6)] : chapterWalks[id])?.recall ?? []
}

export default function StudyReview({ ids, close }: { ids: string[]; close: () => void }) {
  const [round, repeat] = useState(0)
  const [deck, deal] = useState(() => {
    // The least recently practiced topics get a turn before another repeat.
    const last = (id: string) => recall('reviewed-' + id, 0)
    return ids
      .filter((id) => questionsFor(id).length)
      .sort((a, b) => last(a) - last(b))
      .slice(0, 5)
      .map((id) => {
        const q = questionsFor(id)
        const position = recall('card-' + id, 0) % q.length
        return { id, question: q[position], position }
      })
  })
  const [index, advance] = useState(0)
  const [missed, mark] = useState<number[]>([])
  const [choice, choose] = useState('')
  const item = deck[index]
  if (!item)
    return (
      <div className="reviewEnd" role="status">
        <CheckCircle2 size={32} />
        <h3>{missed.length ? 'One more look' : 'Review complete'}</h3>
        <p>
          You got {deck.length - missed.length} of {deck.length} right
          {round ? ' this round' : ' on the first try'}.
        </p>
        {missed.length ? (
          <button
            className="reviewAction"
            onClick={() => {
              deal(missed.map((i) => deck[i]))
              advance(0)
              mark([])
              repeat(round + 1)
            }}
          >
            <RotateCcw size={16} />
            Retry missed questions
          </button>
        ) : (
          <button className="reviewAction" onClick={close}>
            Finish review <ArrowRight size={16} />
          </button>
        )}
      </div>
    )
  const {
    id,
    question: [prompt, answer, other, why],
    position,
  } = item
  const correct = choice === answer
  return (
    <div className="reviewCard">
      <div className="reviewCount">
        <a onClick={close} href={'#' + id}>
          {studyTopic(id)?.title} <ArrowUpRight size={14} />
        </a>
        <span>
          {index + 1} / {deck.length}
        </span>
      </div>
      <progress value={index + (choice ? 1 : 0)} max={deck.length} aria-label="Questions answered" />
      <h3 aria-live="polite">{prompt}</h3>
      <VisualReminder key={id} id={id} position={position} />
      {((prompt.length + index + round + position) % 2 ? [other, answer] : [answer, other]).map(
        (text, i) => (
          <button
            key={i}
            className="reviewChoice"
            disabled={!!choice}
            data-result={
              choice ? (text === answer ? 'correct' : choice === text ? 'miss' : undefined) : undefined
            }
            onClick={() => {
              choose(text)
              if (text !== answer) mark([...missed, index])
              else {
                remember('card-' + id, position + 1)
                remember('reviewed-' + id, Date.now())
              }
            }}
          >
            <span>{i ? 'B' : 'A'}</span>
            {text}
          </button>
        ),
      )}
      {choice && (
        <>
          <p role="status">
            <strong>{correct ? 'Correct. ' : 'The answer is “' + answer + '”. '}</strong>
            {why}
          </p>
          <button
            className="reviewAction"
            onClick={() => {
              choose('')
              advance(index + 1)
            }}
          >
            {index + 1 === deck.length ? 'See results' : 'Next question'} <ArrowRight size={16} />
          </button>
        </>
      )}
    </div>
  )
}

function VisualReminder({ id, position }: { id: string; position: number }) {
  const [open, toggle] = useState(false)
  return (
    <div className="visualReminder">
      <button aria-expanded={open} onClick={() => toggle(!open)}>
        {open ? 'Hide visual hint' : 'Show visual hint'}
      </button>
      {open && (
        <LoadPanel layout="hint" label="Loading the 3D example">
          <Hint id={id} position={position} />
        </LoadPanel>
      )}
    </div>
  )
}
