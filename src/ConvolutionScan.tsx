import {
  useState,
  useEffect,
  useMemo,
  useRef,
  type PointerEvent,
  type KeyboardEvent,
  type CSSProperties,
} from 'react'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { useOnScreen, useReducedMotion } from './motion'
import { W, H, scan } from './wing'
import { edgeImage, edgeFilter, inspectPixel, patchPython, type FilterDirection } from './pixelScan'
import { PythonEditor } from './PythonExample'
import './cinematic.css'
import { caption, SpatialStage } from './SpatialStage'
import { prepareScan } from './edgeTerrain'
import { useSaved } from './memory'

const w = W - 2,
  h = H - 2
const clamp = (x: number, limit: number) => Math.max(1, Math.min(limit, Math.round(x)))
function Grid({ values, kernel = false }: { values: number[]; kernel?: boolean }) {
  return (
    <div className={'pixelGrid' + (kernel ? ' stencil' : '')}>
      {values.map((value, i) => (
        <b
          key={i}
          data-sign={Math.sign(value)}
          style={
            kernel
              ? undefined
              : {
                  background: 'rgb(' + value + ' ' + value + ' ' + value + ')',
                  color: value > 140 ? '#06142a' : '#fff',
                }
          }
        >
          {kernel && value > 0 ? '+' : ''}
          {value}
        </b>
      ))}
    </div>
  )
}

export default function ConvolutionScan({ blocked, step }: { blocked: boolean; step: number }) {
  const container = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLCanvasElement>(null)
  const result = useRef<HTMLCanvasElement>(null)
  const [gray, setGray] = useState<number[]>([])
  const [failed, fail] = useState(false)
  const [example, save] = useState<{
    source: string
    sum: number
    x: number
    y: number
    direction: string
  } | null>(null)
  const editor = useRef<HTMLDetailsElement>(null)
  const inspection = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (inspection.current) inspection.current.open = step === 1 || step === 2
  }, [step])
  const [axis, select] = useSaved<FilterDirection>('scan-direction', 'vertical')
  const reduced = useReducedMotion()
  const visible = useOnScreen(container)
  const inspectUntil = useRef(0)
  const [inspecting, setInspecting] = useState(false)
  const inspect = () => {
    inspectUntil.current = performance.now() + 3500
  }
  const [cell, focus] = useState({ x: 23, y: 17 })
  const { x, y } = cell
  const filter = useMemo(() => edgeFilter(axis), [axis])
  const map = useMemo(() => (gray.length ? edgeImage(gray, filter) : null), [gray, filter])
  const scene = useMemo(
    () => (map && image.current ? prepareScan(image.current, map, filter) : null),
    [map, filter],
  )
  const scanning = visible && !blocked && !reduced && !!map
  useEffect(() => {
    const photo = new Image()
    photo.fetchPriority = 'high'
    photo.onload = () => {
      const ctx = image.current?.getContext('2d')
      if (!ctx) return
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(photo, 0, 0, W, H)
      const { gray } = scan(ctx.getImageData(0, 0, W, H).data)
      setGray(gray)
      // Start on an actual edge so a still frame also shows a useful example.
      const map = edgeImage(gray, edgeFilter('vertical'))
      const row = 16
      const strip = map.values.slice(row * w, (row + 1) * w).map(Math.abs)
      focus({ x: 1 + strip.indexOf(Math.max(...strip)), y: row + 1 })
    }
    photo.onerror = () => fail(true)
    photo.src = '/monarch.png'
    return () => {
      photo.onload = photo.onerror = null
    }
  }, [])
  useEffect(() => {
    if (map) result.current?.getContext('2d')?.putImageData(new ImageData(map.pixels, w, h), 0, 0)
  }, [map])
  useEffect(() => {
    if (!scanning || inspecting) return
    const timer = window.setInterval(() => {
      if (performance.now() < inspectUntil.current) return
      focus(({ x, y }) => (x < w ? { x: x + 1, y } : { x: 1, y: 1 + (y % h) }))
    }, 125)
    return () => clearInterval(timer)
  }, [scanning, inspecting])
  const hit = (e: PointerEvent<HTMLDivElement>, output: boolean) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const u = (e.clientX - rect.left) / rect.width,
      v = (e.clientY - rect.top) / rect.height
    focus({
      x: clamp(Math.floor(u * (output ? w : W)) + (output ? 1 : 0), w),
      y: clamp(Math.floor(v * (output ? h : H)) + (output ? 1 : 0), h),
    })
    inspect()
  }
  function key(e: KeyboardEvent<HTMLElement>) {
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }
    const d = delta[e.key]
    if (!d) return
    e.preventDefault()
    inspect()
    focus({ x: clamp(x + d[0], w), y: clamp(y + d[1], h) })
  }
  const read = map && inspectPixel(gray, x, y, filter)
  const dim = (output: boolean): CSSProperties => ({
    left: 100 * (output ? (x - 0.5) / w : (x + 0.5) / W) + '%',
    top: 100 * (output ? (y - 0.5) / h : (y + 0.5) / H) + '%',
    width: 100 * (output ? 1 / w : 3 / W) + '%',
    height: 100 * (output ? 1 / h : 3 / H) + '%',
  })
  const positive = read?.products.reduce((v, t) => v + Math.max(0, t), 0) ?? 0
  const negative = positive - (read?.sum ?? 0)
  const vertical = axis === 'vertical'
  const guidance = [
    'Look for the outline of the wing on the right. A taller blue peak means a sharper change in brightness.',
    'The blue square covers nine pixels. The grid below shows their brightness, from black (0) to white (255).',
    vertical
      ? 'Add the three pixels on the right and subtract the three on the left. Equal totals give zero.'
      : 'Add the three pixels on the bottom and subtract the three on top. Equal totals give zero.',
    'Each peak comes from one patch. The filter needs a pixel on either side, so 60 × 40 pixels give 58 × 38 answers.',
  ][step]
  if (failed) return <p>The butterfly image couldn’t load. The editable pixel grid below still works.</p>
  return (
    <div className="wingScanner" ref={container} data-scan={scanning} aria-busy={!scene}>
      <div className="scanTools">
        <div role="group" aria-label="Edge direction">
          {(['vertical', 'horizontal'] as const).map((a) => (
            <button key={a} aria-pressed={axis === a} onClick={() => select(a)}>
              {a === 'vertical' ? 'Vertical edges' : 'Horizontal edges'}
            </button>
          ))}
        </div>
        <span className="scanHint">Drag to rotate · Click a pixel to inspect it</span>
      </div>
      <SpatialStage
        height={402}
        active={scanning}
        guidance={guidance}
        label="A filter reads nine butterfly pixels. The height of each blue column shows the strength of that edge. Use the arrow keys to move the filter."
        draw={(v) => {
          if (scene) scene.draw(v, x, y)
          else caption(v.ctx, [450, 201], 'Loading butterfly…', 26, v.dark ? '#bed5ff' : '#174592')
        }}
        onKeyDown={key}
        pick={(point) => {
          const target = scene?.pick(point)
          if (target) {
            focus(target)
            inspect()
          }
        }}
      >
        <div className="scanPictures">
          {['Butterfly', 'Edge map'].map((name, i) => {
            const out = i === 1
            return (
              <div key={name}>
                <div className="scanLabel">
                  <strong>{name}</strong>
                  <span>{out ? w + ' × ' + h : W + ' × ' + H}</span>
                </div>
                <div
                  className="scanPlane"
                  role="group"
                  aria-label={name + '. Use arrow keys to pick a pixel.'}
                  tabIndex={0}
                  onKeyDown={key}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId)
                    hit(e, out)
                  }}
                  onPointerMove={(e) => {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) hit(e, out)
                  }}
                >
                  <canvas ref={out ? result : image} width={out ? w : W} height={out ? h : H} />
                  {scanning && out && (
                    <div
                      className="scanFade"
                      style={{
                        clipPath:
                          'polygon(' +
                          (x * 100) / w +
                          '% ' +
                          ((y - 1) * 100) / h +
                          '%,100% ' +
                          ((y - 1) * 100) / h +
                          '%,100% 100%,0 100%,0 ' +
                          (y * 100) / h +
                          '%,' +
                          (x * 100) / w +
                          '% ' +
                          (y * 100) / h +
                          '%)',
                      }}
                    />
                  )}
                  <div className="scanRule" style={{ top: dim(out).top }} />
                  <div className="scanTarget" style={dim(out)} />
                </div>
              </div>
            )
          })}
        </div>
      </SpatialStage>
      <details
        ref={inspection}
        className="scanInspect"
        onToggle={(e) => {
          setInspecting(e.currentTarget.open)
          inspect()
        }}
      >
        <summary>How is one edge calculated?</summary>
        <div className="scanRow">
          <span>
            Selected pixel ({x}, {y})
          </span>
          <button
            className="scanNext"
            aria-label="Next step · next pixel"
            onClick={() => {
              inspect()
              focus({ x: (x % w) + 1, y: x === w ? (y % h) + 1 : y })
            }}
          >
            Next pixel <ChevronRight size={15} />
          </button>
        </div>
        <div className="scanMath" aria-live={scanning ? 'off' : 'polite'} aria-busy={!read}>
          <div>
            <span>Brightness</span>
            {read ? (
              <Grid values={read.patch} />
            ) : (
              <div className="pixelGrid" aria-label="Loading pixels">
                {filter.map((_, i) => (
                  <b key={i} aria-hidden="true">
                    …
                  </b>
                ))}
              </div>
            )}
          </div>
          <strong>×</strong>
          <div>
            <span>Filter</span>
            <Grid values={filter} kernel />
          </div>
          <ArrowRight />
          <div className="scanAnswer">
            <span>Response</span>
            <b>
              {read && read.sum > 0 ? '+' : ''}
              {read?.sum ?? '…'}
            </b>
            <small>{read ? positive + ' − ' + negative : '…'}</small>
          </div>
        </div>
        <div className="sceneExplain">
          <p>
            Each pixel has a brightness from 0 to 255. Subtract the{' '}
            {vertical ? 'left column total from the right' : 'top row total from the bottom'}. The size
            of the difference gives the edge strength. The sign tells you which side is brighter.
          </p>
          <button
            className="patchToCode"
            disabled={!read}
            onClick={() => {
              if (!read) return
              inspect()
              save({
                source: patchPython(read.patch, filter),
                sum: read.sum,
                x,
                y,
                direction: axis,
              })
              if (editor.current) editor.current.open = true
            }}
          >
            Inspect this patch in Python <ArrowRight size={15} />
          </button>
        </div>
        <details ref={editor} hidden={!example} className="patchCode">
          <summary>
            Saved patch · {example?.direction} edges · ({example?.x}, {example?.y})
          </summary>
          {example && (
            <>
              <p>
                Run the nine multiplications. You should get {example.sum}. Try reversing the signs in
                the filter. Selecting another patch for Python will replace this example.
              </p>
              <PythonEditor
                key={example.source}
                slug="butterfly-patch"
                code={example.source}
                expected={String(example.sum)}
              />
            </>
          )}
        </details>
      </details>
    </div>
  )
}
