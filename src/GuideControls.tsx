import type { KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { keepDiagramPosition } from './motion'
import { reveal } from './StudyShortcuts'
import './guideControls.css'

type Navigation = { step: number; go: (index: number) => void }

// Only handle keys inside the step picker. Range controls and the 3D view
// have their own arrow-key behavior.
export function stepKey(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
  const i = buttons.findIndex((button) => button === event.target)
  if (i < 0) return
  const target = {
    ArrowLeft: i - 1,
    ArrowRight: i + 1,
    Home: 0,
    End: buttons.length - 1,
  }[event.key]
  if (target === undefined) return
  event.preventDefault()
  if (buttons[target] && i !== target) {
    buttons[target].focus({ preventScroll: true })
    buttons[target].click()
  }
}

export function GuideTabs({ step, go, labels }: { labels: string[] } & Navigation) {
  return (
    <div
      className="guideTabs"
      role="group"
      aria-label="Walkthrough"
      onKeyDown={stepKey}
      onClickCapture={keepDiagramPosition}
    >
      {labels.map((label, i) => (
        <button
          key={i}
          aria-label={label}
          aria-pressed={step === i}
          data-done={i < step}
          onClick={() => go(i)}
        >
          <span aria-hidden="true">{i + 1}</span>
          <b>{label}</b>
        </button>
      ))}
    </div>
  )
}

export function GuideNav({
  step,
  go,
  total,
  next,
  reset,
  changed,
}: Navigation & {
  total: number
  next?: string
  reset?: () => void
  changed?: boolean
}) {
  return (
    <div className="guideNav" role="group" aria-label="Walkthrough controls">
      <button
        className="guideBack"
        aria-label="Back"
        disabled={!step}
        onClickCapture={keepDiagramPosition}
        onClick={() => go(step - 1)}
      >
        <ArrowLeft size={18} />
        <span>Back</span>
      </button>
      {reset && (
        <button
          className="guideReset"
          aria-label="Reset inputs"
          title="Reset inputs"
          disabled={!changed}
          onClickCapture={keepDiagramPosition}
          onClick={reset}
        >
          <RotateCcw size={16} />
          <span>Reset</span>
        </button>
      )}
      <span className="stepCount" aria-live="polite" aria-atomic="true">
        Step {step + 1} of {total}
      </span>
      <button
        className="guideNext"
        onClickCapture={next ? keepDiagramPosition : undefined}
        onClick={(e) => {
          if (!next) return reveal('recap', e.currentTarget.closest('article'))
          go(step + 1)
        }}
      >
        {next ?? 'Go to recap'}
        <ArrowRight size={18} />
      </button>
    </div>
  )
}
