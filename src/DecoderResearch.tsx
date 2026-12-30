import { SizedText } from './SizedText'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { decoderAblation, decoderRuns } from './decoderAblation'
import { decoderTraining } from './decoderCode'
import './decoderResearch.css'

const tokens = ['warm', 'cold', 'tired']
const guesses = ['Setting only', 'Temperature only', 'Either one', 'Neither']
const percent = (p: number) => (100 * p).toFixed(1) + '%'
const margin = (value: number) => (value >= 0 ? '+' : '−') + Math.abs(value).toFixed(2)

function TrainedAblation() {
  const [seed, setSeed] = useState(7)
  return (
    <details className="answerFold trainedAblation">
      <summary>
        Does the same head matter after every training run? <ChevronDown />
      </summary>
      <p>
        We trained the PyTorch decoder five times, changing only the random seed that initializes the
        weights. After 100 updates, we zeroed one head at “felt” before the output projection. These
        heads learned their own roles. Try seed 7, then seed 10.
      </p>
      <div role="group" aria-label="Recorded PyTorch run">
        Seed
        {Object.keys(decoderRuns).map((value) => (
          <button key={value} aria-pressed={seed === +value} onClick={() => setSeed(+value)}>
            {value}
          </button>
        ))}
      </div>
      <table aria-label={'Logit margins and correct predictions for seed ' + seed}>
        <thead>
          <tr>
            <th scope="col">Run</th>
            <th scope="col">Fire</th>
            <th scope="col">Snowstorm</th>
            <th scope="col">Wins</th>
          </tr>
        </thead>
        <tbody>
          {decoderRuns[seed].map(([fire, snow, hits], i) => (
            <tr key={i}>
              <th scope="row">{['Intact', 'Head 0 off', 'Head 1 off'][i]}</th>
              <td data-flip={fire < 0}>{margin(fire)}</td>
              <td data-flip={snow < 0}>{margin(snow)}</td>
              <td>{hits}/2</td>
            </tr>
          ))}
        </tbody>
      </table>
      <small>
        Fire shows warm minus cold logits. Snowstorm reverses the subtraction. A negative margin favors
        the wrong ending. Wins count first place among all nine words.
      </small>
      <p>
        <strong>Which head breaks the snowstorm prediction?</strong> Head 0 at seed 7, head 1 at seed 10.
        At seed 8, either can go. A head’s index alone tells you little about its role. All five runs
        reuse the same two training sentences, so this measures dependence on initialization.
      </p>
      <small>
        To reproduce our PyTorch 2.9.1 CPU runs, download{' '}
        <a
          className="headStudyPaper"
          download="train_decoder.py"
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(decoderTraining)}
        >
          train_decoder.py
        </a>{' '}
        and change the number in <code>torch.manual_seed(7)</code>.
      </small>
    </details>
  )
}

export function DecoderResearch({
  cold,
  setCold,
}: {
  cold: boolean
  setCold: (value: boolean) => void
}) {
  const [setting, setSetting] = useState(true)
  const [temperature, setTemperature] = useState(true)
  const [guess, setGuess] = useState<number | null>(null)
  const { intact, joined, logits, predictions, target, winner, changePoints } = decoderAblation(
    cold,
    setting,
    temperature,
  )
  const control = setting && temperature
  const expected = tokens[target]

  return (
    <>
      <h2 id="research">Can a head matter if the answer stays the same?</h2>
      <p>
        An attention map shows where a head reads. To test what it contributes, try an
        <strong> ablation</strong>. At “felt”, replace one head’s output with two zeros. Keep the prompt,
        weights and residual path fixed. Run the rest of the decoder again without retraining.
      </p>
      <figure className="headStudy">
        <div className="headStudyPanel">
          <div className="headStudyQuestion">
            <strong>
              Predict first. Which head can you switch off by itself and keep the winning word?
            </strong>
            <div role="group" aria-label="Predict which head can be removed">
              {guesses.map((label, i) => (
                <button key={label} aria-pressed={guess === i} onClick={() => setGuess(i)}>
                  {label}
                </button>
              ))}
            </div>
            <div aria-live="polite">
              {guess !== null && (
                <span>
                  {
                    [
                      'Try switching off Temperature alone.',
                      'Try switching off Setting alone.',
                      'Exactly. Now compare how far the probabilities fall.',
                      'Each head carries a clue. Try leaving just one on.',
                    ][guess]
                  }{' '}
                  Both single-head runs still pick “{expected}”.
                </span>
              )}
            </div>
          </div>
          <div className="headStudyExperiment">
            <div className="headStudyPrompt">
              We saw a
              <span role="group" aria-label="Prompt noun">
                <button aria-pressed={!cold} onClick={() => setCold(false)}>
                  fire
                </button>
                <button aria-pressed={cold} onClick={() => setCold(true)}>
                  snowstorm
                </button>
              </span>
              <span>
                and felt{' '}
                <strong>
                  <SizedText options={tokens} active={winner} />
                </strong>
              </span>
            </div>
            <div className="headStudySwitches" role="group" aria-label="Head outputs at felt">
              {['Setting', 'Temperature'].map((name, i) => {
                const enabled = i === 0 ? setting : temperature
                return (
                  <button
                    key={name}
                    role="switch"
                    aria-label={name + ' head'}
                    aria-checked={enabled}
                    onClick={() => (i === 0 ? setSetting(!setting) : setTemperature(!temperature))}
                  >
                    <span>
                      {name} <i aria-hidden="true" />
                    </span>
                    <span>
                      {enabled ? 'On' : 'Off'} · [
                      {joined
                        .slice(2 * i, 2 * i + 2)
                        .map((x) => x.toFixed(2))
                        .join(', ')}
                      ]
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="headStudyRow headStudyHeader">
              <span>Token</span>
              <span>Probability</span>
              <span>Now</span>
              <span>Logit</span>
            </div>
            {tokens.map((word, i) => (
              <div className="headStudyRow" key={word} data-winner={winner === i}>
                <span>{word}</span>
                <span className="headStudyTrack" aria-hidden="true">
                  <span style={{ width: percent(predictions[i]) }} />
                  <i style={{ left: percent(intact.predictions[i]) }} />
                </span>
                <span>{percent(predictions[i])}</span>
                <span>{logits[i].toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="headStudyResult" aria-live="polite" aria-atomic="true">
            <strong>
              {control ? 'Both heads on' : '“' + tokens[winner] + '” wins'} · P({expected}){' '}
              {percent(intact.predictions[target])}
              {!control && (
                <>
                  {' '}
                  → {percent(predictions[target])} ({changePoints.toFixed(1)} percentage points)
                </>
              )}
            </strong>
            {control
              ? 'Switch off one head at a time. Then try removing both.'
              : setting
                ? 'Setting still gives “' +
                  expected +
                  '” a small lead. A score that counts only wins misses the drop.'
                : temperature
                  ? 'Temperature alone keeps most of the lead. Try the opposite switch combination.'
                  : 'The residual still carries “felt”. Warm and cold tie at 0.96, just below the fixed logit of 1 for “tired”.'}
          </div>
        </div>
        <figcaption>
          Each bar spans 0 to 100%. The ticks stay at the two-head baseline for the selected prompt. Swap
          fire for snowstorm and watch which numbers trade places.
        </figcaption>
      </figure>
      <p>
        <strong>Two wins can hide a large effect.</strong> On both prompts, removing Setting costs the
        expected word 2.6 percentage points. Removing Temperature costs 24.5. The readout gives Setting a
        multiplier of 0.3, while Temperature gets 1 and carries a larger difference between its two
        coordinates. Either clue alone breaks the tie.
      </p>
      <details className="answerFold">
        <summary>
          Why does “tired” gain probability without gaining evidence? <ChevronDown />
        </summary>
        <p>
          Its logit is always 1. Softmax divides e¹ by the sum of all three exponentials. Turn both heads
          off and the other two scores shrink. The same numerator now takes 34.2% of the total, up from
          18.1%. A rising probability can come entirely from weaker competitors.
        </p>
      </details>
      <TrainedAblation />
      <p>
        <strong>How far does this finding travel?</strong> Our two hand-built examples are mirror images.
        Swapping the noun checks the wiring, but gives us no independent evidence about everyday
        language. In trained models,{' '}
        <a
          className="headStudyPaper"
          href="https://arxiv.org/pdf/1905.10650#page=3"
          target="_blank"
          rel="noreferrer"
        >
          Michel, Levy and Neubig (2019)
        </a>{' '}
        masked heads at test time. Many individual removals had little measurable effect. In their
        translation model, attention connecting the encoder and decoder was especially sensitive to
        pruning.
      </p>
      <details className="answerFold">
        <summary>
          If either head can disappear, can we safely remove both? <ChevronDown />
        </summary>
        <p>
          Switch off Setting alone, then Temperature alone. Each time, the remaining clue still breaks
          the tie. Turn off both. Now “tired” wins. Two small changes in the number of correct guesses
          can hide a large effect when combined.
        </p>
        <p>
          Here we muted a component for one prediction. A different question is how many heads a model
          can learn to live without.{' '}
          <a
            className="headStudyPaper"
            href="https://arxiv.org/abs/1905.09418"
            target="_blank"
            rel="noreferrer"
          >
            Voita and colleagues
          </a>{' '}
          trained gates to remove heads in a translation model. The remaining heads could adapt during
          that process. To separate these effects, score the same examples immediately after removal and
          again after additional training.
        </p>
      </details>
      <details className="answerFold">
        <summary>
          Design a test on a trained decoder <ChevronDown />
        </summary>
        <p>
          Ask whether a head helps choose “is” or “are” when a distracting noun intervenes. Pair “The key
          to the cabinets” with “The keys to the cabinet”. Check that each continuation including its
          leading space is a single token. Select a candidate head on practice examples, then freeze your
          choice.
        </p>
        <p>
          On unseen noun pairs, record the correct verb’s logit minus the other verb’s logit. Zero the
          candidate’s output at the final position before the output projection. Subtract the new margin
          from the original. A positive drop means the head helped the correct verb.
        </p>
        <p>
          Compare against random heads in the same layer. Keep the sentence length fixed and try matching
          numbers too, as in “The key to the cabinet”. Estimate uncertainty by repeatedly drawing a new
          sample of noun pairs with replacement and recomputing the mean drop. If random heads hurt just
          as much, the evidence for a special role in agreement is weak.
        </p>
      </details>
    </>
  )
}
