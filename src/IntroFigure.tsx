import { SpatialStage } from './SpatialStage'
import { probabilitySheet } from './chapterScenes'
import { useOnScreen, useReducedMotion } from './motion'
import { useRef, useMemo, useState } from 'react'
import { epochs, estimate, measure, train, validation, type Model } from './moonModel'
import { Spline, Slash } from 'lucide-react'

// Trace the same 50% probability contour used to classify the held-out points.
function contour(model: Model) {
  const width = 650,
    height = 276,
    step = 4
  const cuts: string[] = []
  const at = (x: number, y: number) => estimate(model, (x - 325) / 131, (138 - y) / 131) - 0.5
  const row = Array.from({ length: Math.ceil(width / step) + 1 }, (_, i) => at(i * step, 0))
  for (let y = step; y <= height; y += step) {
    let a = row[0],
      d = at(0, y)
    row[0] = d
    for (let i = 1; i < row.length; i++) {
      const x = i * step,
        b = row[i],
        c = at(x, y)
      const points: string[] = []
      if (a < 0 !== b < 0) points.push(x - step + (step * a) / (a - b) + ',' + (y - step))
      if (b < 0 !== c < 0) points.push(x + ',' + (y - step + (step * b) / (b - c)))
      if (c < 0 !== d < 0) points.push(x - step + (step * d) / (d - c) + ',' + y)
      if (d < 0 !== a < 0) points.push(x - step + ',' + (y - step + (step * a) / (a - d)))
      if (points.length === 2) cuts.push('M' + points.join('L'))
      a = b
      d = c
      row[i] = c
    }
  }
  return cuts.join('')
}

export function IntroFigure({
  blocked = false,
  preview = false,
}: {
  blocked?: boolean
  preview?: boolean
}) {
  const [curved, display] = useState(false)
  const reduced = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const visible = useOnScreen(ref)
  const curve = display
  const models = useMemo(
    () =>
      (['line', 'network'] as const).map((kind) => {
        const model = train(kind)[epochs].model
        const stats = measure(model, validation)
        return { ...stats, line: contour(model), draw: probabilitySheet(model, stats.mistakes) }
      }),
    [],
  )
  const { misses, mistakes, line } = models[Number(curved)]
  const modelControls = (
    <div className="plotControls">
      <div role="group" aria-label="Decision boundary">
        <button aria-pressed={!curved} onClick={() => curve(false)}>
          <Slash />
          Straight line
        </button>
        <button aria-pressed={curved} onClick={() => curve(true)}>
          <Spline />
          Neural network
        </button>
      </div>
      <output aria-live="polite">
        <strong>{60 - misses}</strong> / 60 correct
      </output>
    </div>
  )
  return (
    <figure className="introSketch" ref={ref}>
      <div className="plotSheet">
        <SpatialStage
          height={458}
          compactScene={preview}
          sceneControls={preview && modelControls}
          active={!blocked && !reduced && visible}
          draw={models[Number(curved)].draw}
          label={
            'A higher surface means a stronger prediction of teal. ' +
            misses +
            ' of 60 points misclassified.'
          }
        >
          <svg
            role="img"
            aria-label={
              'Two interlocking arcs of blue and teal samples. The ' +
              (curved ? 'curved' : 'straight') +
              ' boundary misclassifies ' +
              misses +
              ' of 60.'
            }
            viewBox="0 0 650 276"
          >
            <defs>
              <pattern id="dotSheet" width="17" height="17" patternUnits="userSpaceOnUse">
                <circle cx="7" cy="7" r=".83" fill="currentColor" opacity=".17" />
              </pattern>
              <marker id="arrowNib" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M1 1L6 3.5L1 6" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </marker>
            </defs>
            <rect width="650" height="276" fill="url(#dotSheet)" />
            <path
              d={line}
              stroke="var(--deep)"
              opacity=".1"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={line}
              stroke="var(--deep)"
              opacity=".9"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
            {validation.map((p, i) => (
              <g key={i} transform={'translate(' + (325 + p.x * 131) + ' ' + (138 - p.y * 131) + ')'}>
                {mistakes[i] && <circle r="11" stroke="var(--ink)" strokeWidth="1.5" fill="none" />}
                <circle r="10" opacity=".1" fill={p.label ? 'var(--secondDot)' : 'var(--blueDot)'} />
                <circle
                  r="6.7"
                  fill={p.label ? 'var(--secondDot)' : 'var(--blueDot)'}
                  stroke="var(--paper)"
                  strokeWidth="1.2"
                />
              </g>
            ))}
            <g className="sketchLabel" fill="currentColor">
              <text x="38" y="67" fill="var(--blueDot)">
                Class A
              </text>
              <text x="536" y="218" fill="var(--secondDot)">
                Class B
              </text>
              <path
                d="M80 78 Q79 110 133 116M564 195 Q569 162 520 157"
                stroke="currentColor"
                strokeWidth="1.45"
                fill="none"
                markerEnd="url(#arrowNib)"
              />
            </g>
          </svg>
        </SpatialStage>
        {!preview && modelControls}
      </div>
      <figcaption>
        {preview ? (
          'Switch the rule. Can you find the dots it gets wrong?'
        ) : (
          <>
            <b>128 dots to learn from · 60 new dots to check</b> A ring means the model guessed the wrong
            color. Switch rules and compare the rings.
          </>
        )}
      </figcaption>
    </figure>
  )
}
