import type { CSSProperties } from 'react'
import { useSaved } from './memory'
import { RotateCcw } from 'lucide-react'
import { SpatialStage } from './SpatialStage'
import { worldScene, type World, type Vec } from './world'
import { blue, teal, orange, violet, mix, move, n, white } from './modelSceneKit'
import { gruStep, type Intervention } from './gruMath'
import { useReducedMotion } from './motion'
import './gru.css'
import { GruGuide, chapters } from './GruGuide'
import { GuideTabs, GuideNav } from './GuideControls'
import { FirstGuess, StoryRecap } from './LessonStory'

// Data edges, including both affine inputs to each gate, form a DAG for
// one time step. The carry branch sits behind the candidate branch.
export function drawGru(g: World, x: number, h = 0.8, mode: Intervention = 'learned') {
  const { r, z, carried, candidate, state, written } = gruStep(x, h, mode)
  const old: Vec = [-373, 128, -20],
    input: Vec = [-373, -136, 25]
  const reset: Vec = [-214, -27, 48],
    keep: Vec = [-103, 58, -55]
  const product: Vec = [-82, -41, 48],
    proposal: Vec = [35, -125, 48]
  const reverse: Vec = [67, 21, -24],
    carry: Vec = [176, 128, -20],
    write: Vec = [176, -125, 48]
  const add: Vec = [285, 12, 0],
    next: Vec = [390, 12, 0]
  function wire(points: Vec[], color: string, stage: number, weight = 1) {
    const widths = points
      .slice(1)
      .map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1], p[2] - points[i][2]))
    const total = widths.reduce((a, b) => a + b, 0)
    const t = (g.phase * 5 - stage) / 1.32
    let d = t * total
    const w = 2 + 3 * weight
    for (let i = 0; i < widths.length; i++) {
      const a = points[i],
        b = points[i + 1],
        len = widths[i]
      const last = i === widths.length - 1
      const end = last ? mix(a, b, 1 - 24 / len) : b
      const parts = Math.ceil(len / 20)
      for (let j = 0; j < parts; j++)
        g.line(mix(a, end, j / parts), mix(a, end, (j + 1) / parts), color, w, 0.78)
      if (last) g.arrow(mix(a, b, 1 - 39 / len), end, color, 3)
      if (d >= 0 && d < len && weight > 0) {
        const p = mix(a, b, d / len)
        g.ball(p, 9, color, 0.55)
        g.ball(p, 5, white, 1, 3)
      }
      d -= len
    }
  }
  wire([old, [-302, 128, -20], [-302, -27, 48], reset], blue, 0)
  wire([input, [-214, -136, 25], reset], orange, 0)
  wire([old, [-245, 128, -20], [-245, 58, -55], keep], blue, 0)
  wire([input, [-160, -136, 25], [-160, 5, -55], keep], orange, 0)
  wire([old, [-42, 128, -20], [-42, -41, 48], product], blue, 0)
  wire([old, carry], blue, 0)
  wire([reset, product], violet, 1, r)
  wire([keep, reverse], teal, 1)
  wire([keep, [176, 58, -55], carry], teal, 1, z)
  wire([input, proposal], orange, 0)
  wire([product, proposal], violet, 2, r)
  wire([reverse, [176, 21, -24], write], teal, 2, 1 - z)
  wire([proposal, write], orange, 3)
  wire([carry, [285, 128, -20], add], blue, 3, z)
  wire([write, [285, -125, 48], add], orange, 3, 1 - z)
  wire([add, next], teal, 4)
  const label = (p: Vec, text: string, dy: number, size = 21) =>
    g.label(move(p, 0, dy, 0), text, g.ink, size, 182)
  const terminal = (p: Vec, color: string, value: number) => {
    g.box(p, [41, 54, 42], color)
    for (let i = 0; i < 5; i++)
      g.box(move(p, 0, (i - 2) * 9, 22), [31, 5, 3], white, i < Math.abs(value) * 5 ? 0.9 : 0.21)
  }
  terminal(old, blue, h)
  terminal(input, orange, x)
  terminal(next, teal, state)
  label(old, 'hₜ₋₁  ' + n(h), 54, 24)
  label(input, 'xₜ  ' + n(x), -52, 24)
  label(next, 'hₜ  ' + n(state), 59, 24)
  function op(p: Vec, s: string, c: string) {
    g.ball(p, 24, c)
    g.label(p, s, g.ink, 23, 64)
  }
  function gate(p: Vec, c: string, v: number, text: string) {
    g.box(p, [62, 46, 39], c, 0.94)
    g.box(move(p, 0, 0, 22), [54, 35, 8], white)
    g.box(move(p, 0, 0, 28), [45, 25, 6], c, 0.2 + 0.75 * v)
    g.label(p, 'σ', g.ink, 23)
    label(p, text + ' ' + n(v), 44, 20)
  }
  gate(reset, violet, r, 'Reset r')
  gate(keep, teal, z, 'Update z')
  op(product, '×', violet)
  op(reverse, '1−z', teal)
  g.box(proposal, [76, 44, 43], orange)
  g.label(proposal, 'tanh', g.ink, 21)
  label(proposal, 'Candidate ' + n(candidate), -51)
  op(carry, '×', blue)
  op(write, '×', orange)
  op(add, '+', teal)
  label(carry, n(carried), 49)
  label(write, n(written), -51)
}

export function GruCell({ blocked }: { blocked: boolean }) {
  const [stored, show] = useSaved('step-model-gru', 0)
  const step = chapters[stored] ? stored : 0
  const [x, input] = useSaved('gru-input', -0.4),
    [h, previous] = useSaved('gru-history', 0.8),
    [mode, override] = useSaved<Intervention>('gru-intervention', 'learned')
  const reduced = useReducedMotion()
  const { r, z, candidate, state, carried, written } = gruStep(x, h, mode)
  const desc =
    'Reset ' +
    n(r) +
    ' controls the history entering the candidate. Keep ' +
    n(z) +
    ' sends ' +
    n(carried) +
    ' directly to the sum. The new state is ' +
    n(state) +
    '.'
  const go = (i: number) => {
    if (step === 3 && i < 3) {
      previous(0.8)
      input(Math.round(x * 5) / 5)
    }
    show(i)
  }
  return (
    <>
      <FirstGuess route="model-gru" />
      <div className="modelViewer" id="walkthrough">
        <div className="gruViewer">
          <GuideTabs labels={chapters} step={step} go={go} />
          {step < 3 ? (
            <GruGuide
              step={step}
              x={x}
              h={h}
              input={input}
              mode={mode}
              override={override}
              active={!blocked && !reduced}
            />
          ) : (
            <>
              <div className="guideQuestion" aria-live="polite">
                How do the two paths meet?
              </div>
              <SpatialStage
                compactScene="walkthrough"
                height={470}
                active={!blocked && !reduced}
                label={desc}
                draw={(v) => worldScene(v, (g) => drawGru(g, x, h, mode), -0.075, 0.23)}
              >
                One GRU cell at one time step
              </SpatialStage>
              <div className="modelSettings">
                <p>
                  One GRU step, using a single number for each state. Follow the blue route from left to
                  right. The old state splits. One copy helps make a proposal. The other can reach the
                  sum even if reset is closed.
                </p>
                <div className="gruInputs">
                  {(
                    [
                      ['Input x', x, input],
                      ['Old state h', h, previous],
                    ] as const
                  ).map(([name, value, set]) => (
                    <label key={name}>
                      {name} <strong>{n(value)}</strong>
                      <input
                        type="range"
                        aria-label={name}
                        min="-1"
                        max="1"
                        step=".05"
                        value={value}
                        style={{ '--pos': (value + 1) * 50 + '%' } as CSSProperties}
                        onChange={(e) => set(e.target.valueAsNumber)}
                      />
                    </label>
                  ))}
                  <button
                    aria-label="Reset example"
                    title="Reset example"
                    onClick={() => {
                      input(-0.4)
                      previous(0.8)
                      override('learned')
                    }}
                  >
                    <RotateCcw size={17} />
                  </button>
                </div>
                <div role="group" aria-label="Gate intervention" className="gruButtons">
                  {(
                    [
                      ['learned', 'Both active'],
                      ['reset', 'Force r = 0'],
                      ['carry', 'Force z = 0'],
                      ['both', 'Close both'],
                    ] as const
                  ).map(([value, label]) => (
                    <button key={value} aria-pressed={mode === value} onClick={() => override(value)}>
                      {label}
                    </button>
                  ))}
                </div>
                <div className="modelNumbers">
                  {[
                    ['Carried', carried],
                    ['Written', written],
                    ['New state', state],
                  ].map(([name, v]) => (
                    <div key={name}>
                      <span>{name}</span>
                      <b>{n(+v)}</b>
                    </div>
                  ))}
                </div>
                <p role="status">
                  {mode === 'learned'
                    ? 'Both gates read x and h. The sigmoid σ turns each score into a fraction between 0 and 1.'
                    : mode === 'reset'
                      ? 'The candidate now ignores h. The shortcut still carries z × h.'
                      : mode === 'carry'
                        ? 'The shortcut is off. The candidate can still read h through reset.'
                        : 'Both paths from the old state are blocked. Move h and the result stays fixed.'}
                </p>
                <details className="gruMath">
                  <summary>Trace all four equations</summary>
                  <p>
                    This example uses one number per state and fixed teaching weights. In a full cell,
                    vectors travel along the arrows. W and U are learned matrices and ⊙ multiplies
                    matching entries.
                  </p>
                  {[
                    'r = σ(Wᵣx + Uᵣh + bᵣ)',
                    'z = σ(W𝓏x + U𝓏h + b𝓏)',
                    'n = tanh(Wₙx + Uₙ(r ⊙ h) + bₙ)',
                    'h′ = z ⊙ h + (1 − z) ⊙ n',
                  ].map((f, i) => (
                    <div key={f}>
                      <b>{f}</b>
                      <div>
                        {
                          [
                            mode === 'reset' || mode === 'both' ? 'Overridden to zero' : 'σ(0.5x + h)',
                            mode === 'carry' || mode === 'both'
                              ? 'Overridden to zero'
                              : 'σ(ln 3 + 0.5(h − 0.8) − x)',
                            'tanh(x + rh + atanh(−0.4))',
                            'zh + (1 − z)n',
                          ][i]
                        }{' '}
                        ≈ {n([r, z, candidate, state][i])}
                      </div>
                    </div>
                  ))}
                  <p>
                    Here z is the fraction retained. If your diagram uses z for the new writing, swap z
                    and 1 − z. That naming change is different from moving reset.
                  </p>
                  <p>
                    <a href="https://arxiv.org/pdf/1406.1078" target="_blank" rel="noreferrer">
                      Cho et al., equations 5–8
                    </a>{' '}
                    gate h before the matrix.{' '}
                    <a
                      href="https://docs.pytorch.org/docs/2.9/generated/torch.nn.GRU.html"
                      target="_blank"
                      rel="noreferrer"
                    >
                      PyTorch
                    </a>{' '}
                    gates the transformed state. One scalar with zero recurrent bias hides this
                    distinction. Open Research to test it on a trained 16-unit GRU.
                  </p>
                </details>
              </div>
            </>
          )}
          <GuideNav
            step={step}
            go={go}
            total={chapters.length}
            changed={x !== -0.4 || h !== 0.8 || mode !== 'learned'}
            reset={() => {
              input(-0.4)
              previous(0.8)
              override('learned')
            }}
            next={['Make a proposal', 'Mix the two', 'See the full cell'][step]}
          />
        </div>
      </div>
      <StoryRecap route="model-gru" tabs={chapters} replay={go} />
    </>
  )
}
