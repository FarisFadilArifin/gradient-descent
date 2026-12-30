import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

export function StudyLayer({
  id,
  label,
  title,
  children,
}: {
  id: string
  label: string
  title: string
  children: ReactNode
}) {
  return (
    <details className="studyLayer" id={id}>
      <summary>
        <span>{label}</span>
        <strong>{title}</strong>
        <ChevronDown size={18} />
      </summary>
      {children}
    </details>
  )
}
