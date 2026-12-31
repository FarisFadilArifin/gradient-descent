import { ChapterLinks, ChapterResources } from './ChapterEnding'
import { useState, type ReactNode } from 'react'
import {
  Calculator,
  CodeXml,
  ArrowRight,
  Microscope,
  ArrowUpRight,
  List,
  ChevronDown,
  BookOpen,
  Download,
} from 'lucide-react'
import { Dialog } from './Lab'
import { ModelGuide, Recall } from './ModelGuide'
import { reveal } from './StudyShortcuts'
import { ChapterNavigation } from './ChapterNavigation'
import { StudyLayer } from './StudyLayer'
import { CodeWalkthrough } from './CodeWalkthrough'
import { DecisionLesson } from './DecisionLesson'
import { PythonEditor } from './PythonExample'
import { Prediction } from './ChallengeLab'
import { useSaved } from './memory'
import type { ResearchLesson } from './researchSpec'
import { researchTrack } from './readingOrder'

type Note = { prediction: string; finding: string; run?: { source: string; output: string } }
function LabNotebook({ lesson: l }: { lesson: ResearchLesson }) {
  const [note, save] = useSaved<Note>('notebook-' + l.id, { prediction: '', finding: '' })
  const [run, setRun] = useState<Note['run']>()
  const file = [
    '# ' + l.title,
    'Question — ' + l.research.question,
    'My prediction',
    note.prediction,
    'Original Python',
    l.python,
    'Reference result',
    l.output,
    ...(note.run ? ['Recorded Python', note.run.source, 'Recorded result', note.run.output] : []),
    'My interpretation',
    note.finding,
    'Limits',
    l.research.limitation,
    'Reading',
    ...l.research.papers.map(([name, url]) => name + ' · ' + url),
  ].join('\n\n')
  return (
    <>
      <p>{l.experiment}</p>
      <label className="researchNote">
        What do you expect to change?
        <textarea
          rows={2}
          value={note.prediction}
          maxLength={1800}
          placeholder="My prediction and why…"
          onChange={(e) => save({ ...note, prediction: e.target.value })}
        />
      </label>
      <PythonEditor
        slug={'research-' + l.id}
        code={l.python}
        onOutput={(output, source) => setRun({ source, output: output.trim() })}
        onReset={() => setRun(undefined)}
      />
      {run && (
        <button className="recordExperiment" onClick={() => save({ ...note, run })}>
          <BookOpen size={16} />
          {note.run ? 'Replace recorded run' : 'Record last successful run'}
        </button>
      )}
      {note.run && (
        <div className="recordedEvidence">
          <div>
            <strong>Original result</strong>
            <pre>{l.output}</pre>
          </div>
          <div>
            <strong>Recorded result</strong>
            <pre>{note.run.output || 'No printed output'}</pre>
          </div>
          <details>
            <summary>Recorded Python</summary>
            <pre>{note.run.source}</pre>
          </details>
        </div>
      )}
      <label className="researchNote">
        What did the evidence change?
        <textarea
          rows={3}
          value={note.finding}
          maxLength={3000}
          placeholder="What held up, what surprised me, and what I’d test next…"
          onChange={(e) => save({ ...note, finding: e.target.value })}
        />
      </label>
      <div className="researchSave">
        <small>Notes and recorded runs stay in this browser.</small>
        <a
          download={l.id + '-notes.txt'}
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(file)}
        >
          <Download size={15} />
          Download notes
        </a>
      </div>
    </>
  )
}

type Props = {
  lesson: ResearchLesson
  number: string
  moduleTitle: string
  outline: ReactNode
  pass: () => void
  passed: boolean
  blocked: boolean
  previous: [string, string]
  next: [string, string]
}
export function ResearchChapter({
  lesson: l,
  number,
  moduleTitle,
  pass,
  passed,
  blocked,
  outline,
  previous,
  next,
}: Props) {
  const [drawer, show] = useState(false)
  const nextStudy = researchTrack[researchTrack.indexOf(l) + 1]
  return (
    <div className="readingGrid" data-guided="">
      <article className="chapterPage researchReader" data-lesson={l.id}>
        <div className="readerTrail">
          <nav aria-label="Course chapters">
            <button className="showChapters" onClick={() => show(true)}>
              <List />
              Course outline
              <ChevronDown />
            </button>
          </nav>
          <span className="trailChapter">
            {number} <span>{moduleTitle}</span>
          </span>
          <a className="researchBack" href="#research">
            Research track
          </a>
          <ChapterNavigation check="worked" />
        </div>
        {drawer && (
          <Dialog title="All chapters" close={() => show(false)}>
            <div
              onClick={(e) => {
                if ((e.target as Element).closest('a')) show(false)
              }}
            >
              {outline}
            </div>
          </Dialog>
        )}
        <header className="chapterHead" id="top">
          <h1>{l.title}</h1>
          <p className="chapterIdea">{l.guide.intro}</p>
        </header>
        <div className="modelReader walkIntro">
          <ModelGuide guide={l.guide} route={l.id} blocked={blocked || drawer} />
          <Recall questions={l.guide.recall} practice />
        </div>
        <StudyLayer
          id="worked"
          passed={passed}
          label={passed ? 'Passed' : 'Chapter check'}
          title="Test your explanation on a new case"
        >
          <div id="challenge">
            <Prediction question={l.check} pass={pass} />
            {passed && (
              <button
                className="recordExperiment"
                onClick={(e) => reveal('code', e.currentTarget.closest('article'))}
              >
                Passed · Try the experiment <ArrowRight size={15} />
              </button>
            )}
          </div>
        </StudyLayer>
        <CodeWalkthrough slug={l.id} />
        <DecisionLesson earlierCheck="worked" slug={l.id} />
        <ChapterResources>
          <StudyLayer id="math" icon={<Calculator />} label="Math" title={l.math.title}>
            <p>{l.math.explanation}</p>
            <div className="paperFormula">{l.math.formula}</div>
            <p>{l.math.takeaway}</p>
          </StudyLayer>
          <StudyLayer
            id="code"
            icon={<CodeXml />}
            label="Python"
            title="Run the experiment and compare results"
          >
            <LabNotebook lesson={l} />
          </StudyLayer>
          <StudyLayer id="study" icon={<Microscope />} label="Research" title={l.research.question}>
            <h3>Design the test</h3>
            <p>{l.research.method}</p>
            <h3>What could change your conclusion?</h3>
            <p>{l.research.limitation}</p>
            <h3>Read the source</h3>
            {l.research.papers.map(([title, url]) => (
              <p key={url}>
                <a href={url} target="_blank" rel="noreferrer">
                  {title} <ArrowUpRight size={15} />
                </a>
              </p>
            ))}
            {nextStudy && (
              <a href={'#' + nextStudy.id} className="flowLink">
                Next in research · {nextStudy.title} <ArrowRight size={15} />
              </a>
            )}
          </StudyLayer>
        </ChapterResources>
        <ChapterLinks previous={previous} next={next} />
      </article>
    </div>
  )
}
