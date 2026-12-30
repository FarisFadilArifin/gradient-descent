import { useReducedMotion } from './motion'
import { useLabState } from './Lab'
import { useId, type ReactNode } from 'react'
import { Route, Orbit, Spline, Trees, SlidersHorizontal, ScanSearch, MessagesSquare } from 'lucide-react'
import { Lab, Slider, Stats, Choice, Formula, Toggle, num, percent, vec, usePlay } from './Lab'
import { seq, training } from './math'
import {
  downhill,
  activate,
  activationNames,
  boost,
  methods,
  optimize,
  regularize,
  factors,
  observed,
  tuning,
  pronoun,
} from './storyMath'
import './stories.css'

const palette = ['#69d7ff', '#ff9e64', '#e196fc', '#a1e392', '#ffdf7e']
const [sky, coral, pink, mint, gold] = palette
const path = (n: number, fn: (t: number) => number[]) =>
  seq(n + 1)
    .map((i) => (i ? 'L' : 'M') + fn(i / n).join(','))
    .join(' ')
function useTrack(max: number, delay: number, initial = 0) {
  const [frame, move] = useLabState('frame', initial)
  const player = usePlay(() => move((v) => Math.min(v + 1, max)), frame >= max, delay)
  function seek(n: number) {
    player.waitForInput()
    move(n)
  }
  return { frame, player, seek, reset: () => seek(initial), replay: () => move(0) }
}
type Track = ReturnType<typeof useTrack>
function Screen({
  track,
  end,
  caption,
  formula,
  children,
  light = false,
}: {
  track: Track
  end: number
  caption: string
  formula: string
  children: ReactNode
  light?: boolean
}) {
  return (
    <div className={'screen' + (light ? ' daylight' : '')}>
      <div className="voice">
        <b>{caption}</b>
        <code>{formula}</code>
      </div>
      {children}
      <div className="scrub">
        <span>{String(track.frame).padStart(2, '0')}</span>
        <input
          aria-label="Animation timeline"
          type="range"
          min="0"
          max={end}
          value={track.frame}
          onChange={(e) => track.seek(+e.target.value)}
          style={{ '--pos': (track.frame / end) * 100 + '%' } as React.CSSProperties}
        />
        <span>{end}</span>
      </div>
    </div>
  )
}
function Dot({ x, y, color = 'white', r = 6 }: { x: number; y: number; color?: string; r?: number }) {
  return (
    <g className="orb" style={{ transform: 'translate(' + x + 'px,' + y + 'px)' }}>
      <circle r={r + 6} fill={color} opacity=".16" />
      <circle r={r} fill={color} stroke="#fff" strokeWidth="1.5" />
    </g>
  )
}
function History({ a, b, labels }: { a: number[]; b: number[]; labels: string[] }) {
  const high = Math.max(...a, ...b, 0.001)
  return (
    <div className="trace">
      <div className="between">
        {labels.map((s, i) => (
          <span key={s}>
            {s} <b>{num((i ? b : a).at(-1)!, 3)}</b>
          </span>
        ))}
      </div>
      <svg viewBox="0 0 460 66" preserveAspectRatio="none" aria-label="Error history">
        <path d="M2 62H458M2 33H458M2 4H458" stroke="var(--border)" strokeDasharray="3 3" />
        {[a, b].map((line, i) => (
          <polyline
            key={i}
            points={line
              .map((v, j) =>
                [3 + (454 * j) / Math.max(1, line.length - 1), 62 - (57 * v) / high].join(','),
              )
              .join(' ')}
            stroke={i ? 'var(--green)' : 'var(--blue)'}
            fill="none"
            strokeWidth="2.5"
          />
        ))}
      </svg>
    </div>
  )
}
export function Descent() {
  const uid = useId()
  const [rate, setRate] = useLabState('rate', 0.17),
    [curve, setCurve] = useLabState('curve', 2),
    [double, land] = useLabState('double', false),
    [start, place] = useLabState('start', -2.6)
  const f = (x: number) => downhill(x, curve, rate, double)
  const history = [start]
  const limit = double ? 1.85 : 3.4
  for (let i = 0; i < 16 && Math.abs(history[i]) <= limit; i++) history.push(f(history[i]).next)
  const end = history.length - 1
  const track = useTrack(end, 880)
  const n = Math.min(track.frame, end),
    w = history[n],
    { gradient, loss, next } = f(w)
  const gone = Math.abs(w) > limit
  const map = (x: number, y: number, d = 0) => [
    318 + (265 * x) / limit + 1.27 * d,
    262 - (192 * y) / f(limit).loss + 0.47 * d,
  ]
  const [x, y] = map(w, loss)
  const slope = (v: number) => map(v, loss + gradient * (v - w))
  const points = seq(n + 1).map((i) => map(history[i], f(history[i]).loss))
  const describe = gone
    ? 'The step escaped the plotted range'
    : Math.abs(gradient) < 0.005
      ? 'Almost flat. Further updates are tiny.'
      : f(next).loss > loss
        ? 'This jump increases the loss'
        : !n
          ? 'Start here. Which way is downhill?'
          : w * next < 0
            ? 'Crossing zero can still reduce loss'
            : 'Follow the negative slope'
  const restart = () => {
    setRate(0.17)
    land(false)
    place(-2.6)
    setCurve(2)
    track.reset()
  }
  return (
    <Lab
      icon={Route}
      title="Loss landscape"
      heading="Step settings"
      player={track.player}
      reset={restart}
      replay={track.replay}
      controls={
        <>
          <Choice
            label="Landscape"
            value={Number(double)}
            options={['Quadratic', 'Two valleys']}
            change={(i) => {
              land(!!i)
              place(i ? -1.65 : -2.6)
              setRate(i ? 0.2 : 0.17)
              track.reset()
            }}
          />
          <Slider
            label="Learning rate"
            hint="η"
            value={rate}
            min={0.01}
            max={double ? 0.5 : 1.2}
            step={0.01}
            display={num(rate, 2)}
            onChange={(v) => {
              setRate(v)
              track.reset()
            }}
          />
          <Slider
            label="Starting weight"
            value={start}
            min={double ? -1.7 : -3}
            max={double ? 1.7 : 3}
            step={0.05}
            display={num(start, 2)}
            onChange={(v) => {
              place(v)
              track.reset()
            }}
          />
          {double ? (
            <p>Start on opposite sides. The two valleys settle at different heights.</p>
          ) : (
            <Slider
              label="Curvature"
              hint="a"
              min={1}
              max={4}
              step={0.25}
              value={curve}
              onChange={(v) => {
                setCurve(v)
                track.reset()
              }}
            />
          )}
        </>
      }
      stats={
        <Stats
          items={[
            ['Weight · w', num(w, 3)],
            ['Slope', num(gradient, 3)],
            ['Loss', num(loss, 4)],
          ]}
        />
      }
      math={
        <>
          <p>{double ? 'A tilted quartic gives two wells.' : 'The derivative of aw²/2 is aw.'}</p>
          <Formula>
            {double ? 'L = (w² − 1)²/4 + 0.12w + 0.15' : 'L = ' + curve + 'w² / 2'}
            <br />g = {double ? 'w³ − w + 0.12' : 'aw'} = {num(gradient, 4)}
            <br />
            w′ = {num(w, 3)} − {rate} × ({num(gradient, 3)})<br />≈ {num(next, 4)}
          </Formula>
          <p>
            {double
              ? 'The two basins are separated by a local maximum near w = 0.12.'
              : 'Convergence requires |1 − ηa| < 1 for a nonzero start. With this curvature choose a positive rate below ' +
                num(2 / curve, 3) +
                '.'}
          </p>
        </>
      }
      challenge="On the quadratic, cross zero while still reducing the loss. Try a rate of 0.8 with curvature 2 and take one step."
      success={!double && n > 0 && w * history[n - 1] < 0 && loss < f(history[n - 1]).loss}
      detail={
        <>
          <h3>Why does the dot sometimes bounce?</h3>
          <p>
            {double
              ? 'The two wells are different local solutions. A small gradient describes the neighborhood around the current point. It cannot tell you how low the other valley goes.'
              : 'Each step scales the old weight by ' +
                num(1 - rate * curve, 3) +
                '. A negative scale flips the sign. A magnitude greater than one makes each jump bigger. At the current curvature the stability boundary is η = ' +
                num(2 / curve, 3) +
                '.'}
          </p>
        </>
      }
    >
      <Screen
        track={track}
        end={end}
        caption={describe}
        formula={'w′ = w − η ∇L(w)   ·   Δw = ' + num(-rate * gradient, 3)}
      >
        <svg
          viewBox="0 0 640 318"
          aria-label="Cost curve with the current tangent, past steps and proposed next weight"
        >
          <defs>
            <linearGradient id={uid}>
              <stop stopColor={coral} />
              <stop offset=".28" stopColor={gold} />
              <stop offset=".48" stopColor={mint} />
              <stop offset=".7" stopColor={sky} />
              <stop offset="1" stopColor={pink} />
            </linearGradient>
          </defs>
          {seq(21).map((i) => {
            const d = (i - 10) * 3
            return (
              <path
                key={i}
                d={path(110, (t) => {
                  let v = (2 * t - 1) * limit
                  return map(v, f(v).loss, d)
                })}
                stroke={'url(#' + uid + ')'}
                strokeWidth={i === 10 ? 4 : 1.25}
                opacity={i === 10 ? 1 : 0.24}
                fill="none"
              />
            )
          })}
          {seq(45).map((i) => {
            const v = ((i - 22) * limit) / 22
            return (
              <path
                key={i}
                d={path(1, (t) => map(v, f(v).loss, t * 60 - 30))}
                stroke={'url(#' + uid + ')'}
                opacity=".65"
              />
            )
          })}
          <path d="M32 262H607" stroke="#ffffff55" strokeDasharray="4 5" />
          {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
            <text key={v} x={map(double ? v / 2 : v, 0)[0]} y={300}>
              {double ? v / 2 : v}
            </text>
          ))}
          <polyline
            points={points.join(' ')}
            fill="none"
            stroke="#fff"
            strokeDasharray="6 4"
            opacity=".75"
          />
          {points.slice(0, -1).map(([a, b], i) => (
            <circle key={i} cx={a} cy={b} r="3" fill="#fff" opacity=".65" />
          ))}
          {!gone && (
            <>
              <path d={'M' + slope(w - 0.49) + ' L' + slope(w + 0.49)} stroke="white" strokeWidth="2" />
              <path
                d={'M' + x + ' ' + y + 'V276H' + Math.min(610, Math.max(30, map(next, 0)[0]))}
                stroke={coral}
                fill="none"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <Dot x={x} y={y} />
              <text x={x} y={y - 26}>
                w = {num(w, 2)}
              </text>
            </>
          )}
        </svg>
      </Screen>
    </Lab>
  )
}

export function Race() {
  const [method, choose] = useLabState('method', 4),
    [rate, set] = useLabState('rate', 0.12),
    [batch, size] = useLabState('batch', 4),
    [narrow, toggle] = useLabState('narrow', true)
  const track = useTrack(80, 240),
    n = track.frame
  const runs = methods.map((_, i) => optimize(i, rate, batch, narrow)),
    current = runs[method][n]
  const leader = runs.reduce((i, r, j) => (r[n].loss < runs[i][n].loss ? j : i), 0)
  const xy = (v: typeof current) => [320 + 71 * v.x, 164 - 64 * v.y]
  return (
    <Lab
      title="Five paths, one start"
      icon={Orbit}
      player={track.player}
      reset={() => {
        choose(4)
        set(0.12)
        size(4)
        toggle(true)
        track.reset()
      }}
      replay={track.replay}
      controls={
        <>
          <Choice label="Track" value={method} change={choose} options={methods} />
          <Choice
            label="Batch size"
            options={['1', '4', '16', '64']}
            value={[1, 4, 16, 64].indexOf(batch)}
            change={(i) => size(4 ** i)}
          />
          <Slider label="Learning rate" value={rate} onChange={set} min={0.02} max={0.18} step={0.01} />
          <Toggle label="Narrow valley" on={narrow} change={() => toggle(!narrow)} />
          <p>Same start and batch sequence. Select a method to highlight its path.</p>
        </>
      }
      stats={
        <Stats
          items={[
            ['Step', n],
            ['Lowest loss', n ? methods[leader] : 'Tied'],
            [methods[method] + ' loss', num(current.loss, 4)],
          ]}
        />
      }
      challenge="Run at least 20 steps and get the selected optimizer’s loss below 0.05. Try a larger batch if its path keeps wobbling."
      success={n >= 20 && current.loss < 0.05}
      math={
        <>
          <p>
            The bowl uses L = (x² + {narrow ? 10 : 1}y²)/2. A sampled gradient adds the mean of {batch}{' '}
            zero-centered random tilts.
          </p>
          <Formula>
            g = {vec(current.grad)}
            <br />
            [x,y] = {vec([current.x, current.y])}
            <br />
            Subtract {vec(current.updates)}
          </Formula>
          <p>
            {
              [
                'SGD subtracts ηg directly.',
                'Velocity v ← 0.9v + g. Subtract ηv.',
                'Sample at w − 0.9ηv before accumulating momentum.',
                'Use s ← 0.9s + 0.1g². Subtract ηg / (√s + ε).',
                'Use β₁ = 0.9 and β₂ = 0.999. Divide each moment by 1 − βᵗ, then subtract ηm̂ / (√v̂ + ε).',
              ][method]
            }
          </p>
        </>
      }
      detail={
        <>
          <h3>Leaderboard at step {n}</h3>
          <p>
            These are exact losses on the same bowl. Only the gradient estimates contain noise. A
            different rate or curvature can change the ranking.
          </p>
          <div className="standings">
            {runs.map((run, i) => (
              <button key={i} aria-pressed={method === i} onClick={() => choose(i)}>
                {methods[i]}
                <b>{num(run[n].loss, 4)}</b>
              </button>
            ))}
          </div>
        </>
      }
    >
      <Screen
        track={track}
        end={80}
        caption={
          n === 0
            ? 'One starting point. Five update rules.'
            : methods[leader] + ' has the lowest loss at this step'
        }
        formula={'∇L = (x, ' + (narrow ? '10' : '') + 'y)    ·    batch = ' + batch}
      >
        <svg viewBox="0 0 640 350" aria-label="Optimizer trajectories on equal-loss contours">
          {seq(12).map((i) => (
            <ellipse
              key={i}
              cx="320"
              cy="164"
              rx={30 * i + 15}
              ry={((30 * i + 15) * 64) / 71 / Math.sqrt(narrow ? 10 : 1)}
              stroke={sky}
              opacity=".24"
              fill="none"
            />
          ))}
          <path d="M0 164H640M320 0V320" stroke="#ffffff35" />
          <text x="320" y="148">
            minimum
          </text>
          {runs.map((r, i) => (
            <g key={i} opacity={method === i ? 1 : 0.68}>
              <polyline
                points={r
                  .slice(0, n + 1)
                  .map(xy)
                  .join(' ')}
                stroke={palette[i]}
                fill="none"
                strokeWidth={method === i ? 3 : 1.5}
              />
              <Dot x={xy(r[n])[0]} y={xy(r[n])[1]} r={method === i ? 7 : 4} color={palette[i]} />
              <text x={66 + 124 * i} y="338" style={{ fill: palette[i] }}>
                {methods[i]}
              </text>
            </g>
          ))}
        </svg>
      </Screen>
    </Lab>
  )
}

export function Activations() {
  const [kind, set] = useLabState('kind', 0),
    [other, compare] = useLabState('other', 1),
    [slope, show] = useLabState('slope', true)
  const track = useTrack(80, 120, 20),
    z = (track.frame - 40) / 10,
    a = activate(kind, z)
  const xy = (v: number, y: number) => [320 + 69 * v, 162 - 34 * y]
  const equations = [
    'max(0, z)',
    'max(0.1z, z)',
    '1 / (1 + exp(−z))',
    'tanh(z)',
    'z Φ(z) ≈ 0.5z(1 + tanh(0.798(z + 0.044715z³)))',
    'z',
  ]
  return (
    <Lab
      icon={Spline}
      title="Signal and slope"
      player={track.player}
      replay={track.replay}
      reset={() => {
        set(0)
        compare(1)
        show(true)
        track.reset()
      }}
      controls={
        <>
          <Choice label="Function" options={activationNames} value={kind} change={set} />
          <Choice label="Compare" options={activationNames} value={other} change={compare} />
          <Slider
            label="Input score"
            value={z}
            display={num(z, 1)}
            min={-4}
            max={4}
            step={0.1}
            onChange={(v) => track.seek(Math.round(v * 10) + 40)}
          />
          <Toggle label="Show tangent" on={slope} change={() => show(!slope)} />
        </>
      }
      stats={
        <Stats
          items={[
            ['Input', num(z, 1)],
            [activationNames[kind], num(a.value, 3)],
            ['Local slope', a.corner ? 'Corner' : num(a.slope, 3)],
          ]}
        />
      }
      math={
        <>
          <p>{activationNames[kind]} transforms the weighted sum z before the next layer sees it.</p>
          <Formula>
            f(z) = {equations[kind]}
            <br />
            f({z}) = {num(a.value, 4)}
            <br />
            f′({z}) = {a.corner ? 'undefined' : num(a.slope, 4)}
          </Formula>
          <p>
            {a.corner
              ? 'The left and right derivatives differ. Implementations choose a convention at the corner.'
              : 'An upstream gradient of 0.6 becomes ' +
                num(0.6 * a.slope, 4) +
                ' here by the chain rule.'}
          </p>
        </>
      }
      challenge="Find a negative input where Leaky ReLU still passes a gradient. Choose it as the main function and compare with ReLU."
      success={kind === 1 && other === 0 && z < 0}
      detail={
        <>
          <h3>What changes in the backward pass?</h3>
          <p>
            At input {z}, {activationNames[kind]} gives {num(a.value, 3)} and {activationNames[other]}{' '}
            gives {num(activate(other, z).value, 3)}. The tangent describes the first function’s
            sensitivity. A flat section can stop a gradient even when the loss is large.
          </p>
          <p>
            Try sigmoid and tanh near zero, then slide to 4. Notice how both flatten. GELU here uses the
            tanh approximation.
          </p>
        </>
      }
    >
      <Screen
        track={track}
        end={80}
        caption={
          a.corner
            ? 'Two slopes meet at a corner'
            : Math.abs(a.slope) < 0.01
              ? 'A nearly flat gate blocks most of the gradient'
              : 'The tangent tells you what travels backward'
        }
        formula={activationNames[kind] + '(' + num(z, 1) + ') = ' + num(a.value, 3)}
      >
        <svg
          viewBox="0 0 640 340"
          aria-label="Comparison of two activation curves and the first derivative"
        >
          <path d="M25 162H615M320 18V310" stroke="#ffffff70" />
          {[-4, -3, -2, -1, 1, 2, 3, 4].map((i) => (
            <text key={i} x={xy(i, 0)[0]} y={185}>
              {i}
            </text>
          ))}
          {[-2, -1, 1, 2, 3, 4].map((i) => (
            <text key={i} x={302} y={xy(0, i)[1] + 5}>
              {i}
            </text>
          ))}
          {[other, kind].map((f, i) => (
            <path
              key={i}
              d={path(160, (t) => {
                const v = t * 8 - 4
                return xy(v, activate(f, v).value)
              })}
              fill="none"
              stroke={i ? sky : coral}
              strokeWidth={i ? 4 : 3}
              strokeDasharray={i ? '' : '8 4'}
            />
          ))}
          {slope && !a.corner && (
            <path
              d={path(1, (t) => xy(z + t * 2 - 1, a.value + (t * 2 - 1) * a.slope))}
              fill="none"
              stroke="white"
              strokeWidth="2"
            />
          )}
          <Dot x={xy(z, 0)[0]} y={xy(0, a.value)[1]} color={sky} />
          <text x="178" y="328" style={{ fill: sky }}>
            {activationNames[kind]}
          </text>
          <text x="458" y="328" style={{ fill: coral }}>
            {activationNames[other]}
          </text>
        </svg>
      </Screen>
    </Lab>
  )
}
export function Boost() {
  const [rate, set] = useLabState('rate', 0.4),
    [gaps, toggle] = useLabState('gaps', true),
    [split, show] = useLabState('split', true)
  const track = useTrack(32, 680),
    n = track.frame,
    history = boost(n, rate),
    row = history[n]
  const X = (i: number) => 58 + i * 52,
    Y = (y: number) => 275 - y * 3.45
  const best = history.reduce((j, v, i) => (v.valid < history[j].valid ? i : j), 0)
  return (
    <Lab
      title="Café demand"
      icon={Trees}
      player={track.player}
      reset={() => {
        set(0.4)
        toggle(true)
        show(true)
        track.reset()
      }}
      replay={track.replay}
      controls={
        <>
          <Slider label="Learning rate" value={rate} min={0.05} max={1} step={0.05} onChange={set} />
          <Slider label="Trees fitted" min={0} max={32} value={n} onChange={track.seek} />
          <Toggle label="Residuals" on={gaps} change={() => toggle(!gaps)} />
          <Toggle label="Preview next split" on={split} change={() => show(!split)} />
          <p>
            Blue points are orders. The orange staircase is the current forecast. The next tree adjusts
            each side differently.
          </p>
        </>
      }
      stats={
        <Stats
          items={[
            ['Stumps', n],
            ['Train MSE', num(row.train, 1)],
            ['Validation MSE', num(row.valid, 1)],
          ]}
        />
      }
      math={
        <>
          <p>
            For half squared error, the negative gradient is the residual. At noon, observed orders are
            49.
          </p>
          <Formula>
            r = 49 − {num(row.fit[4], 2)} = {num(row.residual[4], 2)}
            <br />
            h(12) = {num(row.stump(4), 2)}
            <br />
            F′(12) = {num(row.fit[4] + rate * row.stump(4), 2)}
          </Formula>
          <p>
            Of ten candidate splits, the lowest residual MSE is {num(row.error, 2)}. Its correction is{' '}
            {num(row.left, 2)} through {8 + Math.floor(row.split)}:30 and {num(row.right, 2)} afterward,
            before scaling by {rate}.
          </p>
        </>
      }
      challenge="Lower validation MSE below 60, then add more trees. Compare the best round with the latest round."
      success={row.valid < 60}
      detail={
        <>
          <h3>When should you stop?</h3>
          <History
            a={history.map((v) => v.train)}
            b={history.map((v) => v.valid)}
            labels={['Training', 'Validation']}
          />
          <p>
            The best validation result so far was {num(history[best].valid, 2)} at round {best}. The
            model trains on 11 hourly samples and checks 10 separate half-hour samples. Validation can
            get worse even as training error falls.
          </p>
          <button className="link" onClick={() => track.seek(best)}>
            Return to best round
          </button>
        </>
      }
    >
      <Screen
        track={track}
        end={32}
        caption={
          n === 0
            ? 'One forecast for every hour'
            : row.valid > history[best].valid + 1
              ? 'The fit improved past its best validation round'
              : 'Fit the errors left by earlier trees'
        }
        formula={'F′(x) = F(x) + ' + num(rate, 2) + ' × h(x)'}
      >
        <svg
          viewBox="0 0 640 328"
          aria-label="Staircase forecast and the residuals at each training hour"
        >
          {split && (
            <>
              <rect x="32" y="39" width={X(row.split) - 32} height="234" fill={sky} opacity=".08" />
              <path d={'M' + X(row.split) + ' 33V276'} stroke={mint} strokeDasharray="5 4" />
              <text x={Math.max(63, X(row.split) - 68)} y="25" style={{ fill: mint }}>
                {num(rate * row.left, 2)}
              </text>
              <text x={Math.min(576, X(row.split) + 68)} y="25" style={{ fill: mint }}>
                {num(rate * row.right, 2)}
              </text>
            </>
          )}
          {training.map((v, i) => (
            <g key={i}>
              <text x={X(i)} y="301">
                {8 + i}h
              </text>
              {gaps && (
                <line
                  x1={X(i)}
                  x2={X(i)}
                  y1={Y(v)}
                  y2={Y(row.fit[i])}
                  stroke={sky}
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              )}
              <circle cx={X(i)} cy={Y(v)} r="6" fill={sky} />
            </g>
          ))}
          <polyline
            points={row.fit
              .flatMap((y, i) => [
                [X(i - 0.5), Y(y)],
                [X(i + 0.5), Y(y)],
              ])
              .join(' ')}
            fill="none"
            stroke={coral}
            strokeWidth="4"
          />
        </svg>
      </Screen>
    </Lab>
  )
}

export function Penalties() {
  const track = useTrack(40, 370, 8),
    lambda = track.frame / 20
  const rows = [regularize(lambda, true), regularize(lambda, false)]
  const [focus, pick] = useLabState('focus', 3)
  return (
    <Lab
      icon={SlidersHorizontal}
      title="Which signals survive?"
      player={track.player}
      replay={track.replay}
      reset={() => {
        pick(3)
        track.reset()
      }}
      controls={
        <>
          <Slider
            label="Penalty"
            hint="λ"
            min={0}
            max={2}
            step={0.05}
            value={lambda}
            onChange={(v) => track.seek(Math.round(v * 20))}
          />
          <Choice label="Feature" options={factors} value={focus} change={pick} />
          <Formula>
            Original {num(observed[focus], 2)}
            <br />
            Lasso {num(rows[0].weights[focus], 2)}
            <br />
            Ridge {num(rows[1].weights[focus], 2)}
          </Formula>
          <p>
            Bars below the line reduce predicted rent. Select any feature to compare its two
            coefficients.
          </p>
        </>
      }
      stats={
        <Stats
          items={[
            ['Penalty λ', num(lambda, 2)],
            ['Lasso error', num(rows[0].test, 3)],
            ['Ridge error', num(rows[1].test, 3)],
          ]}
        />
      }
      math={
        <>
          <p>
            For orthogonal standardized features let b be the unpenalized fit. Each weight minimizes ½(w
            − b)² plus its penalty.
          </p>
          <Formula>
            L1 = λ|w|
            <br />w = sign(b) max(|b| − λ, 0)
            <br />= {num(rows[0].weights[focus], 3)}
          </Formula>
          <Formula>
            L2 = λw²/2
            <br />w = b / (1 + λ)
            <br />= {num(rows[1].weights[focus], 3)}
          </Formula>
        </>
      }
      challenge="Keep four active Lasso coefficients and all six Ridge coefficients. Look for the first penalty that makes this possible."
      success={rows[0].active === 4 && rows[1].active === 6}
      detail={
        <>
          <h3>The cost of throwing away a feature</h3>
          <p>
            In this example, floor and paint have no real effect. Watch weak coefficients disappear as λ
            grows. Keep going and useful signals disappear too. The reported error is the sum of squared
            coefficient differences from the known synthetic truth.
          </p>
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>Fit error</th>
                <th>Penalty cost</th>
                <th>Signal error</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td>{i ? 'Ridge' : 'Lasso'}</td>
                  <td>{num(0.5 * r.train, 3)}</td>
                  <td>{num(r.penalty, 3)}</td>
                  <td>{num(r.test, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      }
    >
      <Screen
        track={track}
        end={40}
        light
        caption="Two ways to discourage large weights"
        formula="Objective = fit error + λ × penalty"
      >
        <svg viewBox="0 0 640 328" aria-label="Lasso and Ridge constraints and coefficient comparison">
          {rows.map((r, i) => (
            <g
              key={i}
              transform={'translate(' + (i ? 478 : 162) + ' 0)'}
              style={{ color: i ? 'var(--green)' : '#8560d9' }}
            >
              <text y="23" style={{ fill: 'currentColor', fontWeight: 700 }}>
                {i ? 'L2 · Ridge' : 'L1 · Lasso'}
              </text>
              <path d="M-76 98H76M0 37V158" stroke="var(--muted)" opacity=".5" />
              <g
                transform="translate(0 98)"
                stroke="currentColor"
                fill="currentColor"
                fillOpacity=".13"
                strokeWidth="2"
              >
                {i ? <circle r={50} /> : <path d="M0 -52L52 0 0 52 -52 0Z" />}
              </g>
              <path d="M-140 234H140" stroke="var(--muted)" />
              {r.weights.map((w, j) => (
                <g
                  key={j}
                  className="weightBar"
                  onClick={() => pick(j)}
                  transform={'translate(' + (j * 46 - 115) + ' 234)'}
                >
                  <rect
                    x="-14"
                    y={Math.min(0, -w * 39)}
                    width="28"
                    height={Math.max(0.8, Math.abs(w) * 39)}
                    rx="4"
                    fill="currentColor"
                    opacity={j === focus ? 1 : 0.63}
                  />
                  <text y="56" style={{ fontSize: 13 }}>
                    {factors[j]}
                  </text>
                </g>
              ))}
              <text y="319">{r.active} of 6 active</text>
            </g>
          ))}
        </svg>
      </Screen>
    </Lab>
  )
}

export function SearchLab() {
  const track = useTrack(25, 570, 1),
    [seed, roll] = useLabState('seed', 3),
    [focus, set] = useLabState('focus', false),
    [budget, cap] = useLabState('budget', false)
  const data = tuning(seed, focus ? 12 : 0.12)
  const a = data.grid.slice(0, track.frame),
    b = data.random.slice(0, budget ? Math.min(9, track.frame) : track.frame)
  const top = (r: typeof a) => (r.length ? r.reduce((a, b) => (a.score > b.score ? a : b)) : null)
  const best = top(a),
    random = top(b)
  const scores = [best, random]
  return (
    <Lab
      icon={ScanSearch}
      title="Search the validation surface"
      player={track.player}
      reset={() => {
        roll(3)
        set(false)
        cap(false)
        track.reset()
      }}
      replay={track.replay}
      controls={
        <>
          <Slider label="Random seed" min={1} max={30} value={seed} onChange={roll} />
          <Toggle label="Depth matters more" on={focus} change={() => set(!focus)} />
          <Toggle label="Limit random to 9" on={budget} change={() => cap(!budget)} />
          <p>
            Brighter teal means better validation. Horizontal position controls learning rate. Rows
            represent tree depths 2, 4, 6, 8 and 10.
          </p>
        </>
      }
      stats={
        <Stats
          items={[
            ['Trials · grid / random', a.length + ' / ' + b.length],
            ['Best grid', best ? percent(best.score) : '—'],
            ['Best random', random ? percent(random.score) : '—'],
          ]}
        />
      }
      math={
        <>
          <p>
            This synthetic surface avoids fitting 50 models. The rate is x ∈ [0, 1] and y = (depth − 2) /
            8.
          </p>
          <Formula>
            d = 23(x − 0.37)² + {focus ? 12 : 0.12}(y − 0.66)²
            <br />
            score = 0.45 + 0.5 exp(−d)
          </Formula>
          <p>
            The grid tries five rates. The seeded draw samples a continuous rate and one of the same five
            depths. Change the seed to repeat the comparison.
          </p>
        </>
      }
      challenge="Try seed 3 with the nine-trial limit. Can nine random settings beat all 25 grid settings? Now test another seed."
      success={budget && a.length === 25 && random !== null && random.score > best!.score}
      detail={
        <>
          <h3>Best configuration so far</h3>
          <table>
            <thead>
              <tr>
                <th>Search</th>
                <th>Rate</th>
                <th>Depth</th>
                <th>Validation</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((s, i) => (
                <tr key={i}>
                  <td>{i ? 'Random' : 'Grid'}</td>
                  <td>{s ? num(s.x, 3) : '—'}</td>
                  <td>{s ? 2 + 8 * s.y : '—'}</td>
                  <td>{s ? percent(s.score) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            This is a controlled simulation. A favorable draw cannot establish a universal winner.
            Compare several seeds and equal budgets before using more trials to refine a promising
            region.
          </p>
        </>
      }
    >
      <Screen
        track={track}
        end={25}
        light
        caption="How much ground does each search cover?"
        formula="Learning rate →     ·     Tree depth ↑"
      >
        <svg
          viewBox="0 0 640 325"
          aria-label="Grid and random search samples on two identical validation maps"
        >
          {[a, b].map((list, i) => (
            <g key={i} transform={'translate(' + (i ? 359 : 40) + ' 52)'}>
              <text x="120" y="-24" style={{ fontWeight: 700 }}>
                {i ? 'Random' : 'Grid'} search
              </text>
              {seq(5).map((k) => (
                <g key={k}>
                  <text x="-20" y={220 - 55 * k + 5}>
                    {2 + k * 2}
                  </text>
                  {seq(55).map((j) => (
                    <rect
                      key={j}
                      x={j * 4.55 - 5}
                      y={220 - 55 * k - 20}
                      width="5"
                      height="41"
                      rx="1"
                      fill="var(--green)"
                      opacity={0.06 + (data.score(j / 54, k / 4) - 0.45) * 1.35}
                    />
                  ))}
                </g>
              ))}
              {list.map((p, j) => (
                <circle
                  key={j}
                  cx={p.x * 240}
                  cy={(1 - p.y) * 220}
                  r={scores[i] === p ? 8 : 5}
                  fill={scores[i] === p ? '#ff8b39' : i ? '#cc5623' : '#5a42c1'}
                  stroke="white"
                  strokeWidth="1.5"
                />
              ))}
              <text x="120" y="266">
                {new Set(list.map((p) => p.x)).size} distinct rates
              </text>
            </g>
          ))}
        </svg>
      </Screen>
    </Lab>
  )
}

export function Context() {
  const reduced = useReducedMotion()
  const track = useTrack(3, 2700),
    [heavy, set] = useLabState('heavy', false),
    [strength, scale] = useLabState('strength', 2.4)
  const a = pronoun(heavy, strength),
    n = track.frame,
    noun = heavy ? 4 : 1
  const titles = ['Read the clue', 'Compare the keys', 'Normalize the scores', 'Blend the values']
  const parts = ['Query', 'Keys', 'Weights', 'Context']
  return (
    <Lab
      icon={MessagesSquare}
      title="Resolving a pronoun"
      player={track.player}
      replay={track.replay}
      reset={() => {
        set(false)
        scale(2.4)
        track.reset()
      }}
      controls={
        <>
          <Choice
            label="Last word"
            options={['Tired', 'Heavy']}
            value={Number(heavy)}
            change={(v) => set(!!v)}
          />
          <Slider label="Clue strength" value={strength} min={0.2} max={4} step={0.1} onChange={scale} />
          <p>
            {
              [
                'The adjective supplies a clue about the likely referent. This reader has access to the complete sentence.',
                'The pronoun’s query is compared with each key. Larger dot products mean a stronger match.',
                'Softmax divides the attention among all nine positions. Longer bars indicate more weight.',
                'The three coordinates below are weighted sums of the value vectors. Changing the clue changes the mixture.',
              ][n]
            }
          </p>
        </>
      }
      stats={
        <Stats
          items={[
            ['Robot', percent(a.weights[1])],
            ['Box', percent(a.weights[4])],
            ['Others', percent(1 - a.weights[4] - a.weights[1])],
          ]}
        />
      }
      challenge="Make “box” receive over 80% of the attention. Change the adjective and increase the strength of the clue."
      success={a.weights[4] > 0.8}
      math={
        <>
          <p>
            Only robot and box have nonzero keys and values. This controlled example uses a hand-built
            query that already includes the final adjective.
          </p>
          <Formula>
            Q = {vec(a.query)}
            <br />K = {vec(a.keys[noun])}
            <br />Q · K / √2 = {num(a.scores[noun], 3)}
            <br />α = {num(a.weights[noun], 4)}
          </Formula>
          <p>
            Seven neutral tokens have score 0. Each still contributes exp(0) = 1 to the softmax
            denominator.
          </p>
        </>
      }
      detail={
        <>
          <h3>How “it” gathers information</h3>
          <p>
            This is a bidirectional attention example. In an autoregressive decoder, the pronoun at this
            position cannot use the word that follows it. Open Self-attention to try a causal mask.
          </p>
          <table>
            <thead>
              <tr>
                <th>Word</th>
                <th>Key</th>
                <th>Score</th>
                <th>Weight</th>
              </tr>
            </thead>
            <tbody>
              {[1, 4].map((i) => (
                <tr key={i}>
                  <td>{a.tokens[i]}</td>
                  <td>{vec(a.keys[i])}</td>
                  <td>{num(a.scores[i], 3)}</td>
                  <td>{percent(a.weights[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Formula>
            {num(a.weights[1], 3)} × {vec(a.values[1])} + {num(a.weights[4], 3)} × {vec(a.values[4])} ≈{' '}
            {vec(a.context)}
          </Formula>
        </>
      }
    >
      <Screen
        track={track}
        end={3}
        light
        caption={titles[n]}
        formula={
          [
            'Q = ' + vec(a.query),
            'score = Q · K / √2',
            'α = softmax(scores)',
            'context = ' + vec(a.context),
          ][n]
        }
      >
        <svg viewBox="0 0 660 280" aria-label="Arcs show attention flowing to it from robot and box">
          {[1, 4].map((i) => {
            const path =
              'M' +
              (36 + i * 73) +
              ' 143 Q' +
              (36 + (i + 6) * 36.5) +
              ' ' +
              (i === 1 ? -91 : 4) +
              ' 474 143'
            return (
              <g key={i}>
                <path
                  d={path}
                  fill="none"
                  stroke={i === 1 ? '#7260d7' : '#189679'}
                  strokeWidth={2 + a.weights[i] * 6}
                  opacity=".6"
                />
                {!reduced && (
                  <circle
                    className="flow-dot"
                    r={2 + 5 * a.weights[i]}
                    fill={i === 1 ? '#6b51d5' : '#0c8860'}
                  >
                    <animateMotion path={path} dur="2.2s" repeatCount="indefinite" />
                  </circle>
                )}
              </g>
            )
          })}
          {a.tokens.map((t, i) => (
            <g key={i} transform={'translate(' + (36 + i * 73) + ' 164)'}>
              <rect
                x="-34"
                y="-21"
                width="68"
                height="42"
                rx="8"
                fill={i === 6 ? 'var(--soft)' : i === noun ? 'var(--softgreen)' : 'var(--paper)'}
                stroke={i === 6 ? 'var(--accent)' : 'var(--border)'}
              />
              <text y="6" style={{ fontSize: 17, fontWeight: 600 }}>
                {t}
              </text>
              <rect
                x="-27"
                y={34}
                width={54 * a.weights[i]}
                height="9"
                rx="4"
                fill={i === 1 ? '#7260d7' : 'var(--green)'}
              />
              <text y="66">{n === 1 ? num(a.scores[i], 1) : percent(a.weights[i])}</text>
            </g>
          ))}
          <text x="330" y="272">
            {n === 1 ? 'Scaled scores' : 'Attention per word'}
          </text>
        </svg>
        <div className="mix">
          <div inert={n !== 3}>
            <div className="vector-sum">
              {[1, 4, -1].map((i) => {
                const v = i === -1 ? a.context : a.values[i].map((x) => x * a.weights[i])
                return (
                  <div key={i}>
                    <b>
                      {i === -1
                        ? '= Context'
                        : (i === 1 ? 'Robot' : '+ Box') + ' × ' + percent(a.weights[i])}
                    </b>
                    <div className="vector-bars">
                      {v.map((x, j) => (
                        <span key={j}>
                          <i
                            style={{
                              height: Math.abs(x) * 47 + '%',
                              bottom: x >= 0 ? '50%' : undefined,
                              top: x < 0 ? '50%' : undefined,
                              background:
                                i === 1 ? '#8560d9' : i === 4 ? 'var(--green)' : 'var(--accent)',
                            }}
                          />
                        </span>
                      ))}
                    </div>
                    <code>{v.map((x) => num(x, 2)).join(' ')}</code>
                  </div>
                )
              })}
            </div>
            <small>The seven other value vectors are zero. Bars above the line are positive.</small>
          </div>
          {n !== 3 && (
            <span>
              {
                [
                  'Query · Which noun fits the final adjective?',
                  'Key · Compare the agent and object cues.',
                  'Weight · The nine shares sum to 100% before rounding.',
                ][n]
              }
            </span>
          )}
        </div>
        <div className="phase-strip">
          {parts.map((v, i) => (
            <button key={v} aria-pressed={i === n} onClick={() => track.seek(i)}>
              {v}
            </button>
          ))}
        </div>
      </Screen>
    </Lab>
  )
}
export function StoryArt({ id }: { id: number }) {
  const curve = (t: number) =>
    [
      Math.pow(t - 0.55, 2) * 315,
      39 - 32 * Math.cos(t * 12) * Math.exp(-t),
      83 / (1 + Math.exp((t - 0.5) * 13)),
      [72, 72, 44, 65, 15, 15, 36, 57, 57, 32][Math.floor(t * 9)],
      Math.abs(t - 0.5) * 148,
      30 * Math.sin(12 * t) + 45,
      45 - 40 * Math.sin(t * Math.PI),
    ][id]
  return (
    <svg className="art" viewBox="0 0 344 138" aria-hidden="true">
      <circle cx="200" cy="63" r="59" fill="#ffdfbd" opacity=".75" />
      <g fill="none" stroke="var(--ink)" strokeWidth="1">
        {seq(12).map((i) => (
          <path
            key={i}
            d={path(100, (t) => [20 + t * 244 + i * 5, 105 - curve(t) + i * 2])}
            stroke={i < 4 ? '#de632f' : 'var(--ink)'}
            opacity={0.4 + i * 0.045}
          />
        ))}
        {seq(33).map((i) => (
          <path
            key={i}
            d={path(1, (t) => [20 + (i / 32) * 244 + t * 55, 105 - curve(i / 32) + t * 22])}
            opacity=".55"
          />
        ))}
        {[0.08, 0.21, 0.35, 0.47, 0.55].map((t, i) => (
          <g key={t} transform={'translate(' + (45 + t * 244) + ' ' + (115 - curve(t)) + ')'}>
            <circle r={10 - i} fill="#eb6b32" />
            <circle r="2" cx="-2" cy="-3" fill="#fff" stroke="none" />
          </g>
        ))}
      </g>
    </svg>
  )
}
