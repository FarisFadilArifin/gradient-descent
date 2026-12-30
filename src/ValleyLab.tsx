import { useMemo, useState, type CSSProperties } from 'react'
import { SpatialStage, type View } from './SpatialStage'
import { worldScene, type Vec } from './world'
import { useReducedMotion } from './motion'
import { valley, rootRadius } from './workbench'
import { StudyLayer } from './StudyLayer'
import { TrainedLab } from './TrainedLab'
import './workbench.css'

const colors = ['#f67a12', '#00d6ba']
const fmt = (n: number) =>
  Math.abs(n) >= 1e5 ? n.toExponential(3) : Number(n.toPrecision(4)).toString()
type Path = ReturnType<typeof valley>
const firstExit = (path: Path) => path.findIndex((a) => Math.abs(a.x) > 1.3 || Math.abs(a.y) > 2.2)
function compareDescent(view: View, k: number, paths: Path[], reduced: boolean) {
  worldScene(
    view,
    (g) => {
      const point = (x: number, y: number): Vec => [
        182 * y,
        -96 + (202 * (k * x * x + y * y)) / (1.3 ** 2 * k + 2.2 ** 2),
        149 * x,
      ]
      const w = 38,
        d = 28
      const mesh = Array.from({ length: d + 1 }, (_, j) =>
        Array.from({ length: w + 1 }, (_, i) => point(1.3 * ((2 * j) / d - 1), 2.2 * ((2 * i) / w - 1))),
      )
      for (let j = 0; j < d; j++)
        for (let i = 0; i < w; i++) {
          const a = mesh[j][i],
            b = mesh[j][i + 1],
            c = mesh[j + 1][i + 1],
            e = mesh[j + 1][i]
          const z = (a[1] + b[1] + c[1] + e[1] + 384) / 808
          const fill = 'hsl(' + (224 - z * 28) + ' 84% ' + (32 + 42 * z) + '%)'
          g.face([a, b, c, e], fill, 1, fill, 1)
          if (i % 2 === 0) g.line(a, e, '#adeaff', 1, 0.42, 10)
          if (j % 2 === 0) g.line(a, b, '#d0ffff', 1, 0.34, 10)
          if (j === d - 1 || j === 0) {
            const [p, q] = j ? [c, e] : [a, b]
            g.face([p, q, [q[0], -109, q[2]], [p[0], -109, p[2]]], '#2956bd', 0.29, '#2956bd30')
          }
        }
      const end = paths[0].length - 1
      const progress = reduced ? 1 : Math.min(1, g.phase * 1.24)
      const t = progress * end
      paths.forEach((path, n) => {
        const edge = firstExit(path)
        const last = edge === -1 ? end : edge
        // Only draw the visible part of an escaping update. The numerical
        // trajectory remains untouched, including any later return.
        const at = (step: number): Vec => {
          const j = Math.min(Math.floor(step), last - 1),
            a = path[j],
            b = path[j + 1]
          const dx = b.x - a.x,
            dy = b.y - a.y
          let f = step - j
          if (j + 1 === edge) {
            if (Math.abs(b.x) > 1.3) f = Math.min(f, (Math.sign(b.x) * 1.3 - a.x) / dx)
            if (Math.abs(b.y) > 2.2) f = Math.min(f, (Math.sign(b.y) * 2.2 - a.y) / dy)
          }
          return point(a.x + dx * f, a.y + dy * f)
        }
        for (let i = 0; i < last; i++) {
          for (let j = 0; j < 10; j++) {
            const a = at(i + j / 10),
              b = at(i + (j + 1) / 10)
            g.line(a, b, '#10224b', 6, 0.68, 800)
            g.line(a, b, colors[n], 3.1, i > t ? 0.6 : 1, 805)
          }
          g.ball(at(i), 4, colors[n], 1, 840)
        }
        g.ball(at(Math.min(t, last)), 10, colors[n], 1, 850)
      })
      const p = point(0.8, 1.8)
      g.label([p[0] + 22, p[1] - 54, p[2]], 'Start', g.ink, 23)
      g.label([-48, -140, 0], 'Minimum', g.ink, 22)
    },
    -0.22,
    0.96,
  )
}
export function ValleyLab({ blocked }: { blocked: boolean }) {
  const [rate, step] = useState(0.16),
    [k, curve] = useState(12),
    [beta, keep] = useState(0.65),
    [n, stop] = useState(12)
  const reduced = useReducedMotion()
  const paths = useMemo(() => [valley(k, rate, 0, n), valley(k, rate, beta, n)], [k, rate, beta, n])
  const r = rate * k
  const radii = [0, beta].map((b) => Math.max(rootRadius(rate, 1, b), rootRadius(rate, k, b)))
  const state = (threshold: number) =>
    Math.abs(r - threshold) < 1e-9
      ? 'at the oscillation boundary'
      : r < threshold
        ? 'stable'
        : 'unstable'
  const sliders = [
    ['Learning rate', rate, step, 0.02, 0.32, 0.01],
    ['Steepness ratio', k, curve, 2, 20, 1],
    ['Momentum', beta, keep, 0, 0.95, 0.05],
    ['Updates', n, stop, 1, 30, 1],
  ] as const
  return (
    <StudyLayer id="stability" label="3D lab" title="When does momentum stop the zigzag?">
      <div className="valleyLab">
        <p>
          Both runs start at (0.8, 1.8). Orange uses the current slope. Green also carries part of its
          previous move. The valley is steeper across its width than along its length.
        </p>
        <div className="valleySurface">
          <SpatialStage
            compactScene
            height={456}
            active={!blocked && !reduced}
            label={'Gradient descent is ' + state(2) + '. Momentum is ' + state(2 + 2 * beta) + '.'}
            draw={(v) => compareDescent(v, k, paths, reduced)}
          >
            Compare the two paths on a quadratic loss.
          </SpatialStage>
          <div className="valleyLoss">
            {paths.map((path, i) => (
              <div key={i}>
                <span>{i ? 'Momentum' : 'Plain descent'} · loss</span>
                <strong>{fmt(path[n].loss)}</strong>
                {firstExit(path) > 0 && <small>Off plot at step {firstExit(path)}</small>}
              </div>
            ))}
          </div>
        </div>
        <div className="valleyPresets" role="group" aria-label="Try a starting configuration">
          {(
            [
              ['Slow progress', 0.04],
              ['Zigzag', 0.16],
              ['Plain descent diverges', 0.19],
            ] as const
          ).map(([label, value]) => (
            <button
              type="button"
              key={label}
              aria-pressed={rate === value && k === 12 && beta === 0.65 && n === 12}
              onClick={() => {
                step(value)
                curve(12)
                keep(0.65)
                stop(12)
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="valleyInputs">
          {sliders.map(([name, x, set, min, max, tick]) => (
            <label key={name}>
              {name}
              <b>{x}</b>
              <input
                type="range"
                aria-label={name}
                min={min}
                max={max}
                step={tick}
                value={x}
                style={{ '--pos': ((x - min) * 100) / (max - min) + '%' } as CSSProperties}
                onChange={(e) => set(e.target.valueAsNumber)}
              />
            </label>
          ))}
        </div>
        <p role="status">
          <strong>Rate × steepness = {fmt(r)}.</strong> Plain descent is {state(2)}. Momentum is{' '}
          {state(2 + 2 * beta)}. These predictions describe long runs. The values above are after {n}{' '}
          {n === 1 ? 'update' : 'updates'}.
        </p>
        {paths.some((p) => firstExit(p) > 0) && (
          <p>
            The trail stops at the first exit from the plotted region. The calculation continues for all{' '}
            {n} updates.
          </p>
        )}
        <details>
          <summary>Derive the stability boundary</summary>
          <p>
            Use loss (k x² + y²) / 2. Its gradient is (k x, y). The second derivatives are k and 1, so k
            is also the ratio of the two curvatures. The steep direction sets the limit.
          </p>
          <p>
            With rate η, the next x is (1 − ηk)x. The multiplier is {fmt(1 - r)} here. A negative
            multiplier flips the sign every step. Magnitude below one shrinks the error, and magnitude
            above one amplifies it.
          </p>
          <p>
            Heavy-ball momentum adds β times the previous displacement. Starting with zero velocity gives
            x₁ = (1 − ηk)x₀. Later, xₜ₊₁ = (1 + β − ηk)xₜ − βxₜ₋₁.
          </p>
          <p>
            Try a solution xₜ = zᵗ. The roots of z² − (1 + β − ηk)z + β = 0 must both have magnitude
            below one. For 0 ≤ β &lt; 1 the stable interval is 0 &lt; ηk &lt; 2(1 + β). At the upper end
            one root reaches −1.
          </p>
          <p>
            Here the rate must stay below {fmt(2 / k)} for plain descent or {fmt((2 * (1 + beta)) / k)}{' '}
            for momentum. Set momentum to zero to make the paths coincide. Then restore 0.65 and move the
            rate just above the first limit.
          </p>
          <p>
            How fast does the error shrink? Solve the same quadratic for each curvature, 1 and k. Take
            the largest root magnitude across both directions. This number, the spectral radius, is{' '}
            <b>{fmt(radii[0])} for plain descent</b> and <b>{fmt(radii[1])} for momentum</b>. Below one,
            a smaller radius generally means faster decay over many steps. A short run can still favor
            the other method.
          </p>
          <p>
            Try Slow progress and raise momentum to 0.95. Watch the radius and loss separately. Complex
            roots have magnitude √β because they form a conjugate pair whose product is β. Increasing
            momentum can prolong oscillations.
          </p>
          <p>
            This calculation assumes fixed curvature and an exact gradient. A neural network changes
            curvature along its path. Repeat comparisons across starting points and batches before
            choosing a rate.
          </p>
          <a href="https://distill.pub/2017/momentum/" target="_blank" rel="noreferrer">
            Why Momentum Really Works · Gabriel Goh ↗
          </a>
        </details>
        <TrainedLab id="descent" />
      </div>
    </StudyLayer>
  )
}
