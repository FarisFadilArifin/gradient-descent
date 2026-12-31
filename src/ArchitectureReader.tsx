import { useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, RotateCcw, Search } from 'lucide-react'
import { architectures, type Architecture } from './architectures'
import { n } from './architectureSpec'
import { SpatialStage } from './SpatialStage'
import { worldScene } from './world'
import { drawArchitecture } from './modelSceneLibrary'
import { GruCell, drawGru } from './GruCell'
import { modelSceneScope } from './modelSceneScope'
import { PythonEditor } from './PythonExample'
import { useReducedMotion } from './motion'
import { gruRecall } from './GruGuide'
import { ModelGuide, GuideScene, Recall } from './ModelGuide'
import { guides } from './guideRegistry'
import './architectureWalk.css'
import { StudyLayer } from './StudyLayer'
import { CodeWalkthrough } from './CodeWalkthrough'
import { DecisionLesson, FurtherPractice } from './DecisionLesson'
import { ArchitectureDive } from './ArchitectureDive'
import { ModelResearch } from './ModelResearch'
import { ChapterNavigation } from './ChapterNavigation'
import './readingPath.css'
import './lessonDepth.css'
import { ChallengeLab } from './ChallengeLab'

const families = Array.from(new Set(architectures.map((m) => m.family)))
function ModelStage({ item, value, blocked }: { item: Architecture; value: number; blocked: boolean }) {
  const reduced = useReducedMotion()
  return (
    <SpatialStage
      active={!reduced && !blocked}
      compactScene
      label={
        item.id === 'gru'
          ? 'One GRU step, with reset, carry and candidate paths'
          : item.title + '. ' + item.example + ' ' + item.explain(value)
      }
      height={458}
      draw={(view) =>
        item.id === 'gru'
          ? worldScene(view, (g) => drawGru(g, 0), -0.075, 0.23)
          : worldScene(view, (g) => drawArchitecture(g, item, value))
      }
    >
      {item.mechanism}
    </SpatialStage>
  )
}
function Shelf({ blocked }: { blocked: boolean }) {
  const [family, set] = useState(families[Number(location.hash.split('architectures-')[1])] ?? 'Vision')
  const [query, search] = useState('')
  const [preview, focus] = useState('')
  const list = architectures.filter((m) =>
    query.trim()
      ? [m.id, m.title, guides[m.id]?.intro, m.problem, m.mechanism, m.family]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      : family === m.family,
  )
  const featured = list.find((m) => m.id === preview) ?? list.find((m) => m.id === 'resnet') ?? list[0]
  return (
    <section className="architectures">
      <a className="back" href="#module-6">
        <ArrowLeft />
        Deep learning
      </a>
      <div className="shelfHeader">
        <h1>Model architectures</h1>
        <label className="modelFinder">
          <Search size={17} />
          <input
            type="search"
            placeholder="Find a model or problem"
            value={query}
            aria-label="Find a model or problem"
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="familyPicker" role="group" aria-label="Model families">
        {families.map((f) => (
          <button
            key={f}
            aria-pressed={!query.trim() && family === f}
            onClick={() => {
              search('')
              focus('')
              set(f)
            }}
          >
            {f}
          </button>
        ))}
      </div>
      {featured ? (
        <div className="modelShelf" key={family}>
          <div className="shelfFocus">
            {guides[featured.id] ? (
              <GuideScene
                key={featured.id}
                guide={guides[featured.id]}
                index={guides[featured.id].steps.length - 1}
                blocked={blocked}
              />
            ) : (
              <ModelStage
                key={featured.id}
                item={featured}
                value={featured.range[3]}
                blocked={blocked}
              />
            )}
            <a href={'#model-' + featured.id}>
              <strong>{featured.title}</strong>
              <ArrowRight />
            </a>
            <p>{guides[featured.id]?.intro ?? featured.problem}</p>
          </div>
          <div className="modelList">
            {list.map((m) => (
              <a
                className="modelPick"
                key={m.id}
                data-preview={m === featured}
                href={'#model-' + m.id}
                onFocus={() => focus(m.id)}
                onMouseEnter={() => focus(m.id)}
              >
                <div>
                  <strong>{m.title}</strong>
                  <p>{m.problem}</p>
                </div>
                <ArrowRight size={18} />
              </a>
            ))}
          </div>
        </div>
      ) : (
        <p>No matches. Try a name like GRU or a task like detection.</p>
      )}
    </section>
  )
}
export default function ArchitectureReader({
  item,
  blocked,
}: {
  item?: Architecture
  blocked: boolean
}) {
  const [x, set] = useState(item?.range[3] ?? 0)
  if (!item) return <Shelf blocked={blocked} />
  const [min, max, step, initial] = item.range
  const guide = guides[item.id]
  const scores = item.values(x)
  const familyRoute = '#architectures-' + families.indexOf(item.family)
  const siblings = architectures.filter((a) => a.family === item.family)
  const next = siblings[siblings.indexOf(item) + 1]
  const reading = (v: number) => (v !== 0 && Math.abs(v) < 0.0001 ? v.toExponential(2) : n(v))
  return (
    <div className="readingGrid" data-guided="">
      <article className="chapterPage modelReader">
        <div className="modelUtility">
          <a className="back" href={familyRoute}>
            <ArrowLeft />
            <span>Architectures / </span>
            {item.family}
          </a>
          <ChapterNavigation />
        </div>
        <header className="chapterHead" id="top">
          <h1>{item.title}</h1>
          <p className="chapterIdea">{guide?.intro ?? item.problem}</p>
        </header>
        {item.id === 'gru' ? (
          <GruCell blocked={blocked} />
        ) : (
          <ModelGuide guide={guide} blocked={blocked} route={'model-' + item.id} />
        )}
        <Recall questions={guide?.recall ?? gruRecall} practice={item.id === 'gru' ? 'trace' : true} />
        {item.id !== 'gru' && (
          <StudyLayer id="worked" label="Practice" title="Work through the numbers">
            <p>{item.mechanism}</p>
            <div className="modelViewer">
              <ModelStage item={item} value={x} blocked={blocked} />
              <div className="modelSettings">
                <p className="modelScope">{modelSceneScope[item.id]}</p>
                <p>{item.example}</p>
                <div className="modelControl">
                  <label>
                    {item.control} <strong>{reading(x)}</strong>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={x}
                      aria-label={item.control}
                      style={{ '--pos': ((x - min) * 100) / (max - min) + '%' } as CSSProperties}
                      onChange={(e) => set(e.currentTarget.valueAsNumber)}
                    />
                  </label>
                  <button title="Reset example" aria-label="Reset example" onClick={() => set(initial)}>
                    <RotateCcw size={17} />
                  </button>
                </div>
                <div className="modelNumbers">
                  {item.labels.map((l, i) => (
                    <div key={l}>
                      <span>{l}</span>
                      <b>{reading(scores[i])}</b>
                    </div>
                  ))}
                </div>
                <p role="status">{item.explain(x)}</p>
              </div>
            </div>
            <h3>Think it through</h3>
            <p>{item.question}</p>
            <details className="answerFold">
              <summary>Compare your reasoning</summary>
              <p>{item.answer}</p>
            </details>
          </StudyLayer>
        )}
        <CodeWalkthrough slug={'model-' + item.id} />
        <DecisionLesson slug={'model-' + item.id} />
        <StudyLayer id="trace" label="Python" title="Reproduce the calculation">
          <p>{item.formula}</p>
          {item.id === 'gru' ? (
            <p>
              Change x or the old state to match the scene. To reproduce an intervention, set the
              corresponding gate to zero after computing it.
            </p>
          ) : (
            <p>
              This example starts at {n(initial)}. Change the inputs to match a setting from “Work
              through the numbers”.
            </p>
          )}
          <PythonEditor slug={'model-' + item.id} code={item.code} picture />
        </StudyLayer>
        <ChallengeLab route={'model-' + item.id} />
        {['rnn', 'lstm', 'gru', 'resnet', 'densenet'].includes(item.id) && (
          <a className="flowLink" href="#vanishing-gradients">
            Trace vanishing and exploding gradients <ArrowUpRight size={16} />
          </a>
        )}
        <ArchitectureDive id={item.id} />
        <ModelResearch id={item.id} />
        <a className="modelPaper" href={item.source} target="_blank" rel="noreferrer">
          {item.paper} <ArrowUpRight size={16} />
        </a>
        <FurtherPractice />
        <a className="modelNext" href={next ? '#model-' + next.id : familyRoute}>
          {next ? 'Next in ' + item.family + ' · ' + next.title : 'Explore model families'}{' '}
          <ArrowRight size={17} />
        </a>
      </article>
    </div>
  )
}
