import { ArrowRight, Check, Lightbulb, RotateCcw } from 'lucide-react'
import { useRef, type ReactNode } from 'react'

export function Trail({
  steps,
  current,
  move,
}: {
  steps: string[]
  current: number
  move: (i: number) => void
}) {
  return (
    <div className="guideTrail" role="navigation" aria-label="Lesson stages">
      {steps.map((name, i) => (
        <button
          key={name}
          onClick={() => move(i)}
          aria-current={i === current ? 'step' : undefined}
          className={i < current ? 'past' : ''}
        >
          <span>{i < current ? <Check /> : i + 1}</span>
          {name}
        </button>
      ))}
    </div>
  )
}

export function Choices({
  options,
  answer,
  correct,
  reason,
  choose,
  children,
  icon,
}: {
  options: readonly string[]
  answer: number
  correct: number
  reason: ReactNode
  choose: (i: number) => void
  children: ReactNode
  icon?: (i: number) => ReactNode
}) {
  const right = answer === correct
  const deck = useRef<HTMLDivElement>(null)
  function select(index: number) {
    choose(index)
    requestAnimationFrame(() => {
      const focusTarget = deck.current?.querySelector<HTMLElement>(
        index < 0 ? '.twoChoices button' : '[role=status]',
      )
      focusTarget?.focus({ preventScroll: true })
      const bounds = focusTarget?.getBoundingClientRect()
      if (bounds && (bounds.bottom <= 0 || bounds.top >= window.innerHeight))
        focusTarget?.scrollIntoView({ block: 'nearest' })
    })
  }
  return (
    <div ref={deck} className="choiceDeck">
      {answer < 0 ? (
        <div className="twoChoices" role="group" aria-label="Make a prediction">
          {options.map((option, i) => (
            <button key={option} onClick={() => select(i)}>
              {icon ? icon(i) : <span aria-hidden="true">{i ? 'B' : 'A'}</span>}
              {option}
            </button>
          ))}
        </div>
      ) : (
        <div className={'revealChoice' + (right ? ' gotIt' : '')}>
          <div role="status" tabIndex={-1}>
            {right ? <Check /> : <Lightbulb />}
            <div>
              <strong>
                {right ? 'Correct. ' : 'Best answer · '}
                {options[correct]}
              </strong>{' '}
              <span>{reason}</span>
            </div>
          </div>
          <div className="choiceActions">
            <button className="icon" aria-label="Try again" title="Try again" onClick={() => select(-1)}>
              <RotateCcw />
            </button>
            {children}
          </div>
        </div>
      )}
    </div>
  )
}

export function Continue({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className="primary" onClick={onClick}>
      {children}
      <ArrowRight />
    </button>
  )
}
