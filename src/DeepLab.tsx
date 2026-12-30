import { useContext, useState } from 'react'
import { Course, Lab, Formula, Slider, Stats, usePlay } from './Lab'
import { useSaved } from './memory'
import { lessons } from './course'
import { deep, deepExample } from './deep'
import { ExampleFigure } from './ExampleFigure'
export function DeepLab() {
  const { id, tab } = useContext(Course)
  const d = deep.find((item) => item.id === lessons[id].id)!
  const [min, max, step, initial] = d.range
  const [x, set] = useSaved('illustration-' + d.id, initial)
  const [phase, move] = useState(0)
  const [selected, select] = useState(0)
  const current = deepExample(d, x)
  const player = usePlay(() => move((v) => (v + 1) % 4), false, 5500)
  const s = tab === 0 ? phase : selected
  const frame = current.frames[s]
  const result = Number(current.frames[3][1])
  const success: Record<string, boolean> = {
    'word-vectors': Number(current.frames[2][1]) > 0.9,
    recurrent: result > 0.5,
    lstm: Number(current.frames[2][1]) === 0.6,
    'audio-convolution': Number(current.frames[1][1]) > 0.6,
    autoencoders: result === 0,
    variational: result === 0.5,
    diffusion: result === 0.8,
    'graph-networks': result === 4,
    contrastive: result > 0.95,
    'policy-gradient': result < 0.5,
  }
  function seek(i: number) {
    player.waitForInput()
    move(i)
    select(i)
  }
  const inspect = d.id === 'audio-convolution' ? 1 : d.id === 'word-vectors' || d.id === 'lstm' ? 2 : 3
  return (
    <Lab
      title={d.title}
      icon={d.icon}
      player={player}
      stats={<Stats items={current.frames.map(([label, value]) => [label, value])} />}
      reset={() => {
        set(initial)
        seek(0)
      }}
      challenge={d.challenge}
      success={success[d.id]}
      controls={
        <>
          <Slider
            label={d.control}
            value={x}
            min={min}
            max={max}
            step={step}
            onChange={(v) => {
              set(v)
              seek(inspect)
            }}
          />
          <div className="labReadout">
            <small>Live calculation</small>
            <h3>{frame[0]}</h3>
            <Formula>{frame[2]}</Formula>
            <p>{frame[3]}</p>
          </div>
        </>
      }
      math={
        <>
          <Formula>
            <span style={{ whiteSpace: 'pre-wrap' }}>{d.equation}</span>
          </Formula>
          {current.frames.map(([label, value, eq]) => (
            <p key={label}>
              <b>
                {label} · {value}
              </b>
              <br />
              {eq}
            </p>
          ))}
          <p>{d.practice}</p>
        </>
      }
      detail={
        <div className="paper notebook">
          <h3>Design an experiment</h3>
          <p>{d.practice}</p>
        </div>
      }
      walkthrough={(i) => (
        <div className="labFilm">
          <ExampleFigure data={deepExample(d, initial)} s={i} slug={d.id} input={initial} />
        </div>
      )}
      walkthroughTitle="Worked example · default settings"
    >
      <div className="labFilm">
        <ExampleFigure data={current} s={s} slug={d.id} input={x} />
      </div>
      <div className="filmSeek">
        {current.frames.map(([t], i) => (
          <button key={t} aria-pressed={i === s} onClick={() => seek(i)}>
            {t}
          </button>
        ))}
      </div>
    </Lab>
  )
}
