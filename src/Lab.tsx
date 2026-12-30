import { useReducedMotion, useOnScreen } from './motion'
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type SyntheticEvent,
  type CSSProperties,
} from 'react'
import {
  ArrowRight,
  ChevronLeft,
  CircleCheck,
  Lightbulb,
  Play,
  Pause,
  Maximize2,
  RotateCcw,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useSaved } from './memory'
import { DecisionProgress } from './decisionProgress'
import { SizedText } from './SizedText'
import { lessons } from './course'
import { modules } from './path'
import { inspiration } from './storyCourse'
import type { Term } from './terms'

export const Course = createContext({
  id: 0,
  focus: false,
  tab: 0,
  tabTo: (_i: number) => {},
  pass: () => {},
  next: () => {},
  term: (_t: Term) => {},
  paused: false,
  preview: { current: false },
})
export function useLabState<T>(name: string, initial: T) {
  const { id, preview } = useContext(Course)
  return useSaved(lessons[id].id + '-' + name, initial, preview)
}
export const num = (v: number, digits = 0) =>
  v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
export const percent = (v: number) => num(v * 100) + '%'
export const vec = (a: number[]) => '[' + a.map((x) => num(x, 2)).join(', ') + ']'

export function Dialog({
  close,
  children,
  title,
  large = false,
}: {
  close: () => void
  children: ReactNode
  title: string
  large?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const node = ref.current!
    node.showModal()
    node.querySelector<HTMLInputElement>('input[type="search"]')?.focus({ preventScroll: true })
    return () => node.close()
  }, [])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      className={large ? 'large' : ''}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-content">
        <div className="between">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  display,
  hint,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (x: number) => void
  display?: string
  hint?: string
}) {
  return (
    <label className="slider">
      <span className="between">
        <span>
          {label} {hint && <em>{hint}</em>}
        </span>
        <output>{display ?? value}</output>
      </span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--pos': ((value - min) / (max - min)) * 100 + '%' } as CSSProperties}
        onChange={(e) => onChange(+e.target.value)}
      />
    </label>
  )
}
export function Toggle({ label, on, change }: { label: string; on: boolean; change: () => void }) {
  return (
    <button type="button" className="between toggle" role="switch" aria-checked={on} onClick={change}>
      {label}
      <i />
    </button>
  )
}
export function Choice({
  label,
  options,
  value,
  change,
}: {
  label: string
  options: string[]
  value: number
  change: (x: number) => void
}) {
  return (
    <label className="between choice">
      {label}
      <select value={value} onChange={(e) => change(+e.target.value)}>
        {options.map((s, i) => (
          <option key={s} value={i}>
            {s}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Formula({ children }: { children: ReactNode }) {
  return <div className="formula">{children}</div>
}
export function Stats({ items }: { items: [string, ReactNode][] }) {
  const [initial, capture] = useLabState<Record<string, string> | null>('baseline', null)
  const ref = useRef<HTMLDivElement>(null)
  return (
    <>
      <div className="stats" ref={ref}>
        {items.map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{value}</strong>
            <small className="was" inert={!initial}>
              Before · {initial?.[label] ?? '—'}
            </small>
          </div>
        ))}
      </div>
      <div className="pinStrip">
        <button
          className="link"
          aria-pressed={!!initial}
          onClick={() => {
            if (initial) capture(null)
            else if (ref.current)
              capture(
                Object.fromEntries(
                  [...ref.current.querySelectorAll(':scope > div > strong')].map((node, i) => [
                    items[i][0],
                    node.textContent ?? '',
                  ]),
                ),
              )
          }}
        >
          <SizedText options={['Pin values', 'Clear comparison']} active={Number(!!initial)} />
        </button>
        <small>
          <SizedText
            options={['Keep a baseline as you experiment.', 'Change an input to compare.']}
            active={Number(!!initial)}
          />
        </small>
      </div>
    </>
  )
}

export function usePlay(step: () => void, done: boolean, delay = 800, locked = false) {
  const { paused, tab, preview } = useContext(Course)
  const [speed, setSpeed] = useLabState('speed', 1)
  const reduced = useReducedMotion()
  const [running, setRunning] = useState(true)
  // The preview can run unattended. Once the learner edits a model or scrubs
  // the timeline, leave that selection intact until they request playback.
  const waitForInput = () => setRunning(false)
  const playing = running && !paused && tab === 0 && !locked && !reduced
  return {
    playing,
    speed,
    setSpeed,
    step,
    done,
    delay,
    running,
    setRunning,
    locked,
    waitForInput,
    reduced,
    preview,
  }
}
function useLoop(player: ReturnType<typeof usePlay>, visible: boolean, replay?: () => void) {
  const live = useRef({ player, replay })
  useEffect(() => {
    live.current = { player, replay }
  })
  const { playing, delay, speed, done } = player
  useEffect(() => {
    if (!playing || !visible) return
    let timer = 0
    const schedule = (ms: number) => {
      timer = window.setTimeout(tick, ms)
    }
    function tick() {
      const { player: p, replay: restart } = live.current
      if (!p.playing) return
      if (document.hidden) {
        schedule(300)
        return
      }
      p.preview.current = true
      try {
        if (p.done) {
          if (restart) restart()
          else {
            p.setRunning(false)
            return
          }
        } else p.step()
      } finally {
        p.preview.current = false
      }
      schedule((p.done ? 1900 : p.delay) / p.speed)
    }
    schedule((done ? 1900 : delay) / speed)
    return () => clearTimeout(timer)
  }, [playing, visible, delay, speed, done])
}
type LabProps = {
  title: string
  icon: LucideIcon
  legend?: ReactNode
  children: ReactNode
  stats: ReactNode
  controls: ReactNode
  math: ReactNode
  challenge: string
  success: boolean
  reset: () => void
  player: ReturnType<typeof usePlay>
  replay?: () => void
  detail?: ReactNode
  walkthrough?: (section: number) => ReactNode
  walkthroughTitle?: string
  heading?: string
}
export function Lab({
  title,
  icon: Icon,
  legend,
  children,
  stats,
  controls,
  math,
  challenge,
  success,
  reset,
  player,
  replay,
  detail,
  walkthrough,
  walkthroughTitle,
  heading,
}: LabProps) {
  const { id, tab, tabTo, pass, next, term, focus } = useContext(Course)
  const { completed } = useContext(DecisionProgress)
  const data = lessons[id]
  const moduleIndex = modules.findIndex((m) => m.ids.includes(data.id))
  const source = inspiration[data.id]
  const [expandedHeight, expand] = useState<number | null>(null)
  const big = expandedHeight !== null
  const [section, setSection] = useLabState('section', 0)
  const [answer, setAnswer] = useLabState('answer', -1)
  const [note, setNote] = useLabState('note', '')
  const [openStudy, showStudy] = useLabState('open-study', false)
  const [taking, write] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const figure = useRef<HTMLElement>(null)
  function scrollToActivity(n: number) {
    requestAnimationFrame(() => {
      const mobile = window.matchMedia('(max-width: 760px)').matches
      panel.current?.scrollIntoView({ block: mobile ? 'start' : 'nearest' })
    })
  }
  const moveTo = (n: number) => {
    tabTo(n)
    scrollToActivity(n)
  }

  const visible = useOnScreen(figure, tab === 0)
  useLoop(player, visible || big, replay)
  function inspect(event: SyntheticEvent) {
    if (
      event.target instanceof Element &&
      !event.target.closest('.pace, .figure-head, .dialog-content > .between') &&
      event.target.closest(
        'button, input, select, [role="button"], [tabindex], .controls, .scrub, .canvas',
      )
    )
      player.waitForInput()
  }
  function restart() {
    player.waitForInput()
    reset()
  }
  const playing = player.running && !player.locked && (!player.done || !!replay)
  const pace = player.reduced ? (
    <button
      className="link"
      disabled={player.done && !replay}
      onClick={() => (player.done ? replay?.() : player.step())}
    >
      Next frame <ArrowRight />
    </button>
  ) : (
    <div className="pace">
      <button
        className="demoToggle"
        disabled={player.locked || (player.done && !replay)}
        onClick={() => player.setRunning(!player.running)}
      >
        {playing ? <Pause /> : <Play />}
        <SizedText options={['Play', 'Pause']} active={Number(playing)} />
      </button>
      <select
        aria-label="Animation pace"
        value={player.speed}
        onChange={(e) => player.setSpeed(+e.target.value)}
      >
        {[0.5, 1, 2].map((n) => (
          <option key={n} value={n}>
            {n}×
          </option>
        ))}
      </select>
    </div>
  )
  const reading = tab === 1 && walkthrough
  const figureTitle = reading && walkthroughTitle ? walkthroughTitle : title
  const chart = reading ? (
    <div className="guidedFigure" key={section}>
      {reading(section)}
    </div>
  ) : (
    <>
      {legend && <div className="legend">{legend}</div>}
      <div className="canvas">{children}</div>
      {stats}
    </>
  )
  return (
    <>
      {tab === 0 && (
        <div className={'task ' + (success ? 'complete' : '')}>
          <span>{success ? <CircleCheck /> : <Lightbulb />}</span>
          <div>
            <b>
              <SizedText options={['Try this', 'Goal reached']} active={Number(success)} />
            </b>
            <p>{challenge}</p>
          </div>
          <button className="link" inert={!success} onClick={() => moveTo(3)}>
            Take the quiz <ArrowRight />
          </button>
        </div>
      )}
      <div
        className={tab === 3 ? 'work quickQuiz' : 'work'}
        onPointerDownCapture={inspect}
        onKeyDownCapture={inspect}
        onInputCapture={inspect}
      >
        {tab !== 3 && (
          <section
            ref={figure}
            className="paper figure"
            style={big ? { minHeight: expandedHeight } : undefined}
          >
            <div className="between figure-head">
              <h2>
                <Icon />
                {figureTitle}
              </h2>
              <button
                className="icon"
                aria-label="Expand visual"
                title="Expand visual"
                onClick={() => expand(figure.current!.getBoundingClientRect().height)}
              >
                <Maximize2 />
              </button>
            </div>
            {big ? (
              <Dialog title={figureTitle} close={() => expand(null)} large>
                {chart}
                {tab === 0 && pace}
              </Dialog>
            ) : (
              chart
            )}
          </section>
        )}
        <section ref={panel} key={tab} className="paper panel">
          {tab === 0 && (
            <>
              <div className="between">
                <h2>{heading || 'Model controls'}</h2>
                <div className="row">
                  {pace}
                  <button className="reset" onClick={restart}>
                    <RotateCcw />
                    Reset
                  </button>
                </div>
              </div>

              <div className="controls">{controls}</div>
              <button className="link advance" onClick={() => moveTo(1)}>
                Walk through the steps <ArrowRight />
              </button>
            </>
          )}
          {tab === 1 && (
            <>
              <div className="between">
                <small>
                  STEP {section + 1} / {data.steps.length}
                </small>
                <div className="segments">
                  {data.steps.map((s, i) => (
                    <button
                      key={s[0]}
                      title={s[0]}
                      aria-label={s[0]}
                      className={i <= section ? 'on' : ''}
                      aria-current={i === section ? 'step' : undefined}
                      onClick={() => setSection(i)}
                    />
                  ))}
                </div>
              </div>
              <div className="readStep" aria-live="polite">
                {data.steps.map(([title, body], i) => (
                  <div key={title} inert={i !== section}>
                    <h2>{title}</h2>
                    <p>{body}</p>
                  </div>
                ))}
              </div>
              <div className="row bottom">
                <button
                  className="square"
                  aria-label="Previous step"
                  disabled={section === 0}
                  onClick={() => setSection(section - 1)}
                >
                  <ChevronLeft />
                </button>
                <button
                  className="primary"
                  onClick={() =>
                    section === data.steps.length - 1 ? moveTo(2) : setSection(section + 1)
                  }
                >
                  <SizedText
                    options={['Next step', 'See the math']}
                    active={Number(section === data.steps.length - 1)}
                  />
                  <ArrowRight />
                </button>
              </div>
            </>
          )}
          {tab === 2 && (
            <>
              <h2>Inside the math</h2>
              <div className="math">{math}</div>
              <button className="primary bottom" onClick={() => moveTo(3)}>
                Check my understanding <ArrowRight />
              </button>
              <button className="link" onClick={() => moveTo(0)}>
                Adjust inputs <ArrowRight />
              </button>
            </>
          )}
          {tab === 3 && (
            <>
              <h1>{data.question}</h1>
              <div className="answers">
                {data.answers.map((a, i) => (
                  <button
                    key={a}
                    aria-pressed={answer === i}
                    className={answer === i ? (answer === data.correct ? 'right' : 'wrong') : ''}
                    onClick={() => {
                      setAnswer(i)
                      if (i === data.correct) pass()
                    }}
                  >
                    <span aria-hidden="true">{String.fromCharCode(65 + i)}</span>
                    {a}
                  </button>
                ))}
              </div>
              {answer !== -1 && (
                <p aria-live="polite">
                  <b>{answer === data.correct ? 'Correct. ' : 'Try again. '}</b>
                  {data.why}
                </p>
              )}
              {answer !== -1 && answer !== data.correct && (
                <button className="link" onClick={() => moveTo(1)}>
                  Review the steps <ArrowRight />
                </button>
              )}
              {answer === data.correct && (
                <button className="primary" onClick={completed ? next : () => tabTo(4)}>
                  {!completed
                    ? 'Review the chapter case'
                    : modules.some((m) => m.ids.at(-1) === data.id)
                      ? 'Module project'
                      : 'Next lesson'}
                  <ArrowRight />
                </button>
              )}
              <button className="flowHint" onClick={() => expand(0)}>
                <Maximize2 /> Review the diagram
              </button>
              {big && (
                <Dialog title={figureTitle} close={() => expand(null)} large>
                  {chart}
                </Dialog>
              )}
            </>
          )}
        </section>
      </div>
      {tab !== 3 && (
        <>
          <div className="studyTools">
            {!focus && (
              <button className="link" aria-expanded={openStudy} onClick={() => showStudy(!openStudy)}>
                <SizedText options={['Explore', 'Hide']} active={Number(openStudy)} />{' '}
                {moduleIndex >= 8 ? 'walkthrough & code' : 'practical examples'}
                <ChevronLeft />
              </button>
            )}
            <button className="link" aria-expanded={taking} onClick={() => write(!taking)}>
              <SizedText
                options={['Add a note', 'My notes', 'Close notes']}
                active={taking ? 2 : note ? 1 : 0}
              />
            </button>
          </div>
          {taking && (
            <label className="fieldNote">
              What changed, and why?
              <textarea
                placeholder="I changed… I noticed… Next time I’ll try…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <small>Notes stay in this browser.</small>
            </label>
          )}
          {!focus && openStudy && (
            <>
              {detail && <div className="detail">{detail}</div>}
              {moduleIndex < 8 && (
                <div className="paper notebook bridge">
                  <div>
                    <div className="kicker">Apply this lesson</div>
                    <h3>{modules[moduleIndex].project}</h3>
                    <p>
                      {
                        modules[moduleIndex].tasks[
                          Math.min(2, modules[moduleIndex].ids.indexOf(data.id))
                        ]
                      }
                    </p>
                  </div>
                  <div>
                    <a href={'#project-' + (moduleIndex + 1)} className="link">
                      Practice in Python <ArrowRight />
                    </a>
                    <a
                      className="link"
                      href={
                        '#' +
                        [
                          'recommender',
                          'mahalanobis',
                          'alert-policy',
                          'chess-evaluation',
                          'segmentation-training',
                          'cbam',
                          'channel-attention',
                          'anomaly-detection',
                        ][moduleIndex]
                      }
                    >
                      Related build <ArrowRight />
                    </a>
                  </div>
                </div>
              )}
            </>
          )}
          <details className="termBank">
            <summary>Key terms</summary>
            <div className="terms">
              <div className="row">
                {data.terms.map((t) => (
                  <button key={t} onClick={() => term(t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </details>
          {!focus && (
            <div className="between foot">
              <span>
                Simulated examples · Values rounded for display
                {source && (
                  <a
                    className="source"
                    href={
                      'https://www.instagram.com/' +
                      (source[1].startsWith('p/') ? '' : source[0] + '/') +
                      source[1] +
                      '/'
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    Visual inspiration · @{source[0]} ↗
                  </a>
                )}
              </span>
              <button className="link" onClick={next}>
                {modules.some((m) => m.ids.at(-1) === data.id) ? 'Module project' : 'Next lesson'}
                <ArrowRight />
              </button>
            </div>
          )}
        </>
      )}
    </>
  )
}
export function Legend({ labels }: { labels: string[] }) {
  return (
    <>
      {labels.map(
        (s, i) =>
          s && (
            <span key={s}>
              <i className={'key k' + i} />
              {s}
            </span>
          ),
      )}
    </>
  )
}
