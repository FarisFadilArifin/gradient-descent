import { SizedText } from './SizedText'
import { useState, type CSSProperties } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { biasStep, positionProbe, checkMix, tasks } from './decoderExercises'
import { useSaved } from './memory'
import { sentence, vocabulary } from './math'
import type { Prefix } from './AttentionTerrain'

const pct = (p: number) => (100 * p).toFixed(1) + '%'
const fmt = (n: number) => (Math.abs(n) < 0.0005 ? 0 : n).toFixed(3)

export function Lookup({ cold, setCold }: Prefix) {
  const [row, pick] = useState(3)
  const words = sentence(cold)
  const token = words[row]
  const ids = Object.keys(vocabulary)
  return (
    <figure className="trPanel">
      <div className="trChoices" role="group" aria-label="Inspect a token">
        {words.map((w, i) => (
          <button key={i} aria-pressed={row === i} onClick={() => pick(i)}>
            {w}
            <small>ID {ids.indexOf(w)}</small>
          </button>
        ))}
      </div>
      <div className="trEmbedding" aria-live="polite">
        <b>
          {token}
          <small>Row {ids.indexOf(token)}</small>
        </b>
        {vocabulary[token].map((v, i) => (
          <div
            key={i}
            style={{ background: 'color-mix(in srgb, var(--deep) ' + (6 + v * 17) + '%, var(--paper))' }}
          >
            <strong>{v}</strong>
            <small>{['indoor', 'outdoor', 'heat', 'cold'][i]}</small>
          </div>
        ))}
      </div>
      <figcaption>
        Pick any token to look up its four numbers.{' '}
        <button
          className="trLink"
          onClick={() => {
            setCold(!cold)
            pick(3)
          }}
        >
          <SizedText options={['Try snowstorm', 'Try fire']} active={Number(cold)} />{' '}
          <ArrowRight size={14} />
        </button>
      </figcaption>
    </figure>
  )
}

export function PositionProbe({ cold }: { cold: boolean }) {
  const [positions, enable] = useState(false)
  const label = cold ? 'cold' : 'warm'
  return (
    <details className="answerFold">
      <summary>
        Can this block tell if two words trade places? <ChevronDown />
      </summary>
      <p>
        Swap the second and fourth words, leaving “felt” last. All earlier keys and values still appear
        in pairs. Reordering terms in a sum leaves the result alone. The final row of this one-block
        decoder is blind to the swap.
      </p>
      <div className="trProbe">
        <label>
          <input type="checkbox" checked={positions} onChange={(e) => enable(e.target.checked)} /> Add a
          position signal at slot 4
        </label>
        {[false, true].map((swap) => {
          const model = positionProbe(cold, swap, positions)
          return (
            <div key={Number(swap)}>
              <span>{model.words.join(' ')}</span>
              <b>
                {label} {pct(model.predictions[Number(cold)])}
              </b>
            </div>
          )
        })}
      </div>
      <p>
        Here slot 4 adds 0.5 to each temperature coordinate. Now a different word receives that offset.
        Its match with “felt” changes, so the sum can change. This crude signal shows that order is
        detectable, without teaching which sentence is grammatical.
      </p>
      <p>
        Deeper causal stacks can also pick up order because earlier rows have different visible prefixes.
        That’s why the one-block argument stops here.
      </p>
    </details>
  )
}

export function TrainingStep({ cold, setCold }: Prefix) {
  const [rate, setRate] = useState(1)
  const { before, after, gradient, bias, otherBefore, otherAfter } = biasStep(cold, rate)
  const target = Number(cold)
  const words = sentence(cold)
  const labels = ['warm', 'cold', 'tired']
  return (
    <>
      <h2 id="training">How can an error teach a weight?</h2>
      <p>
        A book supplies its own labels. Slide a copy of the sentence one place to the left. Each input
        now lines up with the word it must predict. During training we supply the true previous words, a
        technique called <strong>teacher forcing</strong>. The causal mask lets us grade all six
        positions at once without giving away the answers.
      </p>
      <figure className="trShift">
        {words.map((w, i) => (
          <div key={w}>
            <span>{w}</span>
            <span aria-hidden="true">↓</span>
            <b>{words[i + 1] ?? labels[target]}</b>
          </div>
        ))}
        <figcaption>
          Top row, inputs. Bottom row, targets. The downloadable model learns from every column. Our
          three-choice decoder can only practice the last one.
        </figcaption>
      </figure>
      <p>
        Give the correct word probability <i>p</i>. We charge a loss of <strong>−ln p</strong>. Certainty
        earns zero loss. Halving the probability always costs another ln 2. A confident mistake is
        expensive. How do we change a number to make that mistake less likely?
      </p>
      <p>
        Give each output score a trainable offset called a <strong>bias</strong>, initially zero. Freeze
        every other weight. The slope of the loss with respect to each bias is simply its predicted
        probability minus its target, 1 for the right word and 0 otherwise. Step against that slope.
      </p>
      <figure className="trPanel">
        <div className="trToolbar">
          <strong>One gradient step</strong>
          <div role="group" aria-label="Training example" className="trGroup">
            {['fire', 'snowstorm'].map((w, i) => (
              <button key={w} aria-pressed={target === i} onClick={() => setCold(!!i)}>
                {w}
              </button>
            ))}
          </div>
        </div>
        <table className="trGrad">
          <thead>
            <tr>
              {['Word', 'Before', 'Slope', 'New bias', 'After'].map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {labels.map((word, i) => (
              <tr key={word} className={target === i ? 'trRight' : ''}>
                <th>{word}</th>
                <td>{pct(before[i])}</td>
                <td>{fmt(gradient[i])}</td>
                <td>{fmt(bias[i])}</td>
                <td>{pct(after[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <label className="trRate">
          Learning rate <b>{rate.toFixed(1)}</b>
          <input
            type="range"
            min="0"
            max="4"
            step=".1"
            style={{ '--pos': rate * 25 + '%' } as CSSProperties}
            value={rate}
            onChange={(e) => setRate(e.target.valueAsNumber)}
          />
        </label>
        <div className="trLoss" aria-live="polite">
          {[
            [before[target], after[target]],
            [otherBefore[1 - target], otherAfter[1 - target]],
          ].map(([a, b], i) => (
            <div key={i}>
              <span>
                {i ? 'Other sentence' : 'Training sentence'} · {labels[i ? 1 - target : target]}
              </span>
              <strong>
                {fmt(-Math.log(a))} → {fmt(-Math.log(b))}
              </strong>
              <div>
                <i style={{ width: Math.min(-Math.log(b) * 40, 100) + '%' }} />
              </div>
            </div>
          ))}
        </div>
        <figcaption>
          <SizedText
            options={labels.map(
              (label, i) =>
                'Both bars show loss on the same scale. Slide from zero. The bias helps “' +
                label +
                '” everywhere, even after “' +
                (i ? 'fire' : 'snowstorm') +
                '”. The second sentence pays for that shortcut.',
            )}
            active={target}
          />
        </figcaption>
      </figure>
      <details className="answerFold">
        <summary>
          Derive the slope and follow it back to attention <ChevronDown />
        </summary>
        <p>
          Write z for the scores including bias, and t for the target index. Substitute softmax into the
          loss and use the log of a ratio.
        </p>
        <div className="paperFormula">L = −zₜ + ln Σⱼ exp(zⱼ)</div>
        <p>
          Differentiating the first term with respect to zᵢ gives −1 when i = t, otherwise zero. The
          second gives exp(zᵢ) divided by that sum, exactly pᵢ. Adding a bias changes its score one for
          one, so the same slope applies. Multiply by the learning rate and subtract from zero to get the
          table’s new bias.
        </p>
        <p>
          The “warm” score reads the heat coordinate with weight 1. Its gradient therefore reaches that
          coordinate unchanged. The indoor coordinate gets 0.3 times the same gradient. Backpropagation
          repeats this chain rule through the residual additions, head mixtures and embedding lookup. If
          one word occurs twice, both contributions accumulate in the same embedding row.
        </p>
      </details>
      <p>
        To learn a context-dependent rule, train on both sentences and let gradients reach the weights
        that read the clue. In the PyTorch version, <code>backward()</code> computes those gradients and{' '}
        <code>step()</code> applies the AdamW optimizer’s update. A fresh set of sentences is still
        needed to find out what generalizes.
      </p>
    </>
  )
}

const hints = {
  sum: 'That is the weighted sum before division. What is the total visible mass?',
  denominator:
    'The future value disappeared, but its mass is still in your denominator. Mask it before normalizing.',
  future:
    'The last position is in the future. Remove its contribution from both numerator and denominator.',
  mean: 'A plain average gives both words equal influence. Their masses differ.',
  retry:
    'Each visible word contributes its value times its share of the visible mass. The result must lie between the two visible values.',
  correct: 'Correct. The third word contributes neither value nor mass.',
}
export function Transfer() {
  const [index, choose] = useState(0)
  const [answer, setAnswer] = useState('')
  const [result, show] = useState<keyof typeof hints>()
  const [attempts, save] = useSaved<Record<number, boolean>>('decoder-first-tries', {})
  const { mass, values } = tasks[index]
  const done = result === 'correct'
  return (
    <>
      <h2 id="check">Extra practice with a new sentence</h2>
      <p>
        You’re on the second of three tokens. Hide the future token. The two remaining scores already
        have the exponential applied. Divide each by their total, then use those shares to mix the
        values. What number do you get? Retry anytime. This practice doesn’t affect progress.
      </p>
      <form
        className="trPanel"
        onSubmit={(e) => {
          e.preventDefault()
          if (!answer.trim() || !Number.isFinite(Number(answer))) return
          const grade = checkMix(index, Number(answer))
          show(grade)
          if (!(index in attempts)) save({ ...attempts, [index]: grade === 'correct' })
        }}
      >
        <table className="trGrad">
          <thead>
            <tr>
              <th>Source</th>
              <th>Token 1</th>
              <th>Token 2</th>
              <th>Token 3</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>exp(score)</th>
              {mass.map((m, i) => (
                <td key={i}>{m}</td>
              ))}
            </tr>
            <tr>
              <th>Value</th>
              {values.map((v, i) => (
                <td key={i}>{v}</td>
              ))}
            </tr>
          </tbody>
        </table>
        <div className="trResponse">
          <input
            type="number"
            aria-label="Head output"
            required
            step="any"
            placeholder="Head output"
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value)
              show(undefined)
            }}
          />
          <button type="submit">Check</button>
          <button
            type="button"
            onClick={() => {
              choose((index + 1) % tasks.length)
              setAnswer('')
              show(undefined)
            }}
          >
            Next set <ArrowRight size={15} />
          </button>
        </div>
        <div role="status">
          {result && (
            <p>
              {hints[result]}{' '}
              {done && (
                <b>
                  ({mass[0]} × {values[0]} + {mass[1]} × {values[1]}) / {mass[0] + mass[1]} ={' '}
                  {Number(answer)}.
                </b>
              )}
            </p>
          )}
        </div>
        <small>
          Set {index + 1} of {tasks.length} · First try{' '}
          {index in attempts ? (attempts[index] ? 'correct' : 'needed practice') : 'unanswered'}
        </small>
      </form>
    </>
  )
}
