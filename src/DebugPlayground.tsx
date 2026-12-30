import { useRef, useState, type CSSProperties } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import { changes, runDebug, stepCount, type Change } from './debugEngine'
import './debugPlayground.css'

const options = Object.keys(changes) as Change[]
const cases: Change[] = ['rate', 'bias', 'units', 'shape']
const evidence: Record<Change, { symptom: string; hint: string; explanation: string; next: string }> = {
  rate: {
    symptom: 'Both losses rise. Earlier predictions were closer to the target.',
    hint: 'Compare the weight gradient at steps 1, 2 and 3. Does the direction stay the same? Is the magnitude shrinking?',
    explanation:
      'The weight jumped across the minimum on every update. A quarter-size step lets those jumps shrink. Check the gradient at consecutive steps to see the difference.',
    next: 'On a larger model, test nearby learning rates and verify that later batches stay stable.',
  },
  bias: {
    symptom: 'Training is flat. The sensor gives exactly the same answer on every row.',
    hint: 'Inspect the initial bias and weight. At step zero, how many inputs produce a positive value before the ReLU?',
    explanation:
      'With weight zero and bias −1 every input lands on the flat side of ReLU. Raising the initial bias to 1 gives the neuron a slope and both parameters can learn.',
    next: 'Check how often each unit activates on fresh batches before changing a whole network.',
  },
  units: {
    symptom: 'Training looks excellent. Predictions on a second sensor are far off.',
    hint: 'Compare the raw readings and units in the two sets. How large is the number that actually reaches the model?',
    explanation:
      'The second sensor reports millimetres. Converting its input to centimetres restores the scale used in training. The learned weights stay identical.',
    next: 'Test both input pipelines with a known length before trusting a new device.',
  },
  shape: {
    symptom: 'Both losses improve at first. Errors persist near the ends of the dial.',
    hint: 'Compare targets at opposite readings, then compare small and large distances from zero. Can one straight line follow that shape?',
    explanation:
      'Opposite readings need equal outputs, so the slopes they request cancel. Adding the absolute reading gives the neuron a feature that grows in both directions.',
    next: 'Test intermediate positions on a third sensor before relying on symmetry in the field.',
  },
}

type Run = ReturnType<typeof runDebug>
type Attempt = { hypothesis: Change; change: Change; run: Run }
const fmt = (n: number) => (Math.abs(n) < 0.00005 ? '0.0000' : n.toFixed(4))

function LossPlot({ run, step, max }: { run: Run; step: number; max: number }) {
  const x = (i: number) => 62 + (286 * i) / stepCount
  const y = (v: number) => 143 - (v * 126) / max
  return (
    <svg
      className="debugPlot"
      viewBox="0 0 362 170"
      role="img"
      aria-label="Loss by training step. Move the step slider to read the values for that step."
    >
      {[max, max / 2, 0].map((v) => (
        <g key={v}>
          <text x="54" y={y(v) + 5} textAnchor="end">
            {v.toFixed(2)}
          </text>
          <line x1={x(0)} x2={x(stepCount)} y1={y(v)} y2={y(v)} stroke="var(--border)" />
        </g>
      ))}
      {[0, 6, 12, 18, stepCount].map((i) => (
        <text key={i} x={x(i)} y={165} textAnchor="middle">
          {i}
        </text>
      ))}
      <line x1={x(step)} x2={x(step)} y1={10} y2={150} stroke="var(--muted)" strokeDasharray="2 3" />
      {(['training', 'validation'] as const).map((split) => (
        <g key={split} color={split === 'training' ? 'var(--deep)' : 'var(--debugTeal)'}>
          <polyline
            points={run.history.map((p, i) => x(i) + ',' + y(p[split].loss)).join(' ')}
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeDasharray={split === 'validation' ? '6 5' : undefined}
          />
          <circle cx={x(step)} cy={y(run.history[step][split].loss)} r="4" fill="currentColor" />
        </g>
      ))}
    </svg>
  )
}

function Diagnosis({ original, attempt, fault }: { original: Run; attempt: Attempt; fault: Change }) {
  const { change, hypothesis, run } = attempt
  const lesson = evidence[fault]
  const matched = hypothesis === change
  const fixed = run.final.validation.loss < original.final.validation.loss / 10
  return (
    <>
      <strong>{fixed ? 'Validation loss fell sharply' : 'The failure remains'}</strong>
      <p>
        Final validation loss went from {fmt(original.final.validation.loss)} to{' '}
        {fmt(run.final.validation.loss)}.{' '}
        {matched ? '' : 'A closer test of your hypothesis would be “' + changes[hypothesis][1] + '”.'}
      </p>
      {fixed ? (
        <p>
          {lesson.explanation} {lesson.next}
        </p>
      ) : (
        <p>
          {change === 'units' && 'Both sets already use centimetres. No inputs changed. '}
          {change === 'rate' && 'Smaller steps alone left the main error in place. '}
          {change === 'bias' && 'The initial prediction changed, but the final gap remains. '}
          {change === 'shape' && 'The extra feature had almost no effect on predictions. '}
          {lesson.hint}
        </p>
      )}
    </>
  )
}

function Experiment({ fault }: { fault: Change }) {
  const [original] = useState(() => runDebug(fault))
  const [attempt, setAttempt] = useState<Attempt>()
  const [hypothesis, setHypothesis] = useState<Change | ''>('')
  const [change, setChange] = useState<Change | ''>('')
  const [after, setAfter] = useState(false)
  const [validation, setValidation] = useState(true)
  const [step, setStep] = useState(stepCount)
  const panel = useRef<HTMLDivElement>(null)
  const run = after && attempt ? attempt.run : original
  const max = Math.max(
    ...[...original.history, ...(attempt?.run.history ?? [])].flatMap((p) => [
      p.training.loss,
      p.validation.loss,
    ]),
  )
  const { weights, training, validation: heldOut } = run.history[step]
  const rows = validation ? heldOut.predictions : training.predictions
  const select = (column: 0 | 1, value: Change | '', update: (id: Change | '') => void) => (
    <label>
      {column === 0 ? 'Your hypothesis' : 'Change one thing'}
      <select
        className={column === 0 ? 'debugHypothesis' : 'debugChange'}
        value={value}
        onChange={(e) => update(e.target.value as Change | '')}
      >
        <option value="">{column === 0 ? 'Choose a cause' : 'Choose a test'}</option>
        {options.map((key) => (
          <option value={key} key={key}>
            {changes[key][column]}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <>
      <p className="debugSymptom" aria-live="polite">
        {evidence[fault].symptom}
      </p>
      <div
        className="debugInspection"
        ref={panel}
        tabIndex={-1}
        role="region"
        aria-label="Training measurements"
      >
        <div className="debugBar">
          <div className="debugSwitch" role="group" aria-label="Inspect run">
            <button aria-pressed={!after} onClick={() => setAfter(false)}>
              Original
            </button>
            <button aria-pressed={after} disabled={!attempt} onClick={() => setAfter(true)}>
              Test
            </button>
          </div>
          <span>
            Rate {run.rate} · Initial bias {run.initialBias}
          </span>
        </div>
        <div className="debugGrid">
          <div>
            <div className="debugLegend">
              <span>
                Training <b>{fmt(training.loss)}</b>
              </span>
              <span>
                Validation <b>{fmt(heldOut.loss)}</b>
              </span>
            </div>
            <LossPlot run={run} step={step} max={max} />
            <label className="debugSlider">
              Step {step} of {stepCount}
              <input
                type="range"
                min={0}
                max={stepCount}
                value={step}
                onChange={(e) => setStep(Number(e.target.value))}
                style={{ '--pos': (step / stepCount) * 100 + '%' } as CSSProperties}
              />
            </label>
            <table aria-label="Parameters and training gradients">
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Value</th>
                  <th>Gradient</th>
                </tr>
              </thead>
              <tbody>
                {['Weight', 'Bias', 'Distance'].map((name, i) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{weights[i] === undefined ? '—' : fmt(weights[i])}</td>
                    <td>{training.gradient[i] === undefined ? '—' : fmt(training.gradient[i])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <div className="debugSwitch" role="group" aria-label="Inspect sensor data">
              <button aria-pressed={!validation} onClick={() => setValidation(false)}>
                Training
              </button>
              <button aria-pressed={validation} onClick={() => setValidation(true)}>
                Validation
              </button>
            </div>
            <table aria-label={(validation ? 'Validation' : 'Training') + ' data and predictions'}>
              <thead>
                <tr>
                  <th>Raw</th>
                  <th>Input</th>
                  <th>Target</th>
                  <th>Guess</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.raw}>
                    <th scope="row">
                      {Number(row.raw.toFixed(1))} {row.unit}
                    </th>
                    <td>{row.x.toFixed(1)}</td>
                    <td>{row.target.toFixed(2)}</td>
                    <td>{row.guess.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Input is the number the neuron sees. Distance adds its absolute value as a second feature.
            </p>
          </div>
        </div>
      </div>
      <p className="debugNote">
        Each step subtracts the rate times the training gradient. Loss is half the mean squared error.
        Values below 0.00005 in magnitude round to zero.
      </p>
      <div className="debugForm">
        {select(0, hypothesis, setHypothesis)}
        {select(1, change, setChange)}
      </div>
      <div className="debugActions">
        <button
          className="debugRun"
          disabled={!change || !hypothesis}
          onClick={() => {
            if (!change || !hypothesis) return
            setAttempt({ hypothesis, change, run: runDebug(fault, change) })
            setStep(stepCount)
            setAfter(true)
          }}
        >
          <Play aria-hidden="true" />
          Run test
        </button>
        <button
          className="debugReset"
          onClick={() => {
            setAttempt(undefined)
            setStep(stepCount)
            setAfter(false)
            setValidation(true)
            setHypothesis('')
            setChange('')
          }}
        >
          <RotateCcw aria-hidden="true" />
          Reset
        </button>
      </div>
      <div className="debugResult" role="status" aria-live="polite" aria-atomic="true">
        {attempt ? (
          <>
            <small>Last test · {changes[attempt.change][1]}</small>
            <Diagnosis original={original} attempt={attempt} fault={fault} />
          </>
        ) : (
          <>
            <small>Before the test</small>
            <strong>What do you expect to change?</strong>
            <p>
              Predict how each loss curve should respond. Every test starts from the original setup so
              changes never stack.
            </p>
            <p>
              A positive gradient pushes a weight down on the next step. A negative gradient pushes it
              up. Move the slider one step at a time to see whether the changes help.
            </p>
          </>
        )}
        <button
          onClick={() => {
            setAfter(Boolean(attempt))
            panel.current?.focus({ preventScroll: true })
            panel.current?.scrollIntoView({ block: 'start' })
          }}
        >
          Inspect {attempt ? 'test' : 'original'} curves ↑
        </button>
      </div>
    </>
  )
}

export default function DebugPlayground() {
  const [active, setActive] = useState(0)
  return (
    <section className="debugPlayground" aria-label="Sensor training experiments">
      <p>
        Calibrate a dial from its signed position. One neuron multiplies the reading by a weight, adds a
        bias and uses ReLU to keep the output at or above zero.
      </p>
      <p className="debugNote">
        These four simulated faults use synthetic data. Your browser trains on eight readings for 24
        steps and checks eight more. Real failures can have several causes.
      </p>
      <div className="debugCases" role="group" aria-label="Training case">
        {cases.map((key, i) => (
          <button key={key} aria-pressed={i === active} onClick={() => setActive(i)}>
            Case {i + 1}
          </button>
        ))}
      </div>
      <Experiment key={active} fault={cases[active]} />
    </section>
  )
}
