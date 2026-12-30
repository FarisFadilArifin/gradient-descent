import { SizedText } from './SizedText'
import { useLabState } from './Lab'
import { type ReactNode } from 'react'
import { Building2, Coffee, Citrus } from 'lucide-react'
import { Lab, Slider, Toggle, Formula, Legend, Stats, num, percent, usePlay } from './Lab'
import { rents, regression, seq, classify, probability, polynomial, validation, training } from './math'

type PlotProps = {
  x: string
  y: string
  xs: number[]
  ys: number[]
  format?: (v: number) => string
  children: ReactNode
}
const X = (n: number) => 79 + 548 * n,
  Y = (n: number) => 304 - 276 * n
function Plot({ x, y, xs, ys, format = num, children }: PlotProps) {
  return (
    <svg className="plot" viewBox="0 0 654 365" role="group" aria-label={y + ' by ' + x}>
      {xs.map((tick, i) => (
        <g key={tick} transform={'translate(' + X(i / (xs.length - 1)) + ' 0)'}>
          <path className="grid" d="M0 28V304" />
          <text y="327">{tick}</text>
        </g>
      ))}
      {ys.map((tick, i) => (
        <g key={tick} transform={'translate(0 ' + Y(i / (ys.length - 1)) + ')'}>
          <path className="grid" d="M79 0H627" />
          <text x="67" y="4" style={{ textAnchor: 'end' }}>
            {format(tick)}
          </text>
        </g>
      ))}
      <path className="axis" d="M79 28V304H627" />
      <text className="axis-name" x="353" y="356">
        {x}
      </text>
      <text className="axis-name vertical" transform="translate(15 166) rotate(-90)">
        {y}
      </text>
      {children}
    </svg>
  )
}
function Dot({
  x,
  y,
  label,
  active,
  choose,
  bad = false,
}: {
  x: number
  y: number
  label: string
  active: boolean
  choose: () => void
  bad?: boolean
}) {
  return (
    <g
      className="point"
      role="button"
      aria-label={label}
      tabIndex={0}
      transform={'translate(' + x + ' ' + y + ')'}
      onClick={choose}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          choose()
        }
      }}
    >
      <title>{label}</title>
      <circle r="12" fill="transparent" />
      {bad && <circle r="10" fill="none" stroke="#f15569" strokeWidth="2" />}
      <circle className="halo" r="12" opacity={active ? 0.19 : 0} />
      <circle className="dot" r="6" />
    </g>
  )
}

const initial = { m: 15, b: 350, epoch: 0 }
export function Regression() {
  const [line, setLine] = useLabState('line', initial)
  const { m, b, epoch } = line
  const [rate, setRate] = useLabState('rate', 0.2)
  const [show, setShow] = useLabState('show', true)
  const [index, pick] = useLabState('index', 10)
  const [history, track] = useLabState<number[]>('history', [])
  const r = regression(m, b, rate)
  const [size, rent] = rents[index],
    pred = m * size + b
  const unsafe = Math.abs(r.m) > 55 || Math.abs(r.b) > 3000
  const player = usePlay(
    () => {
      if (unsafe || epoch >= 120) return
      track((h) => [...h, r.loss])
      setLine({ m: r.m, b: r.b, epoch: epoch + 1 })
    },
    unsafe || epoch >= 120,
    260,
  )
  function reset() {
    setLine(initial)
    track([])
    setRate(0.2)
    setShow(true)
    pick(10)
  }
  function adjust(m: number, b: number) {
    setLine({ m, b, epoch: 0 })
    track([])
  }
  const historyPoints = [...history, r.loss]
  const scale = Math.max(...historyPoints)
  return (
    <Lab
      title="Apartment rent"
      icon={Building2}
      player={player}
      reset={reset}
      replay={() => adjust(initial.m, initial.b)}
      legend={
        <Legend
          labels={show ? ['Actual rent', 'Prediction', 'Residuals'] : ['Actual rent', 'Prediction']}
        />
      }
      stats={
        <Stats
          items={[
            ['Epoch', epoch],
            [
              'Loss (MSE)',
              <span className="row">
                {num(r.loss)}{' '}
                <svg className="spark" viewBox="0 0 62 25">
                  <polyline
                    fill="none"
                    stroke="var(--green)"
                    strokeWidth="2"
                    points={historyPoints
                      .map((v, i) => (i * 60) / Math.max(1, epoch) + ',' + (23 - (21 * v) / scale))
                      .join(' ')}
                  />
                </svg>
              </span>,
            ],
            ['Rent error (RMSE)', '$' + num(Math.sqrt(r.loss))],
          ]}
        />
      }
      controls={
        <>
          <Slider
            label="Slope"
            hint="m"
            min={Math.min(0, Math.floor(m))}
            max={Math.max(35, Math.ceil(m))}
            step={0.1}
            value={m}
            display={num(m, 1)}
            onChange={(v) => adjust(v, b)}
          />
          <Slider
            label="Intercept"
            hint="b"
            min={Math.min(0, Math.floor(b))}
            max={Math.max(1500, Math.ceil(b))}
            value={b}
            display={'$' + num(b)}
            onChange={(v) => adjust(m, v)}
          />
          <Slider
            label="Learning rate"
            hint="η"
            min={0.01}
            max={1}
            step={0.01}
            value={rate}
            display={num(rate, 2)}
            onChange={setRate}
          />
          <Toggle label="Show residuals" on={show} change={() => setShow(!show)} />
          {unsafe ? (
            <p role="alert">Updates are diverging. Reset and use a smaller rate.</p>
          ) : (
            history.at(-1)! < r.loss && <p role="alert">Loss increased. Try a smaller learning rate.</p>
          )}
        </>
      }
      challenge="Get the average squared error below 30,000. Adjust the slope and intercept or train the model to find a better fit."
      success={r.loss < 30000}
      detail={
        <>
          <h3>Inspect an apartment</h3>
          <p>
            Select any blue point. For {size} m², the line predicts <b>${num(pred)}</b>. The asking rent
            is ${num(rent)}, giving a residual of ${num(rent - pred)}.
          </p>
          <Formula>
            ŷ = {num(m, 2)} × {size} + ({num(b, 2)}) ≈ ${num(pred)}
          </Formula>
        </>
      }
      math={
        <>
          <p>The selected apartment has {size} m². Multiply by the slope and add the intercept.</p>
          <Formula>
            ŷ = {num(m, 2)} × {size} + ({num(b, 2)}) ≈ {num(pred)}
          </Formula>
          <p>
            Average the 22 squared gaps. For stable updates, use u = size / 100 and weight w = 100m. Let
            e = ŷ − rent.
          </p>
          <Formula>
            MSE = mean(e²) = {num(r.loss)}
            <br />
            ∂L/∂w = 2 mean(eu) = {num(r.dm, 2)}
            <br />
            ∂L/∂b = 2 mean(e) = {num(r.db, 2)}
          </Formula>
          <p>
            Subtract η times each derivative. The next slope is {num(r.m, 2)} and the next intercept is{' '}
            {num(r.b, 2)}.
          </p>
        </>
      }
    >
      <Plot
        x="Apartment size (m²)"
        y="Monthly rent ($)"
        xs={[0, 20, 40, 60, 80, 100, 120]}
        ys={seq(8).map((i) => 500 * i)}
      >
        <defs>
          <clipPath id="bounds">
            <rect x="78" y="26" width="551" height="280" />
          </clipPath>
        </defs>
        <g clipPath="url(#bounds)">
          {show &&
            rents.map(([x, y]) => (
              <line
                className="residual"
                key={x}
                x1={X(x / 120)}
                x2={X(x / 120)}
                y1={Y(y / 3500)}
                y2={Y((m * x + b) / 3500)}
              />
            ))}
          <line className="fit" x1={X(0)} y1={Y(b / 3500)} x2={X(1)} y2={Y((120 * m + b) / 3500)} />
          <circle
            cx={X(size / 120)}
            cy={Y(pred / 3500)}
            r="5"
            fill="var(--paper)"
            stroke="var(--accent)"
            strokeWidth="2"
          />
        </g>
        {rents.map(([x, y], i) => (
          <Dot
            key={x}
            x={X(x / 120)}
            y={Y(y / 3500)}
            label={x + ' m², $' + y}
            active={index === i}
            choose={() => pick(i)}
          />
        ))}
        <g
          className="tooltip"
          transform={'translate(' + Math.min(588, X(size / 120)) + ' ' + (Y(rent / 3500) - 44) + ')'}
        >
          <rect x="-63" y="-15" width="126" height="28" rx="7" />
          <text y="3">
            {size} m² · ${num(rent)}
          </text>
        </g>
      </Plot>
    </Lab>
  )
}

export function Logistic() {
  const [slope, setSlope] = useLabState('slope', 9),
    [center, setCenter] = useLabState('center', 50),
    [threshold, setThreshold] = useLabState('threshold', 0.5)
  const [index, pick] = useLabState('index', 7)
  const {
    counts: [tn, fp, fn, tp],
    samples,
  } = classify(slope, center, threshold)
  const d = samples[index]
  const player = usePlay(
    () => setThreshold((t) => Math.min(0.95, Math.round((t + 0.05) * 100) / 100)),
    threshold >= 0.95,
    600,
  )
  return (
    <Lab
      title="Fruit sorting"
      icon={Citrus}
      player={player}
      replay={() => setThreshold(0.05)}
      reset={() => {
        setSlope(9)
        setCenter(50)
        setThreshold(0.5)
        pick(7)
      }}
      legend={<Legend labels={['True label', 'Apple probability', 'Threshold']} />}
      stats={
        <Stats
          items={[
            ['Accuracy', percent((tp + tn) / samples.length)],
            ['Precision', tp + fp ? percent(tp / (tp + fp)) : 'Undefined'],
            ['Recall', percent(tp / (tp + fn))],
          ]}
        />
      }
      controls={
        <>
          <Slider label="Steepness" value={slope} min={2} max={20} onChange={setSlope} />
          <Slider
            label="Midpoint"
            min={20}
            max={80}
            value={center}
            display={center + '%'}
            onChange={setCenter}
          />
          <Slider
            label="Decision threshold"
            value={threshold}
            min={0.05}
            max={0.95}
            step={0.01}
            display={percent(threshold)}
            onChange={setThreshold}
          />
          <p>Top row = apples. Bottom row = oranges. Red rings mark mistakes.</p>
        </>
      }
      math={
        <>
          <p>For a fruit with {d.x}% redness, subtract the midpoint and scale to get a score.</p>
          <Formula>
            z = {slope} × ({d.x} − {center}) / 100
            <br />p = 1 / (1 + exp(−z)) = {num(d.p, 3)}
          </Formula>
          <p>
            Predict apple when p ≥ {num(threshold, 2)}. This fruit is classified as{' '}
            {d.predicted ? 'apple' : 'orange'}.
          </p>
          <Formula>
            Precision = {tp} / {tp + fp}
            <br />
            Recall = {tp} / {tp + fn}
          </Formula>
        </>
      }
      challenge="Avoid putting any oranges in the apple bin while keeping at least four apples. Watch precision and recall as the threshold changes."
      success={fp === 0 && tp >= 4}
      detail={
        <>
          <h3>Confusion matrix</h3>
          <p>
            At {d.x}% redness, this {d.y ? 'apple' : 'orange'} scores {percent(d.p)} for apple. The
            decision is {d.predicted ? 'apple' : 'orange'}. Select a dot to inspect another fruit.
          </p>
          <table>
            <thead>
              <tr>
                <th>Actual class</th>
                <th>Predicted apple</th>
                <th>Predicted orange</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Apple</th>
                <td>{tp} true positives</td>
                <td>{fn} false negatives</td>
              </tr>
              <tr>
                <th>Orange</th>
                <td>{fp} false positives</td>
                <td>{tn} true negatives</td>
              </tr>
            </tbody>
          </table>
        </>
      }
    >
      <Plot
        x="Redness (%)"
        y="Apple probability"
        xs={[0, 20, 40, 60, 80, 100]}
        ys={[0, 0.25, 0.5, 0.75, 1]}
        format={percent}
      >
        <polyline
          className="fit"
          points={seq(101)
            .map((i) => X(i / 100) + ',' + Y(probability(i, slope, center)))
            .join(' ')}
        />
        <line className="residual" x1={X(0)} x2={X(1)} y1={Y(threshold)} y2={Y(threshold)} />
        {samples.map((s, i) => (
          <Dot
            key={i}
            x={X(s.x / 100)}
            y={Y(s.y)}
            label={s.x + '% redness, ' + (s.y ? 'apple' : 'orange')}
            active={i === index}
            bad={!s.correct}
            choose={() => pick(i)}
          />
        ))}
        <circle cx={X(d.x / 100)} cy={Y(d.p)} r="6" fill="var(--accent)" />
      </Plot>
    </Lab>
  )
}

export function Overfit() {
  const [degree, set] = useLabState('degree', 1),
    [show, toggle] = useLabState('show', true)
  const fit = polynomial(degree)
  const player = usePlay(() => set((n) => Math.min(9, n + 1)), degree === 9, 1450)
  return (
    <Lab
      title="Café orders"
      icon={Coffee}
      player={player}
      reset={() => {
        set(1)
        toggle(true)
      }}
      replay={() => set(1)}
      legend={
        <Legend
          labels={show ? ['Training', 'Fitted curve', '', 'Validation'] : ['Training', 'Fitted curve']}
        />
      }
      stats={
        <Stats
          items={[
            ['Degree', degree],
            ['Training MSE', num(fit.train, 1)],
            ['Validation MSE', num(fit.valid, 1)],
          ]}
        />
      }
      controls={
        <>
          <Slider label="Polynomial degree" min={1} max={9} value={degree} onChange={set} />
          <Toggle label="Show validation data" on={show} change={() => toggle(!show)} />
          <h3>
            {degree === 1 ? 'Underfitting' : degree === 2 ? 'Best validation fit' : 'More flexibility'}
          </h3>
          <p>
            <SizedText
              options={[
                'A line misses the lunchtime rush.',
                'This curve has the lowest error on the held-out samples.',
                'Compare with degree two. The validation error is ' +
                  num(fit.valid / polynomial(2).valid, 1) +
                  ' times as large.',
              ]}
              active={Math.min(2, degree - 1)}
            />
          </p>
        </>
      }
      math={
        <>
          <p>Scale hour h to u = (h − 13) / 5. Fit the coefficients by minimizing training MSE.</p>
          <Formula>
            ŷ = c₀ + c₁u + … + cₙuⁿ
            <br />c = [{fit.coeff.map((c) => num(c, 1)).join(', ')}]
          </Formula>
          <p>
            At 12:30, predict {num(fit.predict(12.5), 2)} orders. The validation count is 56. That
            contributes {num((56 - fit.predict(12.5)) ** 2, 2)} to the sum of squared errors across 10
            held-out points.
          </p>
        </>
      }
      challenge="Find the simplest curve with validation MSE below 4. Then try degree nine and compare the two errors."
      success={fit.valid < 4}
      detail={
        <>
          <h3>Error by degree</h3>
          <p>
            Choose a degree to inspect its fit. Shorter bars indicate smaller errors. Both rows use the
            same scale.
          </p>
          <div className="compare">
            {seq(9).map((i) => {
              const p = polynomial(i + 1)
              return (
                <button
                  key={i}
                  className={degree === i + 1 ? 'selected' : ''}
                  onClick={() => {
                    player.waitForInput()
                    set(i + 1)
                  }}
                >
                  <i style={{ height: p.train / 3 + 2 }} />
                  <i style={{ height: p.valid / 3 + 2 }} />
                  <span>{i + 1}</span>
                </button>
              )
            })}
          </div>
          <small>Blue = training · Green = validation</small>
        </>
      }
    >
      <Plot x="Hour of day" y="Orders per hour" xs={[8, 10, 12, 14, 16, 18]} ys={[0, 20, 40, 60, 80]}>
        <polyline
          className="fit"
          points={seq(201)
            .map((i) => X(i / 200) + ',' + Y(fit.predict(8 + i / 20) / 80))
            .join(' ')}
        />
        {training.map((v, i) => (
          <circle className="dot" key={i} cx={X(i / 10)} cy={Y(v / 80)} r="6" />
        ))}
        {show &&
          validation.map((v, i) => (
            <rect
              key={i}
              fill="var(--green)"
              transform={'translate(' + X((i + 0.5) / 10) + ' ' + Y(v / 80) + ') rotate(45)'}
              x="-5"
              y="-5"
              width="10"
              height="10"
            />
          ))}
      </Plot>
    </Lab>
  )
}
