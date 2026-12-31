import type { ReactNode } from 'react'
import { reveal } from './StudyShortcuts'
import { ArrowRight, FlaskConical, ChevronDown, CircleCheck, CircleHelp } from 'lucide-react'

export function StudyLayer({
  id,
  label,
  title,
  children,
  passed,
  icon,
}: {
  id: string
  label: string
  title: string
  children: ReactNode
  passed?: boolean
  icon?: ReactNode
}) {
  const exercise = id === 'worked' && passed === undefined
  return (
    <details className="studyLayer" id={id} data-check={passed !== undefined ? '' : undefined}>
      <summary>
        {passed !== undefined ? (
          <>
            <span className="checkLabel">
              {passed ? <CircleCheck /> : <CircleHelp />}
              {label}
            </span>
            <strong>{title}</strong>
            <span className="checkAction">
              <span>{passed ? 'Review' : 'Answer'}</span>
              <span>Close</span>
              <ChevronDown />
            </span>
          </>
        ) : exercise ? (
          <>
            <span className="practiceHeading">
              <FlaskConical size={18} />
              {label}
            </span>
            <strong>{title}</strong>
            <span className="practiceAction">
              <span>Start</span>
              <span>Close</span>
              <ChevronDown size={17} />
            </span>
          </>
        ) : icon ? (
          <>
            {icon}
            <span>
              <small>{label}</small>
              <strong>{title}</strong>
            </span>
            <ChevronDown size={18} />
          </>
        ) : (
          <>
            <span>{label}</span>
            <strong>{title}</strong>
            <ChevronDown size={18} />
          </>
        )}
      </summary>
      {passed === undefined ? children : <div className="checkContent">{children}</div>}
      {exercise && (
        <button
          type="button"
          className="lessonContinue"
          onClick={(e) => reveal('code-walk', e.currentTarget.closest('article'))}
        >
          Trace the code <ArrowRight size={16} />
        </button>
      )}
    </details>
  )
}
