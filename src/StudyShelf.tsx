import { lazy, useState, type ReactNode } from 'react'
import { LoadPanel } from './Loading'
import { ArrowRight, Bookmark, BookmarkCheck, Brain, Clock3, CircleCheck } from 'lucide-react'
import { studyTopic, reviewTopics } from './studyHistory'
import { readingPlace } from './readingPlace'
import { reveal } from './StudyShortcuts'
import { recall } from './memory'
const Review = lazy(() => import('./StudyReview'))

type Props = {
  recent: string[]
  saved: string[]
  toggle: (id: string) => void
  count: number
  total: number
  children: ReactNode
  close: () => void
  initial: number
}
export function StudyShelf({ recent, saved, toggle, count, total, children, close, initial }: Props) {
  const [tab, select] = useState(initial)
  const ids = tab === 1 ? saved : recent
  const queue = reviewTopics([...saved, ...recent])
  return (
    <section
      className="studyShelf"
      onClick={(event) => {
        // Selecting the current link does not generate a hashchange. The reader
        // may have moved on since following that link, or closed the activity.
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]')
        if (!link || link.hash !== location.hash) return
        const section = link.hash.split('/')[1]
        if (!section) return
        event.preventDefault()
        requestAnimationFrame(() => reveal(section, document.querySelector('article.chapterPage')))
      }}
    >
      <div className="shelfTabs" role="group" aria-label="Study tools">
        {['Recent', 'Saved', 'Progress', 'Review'].map((title, i) => {
          const Icon = [Clock3, Bookmark, CircleCheck, Brain][i]
          return (
            <button key={title} aria-pressed={tab === i} onClick={() => select(i)}>
              <Icon size={15} />
              {title}
            </button>
          )
        })}
      </div>
      {tab < 2 ? (
        <>
          {ids.length ? (
            <div className="shelfRows">
              {ids.map((id) => {
                const topic = studyTopic(id)!
                const { href, caption } = readingPlace(id)
                const pinned = saved.includes(id)
                const step = topic.guide === id ? recall('step-' + id, 0) : 0
                return (
                  <div className="shelfRow" key={id}>
                    <a href={href} onClick={close}>
                      <span>
                        <small>
                          {topic.kind}
                          {caption ? ' · ' + caption : step > 0 ? ' · Step ' + (step + 1) : ''}
                        </small>
                        {topic.title}
                      </span>
                      <ArrowRight size={16} />
                    </a>
                    <button
                      className="saveLesson"
                      aria-pressed={pinned}
                      aria-label={(pinned ? 'Unsave ' : 'Save ') + topic.title}
                      onClick={() => toggle(id)}
                    >
                      {pinned ? <BookmarkCheck /> : <Bookmark />}
                    </button>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="studyEmpty">
              <p>
                {tab === 1
                  ? 'Use the bookmark at the top of a lesson to keep it here.'
                  : 'Open a lesson and your last step will be waiting here.'}
              </p>
              <a href={tab ? '#curriculum' : '#first-lab'} onClick={close}>
                {tab ? 'Browse curriculum' : 'Start learning'}
                <ArrowRight size={15} />
              </a>
            </div>
          )}
          {!!queue.length && (
            <button className="reviewAction" onClick={() => select(3)}>
              <Brain size={17} />
              Quick review · {Math.min(queue.length, 5)} {queue.length === 1 ? 'question' : 'questions'}
            </button>
          )}
          <p className="localNote">Saved only in this browser.</p>
        </>
      ) : tab === 2 ? (
        <>
          <p>
            {count} of {total} chapters complete
          </p>
          <progress value={count} max={total} aria-label="Chapters completed" />
          <p className="localNote">
            Pass the knowledge check and review your case to finish a chapter. Earlier passes are
            preserved.
          </p>
          <a className="link" href="#skill-check" onClick={close}>
            My learning plan <ArrowRight size={15} />
          </a>
          <div className="results">{children}</div>
        </>
      ) : queue.length ? (
        <LoadPanel layout="review" label="Preparing review questions">
          <Review ids={queue} close={close} />
        </LoadPanel>
      ) : (
        <div className="studyEmpty">
          <p>
            Study a chapter or architecture first. Then come back for a short review of what you learned.
          </p>
          <a href="#first-lab" onClick={close}>
            Start learning <ArrowRight size={15} />
          </a>
        </div>
      )}
    </section>
  )
}
