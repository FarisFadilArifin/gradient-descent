import { PracticeLinks } from './PracticeLinks'
import { type CSSProperties, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Check,
  Boxes,
  FlaskConical,
  FolderOpen,
} from 'lucide-react'
import { lessons } from './course'
import { readingModules as modules, supplements } from './readingOrder'
import { researchLessons } from './researchLessons'
import './researchTrack.css'
import { startIds, starterById } from './startPath'
import { NumpyEntry,paths } from './Paths'
import { Artwork } from './Art'
import { Plate } from './Field'
import { architectures } from './architectures'
import { studies } from './caseCatalog'
import './courseMap.css'
import { readingPlace } from './readingPlace'
import { StartSeries } from './StartSeries'

const byId = new Map([...lessons, ...supplements].map((l) => [l.id, l]))
const number = (n: number) => String(n + 1).padStart(2, '0')

export function CourseMap({
  pathIndex,
  last,
  passed,
  resume,
  resumeTitle,
  list,
  children,
}: {
  last: string
  pathIndex: number
  passed: Set<string>
  resume: string
  resumeTitle: string
  list: boolean
  children: ReactNode
}) {
  const path = paths[pathIndex]
  const filters = ['All modules', ...paths.map((p) => p.title)]
  const indices = path?.modules ?? modules.map((_, i) => i)
  const ids = [...(pathIndex <= 0 ? startIds : []), ...indices.flatMap((i) => modules[i].ids)]
  const returning = ids.includes(last) && !passed.has(last)
  const next = returning ? last : ids.find((id) => !passed.has(id))
  const remaining = ids.filter((id) => !passed.has(id)).length
  const place = readingPlace(next ?? ids[0])
  const href = path ? place.href : resume
  const label = path
    ? !next
      ? 'Review lessons'
      : !returning && next === ids[0]
        ? 'Start path'
        : 'Continue path'
    : !next && resume === '#projects'
      ? 'Explore projects'
      : resumeTitle
        ? 'Continue learning'
        : next
          ? 'Start learning'
          : 'Explore projects'
  return (
    <div className="courseMap">
      <div className="mapIntro">
        <div>
          <div className="micro">
            {path ? 'Path ' + number(pathIndex) + ' · ' : ''}
            {indices.length} modules · {ids.length} lessons
            {remaining !== ids.length ? ' · ' + (ids.length - remaining) + ' passed' : ''}
          </div>
          <h1>{path?.title ?? 'Curriculum'}</h1>
          <p>{path?.intro ?? 'Follow the course in order or open a module to choose a lesson.'}</p>
          <div className="mapGo">
            <a className="primary" href={href}>
              {label} <ArrowRight />
            </a>
            <span>
              {path
                ? (starterById(next ?? ids[0])?.title ?? byId.get(next ?? ids[0])?.title) +
                  (next && place.caption ? ' · ' + place.caption : '')
                : resumeTitle || (next ? 'How machines learn' : '')}
            </span>
          </div>
        </div>
        <div role="navigation" className="mapMore" aria-label="Explore beyond the course">
          <a href="#architectures">
            <Boxes />
            <strong>
              <b>Model </b>Architectures
            </strong>
            <span>{architectures.length} guides</span>
            <ArrowUpRight />
          </a>
          <a href="#cases">
            <FlaskConical />
            <strong>
              <b>Architecture </b>Lab
            </strong>
            <span>{studies.length} experiments</span>
            <ArrowUpRight />
          </a>
          <a href="#projects">
            <FolderOpen />
            <strong>
              <b>Course </b>Projects
            </strong>
            <span>{modules.length} projects</span>
            <ArrowUpRight />
          </a>
        </div>
      </div>
      <PracticeLinks />
      {pathIndex <= 0 && <StartSeries passed={passed} />}
      {(pathIndex <= 0 || pathIndex === 2) && <NumpyEntry/>}
      <a className="researchEntry" href="#research">
        <FlaskConical size={20} />
        <strong>Research track</strong>
        <span>{researchLessons.length} visual experiments with Python and papers</span>
        <ArrowRight size={18} />
      </a>
      <div className="mapFilter">
        <div role="navigation" aria-label="Filter by learning path">
          {filters.map((title, i) => (
            <a
              key={title}
              aria-current={pathIndex + 1 === i ? 'page' : undefined}
              href={i ? '#path-' + i : '#curriculum'}
            >
              {title}
            </a>
          ))}
        </div>
        <select
          className="mapSelect"
          aria-label="Learning path"
          value={pathIndex + 1}
          onChange={(e) => {
            location.hash = e.target.value === '0' ? 'curriculum' : 'path-' + e.target.value
          }}
        >
          {filters.map((label, i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
        {children}
      </div>
      <section aria-label="Course modules" className="mapModules" data-list={list}>
        {indices.map((i) => {
          const item = modules[i]
          const done = item.ids.filter((id) => passed.has(id)).length
          return (
            <article className="mapModule" key={i} style={{ '--tint': item.color } as CSSProperties}>
              <a className="mapCard" href={'#module-' + (i + 1)}>
                <div className="mapVisual">
                  {i >= 8 && i <= 10 ? <Plate index={i - 8} /> : <Artwork index={i} />}
                </div>
                <div className="mapAbout">
                  <small>
                    Module {number(i)}
                    {done > 0 ? ' · ' + done + ' of ' + item.ids.length + ' passed' : ''}
                  </small>
                  <h2>
                    {item.title} <ArrowUpRight size={19} />
                  </h2>
                  <p>{item.intro}</p>
                </div>
              </a>
              <details>
                <summary>
                  {item.ids.length} lessons <span>·</span> 1 project <ChevronDown size={16} />
                </summary>
                {item.ids.map((id, j) => (
                  <a key={id} href={'#' + id}>
                    {passed.has(id) ? (
                      <Check aria-label="Completed" size={16} />
                    ) : (
                      <small>{number(j)}</small>
                    )}
                    {byId.get(id)?.title}
                  </a>
                ))}
                <a href={'#project-' + (i + 1)}>
                  <FolderOpen size={15} />
                  {item.project}
                </a>
              </details>
            </article>
          )
        })}
      </section>
    </div>
  )
}
