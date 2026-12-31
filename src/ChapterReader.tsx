import { ChapterLinks, ChapterResources } from './ChapterEnding'
import { lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Bug,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BookA,
  Layers,
  Library,
  Check,
  ChevronDown,
  FlaskConical,
  Lightbulb,
  List,
  TriangleAlert,
  CodeXml,
} from 'lucide-react'
import { Dialog } from './Lab'
import { lessons } from './course'
import {
  readingModules as modules,
  chapterNumbers as numbers,
  scratchChapter,
  flowChapter,
  supplements,
  order,
  quizIds,
} from './readingOrder'
import { byResearchId } from './researchLessons'
import { ResearchChapter } from './ResearchChapter'
import { GradientChapter } from './GradientChapter'
import { gradientProbes } from './gradientProbes'
import { paths } from './Paths'
import { examples } from './examples'
import { deep, deepExample } from './deep'
import { visuals } from './visuals'
import { lessonInsights } from './insights'
import { predictions } from './predictions'
import { architectures } from './architectures'
import { Checkpoint, GuidedExercise, NewProblem } from './Coach'
import { plan } from './lessonPlan'
import { VisualLesson } from './VisualLessons'

import { IntroFigure } from './IntroFigure'
import basics from './chaptersBasics'
import advanced from './chaptersDeep'
import applied from './chaptersApplied'

import foundationLessons from './principlesBasics'
import deepLessons from './principlesDeep'
import appliedLessons from './principlesApplied'
import { LiveExperiment } from './LiveExperiment'
import { introCode } from './introCode'
import { PythonEditor, PythonExample } from './PythonExample'
import { CodeWalkthrough } from './CodeWalkthrough'
import { DecisionLesson, FurtherPractice } from './DecisionLesson'
import { firstPass } from './firstPass'
import { chapterWalks } from './chapterWalks'
import { ModelGuide, Recall } from './ModelGuide'
import './gru.css'
import './architectureWalk.css'
import './chapterWalk.css'
import './guidedReading.css'
import { StudyLayer } from './StudyLayer'
import { ChapterNavigation } from './ChapterNavigation'
import { recall, remember } from './memory'
import { ValleyLab } from './ValleyLab'
import './readingPath.css'
import { terms, type Term } from './terms'
import { furtherReading } from './furtherReading'
import './lessonDepth.css'
import { diagnostics } from './diagnostics'
import { studies } from './caseCatalog'

const ScratchChapter = lazy(() => import('./ScratchChapter'))
const TransformerChapter = lazy(() =>
  import('./TransformerChapter').then((m) => ({ default: m.TransformerChapter })),
)

const CalculationTrace = lazy(() => import('./CalculationTrace'))
const ResearchStudy = lazy(() => import('./ResearchStudy'))

const principles: Record<string, typeof foundationLessons.framing> = {
  ...foundationLessons,
  ...deepLessons,
  ...appliedLessons,
}
const intro = 'first-lab'
import { startIds, startPath } from './startPath'
import { StarterReader } from './StarterReader'
import { ChallengeLab } from './ChallengeLab'
const chapters: Record<string, typeof basics.framing> = { ...basics, ...advanced, ...applied }
const titles: Record<string, string> = {
  ...Object.fromEntries(supplements.map((s) => [s.id, s.title])),
  ...Object.fromEntries(startPath.map((s) => [s.id, s.title])),
  ...Object.fromEntries(lessons.map((l) => [l.id, l.title])),
}
const getModule = (slug: string) => modules.findIndex((m) => m.ids.includes(slug))
function Index({ slug, complete }: { slug: string; complete: boolean[] }) {
  const mod = getModule(slug)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = ref.current
    const active = nav?.querySelector<HTMLElement>('[aria-current]')
    if (
      nav &&
      active &&
      active.getBoundingClientRect().top > nav.getBoundingClientRect().top + nav.clientHeight - 64
    )
      nav.scrollTop =
        active.getBoundingClientRect().top - nav.getBoundingClientRect().top - nav.clientHeight * 0.32
  }, [slug])
  function chapter(s: string) {
    return (
      <a key={s} href={'#' + s} aria-current={slug === s ? 'page' : undefined}>
        <small>{numbers[s]}</small>
        <span>{titles[s]}</span>
        {complete[quizIds.indexOf(s)] && <Check />}
      </a>
    )
  }
  return (
    <nav ref={ref} className="readerIndex" aria-label="Course chapters">
      <div className="railCap">
        <BookOpen /> Course outline
      </div>
      {paths.map((path, p) => (
        <div key={p} className="outlineGroup">
          <div className="partLabel">
            Part {p + 1} <i /> {path.title}
          </div>
          {p === 0 && (
            <details open>
              <summary>
                AI fundamentals <ChevronDown />
              </summary>
              {startIds.map(chapter)}
            </details>
          )}
          {path.modules.map((i) => (
            <details key={i} open={mod === i || (mod < 1 && i === 0)}>
              <summary>
                {modules[i].title}
                <ChevronDown />
              </summary>
              {modules[i].ids.map(chapter)}
              {i === 5 && (
                <a className="railProject" href="#architectures">
                  <FlaskConical /> Explore model architectures
                </a>
              )}
              <a className="railProject" href={'#project-' + (i + 1)}>
                <FlaskConical />
                Project · {modules[i].project}
              </a>
            </details>
          ))}
        </div>
      ))}
    </nav>
  )
}

function Highlight({ text }: { text: string }) {
  const [a, b, c] = text.split('*')
  return (
    <>
      {a}
      {b && <strong>{b}</strong>}
      {c}
    </>
  )
}

function OpeningChapter({
  resources,
  children,
  blocked,
  pass,
  passed,
}: {
  resources: (advanced: ReactNode) => ReactNode
  children: ReactNode
  blocked: boolean
  pass: () => void
  passed: boolean
}) {
  return (
    <>
      <StudyLayer id="worked" label="Practice" title="What can a dot tell us?">
        <p>
          Each apple had one measurement, its weight, and a label, its size. Each dot has two
          measurements, its position across and up the page. Its color is the label. Can the same idea
          work with two clues?
        </p>
        <IntroFigure blocked={blocked} />
        <p className="learningMap">
          Artificial intelligence is the broad field of making computers do tasks like recognizing
          patterns. In machine learning, examples shape the rule. Deep learning uses several layers of
          learned rules.
        </p>
        <h2 id="idea">Learning a rule from examples</h2>
        <p>
          Imagine sorting the dots above by hand. Each dot has two numbers, its horizontal and vertical
          position. Cover its color and you still have a clue. A dot in the upper arc probably belongs
          with the blue ones.
        </p>
        <p>
          Those two measurements are the <strong>features</strong>. The color is the{' '}
          <strong>label</strong> we’d like to predict. A model is a rule that takes the features and
          returns a guess. Here the rule gives each position a probability of belonging to the teal
          group.
        </p>
        <h2 id="example">Where the line comes from</h2>
        <p>
          Switch the figure to <strong>Straight line</strong>. A point on one side gets a blue
          prediction. A point on the other side gets teal. This dividing line is the{' '}
          <strong>decision boundary</strong>, where the model gives the two groups equal odds.
        </p>
        <p>
          Training starts with a rough guess. For every labeled point, we compare the prediction with its
          true color. A confident wrong guess costs more than a hesitant one. We average that cost into a
          number called the <strong>loss</strong>.
        </p>
        <div className="paperFormula">
          <span>Predict</span> → <span>Measure loss</span> → <span>Adjust the rule</span>
        </div>
        <p>
          Which way should we move the line? The gradient tells us how the loss changes when we tilt or
          shift it a little. We take a small step downhill and measure again. Each model in the figure
          took 180 of these steps.
        </p>
        <h2 id="experiment" tabIndex={-1}>
          Try it yourself
        </h2>
        <GuidedExercise slug={intro} blocked={blocked} />
      </StudyLayer>
      <CodeWalkthrough slug={intro} />
      <DecisionLesson slug={intro} />
      <Checkpoint
        slug={intro}
        next={[startIds[1], titles[startIds[1]]]}
        pass={pass}
        previouslyPassed={passed}
      />
      {resources(
        <>
          <NewProblem slug={intro} />
          <StudyLayer id="math" label="Math" title="Why a confident mistake costs more">
            <p>
              Suppose a teal dot gets an 80% chance of teal. The model leaves 20% for blue. Now reveal
              the label. If it’s teal, keep 0.8. If it’s blue, keep 0.2. We want a small penalty when
              that number is close to one, and a large penalty when it’s close to zero.
            </p>
            <p>
              The natural logarithm, written ln, turns multiplication into addition. That matters when we
              combine guesses. If two independent correct outcomes have probabilities 0.8 and 0.5, the
              chance of both is 0.8 × 0.5 = 0.4. Taking the log lets us add the two contributions
              instead. The minus sign turns a log probability into a cost we can minimize.
            </p>
            <div className="paperFormula">
              Loss for one dot = −ln(probability assigned to its true color)
            </div>
            <p>
              For our teal dot the cost is −ln(0.8) ≈ 0.223. A blue label would cost −ln(0.2) ≈ 1.609.
              The model can improve this score even before a dot crosses the dividing line. That gives
              training a signal when the count of correct answers hasn’t budged.
            </p>
            <CalculationTrace slug={intro} />
          </StudyLayer>
          <h2 id="practice">Why a curve helps</h2>
          <p>
            Look at the ends of the two arcs. Tilt the straight line to rescue one tip and it cuts
            through the other group. More practice can improve the angle, but a straight line will always
            be straight.
          </p>
          <p>
            A neural network combines small calculations called neurons. Each can bend its output before
            sending it forward. Stacking these calculations lets this network draw a curved boundary
            around the two groups.
          </p>
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Correct on new dots</th>
                <th>Mistakes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Straight line</td>
                <td>53 of 60</td>
                <td>7</td>
              </tr>
              <tr>
                <td>Neural network</td>
                <td>59 of 60</td>
                <td>1</td>
              </tr>
            </tbody>
          </table>
          <aside className="readerNote">
            <Lightbulb />
            <div>
              <strong>Why use new dots?</strong>
              <p>
                A model could memorize the training examples. Setting examples aside before training
                gives us a way to see how well the rule travels. We call this check validation.
              </p>
            </div>
          </aside>
          <p>
            If we use those validation dots repeatedly to choose the best curve, their labels influence
            our choice. Save one final group, the test set, for after the choice is fixed. That gives us
            a fresh estimate of performance.
          </p>
          <details className="answerFold">
            <summary>
              Can you spot why the line misses more dots? <ChevronDown />
            </summary>
            <p>
              Follow one arc around its bend. A straight line cuts across it. The network can turn with
              it. On the same 60 new dots, that saves six mistakes.
            </p>
          </details>
          <StudyLayer id="code" label="Python" title="Compare two sets of guesses">
            <h2 id="python">Compare two models that tie on accuracy</h2>
            <p>
              Each row below contains the probabilities a model gave the true colors of three dots. A
              value above 0.5 means the correct color won. Read the first number printed as a count and
              the second as mean loss.
            </p>
            <PythonExample slug={intro} lesson={introCode} />
          </StudyLayer>
          <ResearchStudy slug={intro} />
          <p>
            In the lab, violet circles and mint diamonds mark the two groups. Guess the missing label,
            then train both models. Pause early and find a point whose prediction changes as the boundary
            moves.
          </p>
          <details className="labFold">
            <summary>
              <FlaskConical /> Train your first model <ChevronDown />
            </summary>
            {children}
          </details>
        </>,
      )}
      <p>
        Next, you’ll estimate a café wait. Which clues are available when a customer places an order?
      </p>
    </>
  )
}

type Props = {
  slug: string
  complete: boolean[]
  pass: () => void
  blocked: boolean
  clip: number
  openLab: (tab: number) => void
  children?: ReactNode
}

const paired: Record<string, string[]> = {
  'neural-networks': ['lenet', 'resnet'],
  activations: ['alexnet', 'vgg'],
  backpropagation: ['resnet', 'densenet'],
  optimizers: ['efficientnet'],
  convolution: ['lenet', 'mobilenet', 'inception'],
  'word-vectors': ['word2vec'],
  recurrent: ['rnn', 'gru', 'mamba'],
  lstm: ['lstm', 'gru'],
  'audio-convolution': ['wavenet'],
  autoencoders: ['vae', 'gan'],
  variational: ['vae'],
  diffusion: ['diffusion', 'gan'],
  'graph-networks': ['gcn', 'gat'],
  contrastive: ['simclr', 'clip'],
  attention: ['transformer', 'vit'],
  'attention-in-context': ['bert', 'gpt'],
  transformers: ['transformer', 'llama', 'moe'],
  retrieval: ['bert', 'clip'],
  cbam: ['cbam', 'resnet'],
  unet: ['unet', 'sam'],
  'spatial-attention': ['cbam', 'swin'],
  'channel-attention': ['cbam'],
  'segmentation-training': ['unet', 'yolo'],
}
export function ChapterReader({ slug, complete, pass, blocked, clip, openLab, children }: Props) {
  const [drawer, setDrawer] = useState(false)
  const [cold, chooseCold] = useState<boolean>(
    () => slug === 'transformers' && recall('transformers-cold', false),
  )
  const setCold = (next: boolean) => {
    chooseCold(next)
    remember('transformers-cold', next)
  }
  const mod = getModule(slug),
    pos = order.indexOf(slug)
  const start = slug === intro
  const research = byResearchId.get(slug)
  if (research)
    return (
      <ResearchChapter
        lesson={research}
        number={numbers[slug]}
        moduleTitle={modules[mod].title}
        pass={pass}
        passed={complete[quizIds.indexOf(slug)]}
        blocked={blocked}
        outline={<Index slug={slug} complete={complete} />}
        previous={[order[pos - 1], titles[order[pos - 1]]]}
        next={
          order[pos + 1] ? [order[pos + 1], titles[order[pos + 1]]] : ['projects', 'Course projects']
        }
      />
    )
  if (slug === scratchChapter.id)
    return (
      <ScratchChapter
        passed={complete[quizIds.indexOf(slug)]}
        pass={pass}
        outline={<Index slug={slug} complete={complete} />}
        previous={[order[pos - 1], titles[order[pos - 1]]]}
        next={[order[pos + 1], titles[order[pos + 1]]]}
      />
    )
  if (slug === flowChapter.id)
    return (
      <GradientChapter
        number={numbers[slug]}
        pass={pass}
        passed={complete[quizIds.indexOf(slug)]}
        blocked={blocked}
        outline={<Index slug={slug} complete={complete} />}
      />
    )
  if (startIds.includes(slug) && !start)
    return (
      <StarterReader
        slug={slug}
        pass={pass}
        passed={complete[lessons.length + pos]}
        blocked={blocked}
        outline={<Index slug={slug} complete={complete} />}
        next={[order[pos + 1], titles[order[pos + 1]]]}
        previous={[order[pos - 1], titles[order[pos - 1]]]}
      />
    )
  const text = chapters[slug]
  const spec = deep.find((d) => d.id === slug)
  const worked = spec ? deepExample(spec, spec.range[3]) : examples[slug]
  const film = visuals[clip] ?? (!worked ? visuals.find((v) => v.link === slug) : undefined)
  const alternate = clip >= 0 && !!film
  const route = alternate ? 'visual-' + film.id : slug
  const walk = chapterWalks[route]
  const gradientProbe = !alternate && gradientProbes[slug]
  const variants = visuals.filter((v) => v.link === slug)
  const notes = lessonInsights(film?.id ?? slug)
  const prediction = predictions[film?.id ?? slug]
  const exampleHeading = start
    ? 'Where the line comes from'
    : film?.title === titles[slug] || worked?.title === titles[slug]
      ? 'Following the calculation'
      : (film?.title ?? worked.title)
  const [question, explanation, probe] = diagnostics[slug]
  const related = studies.filter(
    (s) =>
      s.chapter === slug ||
      (slug === 'first-lab' && s.id === 'resnet') ||
      (slug === 'convolution' && s.id === 'resnet') ||
      (slug === 'transformers' && ['flash', 'rope', 'lora', 'sampling'].includes(s.id)),
  )
  const lesson = principles[slug]
  const guide = firstPass[slug]
  const vocabulary = lessons.find((l) => l.id === slug)?.terms ?? []
  const decoder = slug === 'transformers'
  const stability = slug === 'gradient-descent' || slug === 'optimizers'
  const index = <Index slug={slug} complete={complete} />
  const showIllustrationFirst = 'renderer' in walk
  const illustration = (
    <figure className="workedSheet">
      <VisualLesson
        key={clip}
        slug={slug}
        blocked={blocked || drawer}
        initialClip={clip}
        hideChoices
        captions={alternate ? undefined : guide?.frames}
        embedded
        explaining
        experiment={() => openLab(0)}
      />
    </figure>
  )
  const chapterTitle = alternate ? film.title : titles[slug]
  const next: [string, string] = order[pos + 1]
    ? [order[pos + 1], titles[order[pos + 1]]]
    : ['projects', 'Course projects']
  const hasRelated = (decoder && !alternate) || !!paired[slug] || variants.length > 0
  function resources(advanced: ReactNode) {
    return (
      <ChapterResources
        examples={variants.length > 0}
        links={
          hasRelated && (
            <nav className="clipChoices" aria-label="Related lessons">
              {alternate && (
                <a href={'#' + slug}>
                  {titles[slug]}
                  <ArrowUpRight />
                </a>
              )}
              {variants
                .filter((v) => !alternate || v.id !== film.id)
                .map((v) => (
                  <a key={v.id} href={'#visual-' + v.id}>
                    {v.title}
                    <ArrowUpRight />
                  </a>
                ))}
              {['neural-networks', 'activations', 'backpropagation'].includes(slug) && (
                <a href={'#' + scratchChapter.id}>
                  {scratchChapter.title}
                  <ArrowUpRight />
                </a>
              )}
              {decoder && !alternate && (
                <a href={'#' + flowChapter.id}>
                  {flowChapter.title}
                  <ArrowUpRight />
                </a>
              )}
              {paired[slug]?.map((k) => (
                <a href={'#model-' + k} key={k}>
                  {architectures.find((a) => a.id === k)?.title}
                  <ArrowUpRight />
                </a>
              ))}
              {paired[slug] && (
                <a href="#architectures">
                  All model architectures
                  <ArrowUpRight />
                </a>
              )}
            </nav>
          )
        }
      >
        <details className="advancedPath">
          <summary className="moreStudy">
            <Layers /> Math, code & research <ChevronDown />
          </summary>
          {advanced}
        </details>
        {!start && !alternate && <ChallengeLab route={slug} />}
        {gradientProbe && (
          <StudyLayer
            id="gradient-probe"
            icon={<Bug />}
            label="Debug gradients"
            title={gradientProbe.title}
          >
            <p>{gradientProbe.prompt}</p>
            <PythonEditor
              slug={'probe-' + slug}
              code={gradientProbe.code}
              expected={gradientProbe.output}
            />
            <p>{gradientProbe.why}</p>
            <a className="flowLink" href={'#' + flowChapter.id}>
              {flowChapter.title} <ArrowUpRight size={16} />
            </a>
          </StudyLayer>
        )}
        {!alternate && vocabulary.some((t) => terms[t as Term]) && (
          <details className="chapterTerms" id="key-terms">
            <summary>
              <BookA /> Key terms <ChevronDown size={15} />
            </summary>
            {vocabulary.map(
              (t) =>
                terms[t as Term] && (
                  <p key={t}>
                    <strong>{t}. </strong>
                    {terms[t as Term][0]} {terms[t as Term][2]}
                  </p>
                ),
            )}
          </details>
        )}
        <details className="chapterExtensions">
          <summary>
            <Library /> Practice & resources <ChevronDown size={18} />
          </summary>
          {!start && (
            <a className="chapterProject" href={'#project-' + (mod + 1)}>
              <FlaskConical />
              Project notebook · {modules[mod].project} <ArrowRight />
            </a>
          )}
          <h2 id="puzzle">
            One step further <small className="stretch">Optional challenge</small>
          </h2>
          <div className="axPuzzle">
            <strong>{question}</strong>
            <details>
              <summary>
                Explain the result <ChevronDown />
              </summary>
              <p>{explanation}</p>
              <p>
                <b>How to test it</b> · {probe}
              </p>
            </details>
          </div>
          {related.length > 0 && (
            <div className="axRelated">
              <a className="axLabel" href="#cases">
                Architecture lab <ArrowUpRight />
              </a>
              {related.map((s) => (
                <a key={s.id} href={'#case-' + s.id}>
                  {s.title}
                  <ArrowRight />
                </a>
              ))}
            </div>
          )}
          {furtherReading[slug] && !furtherReading[slug][1].endsWith('/' + film?.paper) && (
            <div className="furtherReading">
              <b>Further reading</b>
              <a target="_blank" rel="noreferrer" href={furtherReading[slug][1]}>
                {furtherReading[slug][0]} <ArrowUpRight />
              </a>
            </div>
          )}
          {hasRelated && <FurtherPractice />}
        </details>
      </ChapterResources>
    )
  }
  const check = (
    <Checkpoint
      slug={slug}
      next={next}
      pass={pass}
      previouslyPassed={complete[lessons.findIndex((l) => l.id === slug)]}
    />
  )
  return (
    <div className="readingGrid" data-guided="">
      <article className="chapterPage" data-lesson={slug}>
        <div className="readerTrail">
          <nav aria-label="Course chapters">
            <button className="showChapters" onClick={() => setDrawer(true)}>
              <List /> Course outline <ChevronDown />
            </button>
          </nav>
          <span className="trailChapter">
            {numbers[slug]} <span>{start ? 'AI fundamentals' : modules[mod].title}</span>
          </span>
          <ChapterNavigation check={alternate ? undefined : 'progress'} />
        </div>
        {drawer && (
          <Dialog title="All chapters" close={() => setDrawer(false)}>
            <div
              onClick={(e) => {
                if ((e.target as Element).closest('a')) setDrawer(false)
              }}
            >
              {index}
            </div>
          </Dialog>
        )}
        <header className="chapterHead" id="top">
          <h1>{chapterTitle}</h1>
          <p className="chapterIdea">{walk.intro}</p>
        </header>
        <div className="modelReader walkIntro">
          {showIllustrationFirst ? (
            illustration
          ) : (
            <ModelGuide
              guide={walk}
              blocked={blocked || drawer}
              route={route}
              prefix={route === 'transformers' ? { cold, setCold } : undefined}
            />
          )}
          <Recall questions={walk.recall} practice />
        </div>
        {start ? (
          <OpeningChapter
            resources={resources}
            pass={pass}
            passed={complete[lessons.length]}
            blocked={blocked || drawer}
          >
            {children}
          </OpeningChapter>
        ) : decoder ? (
          <TransformerChapter
            resources={resources}
            blocked={blocked || drawer}
            open={() => openLab(0)}
            clip={clip}
            cold={cold}
            setCold={setCold}
          >
            <CodeWalkthrough slug={route} />
            <DecisionLesson slug={route} />
            {alternate ? <Checkpoint slug={slug} clip={clip} /> : check}
          </TransformerChapter>
        ) : (
          <>
            <StudyLayer
              id="worked"
              label="Practice"
              title={alternate ? film.short : plan[slug].question}
            >
              <p>{alternate ? film.example : plan[slug].intuition}</p>
              {!showIllustrationFirst && illustration}
              <h2 id="idea">{alternate ? 'What did the example show?' : 'What changed?'}</h2>
              <p>{alternate ? film.frames[3][2] : guide.idea}</p>
              <h2 id="experiment" tabIndex={-1}>
                Try it yourself
              </h2>
              {alternate ? (
                <LiveExperiment slug={slug} clip={clip} />
              ) : (
                <GuidedExercise slug={slug} blocked={blocked || drawer} />
              )}
            </StudyLayer>
            <CodeWalkthrough slug={route} />
            <DecisionLesson slug={route} />
            {alternate ? <Checkpoint slug={slug} clip={clip} /> : check}
            {resources(
              <>
                {stability && <ValleyLab blocked={blocked || drawer} />}
                {!alternate && <NewProblem slug={slug} />}
                <StudyLayer id="math" label="Math" title={lesson.derivation}>
                  <h2>{text.heading}</h2>
                  <p>{text.story}</p>
                  <p>
                    <Highlight text={notes![0]} />
                  </p>
                  <h2 id="origin">{lesson.origin}</h2>
                  {lesson.foundations.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  <h2 id="example">{exampleHeading}</h2>
                  <p>{text.reasoning}</p>
                  {film ? (
                    <>
                      <p>{film.frames[3][2]}</p>
                      <a
                        className="paperLink"
                        href={'https://arxiv.org/abs/' + film.paper}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Read the original paper <ArrowUpRight />
                      </a>
                    </>
                  ) : (
                    <>
                      <table className="chapterMath">
                        <thead>
                          <tr>
                            <th>Step</th>
                            <th>{spec ? 'Calculation at the starting value' : 'Calculation'}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {worked.frames.map(([name, , math], i) => (
                            <tr key={i}>
                              <td>{name}</td>
                              <td>
                                <code>{math}</code>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </>
                  )}
                  <details className="answerFold">
                    <summary>
                      {prediction.question}
                      <ChevronDown />
                    </summary>
                    <p>{prediction.clue}</p>
                    <p>
                      <strong>{prediction.options[prediction.correct]}.</strong> {prediction.why}
                    </p>
                  </details>
                  <h2 id="derivation">Follow the calculation</h2>
                  {lesson.reasoning.map((p, i) => (
                    <div className="reasoningStep" key={p}>
                      <span>{i + 1}</span>
                      <p>{p}</p>
                    </div>
                  ))}
                  <div className="paperFormula">{lesson.formula}</div>
                  <CalculationTrace slug={slug} />
                </StudyLayer>
                <StudyLayer
                  id="code"
                  label="Python"
                  title={
                    slug === 'convolution'
                      ? 'Build an edge detector from one row'
                      : 'Run the example from the picture'
                  }
                >
                  <h2 id="python">
                    {slug === 'convolution'
                      ? 'Start with a black and white stripe'
                      : 'Start with the original numbers'}
                  </h2>
                  {slug === 'convolution' && (
                    <p>
                      Take three identical rows. Each one starts with two dark pixels (0) and ends with a
                      bright pixel (1). The same filter you used on the butterfly now has only one
                      difference to calculate per row.
                    </p>
                  )}
                  {slug === 'gradient-descent' && (
                    <>
                      <p>
                        These are the two weights behind the landscape. The first part of the gradient
                        measures distance across the valley. The second accounts for the bend and the
                        climb along its length.
                      </p>
                      <PythonEditor
                        slug="ravine"
                        code={`from math import sin, cos
x, y = 2.0, -1.62
for step in range(66):
    gap = x - 0.86 * sin(1.55 * y)
    error = gap**2 + 0.17 * y**2
    if step in (0, 1, 25, 65):
        print(step, round(error, 3))
    dx = 2 * gap
    dy = 0.34 * y - dx * 0.86 * 1.55 * cos(1.55 * y)
    x, y = x - 0.22 * dx, y - 0.22 * dy`}
                        expected={'0 6.732\n1 1.253\n25 0.223\n65 0.009'}
                      />
                      <p>
                        Now hold the second weight at zero. That leaves the white line from the
                        experiment.
                      </p>
                    </>
                  )}
                  <p>{guide.edit}</p>
                  <PythonEditor
                    slug={slug + '-picture'}
                    code={guide.code}
                    expected={guide.output}
                    picture
                  />
                  <h2>Try the idea in another problem</h2>
                  <h3>{lesson.application}</h3>
                  <p>{lesson.setup}</p>
                  <PythonExample slug={slug} lesson={lesson} />
                  <h2 id="practice">Putting it to work</h2>
                  <ul className="learningGoals">
                    {lesson.goals.map((goal) => (
                      <li key={goal}>
                        <Check />
                        {goal}
                      </li>
                    ))}
                  </ul>
                  <p>
                    <Highlight text={notes![1]} />
                  </p>
                  <aside className="readerNote warning">
                    <TriangleAlert />
                    <div>
                      <strong>Watch out</strong>
                      <p>
                        <Highlight text={notes![2]} />
                      </p>
                    </div>
                  </aside>
                  <p>{text.takeaway}</p>
                  <div className="readingActions">
                    <button onClick={() => openLab(0)}>
                      <FlaskConical />
                      Try the experiment <ArrowUpRight />
                    </button>
                    <button onClick={() => openLab(2)}>
                      Explore the math <ArrowRight />
                    </button>
                    {mod === 5 && (
                      <button onClick={() => openLab(5)}>
                        <CodeXml />
                        Build in PyTorch
                      </button>
                    )}
                  </div>
                </StudyLayer>
                <ResearchStudy slug={slug} />
              </>,
            )}
          </>
        )}
        <ChapterLinks
          previous={pos > 0 ? [order[pos - 1], titles[order[pos - 1]]] : undefined}
          next={next}
        />
      </article>
    </div>
  )
}
