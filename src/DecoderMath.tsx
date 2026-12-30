import { SizedText } from './SizedText'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { language, sum } from './math'
import './decoderMath.css'

type PromptProps = { cold: boolean; setCold: (value: boolean) => void }
type DecoderMathProps = PromptProps & {
  head: number
  query: number
  setHead: (n: number) => void
  setQuery: (n: number) => void
}
const channels = ['indoor', 'outdoor', 'heat', 'cold']
const heads = ['Setting', 'Temperature']
const answers = ['warm', 'cold', 'tired']
const fmt = (x: number) => Number(x.toFixed(3)).toString()
const pair = (v: number[]) => '[' + v.map(fmt).join(', ') + ']'
const pct = (x: number) => (100 * x).toFixed(2) + '%'

function PromptSwitch({ cold, setCold }: PromptProps) {
  return (
    <div className="dmSwitch" role="group" aria-label="Clue in the sentence">
      {['fire', 'snowstorm'].map((word, i) => (
        <button key={word} aria-pressed={cold === !!i} onClick={() => setCold(!!i)}>
          {word}
        </button>
      ))}
    </div>
  )
}

function HeadTrace({ cold, setCold, head, setHead, query, setQuery }: DecoderMathProps) {
  const [source, setSource] = useState(3)
  const { words, vectors, rows } = language(cold, 1, true, head, query)
  const { scores, weights, keys, context } = rows[query]
  const q = keys[query]
  const k = keys[source]
  const raw = q[0] * k[0] + q[1] * k[1]
  const max = Math.max(...scores)
  const masses = scores.map((s) => Math.exp(s - max))
  const contribution = (i: number) => keys[i].map((v) => weights[i] * v)
  const masked = source > query
  return (
    <figure className="decoderMath">
      <div className="dmSheet">
        <div className="dmTools">
          <div className="dmSwitch" role="group" aria-label="Attention head">
            {heads.map((name, i) => (
              <button key={name} aria-pressed={head === i} onClick={() => setHead(i)}>
                {name}
              </button>
            ))}
          </div>
          <PromptSwitch cold={cold} setCold={setCold} />
        </div>
        <div className="dmQuery">
          <label>
            Read from
            <select value={query} onChange={(e) => setQuery(Number(e.target.value))}>
              {words.map((w, i) => (
                <option key={w} value={i}>
                  {i + 1} · {w}
                </option>
              ))}
            </select>
          </label>
          <span>
            {vectors[query].map((x, i) => (
              <b key={i} className={Math.floor(i / 2) === head ? 'dmActive' : ''}>
                {x}
              </b>
            ))}
            → q = {pair(q)}
          </span>
        </div>
        <div className="dmSources">
          <div className="dmRow dmTitles">
            <span>Source</span>
            <span>Score</span>
            <span>Weight</span>
            <span>Weight × value</span>
          </div>
          {words.map((w, i) => (
            <button className="dmRow" key={w} aria-pressed={source === i} onClick={() => setSource(i)}>
              <span>{w}</span>
              <span>{i > query ? '−∞' : fmt(scores[i])}</span>
              <span className="dmMeter">
                <i style={{ width: weights[i] * 100 + '%' }} />
                {i > query ? 'masked' : pct(weights[i])}
              </span>
              <span>{pair(contribution(i))}</span>
            </button>
          ))}
          <div className="dmRow dmSum">
            <span>Head output</span>
            <span>100%</span>
            <span>{pair(context)}</span>
          </div>
        </div>
        <div className="dmDetail" aria-live="polite">
          <strong>
            {words[query]} reads {words[source]} · key = value = {pair(k)}
          </strong>
          <div>
            <span>Match</span>({q[0]} × {k[0]} + {q[1]} × {k[1]}) / √2 ≈ {fmt(raw / Math.SQRT2)}
          </div>
          {masked ? (
            <div>
              <span>Mask</span>
              Position {source + 1} comes after {query + 1}. Replace the score with −∞ so its exponential
              is zero.
            </div>
          ) : (
            <>
              <div>
                <span>Scale</span>
                <span>
                  e
                  <sup>
                    {fmt(scores[source])} − {fmt(max)}
                  </sup>{' '}
                  ≈ {fmt(masses[source])}
                </span>
              </div>
              <div>
                <span>Sum</span>
                {masses.map(fmt).join(' + ')} ≈ {fmt(sum(masses))}
              </div>
              <div>
                <span>Weight</span>
                {fmt(masses[source])} / {fmt(sum(masses))} ≈ {pct(weights[source])}
              </div>
            </>
          )}
          <div>
            <span>Send</span>
            {pct(weights[source])} × {pair(k)} ≈ {pair(contribution(source))}
          </div>
        </div>
      </div>
      <figcaption>
        Select a source to check the arithmetic. Try <strong>We</strong>. Its weight takes up part of the
        budget even though it sends two zeros. Then read from <strong>saw</strong> and select{' '}
        <strong>
          <SizedText options={['fire', 'snowstorm']} active={Number(cold)} />
        </strong>{' '}
        to inspect the mask. Displayed numbers are rounded.
      </figcaption>
    </figure>
  )
}

function BlockTrace({ cold, setCold }: PromptProps) {
  const [d, setD] = useState(2)
  const { vectors, joined, residual, hidden, output, logits, predictions } = language(
    cold,
    1,
    true,
    1,
    5,
  )
  const x = vectors[5]
  const rows: [string, number[]][] = [
    ['Input', x],
    ['Heads', joined],
    ['Sum', residual],
    ['ReLU', hidden],
    ['Output', output],
  ]
  const denominator = sum(logits.map((s) => Math.exp(s)))
  return (
    <>
      <figure className="decoderMath">
        <div className="dmSheet">
          <div className="dmTools">
            <strong>Final position · felt</strong>
            <PromptSwitch cold={cold} setCold={setCold} />
          </div>
          <div className="dmChannels">
            <div className="dmGrid dmTitles">
              <span />
              <span>Setting</span>
              <span>Temperature</span>
            </div>
            <div className="dmGrid">
              <span />
              {channels.map((c, i) => (
                <button key={c} onClick={() => setD(i)} aria-pressed={d === i}>
                  {c}
                </button>
              ))}
            </div>
            {rows.map(([label, values]) => (
              <div key={label} className="dmGrid">
                <span>{label}</span>
                {values.map((value, i) => (
                  <span className={d === i ? 'dmActive' : ''} key={i}>
                    {fmt(value)}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="dmDetail" aria-live="polite">
            <strong>Follow the {channels[d]} coordinate</strong>
            <div>
              <span>Add</span>
              {x[d]} + {fmt(joined[d])} ≈ {fmt(residual[d])}
            </div>
            <div>
              <span>ReLU</span>max(0, {fmt(residual[d])} − 1) ≈ {fmt(hidden[d])}
            </div>
            <div>
              <span>Add back</span>
              {fmt(residual[d])} + 0.5 × {fmt(hidden[d])} ≈ {fmt(output[d])}
            </div>
          </div>
        </div>
        <figcaption>
          Choose a column. The feed-forward layer adds half the excess above 1. Below that threshold the
          residual carries the entire signal through. Switch the clue and watch which coordinate crosses
          1.
        </figcaption>
      </figure>
      <p>
        Which word comes next? Give each candidate a raw score, or <strong>logit</strong>. Here “warm”
        gets heat plus a small indoor bonus. “Cold” gets cold plus an outdoor bonus. “Tired” gets a fixed
        1. A trained decoder learns a scoring vector for each vocabulary entry.
      </p>
      <figure className="decoderMath">
        <div className="dmSheet">
          <div className="dmTools">
            <strong>We saw a … and felt</strong>
            <PromptSwitch cold={cold} setCold={setCold} />
          </div>
          <div className="dmReadout">
            {answers.map((word, i) => (
              <div key={word}>
                <strong>{word}</strong>
                <span>
                  {i === 2 ? (
                    '1 (bias)'
                  ) : (
                    <>
                      {fmt(output[i + 2])} + 0.3 × {fmt(output[i])} ≈ {fmt(logits[i])}
                    </>
                  )}
                </span>
                <b>{pct(predictions[i])}</b>
                <div>
                  <i style={{ width: predictions[i] * 100 + '%' }} />
                </div>
              </div>
            ))}
          </div>
          <div className="dmDetail">
            <div>
              <span>P(warm)</span>
              <span>
                e<sup>{fmt(logits[0])}</sup> / {fmt(denominator)} ≈ {pct(predictions[0])}
              </span>
            </div>
          </div>
        </div>
        <figcaption>
          Softmax again. This time the denominator sums the three exponentiated word scores. Earlier it
          summed over visible positions. Swap the clue and compare the two sets of weights.
        </figcaption>
      </figure>
      <details className="answerFold">
        <summary>
          Why does the prediction flip while the attention weights stay identical? <ChevronDown />
        </summary>
        <p>
          In the temperature head, [0.75, 0.75] gives the same dot product with [2, 0] and [0, 2]. The
          setting head has the same symmetry. Every score at “felt” stays fixed, yet the clue sends its
          weight into the opposite coordinate. The final scores for warm and cold trade places. A map of
          attention weights alone misses what the values carried.
        </p>
      </details>
    </>
  )
}

export function DecoderMath(props: DecoderMathProps) {
  return (
    <>
      <h2 id="derivation">How does “felt” pick up a clue?</h2>
      <p>
        Each position asks a question with a <strong>query</strong> (q). Each possible source offers a{' '}
        <strong>key</strong> (k) to match against and a <strong>value</strong> (v) to send. A head is one
        such lookup, repeated at every position.
      </p>
      <p>
        For temperature, take the last two numbers of each token. For setting, take the first two. Here
        q, k and v use the same pair for a given token. Usually three learned matrices project the same
        input into three different vectors.
      </p>
      <p>
        Multiply matching coordinates and add them to get a <strong>dot product</strong>. Divide by √2
        for our two coordinates. Hide future positions. <strong>Softmax</strong> turns each score into a
        positive number by raising e (about 2.72) to that power, then divides by the total. Multiply each
        value by its share and add down the last column.
      </p>
      <HeadTrace {...props} />
      <details className="answerFold">
        <summary>
          How does one lookup become a matrix equation? <ChevronDown />
        </summary>
        <p>
          Stack the six queries as rows of Q, the keys as rows of K and the values as rows of V. Each
          matrix is 6 × 2. Turn K sideways so each key becomes a column. The product QKᵀ is now a 6 × 6
          grid of dot products. Each row answers “where can this query read?”
        </p>
        <p>
          <strong>Head = softmax(QKᵀ / √2 + M) V.</strong> The mask M adds −∞ above the diagonal and zero
          everywhere else. Softmax runs across each row. Multiplying those six rows of weights by V
          returns six two-number answers. Change “Read from” to inspect one row at a time.
        </p>
      </details>
      <details className="answerFold">
        <summary>
          Why divide by √2 and subtract the largest score? <ChevronDown />
        </summary>
        <p>
          Suppose the query and key components are independent, centered and have variance 1. Each
          product has variance 1. Adding d independent products gives variance d, so a typical score
          spreads out by √d. Dividing by √d keeps that spread near 1. This is a rule of thumb for wide
          heads. Our hand-picked numbers do not satisfy all those assumptions.
        </p>
        <p>
          Softmax exponentiates each score and divides by the sum of all exponentials. A lead of 1 gives
          about 2.72 times the weight. A lead of 10 gives over 22,000 times the weight. Very large gaps
          push a winning share p toward 1, where its sensitivity to its own score, p(1 − p), nearly
          vanishes.
        </p>
        <p>
          For numerical stability, subtract the row maximum m before exponentiating every score.
          Multiplying numerator and denominator by the same e<sup>−m</sup> cancels exactly in real
          arithmetic. The largest exponential is now 1, avoiding overflow. Masked entries contribute e
          <sup>−∞</sup> = 0.
        </p>
      </details>
      <h2 id="residual">From two heads to one prediction</h2>
      <p>
        Return to <strong>felt</strong>. Both heads read in parallel, each with its own weights. Put
        their two-number answers side by side to recover four coordinates. A learned output matrix
        usually mixes them. Here it is the identity, so the numbers pass through unchanged.
      </p>
      <p>
        A <strong>residual connection</strong> adds that update to the original vector. Next, a
        feed-forward network works on each position separately. Ours subtracts 1, clips negatives to zero
        with <strong>ReLU</strong>, then halves the result. A second residual connection adds this update
        back.
      </p>
      <BlockTrace cold={props.cold} setCold={props.setCold} />
    </>
  )
}
