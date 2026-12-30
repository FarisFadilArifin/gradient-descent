import { useLabState } from './Lab'
import { useState } from 'react'
import { Apple, Mail, ScanLine } from 'lucide-react'
import { Lab, Choice, Slider, Formula, Stats, num, percent, usePlay, Dialog } from './Lab'
import { Network, stages } from './Network'
import { examples, forward } from './model'
import { backprop, convolution, filters, patch, patterns } from './math'

export function Neural({ train = false }: { train?: boolean }) {
  const [exampleId, setExample] = useLabState('exampleId', 0)
  const [model, setModel] = useLabState('model', examples[0])
  const [input, setInput] = useLabState('input', model.initial)
  const [cursor, setStep] = useLabState('cursor', 0)
  const [inspectionLayer, setInspectionLayer] = useState(0)
  const [losses, record] = useLabState<number[]>('losses', [])
  const [index, pick] = useState(0)
  const [inspect, show] = useState(false)
  const phase = cursor < 3 ? 0 : cursor === 3 ? 1 : cursor < 7 ? 2 : 3
  const stage = train ? [0, 1, 2, 3, 3, 2, 1, 3][cursor] : cursor
  const step = inspect ? inspectionLayer : stage
  const [rate, setRate] = useLabState('rate', 0.25)
  const [label, target] = useLabState('label', 1)
  const [epoch, count] = useLabState('epoch', 0)
  const { values, scores } = forward(model, input)
  const bp = backprop(model, input, label, rate)
  const winner = values[3][0] >= 0.5 ? 0 : 1
  const player = usePlay(
    () => {
      if (!train) setStep((s) => Math.min(3, s + 1))
      else if (cursor < 7) setStep(cursor + 1)
      else {
        record((previous) => [...previous, bp.loss])
        setModel(bp.next)
        count(epoch + 1)
        setStep(0)
      }
      pick(0)
    },
    train ? epoch >= 50 : stage === 3,
    train ? (epoch < 2 ? 950 : 230) : 2300,
    inspect,
  )
  function reset(i = exampleId) {
    setExample(i)
    setModel(examples[i])
    setInput(examples[i].initial)
    count(0)
    setRate(0.25)
    target(i ? 0 : 1)
    setStep(0)
    record([])
    pick(0)
  }
  const l = step - 1
  const weight = model.layers[l]?.weights[index][0]
  const calc =
    step === 0 ? (
      <>
        <p>
          {model.features[index]} is scaled to {num(input[index], 2)}. Its value feeds every connected
          neuron in hidden layer one.
        </p>
        <p>The first hidden neuron combines all three inputs.</p>
        <Formula>
          {input
            .map((v, k) => num(v, 2) + ' × (' + num(model.layers[0].weights[0][k], 2) + ')')
            .join(' + ')}{' '}
          + ({num(model.layers[0].bias[0], 2)}) ≈ {num(scores[0][0], 3)}
          <br />
          σ({num(scores[0][0], 3)}) ≈ {num(values[1][0], 3)}
        </Formula>
        <p>Select another node to see its calculation.</p>
      </>
    ) : (
      <>
        <p>
          {stages[step]} · {step === 3 ? model.classes[index] : 'Neuron ' + (index + 1)}
        </p>
        <Formula>
          {model.layers[l].weights[index].map((w, k) => (
            <div className="between" key={k}>
              <span>
                {num(values[l][k], 3)} × {w < 0 ? '(' + num(w, 3) + ')' : num(w, 3)}
              </span>
              <b>{num(values[l][k] * w, 3)}</b>
            </div>
          ))}
          <div className="between">
            Bias <b>{num(model.layers[l].bias[index], 3)}</b>
          </div>
          <div className="between">
            Score <b>{num(scores[l][index], 3)}</b>
          </div>
        </Formula>
        <p>
          {step === 3
            ? 'Softmax divides each exponentiated score by the sum of both.'
            : 'Apply the sigmoid σ(z) = 1 / (1 + exp(−z)).'}{' '}
          The result is {num(values[step][index], 4)}.
        </p>
        {train && (
          <>
            <p>
              The loss derivative for this score is {num(bp.errors[l][index], 4)}. Multiply it by the
              first incoming activation to get the gradient of the first weight.
            </p>
            <Formula>
              ∂L/∂w = {num(bp.errors[l][index], 4)} × {num(values[l][0], 3)}
              <br />w = {num(weight, 4)} → {num(bp.next.layers[l].weights[index][0], 4)}
            </Formula>
          </>
        )}
      </>
    )
  return (
    <Lab
      icon={exampleId ? Mail : Apple}
      title={model.title}
      heading={train ? 'Training controls' : 'Input features'}
      reset={() => reset()}
      player={player}
      replay={() => {
        setStep(0)
        pick(0)
        if (train) {
          setModel(examples[exampleId])
          count(0)
          record([])
        }
      }}
      controls={
        <>
          <Choice label="Example" options={['Fruit', 'Email']} value={exampleId} change={reset} />
          {train ? (
            <>
              <Choice
                label="True label"
                options={model.classes}
                value={label}
                change={(i) => {
                  reset()
                  target(i)
                }}
              />
              <Slider
                label="Learning rate"
                min={0.05}
                max={1}
                step={0.05}
                value={rate}
                onChange={setRate}
              />
              <p>
                After two slow rounds, training speeds up. Select any neuron to inspect its calculation.
              </p>
            </>
          ) : (
            input.map((x, i) => (
              <Slider
                key={i}
                label={model.features[i]}
                value={x}
                min={0}
                max={1}
                step={0.01}
                display={num(x, 2)}
                onChange={(n) => setInput(input.map((v, j) => (i === j ? n : v)))}
              />
            ))
          )}
        </>
      }
      stats={
        <Stats
          items={
            train
              ? [
                  ['Updates', epoch + ' / 50'],
                  ['Loss', num(bp.loss, 3)],
                  ['After next update', num(bp.nextLoss, 3)],
                ]
              : [
                  ['Active stage', step + 1 + ' / 4'],
                  ['Prediction', model.classes[winner]],
                  ['Probability', percent(values[3][winner])],
                ]
          }
        />
      }
      challenge={
        train
          ? 'Keep the initial target and train until cross-entropy falls below 0.3. Select a neuron to inspect its gradient.'
          : model.challenge
      }
      success={
        train
          ? bp.loss < 0.3 && epoch > 0 && label === (exampleId ? 0 : 1)
          : winner !== (exampleId ? 1 : 0)
      }
      math={calc}
      detail={
        <>
          <h3>{train ? 'Learning from one correction' : 'Reading the network'}</h3>
          <p>
            {train
              ? 'Read left to right to predict, then right to left to calculate gradients. Each update uses the same labeled example. The label is ' +
                model.classes[label] +
                '. Loss = −ln(' +
                num(values[3][label], 4) +
                ') = ' +
                num(bp.loss, 4) +
                '.'
              : 'Select a circle for its calculation. Line width represents absolute weight. Input changes run the whole model immediately. Playback highlights one layer at a time.'}
          </p>
          <p>
            These parameters start from hand-picked values for demonstration. The probabilities have no
            measured real-world accuracy.
          </p>
        </>
      }
    >
      {train && (
        <div className="phase-strip training-phases">
          {['Forward', 'Loss', 'Backward', 'Update'].map((name, i) => (
            <button
              key={name}
              aria-pressed={i === phase}
              onClick={() => {
                player.waitForInput()
                setStep([0, 3, 4, 7][i])
                pick(0)
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <Network
        example={model}
        values={values}
        step={step}
        playing={player.playing && (!train || phase === 0 || phase === 2)}
        errors={train && phase === 2 ? bp.errors : undefined}
        speed={player.speed * (train ? (epoch < 2 ? 2 : 8) : 1)}
        select={(i, j) => {
          player.waitForInput()
          if (!train) setStep(i)
          setInspectionLayer(i)
          pick(j)
          show(true)
        }}
      />
      <div className="caption">
        {train
          ? [
              stages[stage] + ' → ' + stages[stage + 1],
              'Target ' +
                model.classes[label] +
                ' · −ln(' +
                num(values[3][label], 4) +
                ') = ' +
                num(bp.loss, 4),
              stages[stage] + ' · First score gradient ' + num(bp.errors[Math.max(0, stage - 1)][0], 4),
              'Apply all gradients · η = ' + rate + ' · Preview loss ' + num(bp.nextLoss, 4),
            ][phase]
          : stages[step] + ' · Select any node to inspect it'}
      </div>
      {train && (
        <div className="training-log">
          <div className="weight-preview">
            {model.layers.map((layer, i) => (
              <span key={i}>
                Layer {i + 1} · w₁₁
                <b>
                  {num(layer.weights[0][0], 3)} → {num(bp.next.layers[i].weights[0][0], 3)}
                </b>
              </span>
            ))}
          </div>
          <div className="between">
            <small>Loss per update</small>
            <small>
              {num(losses[0] ?? bp.loss, 3)} → {num(bp.loss, 3)}
            </small>
          </div>
          <svg viewBox="0 0 460 55" preserveAspectRatio="none" aria-label="Cross-entropy history">
            <path
              d="M2 51H458M2 28H458M2 5H458"
              stroke="var(--border)"
              fill="none"
              strokeDasharray="4 4"
            />
            <polyline
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.5"
              points={[...losses, bp.loss]
                .map((v, i) =>
                  [
                    3 + (454 * i) / Math.max(5, epoch),
                    51 - (46 * v) / Math.max(...losses, bp.loss, 0.001),
                  ].join(','),
                )
                .join(' ')}
            />
            <circle
              r="3"
              fill="var(--accent)"
              cx={3 + (454 * epoch) / Math.max(5, epoch)}
              cy={51 - (46 * bp.loss) / Math.max(...losses, bp.loss, 0.001)}
            />
          </svg>
        </div>
      )}
      {inspect && (
        <Dialog
          title="Neuron inspector"
          close={() => {
            show(false)
            if (train) pick(0)
          }}
        >
          {calc}
        </Dialog>
      )}
    </Lab>
  )
}

export function Convolution() {
  const [pixels, set] = useLabState('pixels', patterns[0])
  const [pattern, choose] = useLabState('pattern', 0)
  const [filter, change] = useLabState('filter', 0)
  const [pos, move] = useLabState('pos', 0)
  const player = usePlay(() => move((i) => Math.min(24, i + 1)), pos === 24, 480)
  const kernel = filters[filter],
    active = patch(pos)
  const { raw, map, pooled } = convolution(pixels, kernel)
  const values = active.map((i) => pixels[i])
  const [r, c] = [Math.floor(pos / 5) + 1, (pos % 5) + 1]
  function reset() {
    move(0)
    choose(0)
    set(patterns[0])
    change(0)
  }
  return (
    <Lab
      icon={ScanLine}
      title="Edge detector"
      reset={reset}
      player={player}
      replay={() => move(0)}
      heading="Filter controls"
      stats={
        <Stats
          items={[
            ['Patch', pos + 1 + ' / 25'],
            ['Raw response', raw[pos]],
            ['After ReLU', map[pos]],
          ]}
        />
      }
      controls={
        <>
          <Choice
            label="Image"
            options={['House', 'Ring']}
            value={pattern}
            change={(i) => {
              choose(i)
              set(patterns[i])
              move(0)
            }}
          />
          <Choice
            label="Kernel"
            options={['Vertical', 'Horizontal', 'Outline']}
            value={filter}
            change={change}
          />
          <Slider
            label="Window position"
            value={pos + 1}
            min={1}
            max={25}
            onChange={(i) => move(i - 1)}
          />
          <p>Tap pixels to redraw the input or select an output cell to inspect its source patch.</p>
        </>
      }
      challenge="Find a patch that produces a response of at least 3. Try editing pixels under the positive side of the filter."
      success={raw[pos] >= 3}
      math={
        <>
          <p>
            At row {r}, column {c}, multiply each of the nine pixels by its matching filter weight.
          </p>
          <Formula>
            {[0, 3, 6].map((i) => (
              <div key={i}>
                {values
                  .slice(i, i + 3)
                  .map((x, j) => x + '×(' + kernel[i + j] + ')')
                  .join(' + ')}
              </div>
            ))}
            Sum = {raw[pos]}
          </Formula>
          <p>ReLU keeps the positive part. The output width is (7 − 3) / 1 + 1 = 5.</p>
        </>
      }
      detail={
        <>
          <h3>Max pooling</h3>
          <p>
            Take the largest response in each full 2 × 2 window with stride two. The last row and column
            do not fit a full window. The pooled result is shown in reading order.
          </p>
          <Formula>
            [{pooled[0]}, {pooled[1]}]<br />[{pooled[2]}, {pooled[3]}]
          </Formula>
        </>
      }
    >
      <div className="scan">
        <div>
          <b>Input · 7 × 7</b>
          <div className="pixels">
            {pixels.map((v, i) => (
              <button
                key={i}
                aria-label={'Pixel ' + (i + 1)}
                aria-pressed={!!v}
                className={active.includes(i) ? 'window' : ''}
                onClick={() => {
                  player.waitForInput()
                  set(pixels.map((p, j) => (j === i ? 1 - p : p)))
                }}
              />
            ))}
          </div>
        </div>
        <strong>×</strong>
        <div>
          <b>Kernel</b>
          <div className="kernel">
            {kernel.map((v, i) => (
              <span key={i} className={v < 0 ? 'neg' : v ? 'pos' : ''}>
                {v}
              </span>
            ))}
          </div>
        </div>
        <strong>→</strong>
        <div>
          <b>ReLU · 5 × 5</b>
          <div className="output">
            {map.map((v, i) => (
              <button
                key={i}
                aria-label={'Response ' + (i + 1) + ', ' + v}
                className={pos === i ? 'selected' : ''}
                style={{
                  background: 'color-mix(in srgb,var(--accent) ' + (v * 21 + 5) + '%,var(--paper))',
                }}
                onClick={() => {
                  player.waitForInput()
                  move(i)
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="caption">
        Row {r} · Column {c} · {raw[pos]} → ReLU → {map[pos]}
      </div>
    </Lab>
  )
}
