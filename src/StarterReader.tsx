import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, List } from 'lucide-react'
import { CodeWalkthrough } from './CodeWalkthrough'
import { DecisionLesson } from './DecisionLesson'
import { Dialog } from './Lab'
import { ModelGuide, Recall } from './ModelGuide'
import { Prediction } from './ChallengeLab'
import { PythonEditor } from './PythonExample'
import { StudyLayer } from './StudyLayer'
import { ChapterNavigation } from './ChapterNavigation'
import { startPath } from './startPath'
import { foundationTopics } from './foundationTopics'
import { foundationWalks } from './foundationWalks'

type Props = {
  slug: string
  outline: ReactNode
  pass: () => void
  passed: boolean
  blocked: boolean
  next: [string, string]
  previous: [string, string]
}
export function StarterReader({ slug, outline, pass, passed, blocked, next, previous }: Props) {
  const [drawer, setDrawer] = useState(false)
  const topic = foundationTopics[slug]
  const page = startPath.findIndex((s) => s.id === slug)
  const chapter = startPath[page]
  return (
    <div className="readingGrid" data-guided="">
      <article className="chapterPage starterReader" data-lesson={slug}>
        <div className="readerTrail">
          <nav aria-label="Course chapters">
            <button className="showChapters" onClick={() => setDrawer(true)}>
              <List />
              Course outline
              <ChevronDown />
            </button>
          </nav>
          <span className="trailChapter">
            0.{page + 1} <span>AI fundamentals</span>
          </span>
          <div className="miniSteps" aria-label={'Fundamentals chapter ' + (page + 1) + ' of 4'}>
            {startPath.map(({ id, title }) => (
              <a
                key={id}
                href={'#' + id}
                title={title}
                aria-label={title}
                aria-current={id === slug ? 'page' : undefined}
              />
            ))}
          </div>
        </div>
        {drawer && (
          <Dialog title="All chapters" close={() => setDrawer(false)}>
            <div
              onClick={(e) => {
                if ((e.target as Element).closest('a')) setDrawer(false)
              }}
            >
              {outline}
            </div>
          </Dialog>
        )}
        <header className="chapterHead" id="top">
          <h1>{chapter.title}</h1>
          <p className="chapterIdea">{topic.intro}</p>
        </header>
        <ChapterNavigation check="progress" />
        <div className="modelReader walkIntro">
          <ModelGuide guide={foundationWalks[slug]} blocked={blocked || drawer} route={slug} />
          <Recall questions={topic.recall} practice="progress" />
        </div>
        <CodeWalkthrough slug={slug} />
        <DecisionLesson slug={slug} />
        <StudyLayer id="progress" label={passed ? 'Passed' : 'Check'} title="Try a new case">
          <Prediction question={topic.challenge} pass={pass} />
          <p className="applyResult">
            <strong>Use this idea elsewhere</strong>
            {topic.transfer}
          </p>
        </StudyLayer>
        <StudyLayer id="math" label="Math" title={topic.math.title}>
          <p>{topic.math.explanation}</p>
          <div className="paperFormula">{topic.math.formula}</div>
          <p>{topic.math.takeaway}</p>
        </StudyLayer>
        <StudyLayer id="code" label="Python" title="Run the café example">
          <p>{topic.experiment}</p>
          <PythonEditor slug={slug} code={topic.python} />
        </StudyLayer>
        <nav className="chapterLinks" aria-label="Chapter navigation">
          <a href={'#' + previous[0]}>
            <small>
              <ArrowLeft />
              Previous chapter
            </small>
            {previous[1]}
          </a>
          <a href={'#' + next[0]}>
            <small>
              Next chapter
              <ArrowRight />
            </small>
            {next[1]}
          </a>
        </nav>
      </article>
    </div>
  )
}
