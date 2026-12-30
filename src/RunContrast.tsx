import { useState } from 'react'
import { ArrowLeftRight, Download } from 'lucide-react'
import type { Investigation } from './investigation'
import type { Row } from './investigations'
import { contrast } from './workbench'
import './workbench.css'

const show = (n: number) => Number(n.toPrecision(6)).toString()
const delta = (n: number) => (n > 0 ? '+' : '') + show(n)
export function RunContrast({
  rows,
  spec,
  source,
  slug,
  edited,
}: {
  rows: Row[]
  spec: Investigation
  source: string
  slug: string
  edited: boolean
}) {
  const [[i, j], pair] = useState([0, rows.length - 1])
  const { a, b, u, v, s, t, da, db, gapA, gapB, swing, crosses, tie } = contrast(rows, i, j)
  const unit = spec.unit.startsWith('%') ? 'percentage points' : spec.unit
  const [left, right] = spec.series
  const file = JSON.stringify(
    {
      lesson: slug,
      question: spec.question,
      axis: spec.axis,
      series: spec.series,
      unit: spec.unit,
      source,
      rows,
      edited,
      selectedInputs: [a, b],
      change: [da, db],
      gapChange: swing,
    },
    null,
    2,
  )
  return (
    <details className="runContrast">
      <summary>Compare two settings</summary>
      <p>
        Does changing {spec.axis.toLowerCase()} move both results equally? Select two measured settings.
        The gap is the first result minus the second.
        {spec.unit.startsWith('%') ? ' Gaps and changes are in percentage points.' : ''}
      </p>
      <div className="comparisonInputs">
        {[i, j].map((idx, k) => (
          <label key={k}>
            {k ? 'To' : 'From'}
            <select
              value={idx}
              onChange={(e) => {
                const n = Number(e.currentTarget.value)
                pair(n === (k ? i : j) ? [j, i] : k ? [i, n] : [n, j])
              }}
            >
              {rows.map((r, n) => (
                <option key={n} value={n}>
                  {r[0]}
                </option>
              ))}
            </select>
          </label>
        ))}
        <button type="button" aria-label="Swap settings" onClick={() => pair([j, i])}>
          <ArrowLeftRight size={16} />
        </button>
      </div>
      <table>
        <thead>
          <tr>
            <th>{spec.unit}</th>
            <th>{show(a)}</th>
            <th>{show(b)}</th>
            <th>Change</th>
          </tr>
        </thead>
        <tbody>
          {[
            [left, u, s, da],
            [right, v, t, db],
            ['Gap', gapA, gapB, swing],
          ].map(([l, x, y, d], idx) => (
            <tr key={idx}>
              <th>{l}</th>
              <td>{show(+x)}</td>
              <td>{show(+y)}</td>
              <td>{delta(+d)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status">
        <b>
          {swing === 0
            ? 'The gap stays the same at the two endpoints.'
            : 'The gap changes by ' + delta(swing) + ' ' + unit + '.'}
        </b>{' '}
        {crosses
          ? 'Each series is higher at least once in this interval. Look for the setting that reverses their order.'
          : tie
            ? 'The series tie at one or more measured settings.'
            : 'The same series stays higher at every sampled setting in this interval.'}
      </p>
      <p>
        These are measured differences. To attribute them to one change, check the code for anything else
        that changed with the setting. A single run cannot establish how much the result varies across
        seeds.
      </p>
      <a
        className="saveRun"
        href={'data:application/json;charset=utf-8,' + encodeURIComponent(file)}
        download={slug + '-comparison.json'}
      >
        <Download size={15} />
        Save data and Python
      </a>
    </details>
  )
}
