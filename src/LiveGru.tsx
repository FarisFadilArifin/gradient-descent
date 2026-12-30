import { useEffect, useState } from 'react'
import { Forecast } from './TrialExamples'
import { Skeleton } from './Loading'
import { predictGru, type Checkpoints } from './gruInference'
export function LiveGru({
  seed,
  seedNumber,
  alpha,
  useEndpoint,
}: {
  seed: number
  seedNumber: number
  alpha: number
  useEndpoint: () => void
}) {
  const [[time, unit], inspect] = useState([7, 0])
  const [index, select] = useState(0)
  const [data, ready] = useState<Checkpoints>()
  const [error, fail] = useState(false)
  useEffect(() => {
    const ctl = new AbortController()
    fetch('./trials/gru-live.json', { signal: ctl.signal })
      .then((r) => {
        if (!r.ok) throw Error()
        return r.json()
      })
      .then(ready)
      .catch(() => {
        if (!ctl.signal.aborted) fail(true)
      })
    return () => ctl.abort()
  }, [])
  if (!data)
    return error ? (
      <p role="alert">Could not load GRU weights. Reload this lesson to retry.</p>
    ) : (
      <Skeleton layout="panel" label="Loading GRU weights" />
    )
  const w = data.states[seed]
  const results = data.inputs.map((x, i) => {
    const p = predictGru(w, x, alpha)
    return { ...p, value: data.baseline[i] * p.factor }
  })
  const forecasts = results.map((p) => p.value)
  const current = results[index]
  const step = current.trace[time]
  const previous = time ? current.trace[time - 1].h[unit] : 0
  const kept = previous * step.z[unit],
    written = step.candidate[unit] * (1 - step.z[unit])
  const show = (v: number) => String(+v.toFixed(3))
  const largest = () => {
    const changes = data.inputs.map(
      (x, i) => data.baseline[i] * Math.abs(predictGru(w, x, 0).factor - predictGru(w, x, 1).factor),
    )
    useEndpoint()
    select(changes.indexOf(Math.max(...changes)))
  }
  return (
    <div className="liveGru">
      <strong>Run the GRU here · seed {seedNumber}</strong>
      <Forecast
        actual={data.actual}
        forecast={forecasts}
        months={data.months}
        baseline={data.baseline}
        index={index}
        choose={select}
      />
      <div className="gruButtons">
        <button onClick={() => select((index + 1) % data.inputs.length)}>Next forecast</button>
        <button onClick={largest}>Find the largest shift</button>
      </div>
      <p role="status">
        The model uses the last eight monthly changes to predict next month. The largest shift compares
        both reset placements and selects the month where they differ most. Forecast error for this month
        is {show(Math.abs(current.value - data.actual[index]))} thousand passengers.
      </p>
      <details className="trialDetails">
        <summary>Inspect the 16 hidden units over eight months</summary>
        <p>
          Each row is a month. Blue is positive and orange is negative. Select a square to trace one
          unit. The forecast uses the last row.
        </p>
        <div className="stateMap" role="group" aria-label="Hidden activations">
          {current.trace.map(({ h }, t) =>
            h.map((v, j) => {
              const label = 'Row ' + (t + 1) + ', unit ' + (j + 1) + ' · ' + show(v)
              return (
                <button
                  key={t * 16 + j}
                  onClick={() => inspect([t, j])}
                  aria-label={label}
                  title={label}
                  aria-pressed={t === time && unit === j}
                  style={{
                    backgroundColor:
                      v < 0
                        ? 'rgba(222,106,18,' + (0.09 + 0.91 * Math.abs(v)) + ')'
                        : 'rgba(22,90,255,' + (0.09 + 0.91 * Math.abs(v)) + ')',
                  }}
                />
              )
            }),
          )}
        </div>
        <div className="unitTrace" role="status">
          <b>
            Row {time + 1} · Unit {unit + 1}
          </b>
          <div>
            Reset r = {show(step.r[unit])} · Update z = {show(step.z[unit])}
          </div>
          <div>
            Carried &nbsp; {show(previous)} × {show(step.z[unit])} ≈ {show(kept)}
          </div>
          <div>
            Written &nbsp; {show(step.candidate[unit])} × {show(1 - step.z[unit])} ≈ {show(written)}
          </div>
          <div>
            State &nbsp; {show(kept)} + ({show(written)}) ≈ <b>{show(step.h[unit])}</b>
          </div>
        </div>
      </details>
    </div>
  )
}
