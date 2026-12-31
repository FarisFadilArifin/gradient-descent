import { useState, useRef, useEffect, type PointerEvent } from 'react'
import { Eraser, Dices, PencilLine } from 'lucide-react'
import { DigitImage, useDigits } from './DigitAssets'
import { centerInk, classify, digitParameterCount } from './digitModel'
import { readSetting, writeSetting } from './memory'
import './digitPad.css'

const modelKey = 'field-np-trained-mnist-v1'
export function encodeData(bytes: Uint8Array) {
  let encoded = ''
  for (let i = 0; i < bytes.length; i += 24576)
    encoded += btoa(String.fromCharCode(...bytes.subarray(i, i + 24576)))
  return encoded
}
export function saveModel(weights: Float32Array) {
  if (weights.length === digitParameterCount)
    writeSetting(
      modelKey,
      encodeData(new Uint8Array(weights.buffer, weights.byteOffset, weights.byteLength)),
    )
}
function restored() {
  try {
    const raw = readSetting(modelKey)
    if (raw) {
      const w = new Float32Array(Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)).buffer)
      if (w.length === digitParameterCount && w.every(Number.isFinite)) return w
    }
  } catch {
    /* A damaged local copy should not prevent opening a lesson. */
  }
  return undefined
}
const width = 280
export function DigitPad({ compact = false, learned }: { compact?: boolean; learned?: Float32Array }) {
  const [saved] = useState(restored)
  const [example, setExample] = useState<Float32Array>()
  const [failed, fail] = useState(false)
  const [sample, pick] = useState<number | null>(0)
  const [ink, setInk] = useState<Uint8Array | null>(null)
  const [isDrawing, drawing] = useState(false)
  const [hover, choose] = useState<number | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ id: number; x: number; y: number } | null>(null)
  const digits = useDigits()
  const weights = learned ?? saved ?? example
  const mine = !!(learned ?? saved)
  useEffect(() => {
    if (mine) return
    let live = true
    fetch('/digits/example.f32')
      .then(async (r) => {
        if (!r.ok) throw Error()
        const data = new Float32Array(await r.arrayBuffer())
        if (data.length !== digitParameterCount) throw Error()
        if (live) setExample(data)
      })
      .catch(() => {
        if (live) fail(true)
      })
    return () => {
      live = false
    }
  }, [mine])
  const offset = (5000 + (sample ?? 0)) * 784
  const pixels = sample !== null ? digits?.pixels.subarray(offset, offset + 784) : ink
  const prediction = pixels && weights ? classify(pixels, weights) : null
  const ranking = prediction
    ? Array.from(prediction.probabilities, (p, i) => ({ p, i })).sort((a, b) => b.p - a.p)
    : []
  function reset() {
    last.current = null
    drawing(false)
    canvas.current?.getContext('2d')?.clearRect(0, 0, width, width)
    pick(null)
    setInk(null)
    choose(null)
  }
  function line(e: PointerEvent<HTMLCanvasElement>, start = false) {
    const el = e.currentTarget,
      ctx = el.getContext('2d', { willReadFrequently: true })!
    const r = el.getBoundingClientRect()
    const x = ((e.clientX - r.left) * width) / r.width,
      y = ((e.clientY - r.top) * width) / r.height
    if (start) {
      if (last.current || e.button !== 0) return
      if (sample !== null) reset()
      el.setPointerCapture(e.pointerId)
      last.current = { id: e.pointerId, x, y }
      drawing(true)
    }
    const point = last.current
    if (!point || point.id !== e.pointerId) return
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 24
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(point.x, point.y)
    ctx.lineTo(x + 0.01, y + 0.01)
    ctx.stroke()
    last.current = { id: e.pointerId, x, y }
  }
  function finish(e: PointerEvent<HTMLCanvasElement>) {
    if (last.current?.id !== e.pointerId) return
    last.current = null
    drawing(false)
    const rgba = e.currentTarget.getContext('2d')!.getImageData(0, 0, width, width).data
    const gray = new Uint8ClampedArray(width * width)
    for (let i = 0; i < gray.length; i++) gray[i] = rgba[i * 4 + 3]
    setInk(centerInk(gray, width))
  }
  const probs = prediction?.probabilities
  const focus = hover ?? prediction?.choice ?? 0
  const modelName = mine ? 'Your trained model' : 'Example model'
  return (
    <figure
      className={'npFigure digitPad' + (compact ? ' compact' : '')}
      aria-label="Handwriting recognizer"
    >
      <div className="padHeading">
        <h3>{compact ? 'Try a digit' : 'Draw a digit'}</h3>
        <span className={mine ? 'trained' : ''}>{modelName}</span>
      </div>
      <div className="padBody">
        <div className="padInput">
          <div className="padBoard">
            {sample !== null && pixels && (
              <DigitImage
                pixels={pixels}
                size={168}
                label={'Example digit ' + digits?.labels[5000 + sample]}
              />
            )}
            {sample === null && !ink && !isDrawing && (
              <span>
                <PencilLine size={22} />
                Draw here
              </span>
            )}
            <canvas
              ref={canvas}
              width={width}
              height={width}
              aria-label="Draw one digit with a mouse, stylus or finger. Use Next sample to try a saved image."
              onPointerDown={(e) => line(e, true)}
              onPointerMove={(e) => line(e)}
              onPointerUp={finish}
              onPointerCancel={finish}
              onLostPointerCapture={finish}
            />
          </div>
        </div>
        <div className="padOutput" aria-live="polite">
          <span>Prediction</span>
          <strong>{prediction?.choice ?? '–'}</strong>
          {prediction ? (
            <div className="padRank">
              {ranking.slice(0, 3).map(({ p, i }) => (
                <div key={i}>
                  <b>{i}</b>
                  <div>
                    <i style={{ width: 100 * p + '%' }} />
                  </div>
                  <span>{(100 * p).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          ) : (
            <span>
              {failed
                ? 'Reload to retry.'
                : isDrawing
                  ? 'Lift to predict.'
                  : sample !== null
                    ? 'Loading…'
                    : 'Waiting for ink.'}
            </span>
          )}
        </div>
      </div>
      <div className="padTools">
        <button onClick={reset}>
          <Eraser size={15} />
          Clear
        </button>
        <button
          disabled={!digits}
          onClick={() => {
            reset()
            pick(((sample ?? -1) + 1) % 1000)
          }}
        >
          <Dices size={15} />
          Next sample
        </button>
      </div>
      {!compact && prediction && pixels && (
        <div className="padPath">
          <div>
            <DigitImage pixels={pixels} size={54} label="28 by 28 input" />X · 784 inputs
          </div>
          <div>
            <div className="padHidden">
              {Array.from(prediction.hidden, (v, j) => (
                <i
                  key={j}
                  style={{ opacity: 0.1 + (0.9 * v) / Math.max(...prediction.hidden, 0.001) }}
                />
              ))}
            </div>
            H · 32 hidden signals
          </div>
          <div>
            <div className="padChoices">
              {Array.from(prediction.probabilities, (p, i) => (
                <button key={i} aria-pressed={i === focus} onClick={() => choose(i)}>
                  {i}
                </button>
              ))}
            </div>
            P · 10 probabilities
          </div>
        </div>
      )}
      <figcaption>
        {sample !== null && digits && prediction
          ? 'Label ' +
            digits.labels[5000 + sample] +
            '. ' +
            (digits.labels[5000 + sample] === prediction.choice
              ? 'A match.'
              : 'The model missed this one.') +
            ' '
          : ''}
        {compact ? (
          'Draw over the image or try another sample.'
        ) : prediction && probs ? (
          <>
            {'Brighter squares mean stronger signals. Choose a digit to trace its score. '}
            <b>Digit {focus}</b> scores {prediction.scores[focus].toFixed(2)} before softmax and gets{' '}
            <b>{(100 * probs[focus]).toFixed(2)}%</b> afterward.
          </>
        ) : (
          'Write a single digit in the center. Lift your finger or mouse to predict.'
        )}
        {!compact && !mine && ' Pass the project below to replace this example with your network.'}
      </figcaption>
    </figure>
  )
}
