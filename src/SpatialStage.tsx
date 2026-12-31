import { useLayoutEffect, useState, useRef, type ReactNode, type KeyboardEventHandler } from 'react'
import { Box, Grid2x2, Maximize2, Minimize2, Orbit, StepForward } from 'lucide-react'
import { keepDiagramPosition, useReducedMotion, useOnScreen } from './motion'
import { captureOrbit, geometry } from './orbit'
import { useSceneCamera } from './useSceneCamera'
import { projection } from './camera'
import './spatial.css'

export type Point = [number, number]
export type Context = CanvasRenderingContext2D
export type View = {
  ctx: Context
  time: number
  tilt: number
  dark: boolean
  compact: boolean
  dt: number
  progress?: number
  height?: number
  yaw?: number
  pitch?: number
}
export type Draw = (view: View) => void
export const TAU = 2 * Math.PI
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const fit = (n: number) => Math.max(0, Math.min(1, n))
export function shape(
  c: Context,
  pts: Point[],
  fill: string | CanvasGradient,
  stroke?: string,
  width = 1,
) {
  const orbit = geometry.get(c)
  if (orbit) return orbit.path(pts, fill, stroke, width)
  c.beginPath()
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  if (fill) {
    c.closePath()
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.lineWidth = width
    c.strokeStyle = stroke
    c.stroke()
  }
}
// Projected base shared by image sensors, feature maps, tiled data and plots.
// The projection determines which side face is visible from the camera.
export function platform(c: Context, top: Point[], depth: number, fill = '#e7f1ff') {
  const orbit = geometry.get(c)
  if (orbit) return orbit.slab(top, depth, fill)
  const lower = (dy: number) => top.map(([x, y]): Point => [x, y + dy])
  const bottom = lower(depth),
    rim = lower(depth * 0.47)
  c.save()
  c.shadowColor = '#061b4a50'
  c.shadowBlur = Math.min(22, depth * 1.4)
  c.shadowOffsetY = depth * 0.58
  shape(c, bottom, '#12356f')
  c.restore()
  const side = top[3][0] > top[0][0] ? 0 : 1
  for (const [a, b] of [
    [side, 3 - side],
    [3, 2],
  ]) {
    shape(c, [bottom[a], bottom[b], rim[b], rim[a]], a === 3 ? '#18386f' : '#10285c', '#29599e')
    shape(c, [rim[a], rim[b], top[b], top[a]], a === 3 ? '#adcaed' : '#749ad4', '#c0e3ff')
    shape(c, [rim[a], rim[b]], '', '#67cdff', 1.65)
    const ticks = Math.max(1, Math.round(Math.hypot(top[a][0] - top[b][0], top[a][1] - top[b][1]) / 16))
    for (let n = 1; n < ticks; n++) {
      const x = mix(top[a][0], top[b][0], n / ticks)
      const y = mix(top[a][1], top[b][1], n / ticks)
      shape(
        c,
        [
          [x, y + depth * 0.71],
          [x, y + depth * 0.88],
        ],
        '',
        '#88aeee',
        1.1,
      )
    }
  }
  shape(c, top, fill, '#f4faff', 1.7)
  // A cool key light and a narrow specular edge give adjacent planes a common depth cue.
  const wash = c.createLinearGradient(...top[0], ...top[2])
  wash.addColorStop(0, '#ffffff33')
  wash.addColorStop(0.55, '#86c7ff04')
  wash.addColorStop(1, '#2465ae21')
  shape(c, top, wash)
  shape(c, [top[3], top[2]], '', '#defbff', 2.4)
}
export function oval(
  c: Context,
  [x, y]: Point,
  rx: number,
  ry: number,
  fill: string | CanvasGradient,
  stroke?: string,
  width = 1,
) {
  const orbit = geometry.get(c)
  if (orbit) return orbit.ellipse([x, y], rx, ry, fill, stroke, width)
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, TAU)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.lineWidth = width
    c.strokeStyle = stroke
    c.stroke()
  }
}
export function halo(c: Context, [x, y]: Point, rx: number, ry: number, color: string) {
  if (geometry.has(c)) return
  c.save()
  c.translate(x, y)
  c.scale(rx, ry)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  oval(c, [0, 0], 1, 1, g)
  c.restore()
}
export function caption(
  c: Context,
  [x, y]: Point,
  text: string,
  size: number,
  color: string,
  weight = 560,
) {
  const orbit = geometry.get(c)
  if (orbit) return orbit.text([x, y], text, color, size)
  c.font = weight + ' ' + size + 'px "Geist Variable", Arial, sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(text, x, y)
}
export function thread(
  c: Context,
  from: Point,
  to: Point,
  t: number,
  color: string,
  lift: number,
  width = 2,
) {
  const orbit = geometry.get(c)
  if (orbit) return orbit.thread(from, to, t, color, lift, width)
  const [x, y] = from,
    [u, v] = to
  const dx = (u - x) * 0.44
  c.beginPath()
  c.moveTo(x, y)
  c.bezierCurveTo(x + dx, y - lift, u - dx, v - lift, u, v)
  c.strokeStyle = color + '80'
  c.lineWidth = width
  c.stroke()
  const a = 1 - t
  const pos: Point = [
    x * a * a * a + 3 * (x + dx) * a * a * t + 3 * (u - dx) * a * t * t + u * t * t * t,
    y * a * a * a + 3 * (y - lift) * a * a * t + 3 * (v - lift) * a * t * t + v * t * t * t,
  ]
  halo(c, pos, 13, 13, color + 'aa')
  oval(c, pos, width * 1.7, width * 1.7, 'white', color, 1.4)
}
type Props = {
  draw: Draw
  active: boolean
  label: string
  height: number
  children: ReactNode
  pick?: (point: Point) => void
  onKeyDown?: KeyboardEventHandler<HTMLCanvasElement>
  sequence?: boolean
  restart?: number
  guidance?: ReactNode
  sceneControls?: ReactNode
  compactScene?: boolean | 'walkthrough'
  hint?: string
}
// Canvas uses a fixed logical width, with camera and animation time independent
// of device pixels. A stopped scene repaints only on input, resize or theme change.
export function SpatialStage({
  draw,
  active,
  label,
  height,
  children,
  pick,
  onKeyDown,
  sequence,
  restart,
  guidance,
  sceneControls,
  hint,
  compactScene = false,
}: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const {
    events,
    controls,
    state: camera,
    camera: setting,
  } = useSceneCamera<HTMLCanvasElement>(
    pick ? ([x, y]) => pick([900 * x, height * y]) : undefined,
    onKeyDown,
  )
  const canvas = events.ref
  const [flat, toggle] = useState(false)
  const [options, showOptions] = useState(false)
  const [full, expand] = useState(false)
  const timeline = useRef<HTMLInputElement>(null)
  const inspecting = useRef(0)
  const clock = useRef(0)
  const reduced = useReducedMotion()
  const visible = useOnScreen(stage)
  const paint = useRef(draw)
  const invalidate = useRef<() => void>(() => {})
  useLayoutEffect(() => {
    clock.current = reduced ? 2 : 0
    inspecting.current = 0
    invalidate.current()
  }, [restart, reduced])
  useLayoutEffect(() => {
    paint.current = draw
    invalidate.current()
  }, [draw, setting])
  useLayoutEffect(() => {
    const sync = () => expand(document.fullscreenElement === stage.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  useLayoutEffect(() => {
    const el = canvas.current,
      c = el?.getContext('2d')
    if (!el || !c || flat || !visible) return
    let last = 0,
      frame = 0
    const parent = el.closest('.app')
    const render = (now: number) => {
      frame = 0
      const dt = last && active ? Math.min(0.065, (now - last) / 1000) : 0
      last = now
      // Replay the current operation, keeping its answer visible between cycles.
      // A manual seek gets time to read, then resumes without a transport button.
      if (now >= inspecting.current) clock.current += dt
      const progress = Math.min(1, (clock.current % 2.8) / 1.85)
      if (sequence && timeline.current && !timeline.current.closest('[hidden]')) {
        const pos = Math.round(1000 * progress)
        timeline.current.value = String(pos)
        timeline.current.style.setProperty('--pos', pos / 10 + '%')
        timeline.current.setAttribute('aria-valuetext', Math.round(pos / 10) + '%')
      }
      const scale = el.width / 900
      c.setTransform(scale, 0, 0, el.height / height, 0, 0)
      c.clearRect(0, 0, 900, height)
      c.save()
      const { dx, dy, zoom } = projection(camera.current, 900, height)
      c.translate(dx, dy)
      c.scale(zoom, zoom)
      const view: View = {
        ctx: c,
        tilt: 0.42,
        height,
        ...camera.current,
        time: clock.current,
        progress: sequence ? progress : undefined,
        dt,
        dark: !!el.closest('.dark'),
        compact: el.clientWidth < 490,
      }
      if (camera.current.yaw || camera.current.pitch) captureOrbit(view, paint.current)
      else paint.current(view)
      c.restore()
      if (active) schedule()
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render)
    }
    const resize = () => {
      const width = Math.min(
        2400,
        Math.round(el.clientWidth * Math.min(3, Math.max(1.5, devicePixelRatio))),
      )
      if (width && width !== el.width) {
        el.width = width
        el.height = Math.round((width * height) / 900)
      }
      schedule()
    }
    let pendingSize = 0
    const observer = new ResizeObserver(() => {
      if (!pendingSize)
        pendingSize = requestAnimationFrame(() => {
          pendingSize = 0
          resize()
        })
    })
    observer.observe(el)
    const theme = new MutationObserver(schedule)
    if (parent) theme.observe(parent, { attributes: true, attributeFilter: ['class'] })
    resize()
    invalidate.current = schedule
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(pendingSize)
      observer.disconnect()
      theme.disconnect()
      invalidate.current = () => {}
    }
  }, [visible, active, flat, height, sequence, options])
  return (
    <div className="spatialStage" ref={stage} data-flat={flat} data-comparable={!compactScene}>
      <div className="spatialView" hidden={flat} inert={flat}>
        <canvas
          {...events}
          width={900}
          height={height}
          style={{ aspectRatio: '900 / ' + height }}
          role="img"
          aria-label={hint ? label + ' ' + hint : label}
          data-orbit="true"
          data-pick={!!pick}
        />
        {sceneControls}
        {compactScene === 'walkthrough' ? (
          <details className="sceneCamera">
            <summary>
              <Orbit size={15} aria-hidden="true" /> View controls
            </summary>
            {controls}
          </details>
        ) : (
          controls
        )}
      </div>
      {!compactScene && (
        <>
          <div className="flatView" hidden={!flat} inert={!flat}>
            {children}
          </div>
          {guidance && (
            <div className="sceneReading" aria-live="polite">
              {guidance}
            </div>
          )}
          {!full && (
            <button
              className="viewSettings"
              aria-expanded={options}
              onClickCapture={keepDiagramPosition}
              onClick={() => showOptions(!options)}
            >
              <Orbit />
              View
            </button>
          )}
          {hint && options && (
            <div className="spatialHint" inert={flat}>
              {hint}
            </div>
          )}
          <div className="spatialTools" data-sequence={!!sequence} hidden={!options && !full}>
            <div role="group" aria-label="Diagram view" onClickCapture={keepDiagramPosition}>
              <button aria-pressed={!flat} onClick={() => toggle(false)}>
                {sequence ? (
                  <>
                    <Box />
                    3D Animation
                  </>
                ) : (
                  <>
                    <Box />
                    3D
                  </>
                )}
              </button>
              <button aria-pressed={flat} onClick={() => toggle(true)}>
                <Grid2x2 />
                {sequence ? 'Diagram' : '2D'}
              </button>
            </div>
            {sequence && (
              <label title="Drag to replay this step" className="stageSeek" inert={flat}>
                <StepForward /> <span>Replay</span>
                <input
                  ref={timeline}
                  type="range"
                  aria-label="Animation position"
                  min={0}
                  max={1000}
                  defaultValue={0}
                  onChange={(e) => {
                    clock.current = (1.85 * Number(e.currentTarget.value)) / 1000
                    inspecting.current = performance.now() + 2200
                    invalidate.current()
                  }}
                />
              </label>
            )}
            {typeof document !== 'undefined' && document.fullscreenEnabled && (
              <button
                aria-label={full ? 'Exit full screen' : 'Full screen'}
                title={full ? 'Exit full screen' : 'Full screen'}
                onClick={() => {
                  if (full) void document.exitFullscreen()
                  else void stage.current?.requestFullscreen()
                }}
              >
                {full ? <Minimize2 /> : <Maximize2 />}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
