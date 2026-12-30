import { useState } from 'react'
import { ArrowUpRight, ArrowRight, Scan, Orbit, BrainCircuit, MessageSquareText } from 'lucide-react'
import { studies } from './caseCatalog'
const categories = [
  'All',
  'Training',
  'Language models',
  'Vision',
  'Generative AI',
  'Speech, graphs & control',
]
const icons = [Orbit, BrainCircuit, MessageSquareText, Scan, Orbit, BrainCircuit]
export function CaseIndex({ compact = false }: { compact?: boolean }) {
  const [area, filter] = useState('All')
  const list = studies.filter((s) => s.area === area || area === 'All')
  return (
    <section className="axIndex">
      {compact ? (
        <div className="axSectionHead">
          <h2>Architecture lab</h2>
          <a href="#cases">
            All {studies.length} experiments <ArrowRight />
          </a>
        </div>
      ) : (
        <>
          <div className="axLabel">
            <i /> Deep learning · {studies.length} experiments
          </div>
          <h1>Architecture lab</h1>
          <p>
            Predict what will change. Test one assumption at a time, then trace the result back to the
            math.
          </p>
        </>
      )}
      <div className="axFilters">
        {categories.map((a) => (
          <button key={a} aria-pressed={a === area} onClick={() => filter(a)}>
            {a}
          </button>
        ))}
      </div>
      <div className="axList">
        {list.slice(0, compact ? 4 : undefined).map((s) => {
          const Icon = icons[categories.indexOf(s.area)]
          return (
            <a key={s.id} href={'#case-' + s.id}>
              <Icon />
              <span>{s.topic}</span>
              <strong>{s.title}</strong>
              <ArrowUpRight />
            </a>
          )
        })}
      </div>
    </section>
  )
}
