import { PracticeLinks } from './PracticeLinks'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  FlaskConical,
  CodeXml,
  Scan,
  BrainCircuit,
  Activity,
  Film,
  ChessKnight,
} from 'lucide-react'
import { readingModules as modules } from './readingOrder'
import { startIds } from './startPath'
import { lazy } from 'react'
import { LoadPanel } from './Loading'
const Signal = lazy(() => import('./Signal').then((m) => ({ default: m.Signal })))
import { Cover } from './BlockDiagram'
import './courseStart.css'
import { Showcase } from './Showcase'
import { CaseIndex } from './CaseIndex'
import { StartSeries } from './StartSeries'
import { SizedText } from './SizedText'
import { numpyTitle,numpyRoute,numpyTopics } from './numpyPathInfo'
import { recall } from './memory'

export function NumpyEntry() {
  const done = numpyTopics.filter(([id])=>recall('np-passed-'+id,false)).length
  return <a className="researchEntry numpyEntry" href={'#'+numpyRoute}>
    <BrainCircuit size={22}/><strong>{numpyTitle}</strong>
    <span>{done ? done + ' of ' + numpyTopics.length + ' lessons complete' : 'Start with basic math · '+numpyTopics.length+' hands-on lessons'}</span>
    <ArrowRight size={18}/>
  </a>
}

export const paths = [
  {
    title: 'Foundations',
    modules: [0, 1, 2],
    intro: 'Start with a shop receipt. Learn what to count and how much to trust the result.',
  },
  {
    title: 'Machine learning',
    modules: [3, 4],
    intro:
      'Make a prediction, check the mistakes and find out when a model is just memorizing examples.',
  },
  {
    title: 'Deep learning',
    modules: [5, 6],
    intro: 'Watch a network learn from a mistake. Then see how a single word can change a prediction.',
  },
  {
    title: 'Applied AI',
    modules: [7, 8, 9, 10, 11],
    intro: 'Put your model to work. Plan a bakery’s orders, choose a chess move or recommend a movie.',
  },
]

function drawPath(canvas: HTMLCanvasElement, index: number, dark: boolean) {
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(3, 0, 0, 3, 0, 0)
  ctx.clearRect(0, 0, 300, 160)
  let seed = 231
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const c = dark ? '#e5e6de' : '#292b27'
  const bright = dark ? '#ff8155' : '#e94315'
  type Point = [number, number]
  const line = (points: Point[], alpha: number, weight = 0.75, fill?: string, color = c) => {
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.lineWidth = weight
    ctx.globalAlpha = alpha
    ctx.strokeStyle = color
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    ctx.stroke()
  }
  function dot([x, y]: Point, r: number, alpha: number, light = false) {
    ctx.globalAlpha = alpha
    ctx.fillStyle = light ? bright : c
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fill()
  }
  const mark = (p: Point, r: number) => dot(p, r, 1, true)
  if (index === 0) {
    // Three spatial axes and a lattice of training values.
    const xy = (x: number, y: number, z: number): Point => [
      148 + 16 * (x - y),
      104 + 7.4 * (x + y) - 18 * z,
    ]
    for (let j = -6; j <= 6; j++) {
      line([xy(-6, j, 0), xy(6, j, 0)], 0.19, 0.52)
      line([xy(j, -6, 0), xy(j, 6, 0)], 0.19, 0.52)
    }
    for (let i = 0; i < 50; i++)
      dot(xy(Math.floor(rand() * 11) - 5, Math.floor(rand() * 9) - 4, 0), 1.1, 0.74)
    const cube = (x: number, y: number, z: number, a: number) => {
      const l = xy(x - 0.47, y + 0.47, z),
        r = xy(x + 0.47, y - 0.47, z),
        b = xy(x + 0.47, y + 0.47, z),
        k = xy(x - 0.47, y - 0.47, z)
      const lower = ([u, v]: Point): Point => [u, v + 16.8]
      line([l, b, lower(b), lower(l), l], a, 0.66, c + '73')
      line([b, r, lower(r), lower(b), b], a, 0.66, c + '3f')
      const face = z > 4 ? bright : c
      line([l, k, r, b, l], a, 0.73, face + 'ac', face)
    }
    for (let z = 1; z <= 4; z++) {
      for (let x = -1.5; x < 2; x++)
        for (let y = -1.5; y < 2; y++) {
          if (z === 4 && (x === 1.5 || y === 1.5) && rand() < 0.65) continue
          cube(x, y, z, 0.76)
        }
    }
    for (const [x, y, z] of [
      [-2, 2.8, 3],
      [3, -2.6, 3.8],
      [1, 1.5, 5.1],
      [-3, 0.9, 4.2],
      [4, -1.4, 1.7],
    ]) {
      ctx.setLineDash([2, 3])
      line([xy(x, y, 0), xy(x, y, z)], 0.74)
      ctx.setLineDash([])
      cube(x, y, z, 0.94)
    }
  } else if (index === 1) {
    const curve = (x: number) => 115 - 80 / (1 + Math.exp(-(x - 151) / 21)) + 6 * Math.sin(x * 0.052)
    for (let i = 0; i < 12; i++)
      line(
        [
          [40 + i * 20, 22],
          [40 + i * 20, 143],
        ],
        0.14,
        0.55,
      )
    for (let i = 0; i < 7; i++)
      line(
        [
          [31, i * 18 + 26],
          [269, i * 18 + 26],
        ],
        0.14,
        0.55,
      )
    for (let i = 0; i < 84; i++) {
      const x = 43 + rand() * 214
      const y = curve(x) + (rand() + rand() - 1) * 43
      dot([x, y], 1 + rand() * 2.5, 0.22 + rand() * 0.72)
    }
    const ridge = Array.from({ length: 233 }, (_, i): Point => [34 + i, curve(34 + i)])
    for (let j = 0; j < 2; j++) {
      const offset = j === 0 ? -1 : 1
      line(ridge.concat(ridge.map(([x, y]): Point => [x, y + 15 * offset]).reverse()), 0.14, 0.1, c)
    }
    line(ridge, 1, 2.3, undefined, bright)
    for (const x of [64, 124, 166, 225]) mark([x, curve(x)], 3.4)
  } else if (index === 2) {
    for (let i = 0; i < 4; i++) {
      const point = (j: number, k: number): Point => [50 + i * 47 + j * 10, 52 + j * 5 + k * 14 - i * 5]
      const corners = [
        point(-0.6, -0.48),
        point(4.6, -0.48),
        point(4.6, 4.48),
        point(-0.6, 4.48),
        point(-0.6, -0.48),
      ]
      line(corners, 0.79, 0.9, c + '28')
      for (let j = 0; j < 5; j++)
        for (let k = 0; k < 5; k++) {
          const p = point(j, k)
          if (i < 3) line([p, [p[0] + 47, p[1] - 5]], 0.12 + rand() * 0.22, 0.65)
          if (rand() > 0.8) mark(p, 2.3)
          else dot(p, 1 + rand(), 0.65)
        }
    }
    for (let i = 0; i < 12; i++) {
      const y = 54 + rand() * 62
      line(
        [
          [10, y],
          [50, y],
          [96, 81],
        ],
        0.2,
      )
      line(
        [
          [229, 77],
          [253, y - 12],
          [294, y - 12],
        ],
        0.2,
      )
    }
  } else {
    const sphere = (a: number, b: number): Point => {
      const x = 62 * Math.cos(a) * Math.sin(b),
        y = 62 * Math.cos(b)
      return [150 + x * 0.93 + y * 0.367, 81 + y * 0.93 - x * 0.367]
    }
    const phi = Math.PI * (3 - Math.sqrt(5))
    const points = Array.from({ length: 390 }, (_, i) =>
      sphere(phi * i, Math.acos(1 - (2 * (i + 0.5)) / 390)),
    )
    points.forEach((p, i) => {
      for (const q of points.slice(i + 1))
        if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 11) line([p, q], 0.32, 0.5)
      dot(p, rand() * 0.95 + 0.4, 0.8)
    })
    for (let j = 0; j < 3; j++) {
      const tilt = j * 0.36 - 0.5
      const ring = Array.from({ length: 181 }, (_, i): Point => {
        const a = (i * Math.PI) / 90,
          x = (110 - j * 9) * Math.cos(a),
          y = 24 * Math.sin(a)
        return [
          150 + x * Math.cos(tilt) - y * Math.sin(tilt),
          81 + x * Math.sin(tilt) + y * Math.cos(tilt),
        ]
      })
      line(ring, 0.67, 0.8)
      for (let i = 0; i < 3; i++) mark(ring[Math.floor(rand() * 180)], 2.7)
    }
  }
}

export function PathArt({ index, dark }: { index: number; dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => drawPath(ref.current!, index, dark), [index, dark])
  return <canvas className="pathArt" ref={ref} width="900" height="480" aria-hidden="true" />
}

const labs = [
  [FlaskConical, 'Train your first model', 'Straight line or neural network?', 'first-lab'],
  [Scan, 'Computer vision', 'Find edges in a butterfly wing', 'wing-study'],
  [BrainCircuit, 'Backpropagation', 'Trace one mistake backward', 'backpropagation'],
  [CodeXml, 'PyTorch workshop', 'Recognize handwritten digits', 'torch-neural-networks'],
  [ChessKnight, 'Game AI', 'Teach a chess engine to look ahead', 'chess-engine'],
  [Film, 'Recommender systems', 'Predict a movie rating', 'recommender'],
  [Activity, 'Anomaly detection', 'Spot a machine fault', 'anomaly-detection'],
  [Scan, 'Image segmentation', 'Trace a pixel through a U-Net', 'cbam'],
] as const

export function Overview({
  nextUp,
  onReview,
  dark,
  blocked,
  resume,
  resumeTitle,
  passed,
}: {
  dark: boolean
  blocked: boolean
  resume: string
  resumeTitle: string
  passed: Set<string>
  nextUp: boolean
  onReview?: () => void
}) {
  const [direction, changeDirection] = useState<boolean | null>(null)
  return (
    <>
      <Showcase {...{ blocked, resume, resumeTitle, onReview, nextUp }} />
      <section className="pathSection">
        <div className="between frontHeading">
          <h2>Learning paths</h2>
          <a href="#curriculum">
            View all modules <ArrowRight />
          </a>
        </div>
        <div className="pathCards">
          {paths.map((path, i) => {
            const ids = [...(i === 0 ? startIds : []), ...path.modules.flatMap((m) => modules[m].ids)]
            const done = ids.filter((id) => passed.has(id)).length
            return (
              <a href={'#path-' + (i + 1)} key={path.title}>
                <div className="pathIndex">Path 0{i + 1}</div>
                <ArrowUpRight />
                <h3>{path.title}</h3>
                <span>
                  {done ? done + ' of ' : ''}
                  {ids.length} chapters <i />
                  {path.modules.length} modules
                </span>
                <PathArt index={i} dark={dark} />
                {!!done && (
                  <div className="pathProgress" style={{ width: (100 * done) / ids.length + '%' }} />
                )}
              </a>
            )
          })}
        </div>
        <NumpyEntry/>
      </section>
      <StartSeries passed={passed} />
      <PracticeLinks />
      <Cover />
      <CaseIndex compact />
      <section className="axSignal">
        <div>
          <div className="axLabel">Interactive diagram</div>
          <h2>Follow a prediction</h2>
          <p aria-live="polite">
            <SizedText
              active={direction ? 1 : 0}
              options={[
                'Follow the signals from measurements to a prediction. Select a layer to see what it does.',
                'Trace a mistake backward. Select a layer to see how its weights influence the error.',
              ]}
            />
          </p>
        </div>
        <LoadPanel layout="signal" label="Loading interactive diagram">
          <Signal dark={dark} blocked={blocked} reverse={!!direction} turn={changeDirection} />
        </LoadPanel>
      </section>
      <section className="picks">
        <div className="between frontHeading">
          <h2>Hands-on labs</h2>
          <a href="#projects">
            All projects <ArrowRight />
          </a>
        </div>
        <div className="pickRows">
          {labs.map(([Icon, title, action, id]) => (
            <a key={id} href={'#' + id}>
              <Icon />
              <div>
                <strong>{title}</strong>
                <p>{action}</p>
              </div>
              <ChevronRight />
            </a>
          ))}
        </div>
      </section>
    </>
  )
}
