import { useState, type CSSProperties, type ReactNode } from 'react'
import './digitMathFigures.css'

function Choose({
  name,
  labels,
  active,
  onChoose,
}: {
  name: string
  labels: string[]
  active: number
  onChoose: (i: number) => void
}) {
  return (
    <div className="nfChoice" aria-label={name} role="group">
      {labels.map((label, i) => (
        <button key={label} aria-pressed={i === active} onClick={() => onChoose(i)}>
          {label}
        </button>
      ))}
    </div>
  )
}

function Dial({
  name,
  min,
  max,
  value,
  set,
  suffix = '',
}: {
  name: string
  min: number
  max: number
  value: number
  set: (n: number) => void
  suffix?: string
}) {
  return (
    <label className="nfRange">
      <span>{name}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(+e.target.value)}
        style={{ '--pos': (100 * (value - min)) / (max - min) + '%' } as CSSProperties}
        aria-label={name}
        aria-valuetext={value + suffix}
      />
      <b>
        {value}
        {suffix}
      </b>
    </label>
  )
}

const fixed = (n: number) => n.toFixed(3).replace('-', '−')
// First matrix from initialize(4, 3, 2, seed), rounded as in the lesson.
const samples = [
  [
    [0.215, -0.735, 0.531],
    [0.665, -1.38, -0.921],
    [0.09, -0.224, -0.012],
    [-0.603, 0.622, 0.55],
  ],
  [
    [0.173, 0.48, -0.414],
    [-0.643, -1.408, 0.687],
    [0.012, 0.145, -0.554],
    [0.867, 0.667, -0.086],
  ],
]

function Initialize() {
  const [mode, set] = useState(0)
  const table = mode === 2 ? samples[0].map((row) => row.map(() => 0)) : samples[mode]
  return (
    <>
      <Choose
        name="Starting weights"
        labels={['Seed 42', 'Seed 43', 'All zeros']}
        active={mode}
        onChoose={set}
      />
      <div className="nfRows dmMatrix">
        <div>
          <span>Input</span>
          {[0, 1, 2].map((j) => (
            <span key={j}>Unit {j}</span>
          ))}
        </div>
        {table.map((row, i) => (
          <div key={i}>
            <span>Pixel {i}</span>
            {row.map((n, j) => (
              <b
                key={j}
                style={{ '--dm-fill': Math.min(1, Math.abs(n) / 1.4) * 34 + 3 + '%' } as CSSProperties}
                data-sign={Math.sign(n)}
              >
                {fixed(n)}
              </b>
            ))}
          </div>
        ))}
      </div>
      <figcaption aria-live="polite">
        {mode === 2 ? (
          'Every column is identical. With zero biases, all hidden signals start at zero. ReLU blocks the slopes there, so the hidden weights stay stuck.'
        ) : (
          <>
            Each column feeds one neuron. Pixel 0 has weight <b>{fixed(table[0][1])}</b> in unit 1. A
            brighter pixel {table[0][1] < 0 ? 'lowers' : 'raises'} its total. Switch seeds and check that
            same spot, W[0, 1].
          </>
        )}
      </figcaption>
    </>
  )
}
const signals = [2, 1]
const weights = [
  [0, 1],
  [1, 0],
  [0, 0],
]
const scores = weights.map((w) => w[0] * signals[0] + w[1] * signals[1])
const labels = ['Digit 0', 'Digit 1', 'Digit 2']
function Scores() {
  const [digit, set] = useState(1)
  const w = weights[digit]
  return (
    <>
      <Choose
        name="Output column"
        labels={labels.map((name, i) => name + ' → ' + scores[i])}
        active={digit}
        onChoose={set}
      />
      <svg viewBox="0 0 320 151" aria-hidden="true" className="dmNetwork">
        <text x={43} y={15}>
          Signal
        </text>
        <text x={151} y={15}>
          Weight
        </text>
        <text x={276} y={15}>
          Score
        </text>
        {signals.map((v, i) => {
          const y = 51 + 76 * i
          return (
            <g key={i}>
              <path
                d={'M63 ' + y + ' H153 Q190 ' + y + ' 218 89 H254'}
                className={w[i] ? 'nfLine' : 'nfGuide'}
              />
              <circle cx={43} cy={y} r={20} className="dmSignal" />
              <text x={43} y={y + 5}>
                {v}
              </text>
              <rect x={130} y={y - 14} width={42} height={28} rx={7} />
              <text x={151} y={y + 5}>
                × {w[i]}
              </text>
            </g>
          )
        })}
        <circle cx={276} cy={89} r={22} className="dmEnd" />
        <text x={276} y={94}>
          {scores[digit]}
        </text>
      </svg>
      <figcaption aria-live="polite">
        Digit {digit} gets score{' '}
        <b>
          2 × {w[0]} + 1 × {w[1]} + 0 = {scores[digit]}
        </b>
        . The last zero is its bias.{' '}
        {digit === 1
          ? 'Score 2 wins at position 1. The prediction is digit 1.'
          : 'You changed the column you’re inspecting. Digit 1 still wins with score 2.'}
      </figcaption>
    </>
  )
}
function softmaxSteps(row: number[]) {
  const lifted = row.map((n) => Math.exp(n - Math.max(...row)))
  const total = lifted.reduce((sum, value) => sum + value, 0)
  return { lifted, total, p: lifted.map((n) => n / total) }
}
function Softmax() {
  const [mode, set] = useState(0)
  const row = mode === 0 ? scores : mode === 1 ? scores.map((v) => v + 1000) : [2, 2, 2]
  const { lifted, total, p } = softmaxSteps(row)
  return (
    <>
      <Choose
        name="Change the scores"
        labels={['Original', 'Add 1000', 'Equal scores']}
        active={mode}
        onChoose={set}
      />
      <div className="dmTable dmShares">
        <div>
          <span>Digit</span>
          <span>Score</span>
          <span>Shifted</span>
          <span>exp</span>
          <span>Share</span>
        </div>
        {row.map((score, i) => (
          <div key={i}>
            <span>{i}</span>
            <span>{score}</span>
            <span>{score - Math.max(...row)}</span>
            <span>{fixed(lifted[i])}</span>
            <span>
              <i style={{ width: 100 * p[i] + '%' }} />
              <b>{(100 * p[i]).toFixed(1)}%</b>
            </span>
          </div>
        ))}
      </div>
      <figcaption aria-live="polite">
        Subtract <b>{Math.max(...row)}</b> from each score. Divide each exp value by their sum. For digit
        1,{' '}
        <b>
          {fixed(lifted[1])} ÷ {fixed(total)} ≈ {(100 * p[1]).toFixed(1)}%
        </b>
        .{' '}
        {mode === 2
          ? 'Each gets one third. Rounding hides the final tenth of a percent.'
          : mode === 1
            ? 'The shifted scores still match the originals, so the shares stay the same.'
            : 'What happens if you add 1000 to all three scores?'}
      </figcaption>
    </>
  )
}
function Encode() {
  const [digit, set] = useState(1)
  return (
    <>
      <Dial name="True digit" min={0} max={9} value={digit} set={set} />
      <div className="dmBits">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} data-chosen={i === digit}>
            <span>{i}</span>
            <b>{Number(i === digit)}</b>
          </div>
        ))}
      </div>
      <figcaption aria-live="polite">
        The top row lists possible digits. The bottom row is <b>table[{digit}]</b> from np.eye(10). Only
        column {digit} gets a 1.{' '}
        {digit === 0 ? 'Column 0 is the first place in the row.' : 'Try digit 0. Where will the 1 move?'}
      </figcaption>
    </>
  )
}
function Entropy() {
  const [percent, set] = useState(20)
  const p = percent / 100
  const loss = -Math.log(p)
  const x = (n: number) => 34 + n * 258
  const y = (cost: number) => 137 - cost * 25
  const points = Array.from({ length: 100 }, (_, i) =>
    [x((i + 1) / 100), y(-Math.log((i + 1) / 100))].join(' '),
  ).join(' L')
  return (
    <>
      <svg viewBox="0 0 320 160" aria-hidden="true">
        <text x={19} y={12}>
          Loss
        </text>
        <path d="M34 17V137H298" />
        {[0, 2, 4].map((n) => (
          <text key={n} x={20} y={y(n) + 4}>
            {n}
          </text>
        ))}
        {[0, 0.5, 1].map((n) => (
          <text key={n} x={x(n)} y={154}>
            {100 * n}%
          </text>
        ))}
        <path className="nfCurve" d={'M' + points} />
        <path className="nfGuide" d={'M34 ' + y(loss) + 'H' + x(p) + 'V137'} />
        <circle cx={x(p)} cy={y(loss)} r={5} />
        <text x={x(p) + (p > 0.75 ? -25 : 25)} y={y(loss) - 8}>
          {fixed(loss)}
        </text>
      </svg>
      <Dial name="Image 2 · true digit’s share" min={1} max={100} value={percent} set={set} suffix="%" />
      <figcaption aria-live="polite">
        Move right to give the true digit more probability. The dot falls as its cost drops. Image 2
        costs{' '}
        <b>
          −log({p.toFixed(2)}) ≈ {fixed(loss)}
        </b>
        . Image 1 stays at 80%. Mean loss ≈{' '}
        <b>
          (0.223 + {fixed(loss)}) ÷ 2 ≈ {fixed((loss - Math.log(0.8)) / 2)}
        </b>
        .
      </figcaption>
    </>
  )
}
function Backward() {
  const [digit, set] = useState(1)
  const { p } = softmaxSteps(scores)
  // The second picture in the exercise has H = [1, 0] and true label 0.
  const first = (signals[0] * (p[1] - Number(digit === 1))) / 2
  const second = softmaxSteps(weights.map((w) => w[0])).p[1] / 2
  return (
    <>
      <Choose name="Correct digit for image 1" labels={labels} active={digit} onChoose={set} />
      <div className="dmTable dmSlopes">
        <div>
          <span>Digit</span>
          <span>P</span>
          <span>Y</span>
          <span>Slope P − Y</span>
        </div>
        {p.map((prob, i) => {
          const slope = prob - Number(i === digit)
          return (
            <div key={i}>
              <span>{i}</span>
              <span>{fixed(prob)}</span>
              <span>{Number(i === digit)}</span>
              <span>
                <i data-left={slope < 0} style={{ width: Math.abs(slope) * 50 + '%' }} />
                <b>
                  {slope > 0 ? '+' : ''}
                  {fixed(slope)}
                </b>
              </span>
            </div>
          )
        })}
      </div>
      <div className="dmContributions">
        <span>Weight from signal 0 to digit 1</span>
        <div className="nfFlow">
          <div>
            <span>Image 1</span>
            <b>{fixed(first)}</b>
          </div>
          <span>+</span>
          <div>
            <span>Image 2</span>
            <b>{fixed(second)}</b>
          </div>
          <span>≈</span>
          <div>
            <span>dV[0, 1]</span>
            <b>{fixed(first + second)}</b>
          </div>
        </div>
      </div>
      <figcaption aria-live="polite">
        Multiply the first hidden signal by the slope for digit 1, then divide by the two images. Image 1
        gives{' '}
        <b>
          2 × ({fixed(p[1])} − {Number(digit === 1)}) ÷ 2 ≈ {fixed(first)}
        </b>
        . Image 2 has label 0, so it gives{' '}
        <b>
          1 × ({fixed(second * 2)} − 0) ÷ 2 ≈ {fixed(second)}
        </b>
        . Their sum is{' '}
        {first + second < 0 ? 'negative, so the weight rises' : 'positive, so the weight falls'}.
      </figcaption>
    </>
  )
}

const figures: [string, () => ReactNode][] = [
  ['Try different starting weights for W', Initialize],
  ['Pick a digit to trace its score', Scores],
  ['Which changes affect softmax?', Softmax],
  ['Move the 1 to the correct digit', Encode],
  ['How much does a mistake cost?', Entropy],
  ['Change the true digit for image 1', Backward],
]
export function DigitMathFigure({ index }: { index: number }) {
  const [title, Visual] = figures[index]
  return (
    <figure className="npFigure dmLesson" aria-label={title}>
      <h3>{title}</h3>
      <Visual key={index} />
    </figure>
  )
}
