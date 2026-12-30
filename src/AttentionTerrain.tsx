import { SizedText } from './SizedText'
import { useState } from 'react'
import { ArrowRight, ArrowLeftRight, ArrowUpRight } from 'lucide-react'
import { SpatialStage } from './SpatialStage'
import { language } from './math'
import { useReducedMotion } from './motion'
import { worldScene } from './world'
import { transformerScene, shortcut, decoderBlock } from './transformSpace'
import './transformSpace.css'

export type Prefix = { cold: boolean; setCold: (value: boolean) => void }
export type Selection = Prefix & {
  head: number
  query: number
  setHead: (n: number) => void
  setQuery: (n: number) => void
}
const percent = (p: number) => (100 * p).toFixed(1) + '%'
const steps = ['Predict', 'Read', 'Mix', 'Add']
const endings = ['warm', 'cold', 'tired']
const round = (x: number) => String(Number(x.toFixed(3)))

function Table({
  cold,
  head,
  query,
  step,
}: {
  cold: boolean
  head: number
  query: number
  step: number
}) {
  const { words, rows, joined, vectors, residual, predictions } = language(cold, 1, true, head, 5)
  if (step === 0)
    return (
      <div className="txTable">
        {endings.map((word, i) => (
          <div key={word}>
            <span>{word}</span>
            <b>{percent(predictions[i])}</b>
          </div>
        ))}
      </div>
    )
  if (step === 1)
    return (
      <div className="txTable">
        <strong>Attention from “{words[query]}”</strong>
        {words.map((word, i) => (
          <div key={word}>
            <span>{word}</span>
            <b>{i > query ? 'Hidden' : percent(rows[query].weights[i])}</b>
          </div>
        ))}
      </div>
    )
  return (
    <div className="txTable">
      {['Heat', 'Cold'].map((label, i) => {
        const own = rows[5].weights[5] * 0.75,
          clue = rows[5].weights[3] * rows[5].keys[3][i]
        return (
          <div key={label}>
            <span>{label}</span>
            <b>
              {step === 2
                ? round(own) + ' + ' + round(clue) + ' ≈ ' + round(joined[i + 2])
                : vectors[5][i + 2] + ' + ' + round(joined[i + 2]) + ' ≈ ' + round(residual[i + 2])}
            </b>
          </div>
        )
      })}
    </div>
  )
}

export function AttentionTerrain({
  cold,
  setCold,
  blocked,
  open,
  head,
  query,
  setHead,
  setQuery,
}: { blocked: boolean; open: () => void } & Selection) {
  const [step, choose] = useState(0)
  const reduced = useReducedMotion()
  const shownHead = step === 1 ? head : 1
  const model = language(cold, 1, true, shownHead, 5)
  const { words, rows, joined, residual, predictions } = model
  const cue = words[3],
    word = endings[+cold],
    other = cold ? 'fire' : 'snowstorm'
  const d = cold ? 3 : 2
  const share = rows[query].weights[3]
  const explanation = [
    'Swap “' +
      cue +
      '” for “' +
      other +
      '”. The last word is still “felt”. The ring shows how the model divides its guess among three endings.',
    'Each head looks for a different clue. Wider paths carry more attention. ' +
      (query < 3
        ? '“' + words[query] + '” comes before “' + cue + '”, so it cannot read that clue yet.'
        : '“' +
          words[query] +
          '” gives “' +
          cue +
          '” ' +
          percent(share) +
          ' of its attention here. Pick an earlier word to see future paths disappear.'),
    'Back at “felt”, both clues get ' +
      percent(rows[5].weights[3]) +
      ' of the temperature head’s attention. “Fire” sends heat. “Snowstorm” sends cold. Swap them and watch the extra slice change sides.',
    'Follow the ' +
      (cold ? 'cold' : 'heat') +
      ' signal. The blue shortcut keeps the original 0.75. Adding the message gives ' +
      round(residual[d]) +
      '. That sum goes on to help predict “' +
      word +
      '”.',
  ][step]
  const summary = [
    'The clue is ' + cue + '. ' + endings.map((w, i) => w + ' ' + percent(predictions[i])).join(', '),
    'Attention from ' +
      words[query] +
      '. ' +
      words.map((w, i) => w + ' ' + percent(rows[query].weights[i])).join(', '),
    'Message about heat ' + round(joined[2]) + ', cold ' + round(joined[3]) + '.',
    'The shortcut adds 0.75 to ' + round(joined[d]) + ' giving ' + round(residual[d]) + '.',
  ][step]
  return (
    <figure className="workedSheet">
      <div className="lessonOpening">
        <div className="txRoom">
          <div className="trSentence">
            <span>We saw a</span>
            <button
              type="button"
              aria-label={'Replace ' + cue + ' with ' + other}
              onClick={() => setCold(!cold)}
            >
              <SizedText options={['fire', 'snowstorm']} active={Number(cold)} />
              <ArrowLeftRight size={16} />
            </button>
            <span>and felt</span>{' '}
            <strong aria-live="polite">
              <SizedText options={endings.slice(0, 2)} active={Number(cold)} />
            </strong>
          </div>
          <div className="txProgress">
            <div role="group" aria-label="Trace the prediction">
              {steps.map((s, i) => (
                <button
                  key={s}
                  aria-label={'Step ' + (i + 1) + ' · ' + s}
                  aria-pressed={step === i}
                  onClick={() => choose(i)}
                >
                  {s}
                </button>
              ))}
            </div>
            <button
              className="txAdvance"
              onClick={() => {
                if (step < 3) choose(step + 1)
                else {
                  const el = document.getElementById('experiment')
                  el?.focus({ preventScroll: true })
                  el?.scrollIntoView({ block: 'start' })
                }
              }}
            >
              <SizedText options={['Next', 'Try it']} active={Number(step === 3)} />
              <ArrowRight size={16} />
            </button>
          </div>
          <SpatialStage
            height={458}
            active={!blocked && !reduced}
            label={summary}
            restart={step * 2 + Number(cold)}
            draw={(view) =>
              worldScene(
                view,
                (g) => transformerScene(g, model, step, cold, query),
                step === 1 ? 0.09 : 0.23,
                step === 0 ? 0.55 : 0.36,
              )
            }
          >
            <Table step={step} head={shownHead} query={query} cold={cold} />
          </SpatialStage>
          {step === 0 && (
            <div className="txKey" aria-label="Chance of next word">
              {predictions.map((p, i) => (
                <span key={i}>
                  <i />
                  {endings[i]} <b>{percent(p)}</b>
                </span>
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="txControls">
              <label>
                Read at{' '}
                <select
                  aria-label="Query position"
                  value={query}
                  onChange={(e) => setQuery(Number(e.target.value))}
                >
                  {words.map((w, i) => (
                    <option key={i} value={i}>
                      {w}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Head{' '}
                <select
                  aria-label="Attention head"
                  value={head}
                  onChange={(e) => setHead(Number(e.target.value))}
                >
                  <option value="1">Temperature</option>
                  <option value="0">Setting</option>
                </select>
              </label>
            </div>
          )}
          <div className="txNote" aria-live="polite">
            {explanation}
          </div>
        </div>
      </div>
      <figcaption className="txSource">
        This small model reads six words and chooses from three endings.
        <button className="figureLabLink" onClick={open}>
          Try the experiment <ArrowUpRight />
        </button>
      </figcaption>
    </figure>
  )
}

export function ShortcutScene({ a, b, blocked }: { a: number; b: number; blocked: boolean }) {
  const reduced = useReducedMotion()
  const label = 'Original ' + round(a) + ' plus message ' + round(b - a) + ' gives ' + round(b) + '.'
  return (
    <SpatialStage
      compactScene
      height={298}
      active={!blocked && !reduced}
      label={label}
      draw={(view) => worldScene(view, (g) => shortcut(g, a, b, false, true), 0.15, 0.3)}
    >
      {label}
    </SpatialStage>
  )
}

export function DecoderStack({ cold, blocked }: { cold: boolean; blocked: boolean }) {
  const [q, pick] = useState(5)
  const reduced = useReducedMotion()
  const passes = Array.from({ length: 6 }, (_, i) => language(cold, 1, true, 1, i))
  const { words } = passes[q]
  const label =
    'The word “' +
    words[q] +
    '” can read ' +
    (q + 1) +
    (q === 0 ? ' position.' : ' positions.') +
    ' The feed-forward step then updates it alone.'
  return (
    <figure className="txRoom txStack">
      <SpatialStage
        compactScene
        height={414}
        active={!blocked && !reduced}
        label={label}
        draw={(view) => worldScene(view, (g) => decoderBlock(g, q, passes), 0.22, 0.52)}
      >
        {label}
      </SpatialStage>
      <div className="txTokens" role="group" aria-label="Follow a word through the decoder">
        {words.map((w, i) => (
          <button key={i} aria-pressed={q === i} onClick={() => pick(i)}>
            {w}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite">
        {label} The two orange routes carry the original numbers around each operation.
      </figcaption>
    </figure>
  )
}
