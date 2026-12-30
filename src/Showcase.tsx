import { lazy, useState } from 'react'
import { LoadPanel } from './Loading'
import {
  ArrowRight,
  ArrowUpRight,
  ScanLine,
  Mountain,
  Spline,
  BookOpen,
  Boxes,
  FolderOpen,
  Pause,
  Play,
} from 'lucide-react'
import { useReducedMotion } from './motion'
import { SpatialStage } from './SpatialStage'
import { monarchEdges } from './monarchEdges'
import { trainingLandscape } from './trainingLandscape'
import { order } from './readingOrder'
import { architectures } from './architectures'
import { modules } from './path'

const Classifier = lazy(() => import('./IntroFigure').then((m) => ({ default: m.IntroFigure })))
const features = [
  {
    icon: Mountain,
    name: 'Training',
    topic: 'Gradient descent',
    route: 'gradient-descent',
    caption: 'Each step moves the model toward a smaller error.',
  },
  {
    icon: ScanLine,
    name: 'Edges',
    topic: 'Convolution',
    route: 'convolution',
    caption: 'Blue peaks mark sharp changes in brightness.',
  },
  {
    icon: Spline,
    name: 'Prediction',
    topic: 'Your first model',
    route: 'first-lab',
    caption: 'Which rule separates the colors better?',
  },
]

export function Showcase({
  nextUp,
  blocked,
  resume,
  resumeTitle,
  onReview,
}: {
  blocked: boolean
  resume: string
  resumeTitle: string
  nextUp: boolean
  onReview?: () => void
}) {
  const [scene, select] = useState(0)
  const [paused, pause] = useState(false)
  const reduced = useReducedMotion()
  const { caption, topic } = features[scene]
  return (
    <section className="showcase">
      <div className="showCopy">
        <div className="axLabel">
          <svg width="25" height="17" viewBox="0 0 25 17" aria-hidden="true">
            <path
              d="M1 15 8 2M9 15l7-13M17 15l7-13"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
            />
          </svg>
          Interactive AI course
        </div>
        <h1>
          See how
          <br />
          <em>
            AI learns<span>.</span>
          </em>
        </h1>
        <p>
          Explore machine learning and deep learning through interactive 3D models, Python walkthroughs,
          and hands-on projects.
        </p>
        <div className="showActions">
          <a className="axButton" href={resumeTitle ? resume : '#first-lab'}>
            {resume === '#projects'
              ? 'Explore projects'
              : resumeTitle
                ? 'Continue learning'
                : 'Start learning'}
            <ArrowRight />
          </a>
          {onReview ? (
            <button className="showOutline" onClick={onReview}>
              Quick review <ArrowRight size={16} />
            </button>
          ) : (
            <a className="showOutline" href="#skill-check">
              Find my level <ArrowUpRight size={16} />
            </a>
          )}
        </div>
        {resumeTitle ? (
          <a className="showLast" href={resume}>
            {nextUp ? 'Next up' : 'Last opened'} · <strong>{resumeTitle}</strong>
          </a>
        ) : (
          <nav className="showStats" aria-label="Course contents">
            <a href="#curriculum">
              <BookOpen size={16} />
              {order.length} chapters
            </a>
            <a href="#architectures">
              <Boxes size={16} />
              {architectures.length} models
            </a>
            <a href="#projects">
              <FolderOpen size={16} />
              {modules.length} projects
            </a>
          </nav>
        )}
      </div>
      <div className="showScience" data-scene={scene}>
        <div className="showSwitch" role="group" aria-label="Choose a live example">
          {features.map(({ icon: Icon, name }, i) => (
            <button key={name} aria-pressed={i === scene} onClick={() => select(i)}>
              <Icon size={16} />
              {name}
            </button>
          ))}
        </div>
        <div className="showArt welcomePlot" key={scene}>
          {scene === 2 ? (
            <LoadPanel layout="figure" label="Loading prediction example">
              <Classifier preview blocked={blocked || paused} />
            </LoadPanel>
          ) : (
            <SpatialStage
              active={!blocked && !paused && !reduced}
              compactScene
              draw={scene === 0 ? trainingLandscape : monarchEdges}
              height={scene === 0 ? 540 : 402}
              label={topic + '. ' + caption}
            >
              {caption}
            </SpatialStage>
          )}
          {!reduced && (
            <button
              className="showPlayback"
              type="button"
              onClick={() => pause(!paused)}
              aria-label={paused ? 'Play example' : 'Pause example'}
              title={paused ? 'Play example' : 'Pause example'}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          )}
        </div>
        <div className="showCaptions" aria-live="polite">
          {features.map((feature, i) => (
            <div className="showFoot" key={feature.route} aria-hidden={i !== scene}>
              <p>{feature.caption}</p>
              <a href={'#' + feature.route} tabIndex={i === scene ? 0 : -1}>
                {feature.topic} <ArrowUpRight size={16} />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
