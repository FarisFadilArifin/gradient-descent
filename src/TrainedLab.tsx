import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Download } from 'lucide-react'
import { Skeleton } from './Loading'
import { trials } from './trialSpec'
import { number } from './ModelResearchSpec'
import { LiveGru } from './LiveGru'
import './trials.css'

import { TrialExamples, type Data } from './TrialExamples'

const format = (n: number) => (n === 0 ? '0' : Math.abs(n) < 0.0001 ? n.toExponential(2) : number(n))
function avg(rows: number[]) {
  return rows.reduce((a, b) => a + b, 0) / rows.length
}
function Results({ id, data }: { id: string; data: Data }) {
  const [model, probe, axis, left, right, reading, initial] = trials[id]
  const [seed, select] = useState(-1),
    [idx, pick] = useState(initial)
  const runs = data.runs
  const selected = seed < 0 ? runs : [runs[seed]]
  const rows = runs[0].rows.map(([x], i) => [
    x,
    ...[1, 2].map((j) => avg(selected.map((r) => r.rows[i][j]))),
  ])
  const separate = id === 'gru' || id === 'resnet'
  const ceiling = Math.max(...rows.flatMap((r) => r.slice(1)))
  const values = rows[idx]
  const title = seed < 0 ? 'Mean of three fits' : 'Seed ' + runs[seed].seed
  return (
    <>
      <div className="trialLabel">
        <strong>{model}</strong>
        <select aria-label="Training run" value={seed} onChange={(e) => select(+e.target.value)}>
          <option value={-1}>3-seed mean</option>
          {runs.map((r, j) => (
            <option key={r.seed} value={j}>
              Seed {r.seed}
            </option>
          ))}
        </select>
      </div>
      <TrialExamples data={data} runs={selected} idx={idx} />
      {id === 'transformer' && (
        <p>
          This score measures word order on the final two chapters. We revised the classifier after
          seeing its first results on those chapters, so the score is exploratory.
        </p>
      )}
      <p>{probe}</p>
      <div className="trialPanel">
        <div className="trialMetrics" aria-live="polite">
          {[left, right].map((name, j) => {
            const col = rows.map((r) => r[j + 1]),
              max = (separate ? Math.max(...col) : ceiling) || 1,
              y = (v: number) => 77 - (68 * v) / max
            const x = (i: number) => 9 + (i / (rows.length - 1)) * 214
            return (
              <div key={name}>
                <span>{name}</span>
                <b>{format(values[j + 1])}</b>
                <svg
                  viewBox="0 0 232 86"
                  role="img"
                  aria-label={name + ' at measured settings, zero to ' + format(max) + '. ' + title}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect()
                    pick(
                      Math.max(
                        0,
                        Math.min(
                          rows.length - 1,
                          Math.round(
                            ((((e.clientX - r.left) * 232) / r.width - 9) / 214) * (rows.length - 1),
                          ),
                        ),
                      ),
                    )
                  }}
                >
                  <path d="M9 9H223 M9 43H223 M9 77H223" stroke="var(--border)" fill="none" />
                  <path d={'M' + x(idx) + ' 5V79'} stroke="currentColor" strokeDasharray="3 4" />
                  <polyline
                    points={col.map((v, i) => x(i) + ',' + y(v)).join(' ')}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                  />
                  {col.map((v, i) => (
                    <circle
                      key={i}
                      cx={x(i)}
                      cy={y(v)}
                      r={i === idx ? 5 : 2.7}
                      fill="currentColor"
                      stroke="var(--bg)"
                      strokeWidth={i === idx ? 1.6 : 0}
                    />
                  ))}
                </svg>
                <small>0 – {format(max)}</small>
              </div>
            )
          })}
        </div>
        <label>
          {axis} <b>{format(values[0])}</b>
          <input
            type="range"
            aria-label={axis}
            aria-valuetext={format(values[0])}
            min="0"
            max={rows.length - 1}
            step="1"
            value={idx}
            onChange={(e) => pick(+e.target.value)}
            style={{ '--pos': (100 * idx) / (rows.length - 1) + '%' } as CSSProperties}
          />
        </label>
        <div className="trialAxis">
          <span>{format(rows[0][0])}</span>Measured settings<span>{format(rows.at(-1)![0])}</span>
        </div>
      </div>
      {id === 'gru' && (
        <>
          <p>
            <b>Forecast error</b> &nbsp;{format(rows[0][1])} → {format(rows.at(-1)![1])} thousand
            passengers. Lower is better. State change averages absolute differences over 16 units, eight
            months and {data.heldOut} forecasts.
          </p>
          <LiveGru
            seed={seed < 0 ? 0 : seed}
            seedNumber={runs[seed < 0 ? 0 : seed].seed}
            alpha={values[0]}
            useEndpoint={() => pick(rows.length - 1)}
          />
        </>
      )}
      <p>{reading}</p>
      <details className="trialDetails">
        <summary>Training record &amp; weights</summary>
        <p>{data.split}</p>
        <p>
          {data.training} {runs[0].params.toLocaleString('en-US')} parameters per fit. The slider selects
          recorded measurements, equally spaced by setting index.{' '}
          {separate
            ? 'These two quantities have different units and separate scales.'
            : 'Both plots use the same vertical scale.'}
        </p>
        <table>
          <caption>{data.objective}</caption>
          <thead>
            <tr>
              <th>Seed</th>
              <th>Before</th>
              <th>After</th>
              <th>Held out</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((r) => (
              <tr key={r.seed}>
                <td>{r.seed}</td>
                <td>{format(r.before)}</td>
                <td>{format(r.after)}</td>
                <td>{format(r.test)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Use Python 3.12, torch {data.torch}, NumPy 2.5.5 and scikit-learn {data.sklearn}
          {data.graph ? ' with NetworkX 3.7' : ''}. Save all linked files together. Verify the weights
          with <code>python train.py {id} --replay</code>. To train fresh copies, run{' '}
          <code>python train.py {id}</code> in a separate folder.
        </p>
        <div className="trialLinks">
          {[
            ['train.py', 'Runner'],
            ...data.files.map((file) => [file, file]),
            [id + '.pt', 'Weights'],
            [id + '.json', 'Results'],
          ].map(([file, text]) => (
            <a href={'./trials/' + file} key={text} download={file}>
              <Download size={15} />
              {text}
            </a>
          ))}
        </div>
      </details>
      <details className="trialDetails">
        <summary>All settings · {title}</summary>
        <table>
          <thead>
            <tr>
              {[axis, left, right].map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                {row.map((n, i) => (
                  <td key={i}>{format(n)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}

export function TrainedLab({ id, children }: { id: string; children?: ReactNode }) {
  const [data, set] = useState<Data>(),
    [failed, fail] = useState(false),
    [theory, show] = useState(false)
  useEffect(() => {
    const a = new AbortController()
    fail(false)
    fetch('./trials/' + id + '.json', { signal: a.signal })
      .then((r) => {
        if (!r.ok) throw Error()
        return r.json()
      })
      .then((d) => {
        if (d.id !== id) throw Error()
        set(d)
      })
      .catch(() => {
        if (!a.signal.aborted) fail(true)
      })
    return () => a.abort()
  }, [id])
  return (
    <div className="trainedLab">
      {children ? (
        <div role="group" className="trialTabs" aria-label="Choose evidence">
          <button aria-pressed={!theory} onClick={() => show(false)}>
            Trained model
          </button>
          <button aria-pressed={theory} onClick={() => show(true)}>
            Theory &amp; derivation
          </button>
        </div>
      ) : (
        <h3>Test it on a trained network</h3>
      )}
      <div hidden={theory}>
        {data?.id === id ? (
          <Results key={id} id={id} data={data} />
        ) : failed ? (
          <p role="alert">Could not read the saved measurements. Reload this lesson to retry.</p>
        ) : (
          <Skeleton layout="panel" label="Loading the three training runs" />
        )}
      </div>
      {children && <div hidden={!theory}>{children}</div>}
    </div>
  )
}
