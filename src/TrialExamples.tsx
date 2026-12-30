import { useState, type CSSProperties } from 'react'
import './trialExamples.css'
export type Run = {
  seed: number
  params: number
  before: number
  after: number
  test: number
  rows: [number, number, number][]
  answer?: string
  accuracy?: number
  iou?: number
  forecast?: number[]
  groups?: number[][]
  predictions?: string[]
  outputs?: number[][]
  restored?: number[][][]
}
export type Data = {
  id: string
  train: number
  heldOut: number
  torch: string
  sklearn: string
  runs: Run[]
  files: string[]
  dataset: string
  source: string
  unit: string
  split: string
  objective: string
  training: string
  months?: string[]
  baseline?: number[]
  actual?: number[]
  baselineMAE?: number
  waveform?: number[]
  graph?: { points: [number, number][]; edges: [number, number][]; labels: number[]; train: number[] }
  textSample?: { prompt: string; target: string }
  samples?: { pixels: number[]; label: string }[]
}
const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length
export function month(s: string) {
  return new Date(s + '-01T12:00:00Z').toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
export function Forecast({
  actual,
  forecast,
  months,
  baseline,
  index,
  choose,
}: {
  actual: number[]
  forecast: number[]
  months: string[]
  baseline: number[]
  index: number
  choose: (i: number) => void
}) {
  const all = [...actual, ...forecast, ...baseline],
    lo = Math.floor(Math.min(...all) / 50) * 50,
    hi = Math.ceil(Math.max(...all) / 50) * 50
  const x = (i: number) => 39 + (i * 461) / (months.length - 1)
  const y = (value: number) => 12 + ((hi - value) * 119) / (hi - lo)
  return (
    <div className="forecastExample">
      <strong>{month(months[index])} · thousands of passengers</strong>
      <div className="forecastKeys">
        {['Actual', 'Forecast', 'Last year'].map((s, j) => (
          <span key={s}>
            {s} <b>{+[actual, forecast, baseline][j][index].toFixed(1)}</b>
          </span>
        ))}
      </div>
      <svg
        viewBox="0 0 510 145"
        role="img"
        aria-label="Passenger counts, one-month forecasts and last year’s counts over two years"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          choose(
            Math.max(
              0,
              Math.min(
                months.length - 1,
                Math.round(
                  ((((e.clientX - rect.left) * 510) / rect.width - 39) / 461) * (months.length - 1),
                ),
              ),
            ),
          )
        }}
      >
        {[lo, (lo + hi) / 2, hi].map((v) => (
          <g key={v}>
            <text x="32" y={y(v) + 5} textAnchor="end" fontSize="15" fill="var(--muted)">
              {v}
            </text>
            <line x1="39" x2="500" y1={y(v)} y2={y(v)} stroke="var(--border)" />
          </g>
        ))}
        <line x1={x(index)} x2={x(index)} y1="5" y2="140" stroke="var(--muted)" />
        {[baseline, actual, forecast].map((values, j) => (
          <g key={j} stroke={['var(--muted)', 'var(--ink)', 'var(--deep)'][j]}>
            <polyline
              points={values.map((v, i) => x(i) + ',' + y(v)).join(' ')}
              fill="none"
              strokeWidth={j === 0 ? 1.6 : 2.8}
              strokeDasharray={j === 0 ? '4 4' : undefined}
            />
            <circle cx={x(index)} cy={y(values[index])} r="4" strokeWidth="3" fill="var(--bg)" />
          </g>
        ))}
      </svg>
      <input
        type="range"
        aria-label="Forecast month"
        aria-valuetext={month(months[index])}
        min={0}
        max={months.length - 1}
        value={index}
        onChange={(e) => choose(e.target.valueAsNumber)}
        style={{ '--pos': (index * 100) / (months.length - 1) + '%' } as CSSProperties}
      />
      <div className="trialAxis">
        <span>{month(months[0])}</span>
        <span>{month(months.at(-1)!)}</span>
      </div>
    </div>
  )
}
function Photo({ pixels, name }: { pixels: number[]; name: string }) {
  return (
    <svg viewBox="0 0 16 16" role="img" aria-label={name} shapeRendering="crispEdges">
      {Array.from({ length: 256 }, (_, i) => (
        <rect
          key={i}
          x={i % 16}
          y={Math.floor(i / 16)}
          width="1"
          height="1"
          fill={'rgb(' + pixels.slice(i * 3, i * 3 + 3).join(',') + ')'}
        />
      ))}
    </svg>
  )
}
function Graph({ graph, runs }: { graph: NonNullable<Data['graph']>; runs: Run[] }) {
  const [node, select] = useState(2)
  const { points, edges, train, labels } = graph
  const project = (axis: number, span: number) => {
    const values = points.map((p) => p[axis])
    const min = Math.min(...values),
      max = Math.max(...values)
    return (i: number) => 17 + ((values[i] - min) * (span - 34)) / (max - min)
  }
  const x = project(0, 396),
    y = project(1, 250)
  const adjacent = (i: number) => edges.some((e) => e.includes(node) && e.includes(i))
  const choices = runs.map((r) => r.groups!.map((g) => (g[node] ? 'B' : 'A')).join(' / '))
  return (
    <div className="trialGraph">
      <svg
        viewBox="0 0 396 250"
        role="img"
        aria-label="Club members and their ties. Blue and green show the actual groups."
      >
        {edges.map(([a, b]) => (
          <line
            key={a + '-' + b}
            x1={x(a)}
            x2={x(b)}
            y1={y(a)}
            y2={y(b)}
            stroke={a === node || b === node ? 'var(--deep)' : 'var(--border)'}
            strokeWidth={a === node || b === node ? 2.5 : 1.3}
          />
        ))}
        {points.map((_, i) => (
          <g key={i} onClick={() => select(i)}>
            {node === i && (
              <circle cx={x(i)} cy={y(i)} r="12" fill="none" stroke="var(--ink)" strokeWidth="2" />
            )}
            <circle
              cx={x(i)}
              cy={y(i)}
              r={train.includes(i) ? 8 : 6}
              fill={labels[i] ? 'var(--secondDot,#008779)' : 'var(--deep)'}
              opacity={adjacent(i) ? 1 : 0.55}
              stroke={train.includes(i) ? 'var(--ink)' : 'var(--bg)'}
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>
      <label>
        Member{' '}
        <select value={node} onChange={(e) => select(+e.target.value)}>
          {points.map((_, i) => (
            <option key={i} value={i}>
              {i + 1}
            </option>
          ))}
        </select>{' '}
        · {train.includes(node) ? 'Training' : 'Held out'} · Group {labels[node] ? 'B' : 'A'}
      </label>
      <small>
        Predicted {runs[0].groups!.length > 1 ? '(additive / pair) ' : ''} {choices.join(' · ')}
      </small>
      <small>Dark outlines mark the eight training labels. Each result comes from one seed.</small>
    </div>
  )
}
export function TrialExamples({ data, runs, idx }: { data: Data; runs: Run[]; idx: number }) {
  const [index, pick] = useState(0)
  const { textSample, samples, actual, graph, waveform, id } = data
  const one = runs[0]
  const outputs = one.restored?.[idx] ?? one.outputs
  const caption =
    id === 'gan'
      ? 'Generated samples'
      : id === 'simclr'
        ? 'Augmented views'
        : id === 'diffusion'
          ? 'Clean estimates at the selected signal level'
          : 'Reconstructions'
  return (
    <section className="datasetExample" aria-label="Dataset and held-out examples">
      <a target="_blank" href={data.source} rel="noreferrer">
        {data.dataset} ↗
      </a>
      <small>
        {data.train.toLocaleString('en-US')} training · {data.heldOut.toLocaleString('en-US')} held-out{' '}
        {data.unit}
      </small>
      {textSample && (
        <>
          <div className="samplePhrase">
            {textSample.prompt}
            {['gpt', 'llama', 'moe'].includes(id) && ' …'}
          </div>
          <small>
            {id === 'transformer' ? 'Label' : id === 'word2vec' ? 'Observed neighbor' : 'Actual word'}{' '}
            <b>{textSample.target}</b>
          </small>
          <small>
            {one.answer === undefined
              ? ''
              : runs.map((r) => 'Seed ' + r.seed + ' → ' + r.answer).join(' · ')}
          </small>
        </>
      )}
      {actual && id !== 'gru' && (
        <Forecast
          forecast={actual.map((_, i) => avg(runs.map((r) => r.forecast![i])))}
          index={index}
          choose={pick}
          actual={actual}
          months={data.months!}
          baseline={data.baseline!}
        />
      )}
      {waveform && (
        <>
          <svg
            className="waveExample"
            viewBox="0 0 500 74"
            role="img"
            aria-label="An excerpt of the held-out speech waveform"
          >
            <path d="M0 37H500" stroke="var(--border)" />
            <polyline
              points={waveform
                .map((s, i) => (i * 500) / (waveform.length - 1) + ',' + (37 - s * 34))
                .join(' ')}
              stroke="var(--deep)"
              strokeWidth="2.1"
              fill="none"
            />
          </svg>
          <small>Spoken digit · {waveform.length} samples at 8 kHz · amplitude scaled for display</small>
        </>
      )}
      {graph && <Graph graph={graph} runs={runs} />}
      {samples && (
        <>
          <div className="examplePictures">
            {samples.map(({ pixels, label }, i) => (
              <div key={i}>
                <Photo pixels={pixels} name={label} />
                <small>{label}</small>
                {one.predictions && <span>→ {one.predictions[i]}</span>}
              </div>
            ))}
          </div>
          {outputs && (
            <>
              <small>{caption}</small>
              <div className="examplePictures">
                {outputs.map((pixels, i) => (
                  <Photo key={i} pixels={pixels} name={caption + ' ' + (i + 1)} />
                ))}
              </div>
            </>
          )}
          {(one.predictions || outputs) && (
            <small>
              Examples from seed {one.seed}
              {one.predictions ? ' · arrows show predictions' : ''}
            </small>
          )}
          <small>
            Photos © Mihai Oltean · 16 × 16 adaptation ·{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
              CC BY-SA 4.0
            </a>
          </small>
        </>
      )}
      {one.accuracy !== undefined && (
        <strong>
          Held-out accuracy{' '}
          {+(avg(runs.map((r) => r.accuracy!)) * (id === 'transformer' ? 100 : 1)).toFixed(1)}%
        </strong>
      )}
      {one.iou !== undefined && (
        <strong>Mean overlap (IoU) {+(100 * avg(runs.map((r) => r.iou!))).toFixed(1)}%</strong>
      )}
      {data.baselineMAE !== undefined && (
        <small>
          Mean absolute error · model <b>{+avg(runs.map((r) => r.test)).toPrecision(4)}</b> ·{' '}
          {waveform ? 'copy last sample' : 'repeat last year'} <b>{+data.baselineMAE.toPrecision(4)}</b>
          {waveform ? '' : ' thousand'}
        </small>
      )}
      {id === 'descent' && (
        <small>Predict the cultivar from 13 measurements such as acidity and color intensity.</small>
      )}
    </section>
  )
}
