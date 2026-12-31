import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { chapterNumbers } from './readingOrder'
import { FurtherPractice } from './DecisionLesson'
import './chapterEnding.css'

export function ChapterResources({
  children,
  links,
  examples,
}: {
  children: ReactNode
  links?: ReactNode
  examples?: boolean
}) {
  return (
    <section className="chapterResources" aria-label="Chapter resources">
      <div className="studyOptions">
        <h2>Go deeper</h2>
        {children}
      </div>
      <div className="studyLinks">
        <h2 id={examples ? 'related-examples' : undefined}>
          {links ? 'Related lessons' : 'More practice'}
        </h2>
        {links || <FurtherPractice arrows />}
      </div>
    </section>
  )
}

type Destination = [slug: string, title: string]

export function ChapterLinks({ previous, next }: { previous?: Destination; next: Destination }) {
  return (
    <nav className="chapterLinks" aria-label="Chapter navigation">
      {previous && (
        <a href={'#' + previous[0]}>
          <ArrowLeft />
          <span>
            <small>Previous chapter {chapterNumbers[previous[0]]}</small>
            {previous[1]}
          </span>
        </a>
      )}
      <a href={'#' + next[0]}>
        <span>
          <small>
            {next[0] === 'projects' ? 'Keep practicing' : 'Next chapter ' + chapterNumbers[next[0]]}
          </small>
          {next[1]}
        </span>
        <ArrowRight />
      </a>
    </nav>
  )
}
