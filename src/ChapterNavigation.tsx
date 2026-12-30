import { useContext, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowUp,
  Braces,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Compass,
  List,
  BookOpen,
  Brain,
  Microscope,
  PencilLine,
  FlaskConical,
  SquareCheck,
  Sigma,
  CodeXml,
  Box,
  ScanSearch,
  Layers,
  Lightbulb,
  Library,
  Workflow,
} from 'lucide-react'
import { Dialog } from './Lab'
import { reveal } from './StudyShortcuts'
import { DecisionProgress } from './decisionProgress'
import './chapterNavigation.css'

// Use the order of the actual lesson. Some readers combine the lab and the
// knowledge check, and the model guides have a different set of deeper activities.
const sections = {
  top: ['Guided example', BookOpen],
  recall: ['Recall', Brain],
  'code-walk': ['Trace code', Braces],
  decide: ['When to use it', Compass],
  diagnose: ['Diagnose a failure', Microscope],
  defend: ['Defend your decision', PencilLine],
  worked: ['Practice', FlaskConical],
  prediction: ['Predict the next word', Workflow],
  progress: ['Chapter check', SquareCheck],
  'visual-check': ['Check this example', SquareCheck],
  stability: ['3D training lab', Box],
  math: ['Work through the math', Sigma],
  cache: ['Reuse earlier work', Layers],
  code: ['Run Python', CodeXml],
  trace: ['Run Python', CodeXml],
  diagnosis: ['Debug the model', Microscope],
  study: ['Research', Library],
  challenge: ['Challenge', ScanSearch],
  'gradient-probe': ['Debug gradients', Workflow],
  mechanism: ['Experiment', FlaskConical],
  'model-research': ['Research', Library],
  puzzle: ['One step further', Lightbulb],
} as const
type Section = keyof typeof sections
type Check = 'progress' | 'worked' | 'challenge'
const selector = Object.keys(sections)
  .map((id) => (id === 'trace' ? 'details#trace' : '#' + id))
  .join(',')
const firstSections: Section[] = ['top', 'recall', 'code-walk', 'decide', 'diagnose', 'defend']

export function ChapterNavigation({ check }: { check?: Check }) {
  const root = useRef<HTMLDivElement>(null)
  const destination = useRef<{ id: Section; y: number } | null>(null)
  const [items, setItems] = useState(firstSections)
  const [wide, setWide] = useState(false)
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [active, setActive] = useState<Section>('top')
  const { checked, reviewed, completed } = useContext(DecisionProgress)

  useLayoutEffect(() => {
    const bar = root.current!
    const article = bar.closest('article')!
    const targets = Array.from(article.querySelectorAll<HTMLElement>(selector)).filter(
      (el) => !(check === 'worked' && el.id === 'challenge'),
    )
    setItems(targets.map((el) => el.id as Section))
    const desktop = window.matchMedia('(min-width: 1160px)')
    let frame = 0
    function sync() {
      frame = 0
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      const edge = atEnd ? window.innerHeight : desktop.matches ? 110 : 82
      let current: Section = 'top'
      for (const el of targets) {
        if (!el.getClientRects().length) continue
        if (el.getBoundingClientRect().top > edge) break
        current = el.id as Section
      }
      // Several short sections may share the last possible scroll position.
      // Preserve the button the reader chose until they scroll again.
      if (destination.current?.y !== window.scrollY) destination.current = null
      setActive(destination.current?.id ?? current)
      setPinned(!desktop.matches && bar.getBoundingClientRect().top <= 0)
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(sync)
    }
    function resize() {
      setWide(desktop.matches)
      if (desktop.matches) setOpen(false)
      queue()
    }
    setWide(desktop.matches)
    sync()
    const observer = new ResizeObserver(queue)
    observer.observe(article)
    article.addEventListener('toggle', queue, true)
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      article.removeEventListener('toggle', queue, true)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', resize)
    }
  }, [check])

  function jump(id: Section) {
    const article = root.current?.closest('article') ?? null
    function visit() {
      if (!article?.isConnected) return
      reveal(id, article)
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
  const position = Math.max(0, items.indexOf(active))
  const label = (id: Section) =>
    id === check
      ? 'Chapter check'
      : id === 'worked' && check === 'challenge'
        ? 'Live training lab'
        : sections[id][0]
  const end = Math.max(
    ...['worked', 'visual-check', 'prediction', check ?? 'progress'].map((id) =>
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
  function links(start: number, stop: number) {
    return items.slice(start, stop).map((id) => {
      const Icon = sections[id][1]
      return (
        <button
          key={id}
          data-jump={id}
          aria-current={active === id ? 'location' : undefined}
          onClick={() => jump(id)}
        >
          <Icon />
          {label(id)}
        </button>
      )
    })
  }
  const menu = (
    <nav className="chapterSections" aria-label="On this page">
      {goals}
      {wide && <div className="chapterSectionsTitle">In this chapter</div>}
      <div className={wide ? 'studyShortcuts' : 'sectionList'}>
        {links(0, end + 1)}
        {end + 1 < items.length && <div className="chapterSectionsTitle">Go deeper</div>}
        {links(end + 1, items.length)}
      </div>
    </nav>
  )

  return (
    <div className="chapterNavigator" ref={root}>
      {wide ? (
        menu
      ) : (
        <>
          <div className="mobileSections" data-pinned={pinned}>
            {pinned ? (
              <>
                <button
                  className="sectionLocation"
                  aria-label={'Sections, current section ' + label(active)}
                  onClick={() => setOpen(true)}
                  aria-haspopup="dialog"
                >
                  <span>
                    {position + 1} / {items.length}
                  </span>
                  <strong>{label(active)}</strong>
                  <ChevronDown />
                </button>
                <button
                  className="sectionMove"
                  aria-label="Previous section"
                  disabled={!position}
                  onClick={() => jump(items[position - 1])}
                >
                  <ChevronLeft />
                </button>
                <button
                  className="sectionMove"
                  aria-label={position === items.length - 1 ? 'Back to top' : 'Next section'}
                  onClick={() => jump(items[position + 1] ?? 'top')}
                >
                  {position === items.length - 1 ? <ArrowUp /> : <ChevronRight />}
                </button>
              </>
            ) : (
              <div className="studyShortcuts" role="group" aria-label="On this page">
                <button aria-haspopup="dialog" onClick={() => setOpen(true)}>
                  <List />
                  Sections
                </button>
                <button onClick={() => jump('code-walk')}>
                  <Braces />
                  Trace code
                </button>
                <button onClick={() => jump('decide')}>
                  <Compass />
                  When to use it
                </button>
              </div>
            )}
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
