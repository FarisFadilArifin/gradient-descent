import { Route, Scale, Bug, PencilRuler } from 'lucide-react'
import './practiceLinks.css'

export const practicePages = [
  { id: 'skill-check', title: 'Find your starting point', name: 'Learning plan', icon: Route },
  { id: 'compare-methods', title: 'Which method fits?', name: 'Compare methods', icon: Scale },
  { id: 'debug-lab', title: 'Why did training fail?', name: 'Debug a model', icon: Bug },
  {
    id: 'design-challenges',
    title: 'Design your own solution',
    name: 'Design challenges',
    icon: PencilRuler,
  },
] as const

export function PracticeLinks({ current }: { current?: string }) {
  return (
    <nav className="practiceLinks" aria-label="Practice and learning plan">
      {!current && <strong>Practice</strong>}
      {practicePages.map(({ id, name, icon: Icon }) => (
        <a key={id} href={'#' + id} aria-current={id === current ? 'page' : undefined}>
          <Icon size={17} />
          {name}
        </a>
      ))}
    </nav>
  )
}
