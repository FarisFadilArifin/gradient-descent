import { useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowRight, Check, Lightbulb } from 'lucide-react'
import { initial, initialWeights, switches, training, traceNetwork } from './numpyTrace'
import './numpyFigures.css'

const vec = (xs: number[]) => '[' + xs.join(', ') + ']'
const signed = (n: number) => (n < 0 ? '(' + n + ')' : String(n))
const rounded = (n: number, places = 4) => String(Number(n.toFixed(places)))
function Choices({
  name,
  labels,
  index,
  select,
}: {
  name: string
  labels: string[]
  index: number
  select: (n: number) => void
}) {
  return (
    <div className="nfChoice" role="group" aria-label={name}>
      {labels.map((label, n) => (
        <button key={label} aria-pressed={index === n} onClick={() => select(n)}>
          {label}
        </button>
      ))}
    </div>
  )
}
function Range({
  name,
  value,
  set,
  min,
  max,
  step = 1,
}: {
  name: string
  value: number
  set: (n: number) => void
  min: number
  max: number
  step?: number
}) {
  return (
    <label className="nfRange">
      <span>{name}</span>
      <input
        type="range"
        aria-label={name}
        value={value}
        onChange={(e) => set(+e.target.value)}
        min={min}
        max={max}
        step={step}
        style={{ '--pos': (100 * (value - min)) / (max - min) + '%' } as CSSProperties}
      />
      <b>{value}</b>
    </label>
  )
}
function Flow({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="nfFlow">
      {items.map(([label, value], i) => (
        <div key={label}>
          {i > 0 && <ArrowRight size={15} aria-hidden />}
          <span>{label}</span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  )
}
function Result({ children }: { children: ReactNode }) {
  return <figcaption aria-live="polite">{children}</figcaption>
}

function Numbers() {
  const [delta, set] = useState(-3)
  const x = (n: number) => 30 + (n + 3) * 50
  const end = x(2 + delta)
  return (
    <>
      <svg viewBox="0 0 360 90" aria-hidden>
        <path d="M20 48H340" />
        {[-3, -2, -1, 0, 1, 2, 3].map((n) => (
          <g key={n}>
            <path d={'M' + x(n) + ' 42v12'} />
            <text y={75} x={x(n)}>
              {n}
            </text>
          </g>
        ))}
        <text x={x(2)} y={17}>
          Start
        </text>
        <path d={'M' + x(2) + ' 23V47'} strokeDasharray="3 3" />
        <path className="nfLine" d={'M' + x(2) + ' 48H' + end} />
        <circle cx={x(2)} cy={48} r={5} />
        {delta !== 0 && (
          <path
            className="nfLine"
            d={'M' + (end - 9 * Math.sign(delta)) + ' 39L' + end + ' 48l' + -9 * Math.sign(delta) + ' 9'}
          />
        )}
      </svg>
      <Range name="Change" min={-5} max={1} value={delta} set={set} />
      <Result>
        <b>
          2 + {signed(delta)} = {2 + delta}
        </b>
        .{' '}
        {delta === 0 ? (
          'Stay at 2.'
        ) : (
          <>
            Move {Math.abs(delta)} {Math.abs(delta) === 1 ? 'step' : 'steps'}{' '}
            {delta < 0 ? 'left' : 'right'} from 2. You land on <b>{2 + delta}</b>.
          </>
        )}
      </Result>
    </>
  )
}
function Squares() {
  const [v, set] = useState(2)
  return (
    <>
      <div className="nfAreas">
        {[-2, v].map((d, i) => (
          <div key={i}>
            <div>
              {Array.from({ length: d * d }, (_, j) => (
                <i
                  key={j}
                  style={{ gridColumn: (j % Math.abs(d)) + 1, gridRow: Math.floor(j / Math.abs(d)) + 1 }}
                />
              ))}
            </div>
            <b>
              {signed(d)}² = {d * d}
            </b>
          </div>
        ))}
      </div>
      <Range name="Second error" min={-4} max={4} value={v} set={set} />
      <Result>
        The errors average to <b>{(-2 + v) / 2}</b>. Each small square counts as one. The squares average
        to{' '}
        <b>
          (4 + {v * v}) ÷ 2 = {(4 + v * v) / 2}
        </b>
        .
      </Result>
    </>
  )
}
function PythonSteps() {
  const [line, set] = useState(0)
  const [choice, pick] = useState(0)
  const guesses = [3, 5, 9]
  const guess = guesses[choice]
  const error = guess - 5
  const lines = ['prediction = ' + guess, 'target = 5', 'error = prediction - target', 'print(error)']
  return (
    <>
      <Choices
        name="Choose a prediction"
        labels={guesses.map((g) => 'Guess ' + g)}
        index={choice}
        select={pick}
      />
      <div className="nfLines">
        {lines.map((s, n) => (
          <button key={s} aria-pressed={n === line} onClick={() => set(n)}>
            <span>{n + 1}</span>
            <code>{s}</code>
          </button>
        ))}
      </div>
      <Result>
        {
          [
            'Python stores ' + guess + ' under the name prediction. Nothing has printed yet.',
            'Now target holds 5. The value of prediction is still ' + guess + '.',
            'Python looks up both numbers. It stores ' + guess + ' − 5, or ' + error + ', in error.',
            'The screen shows ' +
              error +
              '. ' +
              (error === 0
                ? 'The guess is exactly right.'
                : 'The guess was ' +
                  Math.abs(error) +
                  (error > 0 ? ' above' : ' below') +
                  ' the target.'),
          ][line]
        }
      </Result>
    </>
  )
}
function FunctionCall() {
  const [k, set] = useState(0)
  const [x, t] = [
    [3, 5],
    [6, 3],
    [5, 5],
  ][k]
  return (
    <>
      <Choices name="Choose a call" labels={['3, 5', '6, 3', '5, 5']} index={k} select={set} />
      <Flow
        items={[
          ['Guess, target', x + ', ' + t],
          ['Subtract', x + ' − ' + t + ' = ' + (x - t)],
          ['Square', signed(x - t) + '²'],
        ]}
      />
      <Result>
        <code>
          squared_error({x}, {t})
        </code>{' '}
        returns <b>{(x - t) ** 2}</b>. That’s the value the outer <code>print</code> displays.
      </Result>
    </>
  )
}
function ArrayColumns() {
  const [j, set] = useState(0)
  const rows = switches.slice(1)
  return (
    <>
      <div className="nfColumns">
        <div>
          <span>X</span>
          {[0, 1].map((k) => (
            <button key={k} aria-pressed={j === k} onClick={() => set(k)}>
              {k ? 'B' : 'A'} · Column {k}
            </button>
          ))}
        </div>
        {rows.map((x, i) => (
          <div key={i}>
            <span>Row {i}</span>
            {x.map((n, k) => (
              <b key={k} data-on={j === k}>
                {n}
              </b>
            ))}
          </div>
        ))}
      </div>
      <Result>
        <code>X[:, {j}]</code> takes every row in the {j ? 'second' : 'first'} column. Read down to get{' '}
        <b>{vec(rows.map((x) => x[j]))}</b>.
      </Result>
    </>
  )
}
function DotProduct() {
  const [x, set] = useState([1, 0])
  const dot = x[0] * 1.5 - x[1] * 0.5
  return (
    <>
      <div className="nfDot">
        {x.map((v, i) => (
          <div key={i}>
            <button aria-pressed={!!v} onClick={() => set(x.map((t, j) => (i === j ? 1 - t : t)))}>
              Switch {i ? 'B' : 'A'} · {v}
            </button>
            <span>× {i ? '(−0.5)' : '1.5'}</span>
            <b>= {v * (i ? -0.5 : 1.5)}</b>
          </div>
        ))}
      </div>
      <Result>
        <code>x * w</code> gives <b>{vec([x[0] * 1.5, x[1] * -0.5])}</b>. Adding those products with{' '}
        <code>x @ w</code> gives <b>{dot}</b>. Add the bias once to get{' '}
        <b>
          {dot} − 0.5 = {dot - 0.5}
        </b>
        .
      </Result>
    </>
  )
}
function Matrix() {
  const [row, pick] = useState(2)
  const [col, select] = useState(0)
  const { x, z } = initial.rows[row]
  return (
    <>
      <div className="nfMatrices">
        <div>
          <span>X · pick a row</span>
          {switches.map((pair, i) => (
            <button
              key={i}
              aria-label={'Row ' + i + ', switches ' + pair.join(', ')}
              aria-pressed={row === i}
              onClick={() => pick(i)}
            >
              {pair.map((a, n) => (
                <b key={n}>{a}</b>
              ))}
            </button>
          ))}
        </div>
        <strong>@</strong>
        <div>
          <span>W · pick a column</span>
          <div>
            {[0, 1].map((i) => (
              <button
                key={i}
                aria-label={'Column ' + i + ', weights ' + initialWeights.map((r) => r[i]).join(', ')}
                aria-pressed={col === i}
                onClick={() => select(i)}
              >
                {initialWeights.map((r, k) => (
                  <b key={k}>{r[i]}</b>
                ))}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Result>
        Row {row} of X and column {col} of W give one entry of Z after adding the bias.
        <br />
        <b>
          Z[{row}, {col}] = {x[0]} × {signed(initialWeights[0][col])} + {x[1]} ×{' '}
          {signed(initialWeights[1][col])} − 0.5 = {z[col]}
        </b>
      </Result>
    </>
  )
}
function Gate() {
  const [v, set] = useState(-1)
  return (
    <>
      <svg viewBox="0 0 340 152" aria-hidden>
        <path d="M15 104H325M170 7V113" />
        <path className="nfLine" d="M24 104H170L316 14" />
        {v > 0 && <path className="nfGuide" d={'M' + (170 + v * 73) + ' 104v' + -45 * v + 'H170'} />}
        <circle cx={170 + v * 73} cy={104 - 45 * Math.max(0, v)} r="6" />
        {[-2, -1, 0, 1, 2].map((n) => (
          <text key={n} x={170 + 73 * n} y="126">
            {n}
          </text>
        ))}
        {[1, 2].map((n) => (
          <text key={n} x="156" y={108 - 45 * n}>
            {n}
          </text>
        ))}
        <text x="78" y="18">
          Signal height
        </text>
        <text x="170" y="147">
          Input total
        </text>
      </svg>
      <Range name="Input total" min={-2} max={2} step={0.5} value={v} set={set} />
      <Result>
        <b>
          ReLU({v}) = {Math.max(0, v)}
        </b>
        .{' '}
        {v < 0
          ? 'The negative input is clipped to zero.'
          : v === 0
            ? 'This is the corner where the rule changes.'
            : 'Positive inputs pass through unchanged.'}
      </Result>
    </>
  )
}
function RowTrace({ hidden = false }: { hidden?: boolean }) {
  const [k, set] = useState(2)
  const { x, z, h, score, g, d, target } = initial.rows[k]
  return (
    <>
      <Choices name="Switch pair" labels={switches.map(vec)} index={k} select={set} />
      {hidden ? (
        <>
          <Flow
            items={[
              ['D @ V.T', vec([d / 2, d / 2])],
              ['Z > 0', z.map((v) => (v > 0 ? 'True' : 'False')).join(', ')],
              ['Slopes G', vec(g)],
            ]}
          />
          <Result>
            The score slope is{' '}
            <b>
              D = ({score} − {target}) ÷ 4 = {d}
            </b>
            . Both weights carry half. Only positive totals in <b>Z = {vec(z)}</b> let that slope
            through.
            <br />
            For the weight from A to the first neuron, this row adds{' '}
            <b>
              {x[0]} × {signed(g[0])} = {x[0] * g[0]}
            </b>{' '}
            to <code>dW[0, 0]</code>.
          </Result>
        </>
      ) : (
        <>
          <Flow
            items={[
              ['Totals Z', vec(z)],
              ['Signals H', vec(h)],
              ['Score S', score],
            ]}
          />
          <Result>
            Both signals have weight 0.5. The score is{' '}
            <b>
              {h[0]} × 0.5 + {h[1]} × 0.5 + 0 = {score}
            </b>
            . Target Y is {target}.{' '}
            {score === target
              ? 'This score is correct.'
              : score < target
                ? 'The score needs to rise.'
                : 'The score needs to fall.'}
          </Result>
        </>
      )}
    </>
  )
}
function Loss() {
  const [k, set] = useState(2)
  const { score, target, loss } = initial.rows[k]
  return (
    <>
      <div className="nfRows">
        <div>
          <span>Pair</span>
          <span>Score</span>
          <span>Target</span>
          <span>Row loss</span>
        </div>
        {initial.rows.map((r, i) => (
          <button key={i} aria-pressed={k === i} onClick={() => set(i)}>
            <span>{vec(r.x)}</span>
            <span>{r.score}</span>
            <span>{r.target}</span>
            <span>{r.loss}</span>
          </button>
        ))}
      </div>
      <Result>
        For {vec(initial.rows[k].x)} the error is <b>{score - target}</b>. This row costs{' '}
        <b>
          ({score} − {target})² ÷ 2 = {loss}
        </b>
        . The four losses add to 0.375. Divide by 4 for the mean, <b>{initial.loss}</b>.
      </Result>
    </>
  )
}

function Slope({ update }: { update: boolean }) {
  const [w, set] = useState(1)
  const [idx, choose] = useState(0)
  const rate = [0.25, 1, 2.5][idx]
  const weight = update ? 1 : w
  const loss = (n: number) => (n - 3) ** 2 / 2
  const next = weight - (weight - 3) * rate
  const x = (n: number) => 40 + n * 45
  const y = (n: number) => 130 - loss(n) * 24
  const h = 0.1
  return (
    <>
      <svg viewBox="0 0 340 165" aria-hidden>
        <path d="M40 12V130H320" />
        <text x="19" y="13">
          Loss
        </text>
        <text x="175" y="162">
          Weight
        </text>
        {[0, 1, 2, 3, 4, 5, 6].map((t) => (
          <text key={t} x={x(t)} y="145">
            {t}
          </text>
        ))}
        {[0, 2, 4].map((t) => (
          <text key={t} x="24" y={134 - 24 * t}>
            {t}
          </text>
        ))}
        <path d="M40 22Q175 238 310 22" className="nfCurve" />
        {update ? (
          <>
            <text x={x(weight) - 23} y={y(weight) + 12}>
              Start
            </text>
            <path
              className="nfGuide"
              d={'M' + x(weight) + ' ' + y(weight) + 'L' + x(next) + ' ' + y(next)}
            />
            <circle cx={x(next)} cy={y(next)} r={6} />
            <text x={x(next) + (next === 6 ? -29 : 20)} y={y(next) - 12}>
              Next
            </text>
          </>
        ) : (
          <>
            <path
              className="nfLine"
              d={
                'M' +
                x(Math.max(0, w - 0.65)) +
                ' ' +
                (y(w) + 24 * Math.min(w, 0.65) * (w - 3)) +
                'L' +
                x(Math.min(6, w + 0.65)) +
                ' ' +
                (y(w) - 24 * Math.min(6 - w, 0.65) * (w - 3))
              }
            />
            {[w - h, w + h].map((t) => (
              <circle key={t} cx={x(t)} cy={y(t)} r="3.5" />
            ))}
          </>
        )}
        <circle className="nfPoint" cx={x(weight)} cy={y(weight)} r={update ? 5 : 2} />
      </svg>
      {update ? (
        <>
          <Choices
            name="Learning rate"
            labels={['Rate 0.25', 'Rate 1', 'Rate 2.5']}
            index={idx}
            select={choose}
          />
          <Result>
            From 1, move to{' '}
            <b>
              1 − {rate} × (−2) = {next}
            </b>
            . Loss {rate > 2 ? 'rises' : 'falls'} from 2 to <b>{loss(next)}</b>.{' '}
            {rate > 2
              ? 'This step went too far.'
              : next === 3
                ? 'You landed on the target.'
                : 'You moved closer to 3.'}
          </Result>
        </>
      ) : (
        <>
          <Range name="Weight" value={w} set={set} min={0.5} max={5.5} step={0.5} />
          <Result>
            Left dot at {rounded(w - h)}, right dot at {rounded(w + h)}. Take the right loss minus the
            left loss, then divide by the gap. The slope is{' '}
            <b>
              ({rounded(loss(w + h))} − {rounded(loss(w - h))}) ÷ 0.2 = {w - 3}
            </b>
            .{' '}
            {w < 3
              ? 'Move right to lower loss.'
              : w > 3
                ? 'Move left to lower loss.'
                : 'The slope is zero at the bottom.'}
          </Result>
        </>
      )}
    </>
  )
}
function Chain() {
  const [x, set] = useState(2)
  const error = 2 * x - 1
  return (
    <>
      <Range name="Input x" min={-2} max={3} value={x} set={set} />
      <Flow
        items={[
          ['Score', x + ' × 2 = ' + x * 2],
          ['Error', x * 2 + ' − 1 = ' + error],
          ['Slope dw', error * x],
        ]}
      />
      <Result>
        With weight 2, bias 0 and target 1, the weight slope is{' '}
        <b>
          {error} × {signed(x)} = {error * x}
        </b>
        . The bias slope is{' '}
        <b>
          {error} × 1 = {error}
        </b>
        .{' '}
        {x === 0
          ? 'Zero input blocks the effect of the weight. The bias still matters.'
          : 'Try input zero. Which slope disappears?'}
      </Result>
    </>
  )
}
function OutputGradient() {
  const [index, select] = useState(0)
  return (
    <>
      <Choices
        name="Parameter"
        labels={['Weight 1', 'Weight 2', 'Bias']}
        index={index}
        select={select}
      />
      <div className="nfRows">
        <div>
          <span>Pair</span>
          <span>{['H[:, 0]', 'H[:, 1]', 'Constant'][index]}</span>
          <span>D</span>
          <span>Product</span>
        </div>
        {initial.rows.map((r, i) => (
          <div key={i}>
            <span>{vec(r.x)}</span>
            <span>{r.h[index] ?? 1}</span>
            <span>{r.d}</span>
            <b>{(r.h[index] ?? 1) * r.d}</b>
          </div>
        ))}
      </div>
      <Result>
        Add down the last column to get{' '}
        <b>
          {['dV[0, 0]', 'dV[1, 0]', 'dc[0]'][index]} = {initial.dV[index] ?? initial.dc}
        </b>
        .{' '}
        {index === 2
          ? 'The bias adds directly to every score, so its multiplier is 1.'
          : 'This is row ' + index + ' of H.T multiplied by D. We already divided by four in D.'}
      </Result>
    </>
  )
}
function Probe() {
  const [index, choose] = useState(0)
  const h = [0.01, 0.001, 0.00001][index]
  const left = traceNetwork(false, 0.5 - h, 0)[0].loss
  const right = traceNetwork(false, 0.5 + h, 0)[0].loss
  return (
    <>
      <Choices
        name="Distance per side"
        labels={['0.01', '0.001', '0.00001']}
        index={index}
        select={choose}
      />
      <div className="nfProbes">
        {[left, right].map((cost, i) => (
          <div key={i}>
            <span>
              {i ? 'Right' : 'Left'} · {rounded(0.5 + (i ? 1 : -1) * h, 5)}
            </span>
            <b>{rounded(cost, 12)}</b>
            <small>mean loss</small>
          </div>
        ))}
      </div>
      <Result>
        Move the weight 0.5 by {h} each way. Right loss minus left loss is{' '}
        <b>{rounded(right - left, 10)}</b>. Divide by the full gap <b>{rounded(2 * h, 6)}</b> to get{' '}
        <b>{rounded((right - left) / (2 * h), 7)}</b>. Backpropagation gives <b>{initial.dV[0]}</b> too.
      </Result>
    </>
  )
}
function Train() {
  const [step, set] = useState(0)
  const { loss, rows } = training[step]
  const correct = rows.filter((r) => Number(r.score >= 0.5) === r.target).length
  return (
    <>
      <Range name="Updates" min={0} max={50} value={step} set={set} />
      <div className="nfBars">
        <div>
          <span>Pair</span>
          <span>Score</span>
          <span>Target</span>
        </div>
        {rows.map((r, i) => (
          <div key={i}>
            <span>{vec(r.x)}</span>
            <div>
              <div>
                <i style={{ width: Math.max(0, Math.min(100, r.score * 100)) + '%' }} />
              </div>
              <b>{r.score.toFixed(4)}</b>
            </div>
            <span>
              {r.target}
              {Number(r.score >= 0.5) === r.target && <Check size={14} aria-label="Correct" />}
            </span>
          </div>
        ))}
      </div>
      <Result>
        The center mark is 0.5. A score that reaches it means “on”. <b>{correct} of 4</b> decisions are
        correct. Mean loss is <b>{rounded(loss, 8)}</b>.{' '}
        {correct === 4
          ? 'Even with every class right, the scores can still get closer to their targets.'
          : 'Watch the last score as you move from update 3 to 4.'}
      </Result>
    </>
  )
}
const matchHistory = traceNetwork(true)
function Project() {
  const [row, set] = useState(2)
  const [step, choose] = useState(0)
  const { target, score } = matchHistory[step].rows[row]
  const match = target === 1
  return (
    <>
      <Choices name="Switch pair" labels={switches.map(vec)} index={row} select={set} />
      <div className="nfProbes">
        {['Previous rule · XOR', 'New target · XNOR'].map((label, i) => (
          <div key={label}>
            <span>{label}</span>
            <Lightbulb size={32} data-on={i ? match : !match} />
            <b>{(i ? match : !match) ? 'On · 1' : 'Off · 0'}</b>
          </div>
        ))}
      </div>
      <Range name="XNOR updates" min={0} max={50} value={step} set={choose} />
      <Result>
        The pair {vec(switches[row])}{' '}
        {match ? 'matches, so the new target is 1.' : 'differs, so the new target is 0.'} After {step}{' '}
        {step === 1 ? 'update' : 'updates'}, the example network scores <b>{score.toFixed(4)}</b>. At the
        0.5 cutoff it predicts <b>{Number(score >= 0.5)}</b>.{' '}
        {Number(score >= 0.5) === target
          ? 'That matches the new target.'
          : 'That still misses the new target.'}
      </Result>
    </>
  )
}
const figures: [string, () => ReactNode][] = [
  ['Move along the number line', Numbers],
  ['Change the size of a mistake', Squares],
  ['Select a line to see what it does', PythonSteps],
  ['Try a different pair of inputs', FunctionCall],
  ['Select a column to read it', ArrayColumns],
  ['Flip a switch to change the total', DotProduct],
  ['Build one cell of the result', Matrix],
  ['Slide through zero', Gate],
  ['Follow one pair of switches', () => <RowTrace />],
  ['Select a row to unpack its loss', Loss],
  ['Move the two measuring points', () => <Slope update={false} />],
  ['Try a different step size', () => <Slope update />],
  ['When does a weight stop mattering?', Chain],
  ['Find the slope for one weight or bias', OutputGradient],
  ['Follow the slope backward', () => <RowTrace hidden />],
  ['Change the distance on each side', Probe],
  ['Move through 50 training steps', Train],
  ['Compare the two rules and train on the new one', Project],
]
export function NumpyFigure({ index }: { index: number }) {
  const [title, Visual] = figures[index]
  return (
    <figure className="npFigure nfFoundation" aria-label={title}>
      <h3>{title}</h3>
      <Visual />
    </figure>
  )
}
