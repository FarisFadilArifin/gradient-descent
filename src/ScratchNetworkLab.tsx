import { Lightbulb } from 'lucide-react'
import { GuideNav, GuideTabs } from './GuideControls'
import { FirstGuess, StoryRecap } from './LessonStory'
import { useSaved } from './memory'
import {
  batchGradient,
  initialNetwork,
  learningRate,
  meanLoss,
  trace,
  train,
  trainingSteps,
  xorRows,
  type Network,
} from './scratchNetwork'
import './scratchNetworkLab.css'

const tabs = ['Inputs', 'Neurons', 'Output', 'Loss', 'Gradients', 'Train']
const questions = [
  'When should the lamp light up?',
  'What gets through each neuron?',
  'How do two numbers become one?',
  'How far off is the score?',
  'Which way should a weight move?',
  'What if the examples disagree?',
  'Did one update help?',
  'Can it light the lamp correctly?',
]
const actions = [
  'Find the sums',
  'Get the score',
  'Measure loss',
  'Trace the error',
  'Combine slopes',
  'Apply one step',
  'Train to step ' + trainingSteps,
]
const firstRow = 2
const oneStep = train(initialNetwork)
const trained = train(initialNetwork, trainingSteps)
const slopes = xorRows.map((_, i) => trace(initialNetwork, i).gradient.v[0])
const meanSlope = batchGradient(initialNetwork).v[0]

function fmt(n: number, places = 3) {
  return String(Number(n.toFixed(places))).replace('-', '−')
}

type Example = ReturnType<typeof trace>
type LabFrame = {
  net: Network
  example: Example
  row: number
  step: number
  select: (i: number) => void
}

function NetworkDiagram({ net, example, row, step, select }: LabFrame) {
  const { x, y, h, prediction } = example
  const backward = step === 4
  const hidden = step >= 1
  const scored = step >= 2
  const describe = [
    'Target ' + y,
    hidden && 'Hidden values ' + h.map((v) => fmt(v)).join(' and '),
    scored && 'Score ' + fmt(prediction),
  ]
    .filter(Boolean)
    .join('. ')
  return (
    <div className="snDiagram">
      <div className="snLabels" aria-hidden="true">
        <span>Switches</span>
        <span>Hidden</span>
        <span>Score</span>
      </div>
      <div className="snBoard">
        <svg className="snWires" viewBox="0 0 360 208" preserveAspectRatio="none" aria-hidden="true">
          {[46, 162].map((cy, i) => (
            <g key={i}>
              {[46, 162].map((end, j) => (
                <path
                  key={j}
                  d={`M 48 ${cy} C 110 ${cy} 120 ${end} 180 ${end}`}
                  data-active={hidden && (backward ? !i && !j && h[0] > 0 && x[0] > 0 : !!x[i])}
                  data-focus={backward && !i && !j}
                />
              ))}
              <path
                d={`M 180 ${cy} C 249 ${cy} 247 104 312 104`}
                data-active={scored && h[i] > 0 && (!backward || !i)}
                data-focus={backward && !i}
              />
            </g>
          ))}
        </svg>
        {x.map((value, i) => (
          <button
            key={i}
            type="button"
            className="snSwitch"
            role="switch"
            aria-label={'Input ' + (i + 1)}
            aria-checked={!!value}
            onClick={() => select(row ^ (2 - i))}
          >
            <span aria-hidden="true">
              x{i ? '₂' : '₁'} = {value}
            </span>
            <i aria-hidden="true" />
          </button>
        ))}
        <div className="snValues" role="img" aria-label={describe}>
          {h.map((v, i) => (
            <div className="snNeuron" key={i} data-on={hidden && v > 0}>
              <span>h{i ? '₂' : '₁'}</span>
              <b>{hidden ? fmt(v, 2) : '·'}</b>
            </div>
          ))}
          <div className="snScore" data-on={scored}>
            <b>{scored ? fmt(prediction) : '?'}</b>
          </div>
          <div className="snTarget" data-on={!!y}>
            <Lightbulb size={18} aria-hidden="true" />
            Target {y}
          </div>
          {step === 1 && (
            <>
              <span className="snWireNum snUpper">× {fmt(net.w[0][0])}</span>
              <span className="snWireNum snLower">× {fmt(net.w[1][1])}</span>
              <span className="snWireNum snCross">× {fmt(net.w[0][1])}</span>
            </>
          )}
          {step === 2 &&
            net.v.map((v, i) => (
              <span key={i} className={'snWireNum ' + (i ? 'snOut2' : 'snOut1')}>
                × {fmt(v)}
              </span>
            ))}
          {backward && (
            <>
              <span className="snWireNum snUpper">← w₁₁</span>
              <span className="snWireNum snOut1">← v₁</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Calculation({ step, example, net, row, select }: LabFrame) {
  const { x, y, z, h, prediction, error, loss, gradient } = example
  if (step >= 5)
    return (
      <div className="snResults">
        <div>
          Mean loss <b>{fmt(meanLoss(net), 6)}</b>
        </div>
        <div role="group" aria-label="Inspect a switch pair and its score">
          {xorRows.map((r, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={row === i}
              onClick={() => select(i)}
              aria-label={`Switches ${r.x.join(' and ')}, target ${r.y}, score ${fmt(trace(net, i).prediction)}`}
            >
              <span>
                {r.x.join(' ')} → {r.y}
              </span>
              <b>{fmt(trace(net, i).prediction)}</b>
            </button>
          ))}
        </div>
      </div>
    )
  if (step === 0)
    return (
      <>
        <span>{y ? 'One switch is on' : x[0] ? 'Both switches are on' : 'Both switches are off'}</span>
        <b>The lamp should be {y ? 'on' : 'off'}.</b>
      </>
    )
  if (step === 1)
    return (
      <>
        <span>
          1.5 × {x[0]} − 0.5 × {x[1]} − 0.5 = {fmt(z[0])} <b>→ {fmt(h[0])}</b>
        </span>
        <span>
          1.5 × {x[1]} − 0.5 × {x[0]} − 0.5 = {fmt(z[1])} <b>→ {fmt(h[1])}</b>
        </span>
      </>
    )
  if (step === 2)
    return (
      <>
        <span>Weight × value for each path, plus bias</span>
        <b>
          0.5 × {fmt(h[0])} + 0.5 × {fmt(h[1])} + 0 = {fmt(prediction)}
        </b>
      </>
    )
  if (step === 3)
    return (
      <>
        <span>
          Error = {fmt(prediction)} − {y} = {fmt(error)}
        </span>
        <b>
          Loss = ½ × ({fmt(error)})² = {fmt(loss)}
        </b>
      </>
    )
  return (
    <>
      <span>
        v₁ slope = {fmt(error)} × {fmt(h[0])} = <b>{fmt(gradient.v[0])}</b>
      </span>
      <span>
        w₁₁ slope = {fmt(error)} × 0.5 × {Number(z[0] > 0)} × {x[0]} = <b>{fmt(gradient.w[0][0])}</b>
      </span>
      <b>
        {gradient.v[0] === 0
          ? 'No change to v₁ from this pair.'
          : gradient.v[0] < 0
            ? 'Increasing v₁ a little lowers this loss.'
            : 'Decreasing v₁ a little lowers this loss.'}
      </b>
    </>
  )
}

export function ScratchNetworkLab({ route = 'network-from-scratch' }: { route?: string }) {
  const [savedStep, go] = useSaved('step-' + route, 0)
  const [savedRow, select] = useSaved('pair-' + route, firstRow)
  const step = Number.isInteger(savedStep) && questions[savedStep] ? savedStep : 0
  const row = Number.isInteger(savedRow) && xorRows[savedRow] ? savedRow : firstRow
  const tab = Math.min(step, tabs.length - 1)
  const net = step === 7 ? trained : step === 6 ? oneStep : initialNetwork
  const example = trace(net, row)
  const frame = { net, example, row, step, select }
  const notes = [
    'Flip either switch. On is 1 and off is 0. The target is 1 only when the switches differ. That rule is called XOR. Can two hidden neurons learn it?',
    'Multiply each input by its wire’s weight, add the results and include a bias of −0.5. The lower neuron swaps the weights. ReLU keeps a positive sum and turns a negative one into zero.',
    'The output neuron takes half of each hidden value and adds a bias of zero. It sends the sum straight through. This score can go outside the range from 0 to 1.',
    'Subtract the target from the score. Squaring the error makes either direction count. The factor of ½ makes the slope of this loss with respect to the score equal to the error.',
    'Follow the top path backward. For the output weight v₁, multiply the error by h₁. For the first weight w₁₁, multiply the error by v₁, the ReLU slope and x₁. A closed gate has slope zero.',
    `The four slopes for v₁ are ${slopes.map((v) => fmt(v)).join(', ')}. Their mean is ${fmt(meanSlope, 5)}. Use a learning rate of ${learningRate}. Subtract half the mean slope for each of the nine parameters, all at once.`,
    `The new v₁ is 0.5 − ${learningRate} × (${fmt(meanSlope, 5)}) = ${oneStep.v[0]}. Mean loss fell from ${fmt(meanLoss(initialNetwork), 5)}. Scores for 01 and 10 moved closer to 1. Scores for 00 and 11 both moved farther from 0.`,
    'Read each score of 0.5 or more as on. All four pairs now give the right decision. Try flipping either switch. This checks every XOR input, but says nothing about a different task.',
  ]
  return (
    <>
      <FirstGuess route={route} />
      <div id="walkthrough" className="modelViewer snLab" data-split="">
        <GuideTabs labels={tabs} step={tab} go={go} />
        <div className="guideQuestion" aria-live="polite">
          {questions.map((title, i) => (
            <span key={title} aria-hidden={step !== i}>
              {title}
            </span>
          ))}
        </div>
        <div className="guideFrame">
          <NetworkDiagram {...frame} />
          <div className="snCalculation" aria-live="polite" aria-atomic="true">
            <Calculation {...frame} />
          </div>
        </div>
        <div className="guideDetail">
          <div className="guideNotes" aria-live="polite">
            {notes.map((note, i) => (
              <div className="guideNote" key={i} inert={step !== i}>
                <p>{note}</p>
              </div>
            ))}
          </div>
          <GuideNav
            step={tab}
            go={(index) => go(step + index - tab)}
            next={actions[step]}
            total={tabs.length}
            changed={row !== firstRow || step > tab}
            reset={() => {
              select(firstRow)
              go(tab)
            }}
          />
        </div>
      </div>
      <StoryRecap route={route} replay={go} tabs={tabs} />
    </>
  )
}
