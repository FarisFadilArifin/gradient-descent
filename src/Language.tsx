import { useLabState } from './Lab'
import { MessageSquareText, ArrowDown, Layers } from 'lucide-react'
import { Lab, Slider, Toggle, Choice, Formula, Stats, num, percent, usePlay, vec } from './Lab'
import { language } from './math'

const heads = ['Setting', 'Temperature']
const words = ['warm', 'cold', 'tired']
export function Language({ decoder = false }: { decoder?: boolean }) {
  const [cold, swap] = useLabState('cold', false)
  const [temp, scale] = useLabState('temp', 1)
  const [masked, mask] = useLabState('masked', true)
  const [query, select] = useLabState('query', 5)
  const [head, change] = useLabState('head', 1)
  const [stage, advance] = useLabState('stage', 0)
  const a = language(cold, temp, masked, head, query)
  const row = a.rows[query]
  const best = row.weights.indexOf(Math.max(...row.weights))
  const next = a.predictions.indexOf(Math.max(...a.predictions))
  const player = usePlay(
    () => (decoder ? advance((i) => Math.min(3, i + 1)) : select((i) => Math.min(5, i + 1))),
    decoder ? stage === 3 : query === 5,
    1500,
  )
  function reset() {
    swap(false)
    scale(1)
    mask(true)
    select(5)
    change(1)
    advance(0)
  }
  const steps = [
    ['Token embedding', vec(a.vectors[5]), 'Start with the four coordinates for “felt”.'],
    ['Two attention heads', vec(a.joined), 'Join the setting and temperature mixtures.'],
    [
      'Residual + feed-forward',
      vec(a.output),
      'Add context, apply the small feed-forward layer and add its result.',
    ],
    ['Next-word scores', vec(a.logits), 'Apply softmax to compare warm, cold and tired.'],
  ]
  return (
    <Lab
      title={decoder ? 'Next-word prediction' : 'Attention map'}
      icon={decoder ? Layers : MessageSquareText}
      player={player}
      reset={reset}
      heading={decoder ? 'Decoder controls' : 'Attention controls'}
      replay={() => (decoder ? advance(0) : select(0))}
      controls={
        <>
          <Choice
            label="Context"
            options={['Fire', 'Snowstorm']}
            value={Number(cold)}
            change={(i) => swap(!!i)}
          />
          {!decoder && <Choice label="Head" options={heads} value={head} change={change} />}
          <Slider
            label="Attention temperature"
            min={0.2}
            max={2}
            value={temp}
            step={0.1}
            display={num(temp, 1)}
            onChange={scale}
          />
          {!decoder && <Toggle label="Causal mask" on={masked} change={() => mask(!masked)} />}
          <p>
            {decoder
              ? steps[stage][2]
              : 'Select a query word. Each shaded cell shows how much of that column’s value reaches the row.'}
          </p>
        </>
      }
      stats={
        <Stats
          items={
            decoder
              ? [
                  ['Stage', stage + 1 + ' / 4'],
                  ['Next word', words[next]],
                  ['Probability', percent(a.predictions[next])],
                ]
              : [
                  ['Query', a.words[query]],
                  ['Top key', a.words[best]],
                  ['Weight', percent(row.weights[best])],
                ]
          }
        />
      }
      challenge={
        decoder
          ? 'Switch the context to snowstorm and make “cold” exceed 75% by lowering the attention temperature.'
          : 'Select “felt” and the temperature head. Make the fourth token receive over 75% of the attention.'
      }
      success={
        decoder ? cold && a.predictions[1] > 0.75 : query === 5 && head === 1 && row.weights[3] > 0.75
      }
      math={
        decoder ? (
          <>
            <p>Concatenate the two contexts and add the original vector.</p>
            <Formula>
              r = {vec(a.residual)}
              <br />h = ReLU(r − 1) = {vec(a.hidden)}
              <br />y = r + 0.5 h = {vec(a.output)}
            </Formula>
            <p>Warm uses y₃ + 0.3y₁. Cold uses y₄ + 0.3y₂. Tired has a fixed score of 1.</p>
            <Formula>
              softmax({vec(a.logits)})<br />≈ {vec(a.predictions)}
            </Formula>
          </>
        ) : (
          <>
            <p>
              The selected query is {vec(row.keys[query])}. Compare it with the key for “{a.words[best]}”{' '}
              {vec(row.keys[best])}.
            </p>
            <Formula>
              score = (q · k) / (√2 × {temp})<br />= {num(row.scores[best], 3)}
              <br />
              softmax weight = {percent(row.weights[best])}
            </Formula>
            <p>
              For this head, values equal keys. The weighted average of all visible values gives context{' '}
              {vec(row.context)}.
            </p>
          </>
        )
      }
      detail={
        <>
          <h3>{decoder ? 'What this miniature decoder leaves out' : 'Trace the selected row'}</h3>
          {decoder ? (
            <p>
              The example uses hand-written embeddings, two identity head projections, one simplified
              block and three possible continuations. It omits position information, normalization and
              training. The output probabilities illustrate a calculation, not language fluency.
            </p>
          ) : (
            <>
              <p>
                Each token has four hand-set values. The setting head reads the first two. The
                temperature head reads the last two. Masked keys are excluded before softmax. The
                resulting context is {vec(row.context)}.
              </p>
              <table>
                <thead>
                  <tr>
                    <th>Key</th>
                    <th>Vector</th>
                    <th>Score</th>
                    <th>Weight</th>
                  </tr>
                </thead>
                <tbody>
                  {a.words.map((w, i) => (
                    <tr key={w}>
                      <td>{w}</td>
                      <td>{vec(row.keys[i])}</td>
                      <td>{Number.isFinite(row.scores[i]) ? num(row.scores[i], 2) : 'Masked'}</td>
                      <td>{percent(row.weights[i])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </>
      }
      legend={
        <div className="sentence">
          {a.words.map((w, i) =>
            decoder ? (
              <b key={w}>{w}</b>
            ) : (
              <button
                key={w}
                aria-pressed={i === query}
                onClick={() => {
                  player.waitForInput()
                  select(i)
                }}
              >
                {w}
              </button>
            ),
          )}
          {decoder && <b>…</b>}
        </div>
      }
    >
      {decoder ? (
        <div className="decoder">
          {steps.map(([s, v], i) => (
            <div key={s}>
              {i !== 0 && <ArrowDown />}
              <button
                className={stage === i ? 'current' : ''}
                onClick={() => {
                  player.waitForInput()
                  advance(i)
                }}
              >
                <strong>{s}</strong>
                <code>{v}</code>
              </button>
            </div>
          ))}
          <div className="bars">
            {a.predictions.map((p, i) => (
              <div key={i}>
                <span>{words[i]}</span>
                <div>
                  <i style={{ width: percent(p) }} />
                </div>
                <b>{percent(p)}</b>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="attention">
          <small>Keys →</small>
          <div className="matrix">
            <span />
            {a.words.map((w) => (
              <span key={w}>{w}</span>
            ))}
            {a.rows.map((r, i) => (
              <div key={i} className={'matrix-row ' + (i === query ? 'chosen' : '')}>
                <button
                  onClick={() => {
                    player.waitForInput()
                    select(i)
                  }}
                >
                  {a.words[i]}
                </button>
                {r.weights.map((v, j) => (
                  <span
                    key={j}
                    style={{ background: 'color-mix(in srgb, var(--accent) ' + v * 87 + '%,var(--bg))' }}
                  >
                    {masked && j > i ? '–' : percent(v)}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <small>Queries ↓ · Darker cells carry more weight</small>
        </div>
      )}
    </Lab>
  )
}
