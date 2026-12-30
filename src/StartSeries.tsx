import { Apple, Coffee, ChartSpline, Tickets, Check, ArrowRight } from 'lucide-react'
import { startPath } from './startPath'

const icons = [Apple, Coffee, ChartSpline, Tickets]
const notes = [
  'Sort apples by weight',
  'Spot a clue from the future',
  'Fix a bad estimate',
  'Try two unseen orders',
]

export function StartSeries({ passed }: { passed: Set<string> }) {
  const next = startPath.findIndex(({ id }) => !passed.has(id))
  const completed = startPath.filter(({ id }) => passed.has(id)).length
  return (
    <section className="startSeries" aria-label="AI fundamentals">
      <div className="seriesHeading">
        <h2>AI fundamentals</h2>
        <small>
          {next === -1
            ? 'Completed'
            : completed
              ? `${completed} of ${startPath.length} complete`
              : 'Start here · 4 chapters'}
        </small>
      </div>
      <div className="seriesPath">
        {startPath.map(({ id, title, short }, i) => {
          const Icon = icons[i]
          return (
            <a
              key={id}
              href={'#' + id}
              aria-label={title + (passed.has(id) ? ', passed' : '')}
              data-next={next === i}
            >
              <span className="seriesIcon">
                {passed.has(id) ? <Check size={20} /> : <Icon size={21} />}
              </span>
              <span>
                <b>{short}</b>
                <small>{notes[i]}</small>
              </span>
              <ArrowRight size={15} />
            </a>
          )
        })}
      </div>
    </section>
  )
}
