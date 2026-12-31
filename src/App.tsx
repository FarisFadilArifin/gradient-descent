import { lazy, useEffect, useRef, useState, type CSSProperties } from 'react'
import { LoadPanel } from './Loading'
import { ChapterLocation, readingPlace } from './readingPlace'
import { useStableCollapse } from './useStableCollapse'
import { DecisionProgress, useChapterProgress } from './decisionProgress'
import { practicePages, PracticeLinks } from './PracticeLinks'

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Menu,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  FlaskConical,
  GraduationCap,
  ListOrdered,
  Moon,
  LayoutGrid,
  List,
  Scan,
  Minimize2,
  ArrowUpRight,
  FolderOpen,
  CodeXml,
  Search,
  Sigma,
  Sun,
} from 'lucide-react'

import '@fontsource-variable/inter'
import './styles.css'
import { Course, Dialog } from './Lab'
import { Field, Plate } from './Field'
import { remember, recall, useSaved, readSetting, writeSetting } from './memory'
import { Artwork } from './Art'
import { lessons } from './course'
import { terms, type Term } from './terms'
import { CourseSearch } from './CourseSearch'
import { modules } from './path'
import {
  flowChapter,
  readingModules,
  order as courseOrder,
  quizIds,
  supplementById,
} from './readingOrder'
const ResearchIndex = lazy(() => import('./ResearchIndex'))
const PracticeHub = lazy(() => import('./PracticeHub'))

import '@fontsource/instrument-serif/latin-400-italic.css'
import './academy.css'
import './builds.css'
import '@fontsource/instrument-serif/latin-400.css'
import './journal.css'
import './visuals.css'
import { visuals } from './visuals'
import { deep } from './deep'
import './openings.css'
import { Overview, paths } from './Paths'
import { numpyRoute, numpyTitle, numpyTopics } from './numpyPathInfo'
const NumpyPath = lazy(() => import('./NumpyPath'))
import { CourseMap } from './CourseMap'
import { starterById } from './startPath'
import './studio.css'
import './guided.css'
import './reader.css'
import { CaseIndex } from './CaseIndex'
import { studies } from './caseCatalog'
import './architectureLab.css'
import { architectures } from './architectures'
import './courseFlow.css'
import './journey.css'
import './courseJourney.css'
import './studyShelf.css'
import './theme.css'
import './readerTheme.css'
import './catalogTheme.css'
import { StudyShelf } from './StudyShelf'
import { recentTopics, studyTopic, reviewTopics } from './studyHistory'
const ArchitectureReader = lazy(() => import('./ArchitectureReader'))
const CaseReader = lazy(() => import('./CaseReader'))
const Reader = lazy(() => import('./ChapterReader').then((m) => ({ default: m.ChapterReader })))
const Guide = lazy(() => import('./Guide').then((m) => ({ default: m.Guide })))
const Project = lazy(() => import('./Project'))
const FirstLab = lazy(() => import('./FirstLab.tsx').then((m) => ({ default: m.FirstLab })))
const Training = lazy(() => import('./TrainingLab').then((m) => ({ default: m.TrainingLab })))
const Regression = lazy(() => import('./Plots').then((m) => ({ default: m.Regression })))
const Logistic = lazy(() => import('./Plots').then((m) => ({ default: m.Logistic })))
const Overfit = lazy(() => import('./Plots').then((m) => ({ default: m.Overfit })))
const Neural = lazy(() => import('./Neural').then((m) => ({ default: m.Neural })))
const Convolution = lazy(() => import('./Neural').then((m) => ({ default: m.Convolution })))
const Language = lazy(() => import('./Language').then((m) => ({ default: m.Language })))
const DeepLab = lazy(() => import('./DeepLab').then((m) => ({ default: m.DeepLab })))

const chess = lazy(() => import('./ChessLab').then((m) => ({ default: m.ChessLab })))
const vision = lazy(() => import('./VisionLab').then((m) => ({ default: m.VisionLab })))
const movies = lazy(() => import('./AppliedLab').then((m) => ({ default: m.MovieLab })))
const sensors = lazy(() => import('./AppliedLab').then((m) => ({ default: m.SensorLab })))
const specialty = [chess, vision, movies, sensors]
const Foundation = lazy(() => import('./Foundation').then((m) => ({ default: m.Foundation })))
function story(
  name: 'Descent' | 'Race' | 'Activations' | 'Boost' | 'Penalties' | 'SearchLab' | 'Context',
) {
  return lazy(() => import('./Stories').then((m) => ({ default: m[name] })))
}

const tabs = ['Experiment', 'Steps', 'Math', 'Quiz', 'Visual', 'PyTorch']
const tabIcons = [FlaskConical, ListOrdered, Sigma, GraduationCap, Scan, CodeXml]
const torchRoute = (address: string) =>
  address.startsWith('torch-') && modules[5].ids.includes(address.slice(6))
const sections: Record<string, string> = {
  'neural-networks': '01 · Core networks',
  'word-vectors': '02 · Language, sequences and sound',
  autoencoders: '03 · Generative models',
  'graph-networks': '04 · Graphs, representation and control',
}
const views: Record<string, React.ComponentType> = {
  'gradient-descent': story('Descent'),
  optimizers: story('Race'),
  activations: story('Activations'),
  'gradient-boosting': story('Boost'),
  regularization: story('Penalties'),
  'hyperparameter-search': story('SearchLab'),
  'attention-in-context': story('Context'),
  'linear-regression': Regression,
  'logistic-regression': Logistic,
  overfitting: Overfit,
  'neural-networks': () => <Neural />,
  backpropagation: () => <Neural train />,
  convolution: Convolution,
  attention: () => <Language />,
  transformers: () => <Language decoder />,
}

const lookup = (slug: string) => lessons.findIndex((l) => l.id === slug)
const ordered = readingModules.flatMap((m) => m.ids)
const number = (n: number) => String(n + 1).padStart(2, '0')
const palette = (i: number) => ({ '--tint': modules[i].color }) as CSSProperties
const route = () => location.hash.slice(1)
export function App() {
  const [current, go] = useState(route)
  const [address, section] = current.split('/')
  const page = useStableCollapse(address)
  const visual = visuals.findIndex((v) => address === 'visual-' + v.id)
  const slug = torchRoute(address) ? address.slice(6) : (visuals[visual]?.link ?? address)
  const id = lookup(slug),
    lesson = lessons[id]
  const project = modules.findIndex((_, i) => slug === 'project-' + (i + 1))
  const mod = modules.findIndex((m, i) => m.ids.includes(slug) || slug === 'module-' + (i + 1))
  const m = readingModules[mod],
    pos = ordered.indexOf(slug)
  const View = deep.some((d) => d.id === slug)
    ? DeepLab
    : (specialty[mod - 8] ?? views[slug] ?? Foundation)
  const architecture = architectures.find((a) => 'model-' + a.id === slug)
  const models = /^architectures(-[0-6])?$/.test(slug) || !!architecture
  const projects = slug === 'projects'
  const guide = slug === 'study-guide'
  const pathIndex = paths.findIndex((_, i) => slug === 'path-' + (i + 1))
  const path = paths[pathIndex]
  const numpy = address === numpyRoute
  const catalog = slug === 'curriculum' || !!path
  const wing = slug === 'wing-study'
  const firstLab = slug === 'first-lab'
  const standalone = supplementById.get(slug) ?? starterById(slug)
  const research = slug === 'research'
  const practice = practicePages.find((p) => p.id === slug)
  const cases = slug === 'cases'
  const caseIndex = studies.findIndex((s) => slug === 'case-' + s.id)
  const study = studies[caseIndex]
  const home =
    !numpy &&
    !practice &&
    !research &&
    !models &&
    !cases &&
    !study &&
    visual < 0 &&
    mod < 0 &&
    project < 0 &&
    !projects &&
    !guide &&
    !catalog &&
    !wing &&
    !standalone
  const [tab, setTab] = useState(() =>
    torchRoute(address) ? 5 : visual >= 0 || section ? 4 : recall('lesson-tab-' + slug, 4),
  )
  const [menu, toggleMenu] = useState(false)
  const reading = !!standalone || (lesson && tab === 4)
  const returnPoint = useRef(0)
  function openWorkspace(i: number) {
    if (reading) returnPoint.current = window.scrollY
    switchTab(i)
    if (i === 4) requestAnimationFrame(() => window.scrollTo(0, returnPoint.current))
    else window.scrollTo(0, 0)
  }
  function switchTab(index: number) {
    toggleMenu(false)
    if (index === 5 || torchRoute(address)) {
      const next = index === 5 ? 'torch-' + slug : slug
      history.replaceState(null, '', '#' + next)
      go(next)
    }
    setTab(index)
  }
  const [focus, setFocus] = useSaved('focus', false)
  const [outline, showOutline] = useState(false)
  const [last, saveLast] = useSaved('last', '')
  const [historyList, setHistoryList] = useSaved<string[]>('recent', studyTopic(last) ? [last] : [])
  const [bookmarks, setBookmarks] = useSaved<string[]>('bookmarks', [])
  const recent = historyList.filter((id) => studyTopic(id))
  const saved = bookmarks.filter((id) => studyTopic(id))
  const pinned = saved.includes(address)
  const toggleSaved = (id: string) =>
    setBookmarks((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]))
  useEffect(() => {
    if (!studyTopic(address)) return
    saveLast(address)
    setHistoryList((prev) => recentTopics(prev, address))
  }, [address, saveLast, setHistoryList])
  useEffect(() => {
    if (lesson && visual < 0) remember('lesson-tab-' + slug, tab)
  }, [slug, lesson, tab, visual])
  const [list, toggleList] = useState(() => readSetting('layout') === 'list')
  const [dark, theme] = useState(() => readSetting('journal-theme') === 'dark')
  function toggleTheme() {
    theme(!dark)
    writeSetting('journal-theme', dark ? 'light' : 'dark')
  }
  const { complete, pass, progress } = useChapterProgress(visual >= 0 ? address : slug)
  const [modal, open] = useState<'search' | 'glossary' | 'progress' | 'menu' | 'review' | null>(null)
  const [term, read] = useState<Term | null>(null)
  const [q, search] = useState('')
  const [preview] = useState(() => ({ current: false }))
  const count = complete.filter(Boolean).length
  const passed = new Set(quizIds.filter((_, i) => complete[i]))
  // Keep the last visit in Recent. After a quiz, suggest the next unfinished
  // chapter in course order, including when the learner started mid-course.
  const lastChapter = courseOrder.indexOf(last)
  const continueLast = !!studyTopic(last) && !passed.has(last)
  const remaining = courseOrder.slice(lastChapter + 1).concat(courseOrder.slice(0, lastChapter + 1))
  const next = remaining.find((s) => !passed.has(s))
  const destination = continueLast ? last : !count ? 'first-lab' : next === undefined ? 'projects' : next
  const { href: resume, caption } = readingPlace(destination)
  const resumeTitle =
    continueLast || count
      ? (studyTopic(destination)?.title ?? 'Course projects') + (caption ? ' · ' + caption : '')
      : ''
  const returnFromWing = recent.find((id) => id !== 'wing-study')
  const viewMode = (
    <div className="viewMode">
      {[LayoutGrid, List].map((Icon, i) => (
        <button
          key={i}
          aria-label={i ? 'List view' : 'Grid view'}
          title={i ? 'List view' : 'Grid view'}
          aria-pressed={list === !!i}
          onClick={() => {
            toggleList(!!i)
            writeSetting('layout', i ? 'list' : 'grid')
          }}
        >
          <Icon />
        </button>
      ))}
    </div>
  )
  function navigate(i: number | string) {
    open(null)
    read(null)
    setTab(4)
    location.hash = typeof i === 'string' ? i : lessons[i].id
    window.scrollTo(0, 0)
  }
  function find(glossary = false) {
    read(null)
    search('')
    open(glossary ? 'glossary' : 'search')
  }
  useEffect(() => {
    const hash = () => {
      const s = route()
      returnPoint.current = 0
      go(s)
      showOutline(false)
      toggleMenu(false)
      setTab(torchRoute(s) ? 5 : 4)
      open(null)
      read(null)
      window.scrollTo(0, 0)
    }
    const key = (e: KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        find()
      }
    }
    window.addEventListener('hashchange', hash)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('hashchange', hash)
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    const pageTitle =
      (numpy ? numpyTopics.find(([id])=>id===section)?.[1] ?? numpyTitle : undefined) ??
      practice?.title ??
      (research ? 'Research track' : undefined) ??
      architecture?.title ??
      (models ? 'Model architectures' : undefined) ??
      study?.title ??
      (cases ? 'Architecture lab' : undefined) ??
      visuals[visual]?.title ??
      standalone?.title ??
      lesson?.title ??
      m?.title ??
      modules[project]?.project ??
      path?.title ??
      (firstLab
        ? 'How machines learn'
        : projects
          ? 'Projects'
          : guide
            ? 'Study guide'
            : catalog
              ? 'Curriculum'
              : wing
                ? 'How machines see'
                : undefined)
    document.title = !pageTitle
      ? 'Gradient Descent · Learn how AI works'
      : pageTitle.toLowerCase() === 'gradient descent'
        ? 'How gradient descent works · Gradient Descent'
        : pageTitle + ' · Gradient Descent'
  }, [
    lesson,
    m,
    project,
    projects,
    guide,
    catalog,
    wing,
    visual,
    firstLab,
    standalone,
    path,
    numpy,
    section,
    cases,
    study,
    models,
    architecture,
    practice,
    research,
  ])
  return (
    <div
      ref={page}
      className={
        'app academy journal studio' +
        (dark ? ' dark' : '') +
        (lesson && focus ? ' concentrating' : '') +
        (lesson || standalone || study ? ' studying' : '') +
        (reading || study || architecture ? ' bookMode' : '') +
        (study ? ' axReading' : '') +
        (home ? ' axHome' : '')
      }
    >
      <a
        className="skipContent"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main-content')?.focus({ preventScroll: true })
        }}
      >
        Skip to content
      </a>
      <header className="topline">
        <div className="shell topbar">
          <a className="wordmark" href="#home">
            <svg viewBox="0 0 100 100" width="34" height="34" aria-hidden="true">
              <use href="/gradient-descent.svg?v=field#field" />
            </svg>
            <span>
              Gradient <span>Descent</span>
            </span>
          </a>
          {reading || study || architecture ? (
            <nav className="readerNav" aria-label="Main">
              <a href="#curriculum">Curriculum</a>
              <a href="#study-guide">Study guide</a>
              <a href="#cases">Lab</a>
              <button onClick={() => find(true)}>Glossary</button>
            </nav>
          ) : lesson ? (
            <div className="courseCrumb">
              <a
                href={lesson ? '#module-' + (mod + 1) : '#home'}
                aria-label={lesson ? 'Back to ' + m.title : 'Back to overview'}
              >
                <ArrowLeft />
              </a>
              <div>{firstLab ? 'How machines learn' : lesson.title}</div>
            </div>
          ) : (
            <div className="navigation" role="navigation" aria-label="Main">
              <a className={home || wing ? 'active' : ''} href="#home">
                Overview
              </a>
              <a className={models || catalog || m || research ? 'active' : ''} href="#curriculum">
                Curriculum
              </a>
              <a className={practice ? 'active' : ''} href="#skill-check">
                Practice
              </a>
              <a href="#cases" className={cases ? 'active' : ''}>
                Lab
              </a>
              <a className={project >= 0 || projects ? 'active' : ''} href="#projects">
                Projects
              </a>
              <button onClick={() => find(true)}>Glossary</button>
              <a className={guide ? 'active' : ''} href="#study-guide">
                <span className="studyWord">Study </span>guide
              </a>
            </div>
          )}
          <div className="tools row">
            {studyTopic(address) && (
              <button
                className="saveLesson"
                aria-pressed={pinned}
                title={pinned ? 'Remove from My study' : 'Save to My study'}
                aria-label={pinned ? 'Remove from My study' : 'Save to My study'}
                onClick={() => toggleSaved(address)}
              >
                {pinned ? <BookmarkCheck /> : <Bookmark />}
              </button>
            )}
            {lesson && !reading && (
              <button
                className="openTools"
                onClick={() => toggleMenu(true)}
                aria-label="Lesson menu"
                aria-expanded={menu}
              >
                <ListOrdered />
                <span>Lesson menu</span>
              </button>
            )}
            <button className="quickfind" onClick={() => find()} aria-label="Search lessons and terms">
              <Search />
              <span>Search</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              className="icon"
              aria-label={'Switch to ' + (dark ? 'light' : 'dark') + ' theme'}
              onClick={toggleTheme}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="courseProgress"
              onClick={() => open('progress')}
              aria-label="My study and progress"
              title={count + ' of ' + quizIds.length + ' chapters complete'}
            >
              <svg viewBox="0 0 30 30">
                <circle cx="15" cy="15" r="12" className="track" />
                <circle
                  cx="15"
                  cy="15"
                  r="12"
                  pathLength="100"
                  strokeDasharray={(100 * count) / quizIds.length + ' 100'}
                />
              </svg>
              <span>My study</span>
            </button>
            <button className="journeyMenu" aria-label="Navigation" onClick={() => open('menu')}>
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>
      <DecisionProgress.Provider value={progress}>
        <div className="shell bodycontent" role="main" id="main-content" tabIndex={-1}>
          {numpy && <LoadPanel layout="page" label="Opening NumPy path"><NumpyPath step={section}/></LoadPanel>}
          {practice && (
            <LoadPanel layout="page" label="Opening practice" key={practice.id}>
              <PracticeHub page={practice} passed={passed} />
            </LoadPanel>
          )}
          {research && (
            <LoadPanel layout="page" label="Opening research track">
              <ResearchIndex passed={passed} blocked={!!modal} />
            </LoadPanel>
          )}
          {cases && <CaseIndex />}
          {study && (
            <LoadPanel layout="reader" label="Opening experiment" key={study.id}>
              <CaseReader id={study.id} />
            </LoadPanel>
          )}
          {home && (
            <Overview
              {...{ dark, resume, resumeTitle }}
              nextUp={!continueLast && count > 0}
              onReview={reviewTopics([...saved, ...recent]).length ? () => open('review') : undefined}
              blocked={!!modal}
              passed={passed}
            />
          )}
          {reading && (
            <LoadPanel layout="reader" label="Opening chapter" key={address}>
              <ChapterLocation.Provider value={current}>
                <Reader
                  slug={slug}
                  complete={complete}
                  clip={visual}
                  blocked={!!modal}
                  pass={pass}
                  openLab={openWorkspace}
                >
                  {firstLab && (
                    <LoadPanel layout="panel" label="Loading practice lab">
                      <FirstLab blocked={!!modal} />
                    </LoadPanel>
                  )}
                </Reader>
              </ChapterLocation.Provider>
            </LoadPanel>
          )}
          {models && (
            <LoadPanel layout={architecture ? 'reader' : 'page'} label="Opening model" key={slug}>
              <ChapterLocation.Provider value={current}>
                <ArchitectureReader item={architecture} blocked={!!modal} />
              </ChapterLocation.Provider>
            </LoadPanel>
          )}
          {wing && (
            <Field
              key={wing ? 'study' : 'cover'}
              guided={wing}
              paused={!!modal}
              resume={returnFromWing ? '#' + returnFromWing : resume}
              resumeTitle={returnFromWing ? studyTopic(returnFromWing)!.title : resumeTitle}
            />
          )}
          {catalog && (
            <CourseMap key={slug} {...{ pathIndex, passed, resume, resumeTitle, list, last }}>
              {viewMode}
            </CourseMap>
          )}
          {projects && (
            <div className="caseIntro">
              <div>
                <div className="kicker">Applied practice</div>
                <h1>Course projects</h1>
                <p>
                  Turn each module into a portfolio piece. Download a dataset, work through a brief and
                  check your conclusions.
                </p>
              </div>
              <Artwork index={7} />
            </div>
          )}
          {projects && (
            <>
              <PracticeLinks />
              <div className="between gridTitle">
                <h2>Project briefs</h2>
                {viewMode}
              </div>
              <section className={'catalog' + (list ? ' asList' : '')}>
                {modules.map((_, j) => {
                  const i = (j + 8) % modules.length
                  const item = modules[i]
                  const steps = item.tasks.filter(
                    (_, j) => readSetting('project-' + i + '-' + j) === 'yes',
                  ).length
                  return (
                    <a className="moduleCard" key={i} style={palette(i)} href={'#project-' + (i + 1)}>
                      <div className="between cardHead">
                        <span className="kicker">Project {number(i)}</span>
                        <ArrowUpRight />
                      </div>
                      {i >= 8 && i <= 10 ? <Plate index={i - 8} /> : <Artwork index={i} />}
                      <div className="cardText">
                        <h3>{item.project}</h3>
                        <p>{item.brief}</p>
                        <div className="meta row">
                          <FolderOpen />
                          {steps} of {item.tasks.length} steps
                        </div>
                      </div>
                    </a>
                  )
                })}
              </section>
            </>
          )}
          {guide && (
            <LoadPanel layout="page" label="Opening study guide">
              <Guide />
            </LoadPanel>
          )}
          {project >= 0 && (
            <>
              <a className="back" href="#projects">
                <ArrowLeft />
                All projects
              </a>
              <LoadPanel layout="page" label="Loading project" key={project}>
                <Project index={project} />
              </LoadPanel>
            </>
          )}
          {m && !lesson && (
            <>
              <a className="back" href="#curriculum">
                <ArrowLeft />
                Curriculum
              </a>
              <section className="caseIntro" style={palette(mod)}>
                <div>
                  <div className="kicker">Module {number(mod)}</div>
                  <h1>{m.title}</h1>
                  <p>{m.intro}</p>
                  {mod === 5 && (
                    <div className="moduleRoutes">
                      <a className="primary" href="#torch-neural-networks">
                        <CodeXml /> Start building in PyTorch <ArrowRight />
                      </a>
                      <a href="#architectures">
                        Explore {architectures.length} architectures <ArrowRight size={16} />
                      </a>
                    </div>
                  )}
                </div>
                {mod >= 8 && mod <= 10 ? <Plate index={mod - 8} /> : <Artwork index={mod} />}
              </section>
              <div className="lessonList">
                {readingModules[mod].ids.map((s, j) => {
                  const l = supplementById.get(s) ?? lessons[lookup(s)]
                  return (
                    <a key={s} href={'#' + s} data-section={mod === 5 ? sections[s] : undefined}>
                      <span className="stepNo">{passed.has(s) ? <CircleCheck /> : number(j)}</span>
                      <div>
                        <h3>{l.title}</h3>
                        <p>{l.subtitle}</p>
                      </div>
                      <ArrowRight />
                    </a>
                  )
                })}
                <a href={'#project-' + (mod + 1)} className="assignmentLink">
                  <span className="stepNo">
                    <FolderOpen />
                  </span>
                  <div>
                    <small>Module project</small>
                    <h3>{m.project}</h3>
                  </div>
                  <ArrowRight />
                </a>
              </div>
            </>
          )}
          {lesson && !reading && (
            <>
              {focus && (
                <div className="focusBar">
                  <h1>{lesson.title}</h1>
                  <button className="focusToggle" onClick={() => setFocus(false)}>
                    <Minimize2 />
                    Exit focus
                  </button>
                </div>
              )}
              <div className="workNav">
                <button onClick={() => openWorkspace(4)}>
                  <ArrowLeft /> Read chapter
                </button>
                <div className="lessonModes">
                  {(mod === 5 ? [0, 1, 2, 5] : [0, 1, 2]).map((i) => (
                    <button key={i} aria-pressed={tab === i} onClick={() => switchTab(i)}>
                      {tabs[i]}
                    </button>
                  ))}
                </div>
              </div>
              {menu && (
                <Dialog title={lesson.title} close={() => toggleMenu(false)}>
                  <p>{lesson.subtitle}</p>
                  <div className="lessonTools">
                    {(mod === 5 ? [4, 0, 1, 2, 5, 3] : [4, 0, 1, 2, 3]).map((i) => {
                      const Icon = tabIcons[i]
                      return (
                        <button
                          key={i}
                          aria-pressed={tab === i}
                          onClick={() => {
                            openWorkspace(i)
                          }}
                        >
                          <Icon />
                          {i === 4 ? 'Read chapter' : tabs[i]}
                          {i === 3 && complete[id] && <CircleCheck />}
                        </button>
                      )
                    })}
                    <button
                      onClick={() => {
                        setFocus(!focus)
                        toggleMenu(false)
                      }}
                    >
                      {focus ? <Minimize2 /> : <Scan />}
                      {focus ? 'Exit focus' : 'Focus'}
                    </button>
                    <button
                      onClick={() => {
                        toggleMenu(false)
                        find(true)
                      }}
                    >
                      <BookOpen /> Glossary
                    </button>
                  </div>
                  <div className="between adjacentLessons">
                    <button
                      className="square"
                      aria-label="Previous lesson"
                      disabled={pos === 0}
                      onClick={() => navigate(ordered[pos - 1])}
                    >
                      <ChevronLeft />
                    </button>
                    <button aria-expanded={outline} onClick={() => showOutline(!outline)}>
                      Lesson {m.ids.indexOf(slug) + 1} of {m.ids.length} · {m.title}
                    </button>
                    <button
                      className="square"
                      aria-label="Next lesson"
                      disabled={pos === ordered.length - 1}
                      onClick={() => navigate(ordered[pos + 1])}
                    >
                      <ChevronRight />
                    </button>
                  </div>
                  {outline && (
                    <div className="results">
                      {m.ids.map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            toggleMenu(false)
                            navigate(s)
                          }}
                        >
                          {(supplementById.get(s) ?? lessons[lookup(s)]).title}
                        </button>
                      ))}
                    </div>
                  )}
                  <a className="link" href={'#module-' + (mod + 1)}>
                    All lessons in this module <ArrowRight />
                  </a>
                </Dialog>
              )}
              {tab === 5 && mod === 5 && (
                <LoadPanel layout="panel" label="Opening training notebook" key={slug}>
                  <Training slug={slug} blocked={!!modal || menu} quiz={() => switchTab(3)} />
                </LoadPanel>
              )}
            </>
          )}
          {lesson && tab !== 4 && tab !== 5 && (
            <Course.Provider
              key={slug}
              value={{
                id,
                focus,
                tab,
                tabTo: setTab,
                pass,
                paused: !!modal || menu,
                preview,
                next: () => {
                  if (m.ids.at(-1) === slug) location.hash = 'project-' + (mod + 1)
                  else navigate(ordered[pos + 1])
                },
                term: (t) => {
                  read(t)
                  open('glossary')
                  search('')
                },
              }}
            >
              <LoadPanel layout="panel" label={tab === 3 ? 'Opening quiz' : 'Opening experiment'}>
                <View />
              </LoadPanel>
            </Course.Provider>
          )}
        </div>
      </DecisionProgress.Provider>
      {modal && (
        <Dialog
          title={
            term ??
            (modal === 'glossary'
              ? 'Glossary'
              : modal === 'search'
                ? 'Search Gradient Descent'
                : modal === 'menu'
                  ? 'Navigation'
                  : 'My study')
          }
          close={() => {
            open(null)
            read(null)
          }}
        >
          {modal === 'menu' ? (
            <div className="results mobileDestinations">
              {[
                'Overview',
                'Curriculum',
                'Model architectures',
                'Lab',
                'Projects',
                'Study guide',
                'Practice & learning plan',
              ].map((name, i) => (
                <a
                  className="link"
                  key={name}
                  href={
                    '#' +
                    [
                      'home',
                      'curriculum',
                      'architectures',
                      'cases',
                      'projects',
                      'study-guide',
                      'skill-check',
                    ][i]
                  }
                  onClick={() => open(null)}
                >
                  {name}
                  <ArrowRight />
                </a>
              ))}
              <button onClick={() => open('progress')}>
                My study <ArrowRight />
              </button>
              <button onClick={() => find(true)}>
                Glossary <ArrowRight />
              </button>
              <button onClick={toggleTheme}>
                {dark ? 'Use light theme' : 'Use dark theme'} {dark ? <Sun /> : <Moon />}
              </button>
            </div>
          ) : modal === 'progress' || modal === 'review' ? (
            <StudyShelf
              saved={saved}
              recent={recent}
              toggle={toggleSaved}
              count={count}
              total={quizIds.length}
              close={() => open(null)}
              initial={modal === 'review' ? 3 : 0}
            >
              {courseOrder.map((id) => {
                const { href, caption } = readingPlace(id)
                const Icon = lessons[lookup(id)]?.icon ?? BookOpen
                return (
                  <a
                    key={id}
                    className="link progressStarter"
                    href={href}
                    aria-current={id === address ? 'page' : undefined}
                    onClick={() => open(null)}
                  >
                    <Icon />
                    <span>
                      {studyTopic(id)?.title}
                      {!passed.has(id) && caption && <small>{caption}</small>}
                    </span>
                    {passed.has(id) && <Check className="passed" aria-label="Completed" />}
                  </a>
                )
              })}
            </StudyShelf>
          ) : term ? (
            <>
              <button className="link" onClick={() => read(null)}>
                <ArrowLeft /> {modal === 'search' ? 'Results' : 'Glossary'}
              </button>
              <h3>{terms[term][0]}</h3>
              <p>{terms[term][1]}</p>
              {['Vanishing gradient', 'Exploding gradient', 'Gradient clipping', 'Saturation'].includes(
                term,
              ) && (
                <a
                  href={'#' + flowChapter.id}
                  className="link"
                  onClick={() => {
                    open(null)
                    read(null)
                  }}
                >
                  Trace the gradient in 3D <ArrowRight size={16} />
                </a>
              )}
              <div className="formula">
                <b>Example</b>
                <p>{terms[term][2]}</p>
              </div>
            </>
          ) : (
            <CourseSearch
              key={modal}
              query={q}
              setQuery={search}
              termsOnly={modal === 'glossary'}
              recent={recent}
              onTerm={read}
              onRoute={(dest) => {
                open(null)
                if (dest === address) {
                  if (lesson && !torchRoute(address)) setTab(4)
                  window.scrollTo(0, 0)
                }
              }}
            />
          )}
        </Dialog>
      )}
    </div>
  )
}
