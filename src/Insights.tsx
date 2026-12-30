import { useId, useState } from 'react'
import { Lightbulb, MousePointerClick, TriangleAlert } from 'lucide-react'
import { lessonInsights } from './insights.ts'
import './insights.css'

const choices = [
  { label: 'Why it works', Icon: Lightbulb },
  { label: 'Apply it', Icon: MousePointerClick },
  { label: 'Common trap', Icon: TriangleAlert },
]

export function Insights({ slug }: { slug: string }) {
  const [index, select] = useState(0)
  const id = useId()
  const notes = lessonInsights(slug)
  if (!notes) return null
  const [before, highlight, after] = notes[index].split('*')

  return (
    <div className="lessonInsight">
      <div role="group" aria-label="Explore this idea">
        {choices.map(({ label, Icon }, i) => (
          <button key={label} aria-controls={id} aria-pressed={index === i} onClick={() => select(i)}>
            <Icon aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <p id={id} aria-live="polite" aria-atomic="true">
        {before}
        <strong>{highlight}</strong>
        {after}
      </p>
    </div>
  )
}
