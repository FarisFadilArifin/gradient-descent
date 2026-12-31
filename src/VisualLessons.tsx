import { GuideNav, stepKey } from './GuideControls'
import { keepDiagramPosition, useOnScreen, useReducedMotion } from './motion'
import { SizedText } from './SizedText'
import { useEffect, useMemo, useState, useRef, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight, Lightbulb, Sigma } from 'lucide-react'
import { useWingScene, wingCaption } from './wingScenes'
import ConvolutionScan from './ConvolutionScan'
import { illustrated } from './illustrated'
import { chapterScenes, stepPositions } from './chapterScenes'
import { Studio } from './sceneKit'
import { evidence } from './visionScenes'
import { SpatialStage } from './SpatialStage'
import { neuronScene } from './neuronScene'
import { mountain } from './mountain'
import { ravineFrames, path, milestones } from './ravine'
import SensorFlow from './SensorFlow'
import { visuals, excitation, normalization, separable, dilationFootprint } from './visuals'
import { checkpoint, infer, measure, decoderExample } from './vision'
import { useSaved } from './memory'
import { Slider } from './Lab'
import { examples } from './examples'
import { deep, deepExample } from './deep'
import { ExampleFigure } from './ExampleFigure'
import { Choices, Continue } from './Guided'
import { predictions } from './predictions'
import { Insights } from './Insights.tsx'
import { reveal } from './StudyShortcuts'
import { FirstGuess, StoryRecap } from './LessonStory'
const seq = (n: number) => Array.from({ length: n }, (_, i) => i)
const f = (v: number) => v.toFixed(2)
const filmSteps = [
  ['Patch', 'Spacing', 'Reach', 'Layers'],
  ['Channels', 'Filter', 'Mix', 'Cost'],
  ['Inputs', 'Center', 'Scale', 'Compare'],
  ['Image', 'Edges', 'Patterns', 'Cover'],
  ['Maps', 'Average', 'Weights', 'Scale'],
  ['Mask', 'Shrink', 'Restore', 'Overlap'],
  ['Maps', 'Pool', 'Channel', 'Location'],
]
const accent = '#65c6ff'
const cel = '#213450'
const text = '#dae7fa'
const range = (n: number) => n.toLocaleString('en-US')
function plane(x: number, y: number, s: number = 1) {
  return (
    'translate(' + x + ' ' + y + ') matrix(' + [s, -s * 0.15, s * 0.55, s * 0.53, 0, 0].join(' ') + ')'
  )
}
function Grid({
  n,
  gap,
  unit = 20,
  layers = 1,
}: {
  n: number
  gap: number
  unit?: number
  layers?: number
}) {
  const half = (n - 1) / 2
  const area = dilationFootprint(gap, layers)
  return (
    <g>
      {seq(n * n).map((i) => {
        const x = (i % n) - half,
          y = Math.floor(i / n) - half
        const hit = layers > 0 && area.includes(x, y)
        const inside = Math.abs(x) <= gap && Math.abs(y) <= gap
        return (
          <rect
            key={i}
            x={(x - 0.5) * unit}
            y={(y - 0.5) * unit}
            width={unit - 0.7}
            height={unit - 0.7}
            rx=".9"
            fill={
              hit
                ? inside
                  ? '#349bfb'
                  : '#24548b'
                : 'rgb(' +
                  [22 + ((i * 7) % 24), 34 + ((i * 7) % 24), 49 + ((i * 7) % 24)].join(',') +
                  ')'
            }
            stroke={hit ? '#aae3ff' : '#566276'}
            strokeWidth={hit ? 1.1 : 0.55}
          />
        )
      })}
    </g>
  )
}
function Dilation({ s, n }: { s: number; n: number }) {
  const gap = n,
    stack = s === 3,
    layers = stack ? 3 : 1
  const { width: side, samples } = dilationFootprint(gap, layers)
  const width = stack ? side : Math.max(9, side)
  const unit = Math.min(26, 275 / width)
  return (
    <svg
      className="inkDiagram"
      viewBox="0 0 540 328"
      role="img"
      aria-label={samples + ' reachable positions at dilation rate ' + gap}
    >
      <g transform={plane(264, 222)}>
        <Grid n={width} gap={gap} unit={unit} layers={layers} />
      </g>
      {seq(9).map((i) => {
        const x = (i % 3) - 1,
          y = Math.floor(i / 3) - 1,
          u = x + 0.55 * y,
          v = -0.15 * x + 0.53 * y
        const path =
          'M' +
          (264 + u * 27) +
          ' ' +
          (50 + v * 27) +
          ' L' +
          (264 + gap * u * unit) +
          ' ' +
          (222 + gap * v * unit)
        return (
          <g key={i}>
            <path d={path} stroke="#77c8ff" opacity=".52" strokeWidth="1.1" />
            <path
              d={path}
              className="sparkLine"
              pathLength={100}
              style={{ animationDelay: -i * 0.12 + 's' }}
            />
          </g>
        )
      })}
      <g transform={plane(264, 50)}>
        <Grid n={3} gap={1} unit={27} />
      </g>
      {stack &&
        [1, 2].map((j) => (
          <g key={j} opacity=".77" transform={plane(264, 50 + 52 * j, 0.74)}>
            <Grid n={j * 2 + 1} gap={1} unit={21} layers={j} />
          </g>
        ))}
      <text x="355" y="52">
        3 × 3
      </text>
      <text x="35" y="135" textAnchor="start" fill={accent}>
        {stack ? '3 layers' : 'r = ' + gap}
      </text>
      <text x="483" y="295" textAnchor="end">
        {(stack ? width : side) + ' × ' + (stack ? width : side)}
      </text>
    </svg>
  )
}
function Depthwise({ s, n }: { s: number; n: number }) {
  const { normal, split } = separable(n)
  if (s === 3)
    return (
      <svg
        className="inkDiagram"
        viewBox="0 0 540 328"
        role="img"
        aria-label="Standard and separable weight counts"
      >
        {[normal, split].map((w, j) => (
          <g key={j} transform={'translate(40 ' + (70 + j * 130) + ')'}>
            <text x={0} y={0} textAnchor="start">
              {j ? 'Separable' : 'Standard'}
            </text>
            <text x={458} textAnchor="end" fill={accent}>
              {range(w)}
            </text>
            <rect y="17" width="460" height="40" rx="3" fill={cel} />
            <rect
              className="expandBar"
              y="17"
              width={(460 * w) / normal}
              height="40"
              rx="3"
              fill={j ? accent : '#4e77ad'}
            />
            {j === 1 && <rect y="17" width={(460 * 288) / normal} height="40" fill="#ad96ff" />}
          </g>
        ))}
        <text x="270" y="307">
          32 inputs × {n} outputs
        </text>
      </svg>
    )
  return (
    <svg
      className="inkDiagram"
      viewBox="0 0 540 328"
      role="img"
      aria-label="Three example channels and their filter connections"
    >
      {seq(3).map((i) => {
        const y = 72 + 86 * i,
          end = s === 1 ? y : 158
        return (
          <g key={i}>
            <g transform={plane(141, y, 0.88)}>
              <Grid n={7} gap={1} unit={17} layers={0} />
              <rect
                x={s === 2 ? -9 : -26}
                y={s === 2 ? -9 : -26}
                width={s === 2 ? 17 : 51}
                height={s === 2 ? 17 : 51}
                fill={['#218deb', '#596de1', '#8266ef'][i]}
                stroke={accent}
                opacity=".93"
              />
            </g>
            <path d={'M144 ' + y + 'L395 ' + end} stroke="#54789c" fill="none" />
            <path
              d={'M144 ' + y + 'L395 ' + end}
              className="sparkLine"
              pathLength="100"
              style={{ animationDelay: -0.5 * i + 's' }}
            />
          </g>
        )
      })}
      {(s === 1 ? [72, 158, 244] : [158]).map((y) => (
        <g key={y} transform={plane(395, y, 0.88)}>
          <Grid n={7} gap={1} unit={17} layers={0} />
          <rect x="-9" y="-9" width="18" height="18" fill="white" />
        </g>
      ))}
      <text x="142" y="313">
        3 of 32 maps
      </text>
      <text x="395" y="313">
        {s === 1 ? 'Separate maps' : '1 of ' + n + ' outputs'}
      </text>
    </svg>
  )
}
function Norm({ s, n }: { s: number; n: number }) {
  const rows = [
    [n, 3, 10, 12],
    [5, 8, 1, 3],
    [3, 4, 6, 2],
    [9, 1, 15, 7],
  ]
  const row = normalization(rows[3]),
    col = normalization(rows.map((r) => r[0]))
  return (
    <svg
      className="inkDiagram"
      viewBox="0 0 540 328"
      role="img"
      aria-label="Four examples showing which numbers enter each mean"
    >
      {rows.map((r, i) =>
        r.map((v, j) => {
          const lit = s === 0 ? j === 0 && i === 0 : s === 1 ? j === 0 : i === 3
          return (
            <g
              key={i * 4 + j}
              transform={'translate(' + (68 + j * 104) + ' ' + (36 + i * 61) + ')'}
              className={lit ? 'litBlock' : ''}
              style={{ animationDelay: (i + j) * 0.16 + 's' }}
            >
              <path d="M0 0l15 -10h76l-15 10Z" fill={lit ? '#8ad8ff' : '#425778'} />
              <path d="M76 0l15 -10v41l-15 10Z" fill={lit ? '#205bab' : '#182338'} />
              <rect
                width="76"
                height="41"
                fill={lit ? '#197bdf' : '#253754'}
                stroke={i === 3 && j === 0 ? 'white' : lit ? accent : '#617591'}
                strokeWidth={i === 3 && j === 0 ? 2 : 1}
              />
              <text x="38" y="28" style={{ fontSize: 21 }} fill="white">
                {s === 3 && i === 3 ? f(row.z[j]) : v}
              </text>
            </g>
          )
        }),
      )}
      <text x={135} y="304" fill={s === 1 ? accent : text}>
        Batch · {f(col.z[3])}
      </text>
      <text x={392} y="304" fill={s > 1 ? accent : text}>
        Layer · {f(row.z[0])}
      </text>
    </svg>
  )
}
function Heat({
  values,
  scale,
  label,
  blue = true,
}: {
  values: number[]
  scale?: number
  label: string
  blue?: boolean
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const side = Math.sqrt(values.length)
  useEffect(() => {
    const ctx = ref.current!.getContext('2d')!
    const buf = ctx.createImageData(side, side)
    const max = scale ?? Math.max(0.0001, ...values)
    values.forEach((v, i) => {
      const t = Math.min(1, Math.max(0, v / max))
      buf.data.set(
        blue
          ? [10 + 120 * t * t, 23 + 183 * t, 47 + 208 * Math.sqrt(t), 255]
          : [14 + 235 * t, 18 + 230 * t, 25 + 222 * t, 255],
        4 * i,
      )
    })
    ctx.putImageData(buf, 0, 0)
  }, [values, scale, blue, side])
  return (
    <div className="heatTile">
      <canvas width={side} height={side} ref={ref} aria-label={label} role="img" />
      <span>{label}</span>
    </div>
  )
}
function Squeeze({ s, n }: { s: number; n: number }) {
  const { maps, means, gates } = excitation(n)
  return (
    <div className={'squeezeView layer' + s}>
      {maps.map((v, i) => (
        <div key={i} style={{ '--order': i } as CSSProperties}>
          <Heat label={'Map ' + (i + 1)} scale={1} values={v} blue={s === 0} />
          {s >= 1 && (
            <>
              <i className="feed" />
              <span>
                {s === 1 ? 'μ ' : '× '}
                {f(s === 1 ? means[i] : gates[i])}
              </span>
            </>
          )}
          {s === 2 && <b style={{ width: gates[i] * 100 + '%' }} />}
          {s === 3 && <Heat label="Scaled" scale={1} values={v.map((x) => x * gates[i])} />}
        </div>
      ))}
    </div>
  )
}
function VisionScene({ topic, s, n }: { topic: number; s: number; n: number }) {
  const { image, mask, out, hidden, rerun } = evidence()
  const k = topic === 5 ? 2 : n - 1
  const low = out.low[k],
    refined = out.refined[k],
    gated = out.gated[k]
  const max = Math.max(...low, 1e-5)
  const tile = (v: number[], name: string, scale?: number, color = true) => (
    <Heat key={name} values={v} label={name} scale={scale} blue={color} />
  )
  const input = tile(image, 'Image', 255, false),
    target = tile(mask, 'Target', 1),
    bridge = tile(low, 'Bridge ' + (k + 1), max),
    weighted = tile(refined, 'Channel', max)
  const score = measure(out.prob, mask, topic === 5 ? n / 100 : 0.5)
  const pred = tile(score.mask, 'Prediction', 1)
  if (topic === 3 && s < 3) {
    const maps = [image, ...out.skip, ...out.low]
    const active = [0, (k % 4) + 1, k + 5][s]
    return (
      <div className="featureStack">
        <div>
          {maps.map((v, i) => (
            <div className={i === active ? 'hot' : ''} key={i}>
              {tile(v, 'Map ' + i, undefined, i === active)}
            </div>
          ))}
        </div>
        {tile(
          maps[active],
          [
            'Input · 32 × 32',
            'Encoder ' + (1 + (k % 4)) + ' · 32 × 32',
            'Bridge ' + (k + 1) + ' · 16 × 16',
          ][s],
        )}
      </div>
    )
  }
  if (topic === 6 && s === 0)
    return (
      <div className="channelShelf">
        {out.low.map((v, i) => (
          <div key={i} className={i === k ? 'hot' : ''}>
            {tile(v, 'C' + (i + 1))}
          </div>
        ))}
      </div>
    )
  if (topic === 5 && s < 3)
    return (
      <div className={'uPath path' + s}>
        <div>
          {input}
          {tile(out.skip[2], 'Encoder')}
          {bridge}
        </div>
        <div className="uLinks">
          <span>Skip</span>
          <i />
          <span>Pool</span>
          <i />
          <span>Upsample</span>
        </div>
        <div>
          {tile(out.prob, 'Probability', 1)}
          {tile(out.decoded[decoderExample], 'Decoder ' + (decoderExample + 1))}
          {tile(gated, 'Attention')}
        </div>
      </div>
    )
  const tiles =
    topic === 3
      ? [
          pred,
          tile(hidden, 'Covered', 255, false),
          tile(measure(rerun.prob, mask, 0.5).mask, 'New mask', 1),
        ]
      : topic === 5
        ? [
            pred,
            target,
            tile(
              score.mask.map((v, i) => v * mask[i]),
              'Overlap',
              1,
            ),
          ]
        : s === 1
          ? [
              bridge,
              tile([out.avg[k]], 'Mean ' + f(out.avg[k]), max),
              tile([out.max[k]], 'Max ' + f(out.max[k]), max),
            ]
          : s === 2
            ? [bridge, weighted, tile(gated, 'Both gates', max)]
            : [weighted, tile(out.gates, 'Spatial gate', 1), tile(gated, 'Result', max)]
  return (
    <div className="mapsCompare">
      <div>{tiles}</div>
      <span>
        {topic === 3
          ? 'Dice  ' + f(score.dice) + ' → ' + f(measure(rerun.prob, mask, 0.5).dice)
          : topic === 5
            ? 'Extra pixels  ' + score.fp + '    ·    Missed pixels  ' + score.fn
            : s === 1
              ? '256 cells → 2 summaries'
              : s === 2
                ? 'Channel ' + n + '   ×   ' + f(out.channels[k])
                : 'Spatial range   ' + f(Math.min(...out.gates)) + ' – ' + f(Math.max(...out.gates))}
      </span>
    </div>
  )
}
function Equation({ topic, s, n }: { topic: number; s: number; n: number }) {
  const answer = useMemo(() => {
    switch (topic) {
      case 0: {
        const area = dilationFootprint(n, s === 3 ? 3 : 1)
        return [
          '3 × 3 = 9 weights',
          '1 + 2 × ' + n + ' = ' + area.width + ' pixels wide',
          '9 samples in ' + area.width ** 2 + ' positions',
          area.samples + ' reachable cells out of ' + area.width ** 2,
        ][s]
      }
      case 1: {
        const { normal, split, ratio } = separable(n)
        return [
          '9 × 32 × ' + n + ' = ' + range(normal),
          '9 × 32 = 288 weights',
          '32 × ' + n + ' = ' + range(n * 32) + ' weights',
          range(normal) + ' ÷ ' + range(split) + ' ≈ ' + f(ratio) + '× smaller',
        ][s]
      }
      case 2: {
        const col = normalization([n, 5, 3, 9]),
          row = normalization([9, 1, 15, 7])
        return [
          'Target = 9   ·   Other input = ' + n,
          '(9 − ' + f(col.mean) + ') ÷ ' + f(col.sd) + ' ≈ ' + f(col.z[3]),
          '(9 − 8) ÷ 5 ≈ ' + f(row.z[0]),
          '2 × ' + f(row.z[0]) + ' − 0.5 ≈ ' + f(row.z[0] * 2 - 0.5),
        ][s]
      }
      case 3:
        return [
          '32 × 32 → 1,024 input values',
          '1 channel → 4 channels',
          '4 × 32² → 8 × 16²',
          'Same weights · different evidence',
        ][s]
      case 4: {
        const { means, gates } = excitation(n)
        return [
          '4 channels × 8 × 8',
          'Map 1 mean = ' + f(means[0]),
          '4 → 2 → 4   ·   sigmoid',
          'Map 1 peak = ' + f((n / 100) * gates[0]),
        ][s]
      }
      case 5: {
        const { image, mask } = checkpoint.scenes[0]
        const { tp, fp, fn, dice } = measure(infer(image).prob, mask, n / 100)
        return [
          '32 × 32 → 1,024 predictions',
          '32 × 32 → 16 × 16',
          '8 upsampled + 4 skip = 12 channels',
          'Dice = 2 × ' + tp + ' / (' + (tp + fp) + ' + ' + (tp + fn) + ') ≈ ' + f(dice),
        ][s]
      }
      default:
        return [
          '8 × 16 × 16 = 2,048 activations',
          '8 means + 8 maxima',
          'g = σ(MLP(mean) + MLP(max))',
          '7 × 7 × 2 = 98 kernel weights',
        ][s]
    }
  }, [topic, s, n])
  return <div className="equation">{answer}</div>
}
type OpeningProps = {
  hideChoices?: boolean
  slug: string
  blocked: boolean
  experiment: () => void
  embedded?: boolean
  captions?: string[]
  explaining?: boolean
  explain?: (value: boolean) => void
  initialClip?: number
  build?: () => void
}
export function VisualLesson(props: OpeningProps) {
  const clips = visuals.map((v, i) => (v.link === props.slug ? i : -1)).filter((i) => i >= 0)
  const hasMain = !!examples[props.slug] || deep.some((d) => d.id === props.slug)
  const options = hasMain ? [-1, ...clips] : clips
  const [topic, choose] = useState(
    props.initialClip !== undefined && props.initialClip >= 0 ? props.initialClip : options[0],
  )
  return (
    <div className="lessonOpening">
      {!props.hideChoices && options.length > 1 && (
        <div className="clipChoices" role="group" aria-label="Choose an example">
          {options.map((i) => (
            <button
              key={i}
              aria-pressed={topic === i}
              onClick={() => {
                if (props.embedded) {
                  location.hash = i === -1 ? props.slug : 'visual-' + visuals[i].id
                  return
                }
                choose(i)
                props.explain?.(false)
                window.scrollTo(0, 0)
              }}
            >
              {i === 0 ? 'Dilated' : i === 1 ? 'Depthwise' : (visuals[i]?.title ?? 'Core idea')}
            </button>
          ))}
        </div>
      )}
      <Film {...props} topic={topic} key={topic} />
    </div>
  )
}
function stepNames(slug: string, topic: number, names: string[]) {
  if (visuals[topic]) return filmSteps[topic]
  switch (slug) {
    case 'autoencoders':
      return ['Read', 'Compress', 'Rebuild', 'Compare']
    case 'optimizers':
      return ['Start', 'First push', 'Add again', 'Reverse']
    case 'sampling':
      return ['25 people', '100 people', '400 people', '1,600 people']
    case 'lstm':
      return ['Store', 'Keep', 'Write', 'Read']
    case 'diffusion':
      return ['Original', 'Add noise', 'Subtract', 'Restore']
    case 'policy-gradient':
      return ['Choice', 'Reward', 'Update', 'Odds']
    case 'pca':
      return ['Readings', 'Center', 'Project', 'Restore']
    default:
      return names
  }
}
function Film({
  slug,
  blocked,
  experiment,
  topic,
  build,
  embedded = false,
  captions,
  explaining = false,
  explain,
}: OpeningProps & { topic: number }) {
  const clip = visuals[topic]
  const wing = useWingScene(topic)
  const spec = deep.find((d) => d.id === slug)
  const control = spec
    ? {
        control: spec.control,
        min: spec.range[0],
        max: spec.range[1],
        step: spec.range[2],
        initial: spec.range[3],
      }
    : clip
  const prediction = predictions[clip?.id ?? slug]
  const [answer, choose] = useState(-1)
  const heading = useRef<HTMLHeadingElement>(null)
  const [saved, set] = useSaved('illustration-' + (clip?.id ?? slug), control?.initial ?? 0)
  const route = clip ? 'visual-' + clip.id : slug
  const [chapterValue, setChapterValue] = useSaved('example-input-' + route, control?.initial ?? 0)
  const n = embedded ? chapterValue : explaining ? saved : (control?.initial ?? 0)
  const worked = spec ? deepExample(spec, n) : examples[slug]
  const frames =
    slug === 'gradient-descent' && explaining
      ? ravineFrames
      : (clip?.frames ??
        worked.frames.map(([label, value, , body]) => [
          label,
          typeof value === 'number' && Number.isInteger(value) ? range(value) : String(value),
          body,
        ]))
  // Only the butterfly lessons use this film as their opening walkthrough.
  const prefix = !embedded ? 'film-step-' : slug === 'convolution' ? 'step-' : 'practice-step-'
  const [stored, change] = useSaved(prefix + route, 0)
  const step = frames[stored] ? stored : 0
  const s = explaining ? step : answer < 0 ? prediction.before : prediction.after
  const stage = useRef<HTMLDivElement>(null)
  const visible = useOnScreen(stage)
  const reduced = useReducedMotion()
  const suspended = blocked || !visible || reduced || !explaining
  useEffect(() => {
    if (!explaining) {
      change(0)
      choose(-1)
    }
  }, [explaining])
  const [cycle, renew] = useState(0)
  const jump = (i: number) => {
    change(i)
    renew((v) => v + 1)
  }
  const names = stepNames(
    slug,
    topic,
    frames.map((f) => f[0]),
  )
  const finalStep = s === frames.length - 1
  const advance = () => {
    if (!finalStep) return jump(s + 1)
    if (embedded && wing) return reveal('recap', stage.current?.closest('article') ?? null)
    const target = stage.current
      ?.closest('article')
      ?.querySelector<HTMLElement>(slug === 'transformers' && clip ? '#norm-practice' : '#experiment')
    if (!target) return experiment()
    target.tabIndex = -1
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' })
  }
  function adjust(value: number) {
    if (embedded) setChapterValue(value)
    else set(value)
    if (wing) return
    // Show the first place a parameter matters, then let the learner stay
    // on later steps to compare different values without resetting the loop.
    if (spec) {
      const first =
        slug === 'audio-convolution' || slug === 'recurrent' || slug === 'lstm'
          ? 1
          : slug === 'word-vectors' ||
              slug === 'variational' ||
              slug === 'graph-networks' ||
              slug === 'diffusion'
            ? 2
            : slug === 'policy-gradient'
              ? 1
              : 3
      if (s < first) jump(first)
    } else if (topic === 2 && s >= 2) jump(1)
    else if (topic === 3 && s === 0) jump(2)
    else if (topic === 5 && s < 3) jump(3)
  }
  const sensor = slug === 'autoencoders' && explaining && !clip
  const neuron = slug === 'neural-networks' && !clip && explaining
  const descent = slug === 'gradient-descent' && !clip && explaining
  const renderSpatial = wing ?? chapterScenes[clip?.id ?? slug]
  const guidance = frames.map((frame, i) =>
    descent ? frame[2] : wing ? wingCaption(topic, i, n) : (captions?.[i] ?? frame[2]),
  )
  const positions = stepPositions[clip?.id ?? slug]
  const selectStage = (next: number) => {
    if (next !== s) jump(next)
  }
  const spatial = explaining && (descent || neuron || !!renderSpatial)
  const scan = slug === 'convolution' && !clip && explaining
  const opening = embedded && explaining && slug === 'convolution'
  const labels = scan ? ['Photo', 'Patch', 'Filter', 'Edge map'] : names
  const scene = sensor ? (
    <SensorFlow value={n} adjust={adjust} step={s} active={!suspended} />
  ) : !clip ? (
    <ExampleFigure predicting={!explaining && answer < 0} data={worked} s={s} slug={slug} input={n} />
  ) : topic === 0 ? (
    <Dilation s={s} n={n} />
  ) : topic === 1 ? (
    <Depthwise s={s} n={n} />
  ) : topic === 2 ? (
    <Norm s={s} n={n} />
  ) : topic === 4 ? (
    <Squeeze s={s} n={n} />
  ) : (
    <VisionScene topic={topic} s={s} n={n} />
  )

  return (
    <div className="flowPage examplePage">
      {opening && <FirstGuess route={route} />}
      {!embedded && (
        <div className="flowHeading">
          <h1 ref={heading} tabIndex={-1}>
            {explaining ? (clip?.title ?? worked.title) : prediction.question}
          </h1>
          {!explaining && <p>{prediction.clue}</p>}
        </div>
      )}
      <div
        data-guided={explaining}
        data-wing={!!wing || scan}
        ref={stage}
        className="cinema"
        data-paused={suspended}
        id={opening ? 'walkthrough' : undefined}
        style={{ '--time': '2.8s' } as CSSProperties}
      >
        {explaining && (!scan || embedded) && (
          <div className="frameNav">
            <div
              className="frameLabels"
              onClickCapture={keepDiagramPosition}
              onKeyDown={stepKey}
              role="group"
              aria-label="Explore the diagram"
            >
              {labels.map((label, i) => (
                <button
                  key={i}
                  onClick={() => jump(i)}
                  aria-current={i === s ? 'step' : undefined}
                  data-done={i < s}
                  aria-label={'Step ' + (i + 1) + ' · ' + label}
                  title={scan ? label : frames[i][0] + ' ' + frames[i][1]}
                >
                  <span aria-hidden="true">{i + 1}</span>
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        {scan ? (
          <>
            <ConvolutionScan blocked={blocked} step={s} />
            {opening && (
              <GuideNav
                step={s}
                go={jump}
                total={labels.length}
                next={finalStep ? undefined : 'Next · ' + labels[s + 1]}
              />
            )}
          </>
        ) : (
          <>
            <div className={'animatedSheet' + (sensor || spatial ? ' spatialSheet' : '')}>
              {sensor ? (
                scene
              ) : spatial ? (
                <SpatialStage
                  height={neuron ? 385 : descent ? 475 : 458}
                  sequence={!!illustrated[clip?.id ?? slug]}
                  restart={cycle}
                  guidance={<SizedText options={guidance} active={s} />}
                  pick={
                    positions
                      ? ([x]) =>
                          selectStage(
                            positions.reduce(
                              (best, v, i) =>
                                Math.abs(x - v) < Math.abs(x - positions[best]) ? i : best,
                              0,
                            ),
                          )
                      : undefined
                  }
                  onKeyDown={
                    positions
                      ? (e) => {
                          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                            e.preventDefault()
                            selectStage(Math.min(3, Math.max(0, s + (e.key === 'ArrowLeft' ? -1 : 1))))
                          }
                        }
                      : undefined
                  }
                  hint={
                    positions
                      ? 'Drag to rotate. Click a stage or use the arrow keys to compare steps.'
                      : undefined
                  }
                  active={!suspended}
                  label={
                    neuron
                      ? 'An apple with redness 0.8. Double it to 1.6. Apply ReLU after subtracting 0.5. The sigmoid converts 1.1 to about 75 percent.'
                      : [frames[s][0], frames[s][1], guidance[s]].join(' ')
                  }
                  draw={(view) => {
                    const elapsed = reduced ? 2 : view.time % 2.8
                    if (neuron) {
                      neuronScene(view, s)
                      return
                    }
                    if (descent) mountain(view, s)
                    else
                      renderSpatial(
                        new Studio(
                          view,
                          s,
                          n,
                          frames.map((f) => String(f[1])),
                          elapsed,
                        ),
                      )
                  }}
                >
                  <div className="sceneImage">
                    {descent ? (
                      <svg
                        viewBox="0 0 600 330"
                        role="img"
                        aria-label="The same path from above. Each line follows a constant error."
                      >
                        {Array.from({ length: 20 }, (_, i) => (i + 1) * 0.45).flatMap((l) =>
                          [-1, 1].map((sign) => (
                            <polyline
                              key={l * sign}
                              points={Array.from({ length: 151 }, (_, j) => {
                                const y = j / 25 - 3
                                return l < 0.17 * y * y
                                  ? ''
                                  : 300 +
                                      y * 92 +
                                      ',' +
                                      (165 +
                                        (0.86 * Math.sin(1.55 * y) +
                                          sign * Math.sqrt(l - 0.17 * y * y)) *
                                          58)
                              }).join(' ')}
                              fill="none"
                              stroke="#4a8bde"
                              strokeOpacity=".55"
                            />
                          )),
                        )}
                        <polyline
                          points={path
                            .slice(0, (milestones[s] || 65) + 1)
                            .map(([x, y]) => [300 + y * 92, 165 + x * 58].join(','))
                            .join(' ')}
                          stroke="#f77b27"
                          strokeWidth={4}
                          fill="none"
                        />
                      </svg>
                    ) : (
                      scene
                    )}
                  </div>
                </SpatialStage>
              ) : (
                <div className="sceneImage">{scene}</div>
              )}
            </div>
            {!explaining ? (
              <Choices
                options={prediction.options}
                correct={prediction.correct}
                answer={answer}
                choose={choose}
                reason={prediction.why}
              >
                <Continue
                  onClick={() => {
                    jump(0)
                    explain?.(true)
                    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }))
                    window.scrollTo(0, 0)
                  }}
                >
                  See how
                </Continue>
              </Choices>
            ) : (
              <>
                {control && !sensor && (
                  <div className="inlineAdjust">
                    <Slider
                      label={control.control}
                      min={control.min}
                      max={control.max}
                      step={control.step ?? 1}
                      value={n}
                      onChange={adjust}
                    />
                  </div>
                )}
                <div className="sceneExplain sceneFocus">
                  <details className="frameMath">
                    <summary>
                      <Sigma size={14} /> Show calculation
                    </summary>
                    {!spatial && captions && <p>{captions[s]}</p>}
                    {!descent && (wing || !spatial || (captions && captions[s] !== frames[s][2])) && (
                      <p>{frames[s][2]}</p>
                    )}
                    {topic === 1 && (
                      <p>
                        We show three color channels from the butterfly to illustrate a layer with 32
                        inputs. Each sheet in the output stack represents eight maps.
                      </p>
                    )}
                    {clip ? (
                      <Equation topic={topic} s={s} n={n} />
                    ) : descent ? (
                      <>
                        <div className="equation">{ravineFrames[s][3]}</div>
                        <p>
                          Loss = (x − 0.86 sin(1.55y))² + 0.17y². At each step, subtract 0.22 times the
                          gradient from the two weights. This is a teaching landscape with a known bottom
                          at (0, 0).
                        </p>
                        <a href="https://arxiv.org/abs/1712.09913" target="_blank" rel="noreferrer">
                          How researchers visualize trained networks ↗
                        </a>
                      </>
                    ) : (
                      <div className="equation">{worked.frames[s][2]}</div>
                    )}
                  </details>
                  <div className="guideMoves">
                    <button
                      className="guideBack"
                      aria-label="Previous step"
                      title="Previous step"
                      disabled={!s}
                      onClickCapture={keepDiagramPosition}
                      onClick={() => jump(s - 1)}
                    >
                      <ArrowLeft size={17} />
                    </button>
                    <button
                      className="stepAdvance"
                      onClickCapture={finalStep ? undefined : keepDiagramPosition}
                      onClick={advance}
                      aria-label={finalStep ? undefined : 'Next step'}
                    >
                      <SizedText
                        options={['Next', embedded && wing ? 'Go to recap' : 'Try it yourself']}
                        active={Number(finalStep)}
                      />
                      <ArrowRight />
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
      {opening && <StoryRecap route={route} tabs={labels} replay={jump} />}
      {!embedded && (
        <details className="exampleExtras">
          <summary>Tips &amp; lesson notes</summary>
          <div className="filmNotes">
            <h2>{clip?.title ?? worked.title}</h2>
            <Insights slug={clip?.id ?? slug} />
            <button className="link" onClick={experiment}>
              Try the experiment <ArrowRight />
            </button>
            {build && (
              <button className="link buildShortcut" onClick={build}>
                Build and train in PyTorch <ArrowRight />
              </button>
            )}
            <details>
              <summary>Read at your own pace</summary>
              {frames.map(([a, b, c], i) => (
                <div key={i}>
                  <strong>
                    {a} {b}
                  </strong>
                  {!clip && <code>{worked.frames[i][2]}</code>}
                  <p>{c}</p>
                </div>
              ))}
            </details>
            {spec && (
              <details>
                <summary>Build it yourself</summary>
                <p>{spec.practice}</p>
              </details>
            )}
            {clip && (
              <>
                <details>
                  <summary>Where this helps</summary>
                  <p>{clip.example}</p>
                </details>
                <details>
                  <summary>
                    <Lightbulb /> {clip.test}
                  </summary>
                  <p>{clip.answer}</p>
                </details>
                <a
                  className="link"
                  href={'https://arxiv.org/abs/' + clip.paper}
                  target="_blank"
                  rel="noreferrer"
                >
                  Original paper <ArrowUpRight />
                </a>
              </>
            )}
          </div>
        </details>
      )}
    </div>
  )
}
