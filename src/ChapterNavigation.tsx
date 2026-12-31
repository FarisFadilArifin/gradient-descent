import { useContext, useLayoutEffect, useRef, useState } from 'react'
import { CheckCircle2, Circle, List } from 'lucide-react'
import { Dialog } from './Lab'
import { reveal } from './StudyShortcuts'
import { DecisionProgress } from './decisionProgress'
import { ChapterLocation, sections, type Section, savePlace, sectionTitle } from './readingPlace'
import './chapterNavigation.css'

// Use the order of the actual lesson. Some readers combine the lab and the
// knowledge check, and the model guides have a different set of deeper activities.
type Check = 'progress' | 'worked' | 'challenge'
const selector = Object.keys(sections)
  .map((id) => (id === 'trace' ? 'details#trace' : '#' + id))
  .join(',')
const firstSections: Section[] = ['top', 'recap', 'recall', 'code-walk', 'decide', 'diagnose', 'defend']

export function ChapterNavigation({ check }: { check?: Check }) {
  const [address, requested] = useContext(ChapterLocation).split('/')
  const root = useRef<HTMLDivElement>(null)
  const destination = useRef<{ id: Section; y: number } | null>(null)
  const [items, setItems] = useState(firstSections)
  const [open, setOpen] = useState(false)
  const [wide, setWide] = useState(false)
  const [active, setActive] = useState<Section>('top')
  const { checked, reviewed, completed } = useContext(DecisionProgress)

  useLayoutEffect(() => {
    const bar = root.current!
    const article = bar.closest('article')!
    const targets = Array.from(article.querySelectorAll<HTMLElement>(selector)).filter(
      (el) => !(check === 'worked' && el.id === 'challenge'),
    )
    setItems(targets.map((el) => el.id as Section))
    const media = window.matchMedia('(min-width: 1100px)')
    function resize() {
      setWide(media.matches)
      if (media.matches) setOpen(false)
    }
    resize()
    media.addEventListener('change', resize)
    let frame = 0
    function sync() {
      frame = 0
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      const edge = atEnd ? window.innerHeight : 112
      let current: Section = 'top'
      for (const el of targets) {
        // Chromium can report boxes for content inside a closed disclosure.
        if (el.parentElement?.closest('details:not([open])') || !el.getClientRects().length) continue
        if (el.getBoundingClientRect().top > edge) break
        current = el.id as Section
      }
      // Several short sections may share the last possible scroll position.
      // Preserve the button the reader chose until they scroll again.
      if (
        destination.current &&
        (destination.current.y !== window.scrollY ||
          article
            .querySelector('#' + destination.current.id)
            ?.parentElement?.closest('details:not([open])'))
      )
        destination.current = null
      setActive(destination.current?.id ?? current)
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(sync)
    }
    const target = targets.find((el) => el.id === requested)
    if (target) {
      savePlace(address, target.id as Section)
      reveal(target.id, article)
      destination.current = { id: target.id as Section, y: window.scrollY }
    }
    sync()
    // A quick pass over a heading while scrolling shouldn't erase the last activity.
    let timer = 0
    function saveActivity(event: Event) {
      const item = (event.target as Element).closest<HTMLElement>(selector)
      if (item && targets.includes(item)) savePlace(address, item.id as Section)
    }
    function saveReading() {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        const id = bar.querySelector<HTMLElement>('[data-section][aria-current]')?.dataset.section
        const item = targets.find((el) => el.id === id)
        if (item && item.id !== 'top' && !item.matches('details:not([open])'))
          savePlace(address, item.id as Section)
      }, 900)
    }
    article.addEventListener('click', saveActivity)
    article.addEventListener('input', saveActivity)
    window.addEventListener('scroll', saveReading, { passive: true })
    const observer = new ResizeObserver(queue)
    observer.observe(article)
    article.addEventListener('toggle', queue, true)
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      clearTimeout(timer)
      article.removeEventListener('click', saveActivity)
      article.removeEventListener('input', saveActivity)
      window.removeEventListener('scroll', saveReading)
      cancelAnimationFrame(frame)
      observer.disconnect()
      media.removeEventListener('change', resize)
      article.removeEventListener('toggle', queue, true)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [check, address, requested])

  // Keep the current destination in view without moving the lesson itself.
  useLayoutEffect(() => {
    const list = root.current?.querySelector<HTMLElement>(wide ? '.chapterSections' : '.sectionStrip')
    const link = list?.querySelector('[aria-current]')
    if (!list || !link) return
    const box = list.getBoundingClientRect()
    const item = link.getBoundingClientRect()
    if (wide) {
      if (active === 'top') list.scrollTop = 0
      else if (item.bottom > box.bottom) list.scrollTop += item.bottom - box.bottom + 10
      else if (item.top < box.top) list.scrollTop -= box.top - item.top + 10
    } else {
      if (active === 'top') list.scrollLeft = 0
      else if (item.right > box.right - 10 || item.left < box.left + 10) {
        // Start on a whole label, leaving a way back to the previous section.
        const previous = link.previousElementSibling?.getBoundingClientRect()
        const start = previous && item.right - previous.left <= box.width ? previous : item
        list.scrollLeft += start.left - box.left
      }
    }
  }, [wide, active, items])

  function jump(id: Section) {
    const article = root.current?.closest('article') ?? null
    function visit() {
      if (!article?.isConnected) return
      reveal(id, article)
      savePlace(address, id)
      if (id === 'top') window.scrollTo({ top: 0, behavior: 'instant' })
      destination.current = { id, y: window.scrollY }
      setActive(id)
    }
    if (open) {
      setOpen(false)
      // Restore focus after the modal has released the rest of the page.
      requestAnimationFrame(visit)
    } else visit()
  }
  const label = (id: Section) => (id === check ? 'Chapter check' : sectionTitle(address, id))
  const end = Math.max(
    ...['worked', 'visual-check', 'prediction', 'defend', check ?? 'progress'].map((id) =>
      items.indexOf(id as Section),
    ),
    firstSections.length - 1,
  )
  const goals = check && (
    <div className="chapterGoals">
      <strong>
        {completed ? 'Chapter complete' : 'Chapter progress'}
        <span>{completed ? 2 : Number(checked) + Number(reviewed)} / 2</span>
      </strong>
      {(
        [
          ['diagnose', 'Case review', reviewed || completed],
          [check, 'Quiz', checked],
        ] as const
      ).map(([id, title, done]) => (
        <button key={id} onClick={() => jump(id)} data-done={done}>
          {done ? <CheckCircle2 /> : <Circle />}
          <span className="srOnly">{done ? 'Done. ' : 'To do. '}</span>
          {title}
        </button>
      ))}
    </div>
  )
  function links(start: number, stop: number, strip = false) {
    return items.slice(start, stop).map((id) => {
      return (
        <button
          key={id}
          data-jump={strip ? undefined : id}
          data-section={id}
          aria-current={active === id ? 'location' : undefined}
          onClick={() => jump(id)}
        >
          {label(id)}
        </button>
      )
    })
  }
  const menu = (
    <nav className="chapterSections" aria-label="On this page">
      {wide && <div className="chapterSectionsTitle">In this chapter</div>}
      <div className="sectionList">
        {links(0, end + 1)}
        {end + 1 < items.length && <div className="chapterSectionsTitle">Go deeper</div>}
        {links(end + 1, items.length)}
      </div>
      {goals}
    </nav>
  )

  return (
    <div className="chapterNavigator" ref={root}>
      {wide ? (
        menu
      ) : (
        <>
          <div className="mobileSections">
            <div className="studyShortcuts" role="group" aria-label="On this page">
              <button
                aria-label="All sections"
                title="All sections"
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
              >
                <List size={18} />
              </button>
            </div>
            <nav className="sectionStrip" aria-label="Chapter sections">
              {links(0, items.length, true)}
            </nav>
          </div>
          {open && (
            <Dialog title="In this chapter" close={() => setOpen(false)}>
              {menu}
            </Dialog>
          )}
        </>
      )}
    </div>
  )
}
