import { ArrowRight } from 'lucide-react'
import { useContext } from 'react'
import { DecisionProgress } from './decisionProgress'
import './workbench.css'

export function reveal(id: string, root: HTMLElement | null) {
  const target = root?.querySelector<HTMLElement>('#' + id)
  if (!target) return
  for (let fold = target.closest('details'); fold; fold = fold.parentElement?.closest('details') ?? null)
    fold.open = true
  const focus =
    target instanceof HTMLDetailsElement ? (target.querySelector('summary') ?? target) : target
  if (focus.tagName !== 'SUMMARY') focus.tabIndex = -1
  focus.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'start', behavior: 'instant' })
}
export function ReviewReminder() {
  const { checked, completed } = useContext(DecisionProgress)
  return checked && !completed ? (
    <button className="dlJump" onClick={(e) => reveal('diagnose', e.currentTarget.closest('article'))}>
      Check passed · Review the case to finish <ArrowRight size={16} />
    </button>
  ) : null
}
