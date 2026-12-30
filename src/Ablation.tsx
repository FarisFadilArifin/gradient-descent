import { useState } from 'react'
import { recall } from './memory'
import { RotateCcw } from 'lucide-react'
import script from '../scripts/ablate_blocks.py?raw'
import runs from './ablationRuns.json'

import { all, BlockDiagram } from './BlockDiagram'
const percent = (v: number) => +(v / 8).toFixed(2) + '%'
export function Ablation() {
  const [mask, set] = useState(() => 1 << recall('preview-block', 2))
  const [seed, choose] = useState(0)
  const run = runs[seed]
  const bypass = all.filter((i) => mask & (1 << i)).length
  return (
    <div className="ablation">
      <div className="axControls">
        <label>
          Training seed{' '}
          <select value={seed} onChange={(e) => choose(+e.target.value)}>
            {runs.map((r, i) => (
              <option key={i} value={i}>
                {r.seed}
              </option>
            ))}
          </select>
        </label>
        <button onClick={() => set(0)}>
          <RotateCcw />
          Restore all
        </button>
      </div>
      <BlockDiagram mask={mask} />
      <div className="axSelect">
        <span>Bypass blocks</span>
        {all.map((i) => (
          <button key={i} aria-pressed={!!(mask & (1 << i))} onClick={() => set(mask ^ (1 << i))}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="axScores" aria-live="polite">
        {(['plain', 'residual'] as const).map((k) => {
          const [correct, changed] = run[k][mask]
          return (
            <div key={k}>
              <div>
                <strong>{k === 'plain' ? 'Plain' : 'Residual'}</strong>
                <b>{percent(correct)}</b>
              </div>
              <div className="axTrack">
                <div style={{ width: correct / 8 + '%' }} />
                <i />
              </div>
              <span>
                Intact {percent(run[k][0][0])} · {changed} predictions changed
              </span>
            </div>
          )
        })}
        <p>
          {bypass ? 'Bypassed ' + bypass + ' of 5 blocks. ' : 'Both models are intact. '}The mark at 25%
          shows expected accuracy for uniform guessing across four classes. Try block 5 alone, then block
          3.
        </p>
      </div>
      <details>
        <summary>How the measurements were made</summary>
        <p>
          We trained paired multilayer perceptrons on 1,600 synthetic spiral points per seed. Each has a
          2 → 32 input layer, five 32 → 32 tanh transformations and a four-class linear readout. Both
          start with identical parameters and see the same minibatches. Only the residual model adds the
          input of each middle transformation to its output.
        </p>
        <p>
          Adam took 1,000 steps at 0.003 with batches of 64. For each trained model we recorded all 32
          bypass combinations on the same 800 held-out points, without updating weights. A plain bypass
          passes x through. A residual bypass zeros F(x). The diagram shows the residual path. This is a
          small teaching experiment using dense layers, separate from the published convolutional
          networks.
        </p>
        <a
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(script)}
          download="ablate_blocks.py"
        >
          Download the NumPy experiment
        </a>
      </details>
    </div>
  )
}
