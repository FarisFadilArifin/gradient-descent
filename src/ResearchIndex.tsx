import { useState, type CSSProperties } from 'react'
import { SizedText } from './SizedText'
import { ArrowLeft, ArrowRight, Check, ChevronRight, ChevronLeft } from 'lucide-react'
import { GuideScene, sceneHeight } from './ModelGuide'
import { researchTrack, readingModules } from './readingOrder'
import { lessons } from './course'
import { recall } from './memory'
import './researchTrack.css'
import { PairedStudy } from './PairedStudy'

const previewHeight = Math.max(...researchTrack.map((item) => sceneHeight(item.guide.steps[0])))

export default function ResearchIndex({ passed, blocked }: { passed: Set<string>; blocked: boolean }) {
  const count = researchTrack.filter((l) => passed.has(l.id)).length
  const [i, select] = useState(() =>
    Math.max(
      0,
      researchTrack.findIndex((l) => !passed.has(l.id)),
    ),
  )
  const current = researchTrack[i]
  const move = (d: number) => select((n) => (n + researchTrack.length + d) % researchTrack.length)
  return (
    <main className="researchIndex">
      <a href="#curriculum" className="returnToCourse">
        <ArrowLeft size={15} /> Curriculum
      </a>
      <section className="researchIntro">
        <header>
          <div className="micro">
            Research track · {count} of {researchTrack.length} passed
          </div>
          <h1>Test the idea.</h1>
          <p>
            Explore a 3D example, then change one assumption in Python. Compare your result with the
            evidence in the original research.
          </p>
          <a className="primary" href={'#' + current.id}>
            Open experiment <ArrowRight size={17} />
          </a>
        </header>
        <div className="researchPreview">
          <div className="guideFrame" style={{ '--scene-ratio': previewHeight / 900 } as CSSProperties}>
            <GuideScene key={current.id} guide={current.guide} index={0} blocked={blocked} />
          </div>
          <div>
            <button aria-label="Previous experiment" onClick={() => move(-1)}>
              <ChevronLeft size={18} />
            </button>
            <a href={'#' + current.id} aria-live="polite">
              <SizedText options={researchTrack.map((item) => item.title)} active={i} />
            </a>
            <button aria-label="Next experiment" onClick={() => move(1)}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>
      <PairedStudy />
      <section aria-label="All experiments" className="experimentDirectory">
        {researchTrack.map((l, j) => {
          const mod = readingModules.find((m) => m.ids.includes(l.id))!
          const prerequisite = lessons.find((a) => a.id === l.after)!
          const note = recall<{ run?: unknown }>('notebook-' + l.id, {})
          return (
            <article key={l.id}>
              <span>
                {passed.has(l.id) ? (
                  <Check size={19} aria-label="Passed" />
                ) : (
                  String(j + 1).padStart(2, '0')
                )}
              </span>
              <div>
                <small>
                  {mod.title}
                  {note?.run ? ' · Run recorded' : ''}
                </small>
                <h2>
                  <a href={'#' + l.id}>
                    {l.title}
                    <ArrowRight size={17} />
                  </a>
                </h2>
                <p>{l.subtitle}</p>
                <a className="researchPrereq" href={'#' + l.after}>
                  <span>Prerequisite</span> · {prerequisite.title}
                </a>
              </div>
            </article>
          )
        })}
      </section>
    </main>
  )
}
