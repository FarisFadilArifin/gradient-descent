import { useState } from 'react'
import { ArrowRight, ChevronDown, Download } from 'lucide-react'
import runs from './ablationRuns.json'
import { useSaved } from './memory'

export function pairedResults(block: number) {
  const index = 1 << (block - 1)
  return runs.map(({ seed, plain, residual }) => {
    const p = (plain[0][0] - plain[index][0]) / 8
    const r = (residual[0][0] - residual[index][0]) / 8
    return { seed, p, r, difference: p - r }
  })
}
const blocks = [1, 2, 3, 4, 5]
const csv = [
  'block,seed,plain_drop_pp,residual_drop_pp,plain_minus_residual_pp',
  ...blocks.flatMap((i) => pairedResults(i).map((r) => [i, r.seed, r.p, r.r, r.difference].join(','))),
].join('\n')
const outcomes = [
  'Plain loses more in every run',
  'Residual loses more in every run',
  'It depends on the run',
]
const format = (n: number) => Number(n.toFixed(3))
type Plan = { first: number; prediction: number }
export function PairedStudy() {
  const [plan, save] = useSaved<Plan | null>('paired-study', null)
  const [block, choose] = useState(plan?.first ?? 1)
  const [answer, select] = useState(plan?.prediction ?? -1)
  const [explanation, write] = useSaved('paired-study-notes', '')
  const rows = pairedResults(block)
  const plus = rows.filter((r) => r.difference > 0).length
  const mean = (data: typeof rows) => data.reduce((s, r) => s + r.difference, 0) / data.length
  const jackknife = rows.map((row) => mean(rows.filter((r) => row.seed !== r.seed)))
  const initial = pairedResults(plan?.first ?? 1)
  const actual = initial.every((r) => r.difference > 0)
    ? 0
    : initial.every((r) => r.difference < 0)
      ? 1
      : 2
  return (
    <details className="pairedStudy">
      <summary>
        <span>Capstone</span>
        <strong>Does a shortcut always protect a network?</strong>
        <ChevronDown size={18} />
      </summary>
      <section>
        <p>
          Two networks learned to sort points on a spiral. They started from matching weights and saw the
          same batches. Only one adds a shortcut around each block. What happens if we bypass one block
          after training?
        </p>
        <p>
          Compare each model with its own intact accuracy on 800 held-out points. One pair shares a
          training seed, the number that sets the random choices. We have {rows.length} pairs.
        </p>
        <fieldset>
          <legend>{plan ? 'Explore another block' : 'Choose a block to bypass'}</legend>
          {blocks.map((i) => (
            <button key={i} aria-pressed={block === i} onClick={() => choose(i)}>
              {i}
            </button>
          ))}
        </fieldset>
        {!plan ? (
          <>
            <fieldset className="planOptions">
              <legend>Which result do you expect?</legend>
              {outcomes.map((o, i) => (
                <button key={o} aria-pressed={answer === i} onClick={() => select(i)}>
                  {o}
                </button>
              ))}
            </fieldset>
            <button
              className="revealStudy"
              disabled={answer < 0}
              onClick={() => save({ first: block, prediction: answer })}
            >
              Record prediction and see results <ArrowRight size={16} />
            </button>
          </>
        ) : (
          <>
            <p className="planResult">
              <b>Your first prediction for block {plan.first}</b> · {outcomes[plan.prediction]}.{' '}
              {actual === plan.prediction
                ? 'The recorded pairs agree.'
                : 'The recorded result was different. ' + outcomes[actual] + '.'}
            </p>
            <div aria-live="polite">
              <table>
                <caption>Block {block} · Accuracy lost in percentage points</caption>
                <thead>
                  <tr>
                    <th>Seed</th>
                    <th>Plain</th>
                    <th>Residual</th>
                    <th>Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.seed}>
                      <th>{r.seed}</th>
                      <td>{r.p}</td>
                      <td>{r.r}</td>
                      <td>
                        {r.difference > 0 ? '+' : ''}
                        {r.difference}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                Plain lost more in{' '}
                <strong>
                  {plus} of {rows.length} pairs
                </strong>
                . Subtract the residual drop from the plain drop in each row. The average difference is{' '}
                <strong>{format(mean(rows))} points</strong>.
              </p>
              <p>
                Leave out one seed at a time. The mean ranges from {format(Math.min(...jackknife))} to{' '}
                {format(Math.max(...jackknife))} points. This checks sensitivity to individual runs. It
                is not a confidence interval.
              </p>
            </div>
            <p>
              {block === 1
                ? 'For seed 43, the residual model lost more. One reversal rules out “always” even though the mean favors shortcuts.'
                : 'Now try block 1. Look for a sign change in the last column. Can a positive average hide an exception?'}
            </p>
            <label className="researchNote">
              What claim can you defend?
              <textarea
                maxLength={3000}
                rows={3}
                value={explanation}
                onChange={(e) => write(e.target.value)}
                placeholder="Name the block, the comparison, a limitation and a follow-up test."
              />
            </label>
            <p>
              These are recorded runs of small dense networks. A new image dataset, more seeds or a block
              that changes shape could give a different result. Treat blocks you picked after seeing the
              scores as exploratory. Test those claims again on fresh runs.
            </p>
            <div className="studySources">
              <a href="#case-resnet">Inspect the training setup</a>
              <a href="https://arxiv.org/abs/1605.06431" target="_blank" rel="noreferrer">
                Read Veit et al.
              </a>
              <a
                download="paired-blocks.csv"
                href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
              >
                <Download size={14} /> All 15 pairs
              </a>
              <a
                download="block-study.txt"
                href={
                  'data:text/plain;charset=utf-8,' +
                  encodeURIComponent(
                    [
                      'Original block ' + plan.first,
                      outcomes[plan.prediction],
                      'Current block ' + block,
                      explanation,
                      csv,
                    ].join('\n\n'),
                  )
                }
              >
                Download notes
              </a>
            </div>
          </>
        )}
      </section>
    </details>
  )
}
