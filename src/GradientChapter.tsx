import { ChapterLinks, ChapterResources } from './ChapterEnding'
import { useState, type ReactNode } from 'react'
import { Calculator, CodeXml, Microscope, Bug, List, ChevronDown } from 'lucide-react'
import { Dialog } from './Lab'
import { ModelGuide, Recall } from './ModelGuide'
import { Prediction } from './ChallengeLab'
import { PythonEditor } from './PythonExample'
import { StudyLayer } from './StudyLayer'
import { CodeWalkthrough } from './CodeWalkthrough'
import { DecisionLesson } from './DecisionLesson'
import { ChapterNavigation } from './ChapterNavigation'
import { flowChapter } from './readingOrder'
import { gradientWalk } from './gradientWalk'
import { train, cases, rate, gradientCheck, clipCheck, type Trial } from './gradientLab'
import './gradientChapter.css'

const fmt = (n: number) => Number(n.toPrecision(4)).toString()
const presets: Record<Trial, string> = {
  fade: 'Each layer squeezes its input with tanh(0.55 × input). Follow the line from the output on the right back to the input.',
  grow: 'Each layer starts by multiplying by 1.35. Take one step with clipping off. Watch what happens to the first weight.',
  dead: 'Each layer starts with ReLU(input − 1). All eight inputs are below 1. The first layer outputs zeros and the path closes.',
  skip: 'Keep the fading setup and add the input to each layer’s output. Compare the initial loss as well as the slope of the line.',
}
function TrainingProbe() {
  const [trial, set] = useState<Trial>('fade')
  const [steps, advance] = useState(0)
  const [clip, toggle] = useState(false)
  const initial = train(trial, 0, clip),
    result = train(trial, steps, clip)
  const { rms, loss, norm, weights } = result
  const scale = clip ? 1 / Math.max(1, norm) : 1
  const xs = (i: number) => 36 + 66 * i
  // A logarithmic axis cannot represent zero. Give exact zero its own row.
  const y = (v: number) => (v === 0 ? 194 : 24 + 10 * (2 - Math.log10(v)))
  const points = (values: number[]) => values.map((v, i) => xs(i) + ',' + y(v)).join(' ')
  return (
    <div className="flowProbe">
      <p>
        Calibrate a sensor. A reading of 1 should become 0.65. Train eight layers on eight readings from
        −0.9 to 0.9. Each layer has one adjustable weight.
      </p>
      <div className="flowTrials" role="group" aria-label="Network setup">
        {(Object.keys(cases) as Trial[]).map((t) => (
          <button
            type="button"
            key={t}
            aria-pressed={t === trial}
            onClick={() => {
              set(t)
              advance(0)
            }}
          >
            {cases[t]}
          </button>
        ))}
      </div>
      <p>{presets[trial]}</p>
      <div className="flowPlot">
        <div className="flowPair">
          <span>
            Input gradient <b>{fmt(rms[0])}</b>
          </span>
          <span>
            Output gradient <b>{fmt(rms[8])}</b>
          </span>
        </div>
        <svg
          viewBox="-38 0 634 233"
          role="img"
          aria-label={'Gradient magnitudes, from input to output: ' + rms.map(fmt).join(', ')}
        >
          {[100, 1, 0.01, 1e-6, 1e-10, 1e-14, 0].map((v) => (
            <g key={v}>
              <line x1={30} x2={570} y1={y(v)} y2={y(v)} stroke="var(--border)" />
              <text x={22} y={y(v) + 5} textAnchor="end">
                {v === 0.01 ? '0.01' : v > 0 && v < 1 ? v.toExponential(0) : v}
              </text>
            </g>
          ))}
          {steps > 0 && (
            <polyline
              points={points(initial.rms)}
              stroke="var(--muted)"
              fill="none"
              strokeDasharray="6 6"
              strokeWidth="2"
            />
          )}
          <polyline points={points(rms)} stroke="var(--deep)" strokeWidth="3" fill="none" />
          {rms.map((v, i) => (
            <g key={i}>
              <circle cx={xs(i)} cy={y(v)} r={5} fill="var(--deep)" />
              <text x={xs(i)} y={222} textAnchor="middle">
                {i === 0 ? 'Input' : i === 8 ? 'Output' : i}
              </text>
            </g>
          ))}
        </svg>
        <small>
          Read right to left. Each equal rise means the same multiplication. 1e−6 means one millionth.
          Zero has its own row.{steps > 0 ? ' Dashes show the start.' : ''}
        </small>
      </div>
      <div className="flowTools">
        <label>
          <input type="checkbox" checked={clip} onChange={(e) => toggle(e.currentTarget.checked)} />
          Clip weight gradients at norm 1
        </label>
        <div className="flowTrials" role="group" aria-label="Training steps">
          {[0, 1, 60].map((n) => (
            <button key={n} type="button" aria-pressed={steps === n} onClick={() => advance(n)}>
              {n === 0 ? 'Start' : n === 1 ? '1 update' : '60 updates'}
            </button>
          ))}
        </div>
      </div>
      <div className="flowResults" role="status">
        <div className="flowPair">
          <span>
            Training loss <b>{fmt(loss)}</b>
          </span>
          <span>
            First weight <b>{fmt(weights[0])}</b>
          </span>
        </div>
        <p>
          {trial === 'dead'
            ? 'The loss is positive, yet the weights get zero gradient. Changing the learning rate or clipping cannot reopen this path. Try a different starting bias or a leaky ReLU.'
            : trial === 'fade'
              ? 'The early signal is tiny. Compare the loss at the start and after 60 updates. Clipping has no effect here because the weight gradient is already small.'
              : trial === 'skip'
                ? 'The shortcut also changes the forward prediction. It starts far off target. After 60 updates check the loss before interpreting a small gradient as a problem.'
                : !steps
                  ? 'The raw weight gradient is large. Clipping changes the next update. The blue line shows the raw signal before clipping.'
                  : clip
                    ? 'The cap keeps the first step small. Compare the loss after 60 updates with clipping off, using the same starting weights.'
                    : 'The first step almost zeroed every weight. Loss fell sharply but the early signal collapsed. Turn on clipping to replay the same run.'}
        </p>
      </div>
      <details>
        <summary>Inspect all eight weights and the next update</summary>
        <p>
          Each setting replays training from the same start for that setup. We minimize half the mean
          squared error with full-batch gradient descent. The plot shows the root mean square of the
          per-example gradients at each hidden state.
        </p>
        <p>
          The weight gradients form a vector of length {fmt(norm)}. The next update subtracts each
          gradient × {fmt(scale)} × {rate}. The last number is the learning rate.
        </p>
        <table>
          <thead>
            <tr>
              <th>Layer</th>
              <th>Weight</th>
              <th>Gradient</th>
              <th>Next change</th>
            </tr>
          </thead>
          <tbody>
            {weights.map((v, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{fmt(v)}</td>
                <td>{fmt(result.dw[i])}</td>
                <td>{fmt(-rate * scale * result.dw[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

type Props = { number: string; outline: ReactNode; pass: () => void; passed: boolean; blocked: boolean }
export function GradientChapter({ number, outline, pass, passed, blocked }: Props) {
  const [drawer, show] = useState(false)
  return (
    <div className="readingGrid" data-guided="">
      <article className="chapterPage flowReader" data-lesson={flowChapter.id}>
        <div className="readerTrail">
          <nav aria-label="Course chapters">
            <button className="showChapters" onClick={() => show(true)}>
              <List />
              Course outline
              <ChevronDown />
            </button>
          </nav>
          <span className="trailChapter">
            {number} <span>Deep learning</span>
          </span>
          <ChapterNavigation check="challenge" />
        </div>
        {drawer && (
          <Dialog title="All chapters" close={() => show(false)}>
            <div
              onClick={(e) => {
                if ((e.target as Element).closest('a')) show(false)
              }}
            >
              {outline}
            </div>
          </Dialog>
        )}
        <header className="chapterHead" id="top">
          <h1>{flowChapter.title}</h1>
          <p className="chapterIdea">{gradientWalk.intro}</p>
        </header>
        <div className="modelReader walkIntro">
          <ModelGuide guide={gradientWalk} route={flowChapter.id} blocked={blocked || drawer} />
          <Recall questions={gradientWalk.recall} practice />
        </div>
        <StudyLayer id="worked" label="Live lab" title="Train a network and trace the gradients">
          <TrainingProbe />
        </StudyLayer>
        <CodeWalkthrough slug={flowChapter.id} />
        <DecisionLesson slug={flowChapter.id} />
        <StudyLayer
          id="challenge"
          passed={passed}
          label={passed ? 'Passed' : 'Challenge'}
          title="Can clipping make a tiny gradient smaller?"
        >
          <Prediction
            pass={pass}
            question={[
              'Three weights have gradients 3, 4 and 0.0001. You clip their combined length to 1. What happens to the smallest one?',
              'It shrinks to about 0.00002',
              'It stays at 0.0001',
              'The first two components make the length about 5. Global norm clipping multiplies every component by about ⅕ to preserve direction. Clipping each component separately would give a different answer.',
            ]}
          />
          <p>Run it once. Then set the first two gradients to zero. Does the small one change now?</p>
          <PythonEditor slug="clip-gradients" code={clipCheck} />
        </StudyLayer>
        <ChapterResources>
          <StudyLayer
            id="math"
            icon={<Calculator />}
            label="Math"
            title="From one slope to a whole network"
          >
            <h3>One path multiplies</h3>
            <p>
              Call the hidden state h and the loss L. A gradient g tells us how quickly L would change if
              we nudged h. For one layer, multiply the incoming gradient by the slope of this layer.
            </p>
            <div className="paperFormula">
              h = tanh(w × x + b)
              <br />
              ∂L/∂x = g × (1 − h²) × w<br />
              ∂L/∂w = g × (1 − h²) × x
            </div>
            <p>
              The gradient going to the previous layer picks up w. The gradient for the weight picks up
              x. They can have very different sizes. In the review, the same recurrent weight is used at
              many words. Its gradient adds contributions from all of those uses.
            </p>
            <h3>One large weight can still shrink a signal</h3>
            <p>
              Take w = 2. At h = 0 the multiplier is 2. At h = 0.99 it is only 0.0398. This is why the
              same network can amplify one example and lose another.
            </p>
            <h3>Many paths add</h3>
            <p>
              For several inputs and outputs, collect the slopes in a table called the Jacobian, J. One
              row describes how one output changes with each input. The backward step is Jᵀg. A residual
              block y = x + F(x) sends back g + Jᵀ<sub>F</sub>g.
            </p>
            <p>
              Imagine a layer that doubles changes along one axis and halves them along another. After
              eight identical layers the factors are 256 and 1/256. A healthy total gradient can hide a
              lost direction. Singular values measure these stretches. If layers rotate the axes, their
              strongest stretches may point in different directions.
            </p>
          </StudyLayer>
          <StudyLayer
            id="code"
            icon={<CodeXml />}
            label="Python"
            title="Check the chain rule with a tiny nudge"
          >
            <p>
              Use one reading from the lab. Change the input slightly in each direction while keeping its
              target fixed. Compare the measured slope with the product of the eight local slopes. Then
              switch skip to True.
            </p>
            <PythonEditor slug={flowChapter.id} code={gradientCheck} />
          </StudyLayer>
          <StudyLayer id="diagnosis" icon={<Bug />} label="Debug" title="What should you change first?">
            <h3>Loss is high and only early layers look quiet</h3>
            <p>
              Check several batches before the optimizer step. Plot hidden-state gradients and activation
              values by depth. Flat ends of tanh or sigmoid suggest saturation. Check input scaling and
              starting weights. For a hidden sigmoid the slope p(1 − p) never exceeds ¼. Four such
              factors with unit weights pass at most 1/256.
            </p>
            <h3>One unit is always silent</h3>
            <p>
              A ReLU below zero has slope zero. Check whether it is inactive across many different
              examples. Try a less negative bias or a small negative-side slope. A missing gradient can
              also mean you detached the computation. No path and a path with zero slope need different
              fixes.
            </p>
            <h3>Weights start too large or too small</h3>
            <p>
              With independent, centered weights, adding n inputs multiplies their second moment by
              roughly n times the weight variance. ReLU keeps about half of that second moment for
              symmetric inputs. He initialization starts with variance 2/n to compensate. Xavier uses
              2/(inputs + outputs) to balance both directions in nearly linear layers. Both are starting
              assumptions. Measure what happens after training begins.
            </p>
            <h3>Occasional spikes derail training</h3>
            <p>
              Log the raw norm and how often you clip. If it exceeds a limit c, multiply the whole
              gradient by c divided by its norm. Check for bad batches and unstable arithmetic too. A
              lower learning rate can reduce the update, but it leaves the current backward pass
              unchanged. With Adam, clipping the raw gradient does not directly cap the final update.
            </p>
            <h3>The early word still gets no credit</h3>
            <p>
              In an <a href="#lstm">LSTM</a> the direct memory path multiplies forget gates. Ten gates of
              0.9 retain about 35% on that path. Other paths also contribute. If you deliberately detach
              memory every ten words, a later loss cannot train through the cut, even when the memory
              value survives. Compare a <a href="#model-gru">GRU</a> and a{' '}
              <a href="#model-resnet">residual block</a>.
            </p>
          </StudyLayer>
          <StudyLayer
            id="study"
            icon={<Microscope />}
            label="Research"
            title="Can a shortcut improve learning and raise the loss?"
          >
            <p>
              Compare Fading and Shortcut in the lab. Record the input gradient and training loss at
              steps 0, 1 and 60. Adding the input changes both the forward prediction and the backward
              path. Which difference could explain the result?
            </p>
            <p>
              For a stronger test, repeat on several seeds and match the starting prediction scale.
              Compare distributions of per-layer gradients and held-out scores. The eight readings
              demonstrate a mechanism. They cannot tell us which architecture generalizes best.
            </p>
            <p>
              <a href="https://proceedings.mlr.press/v28/pascanu13.html">
                Pascanu, Mikolov &amp; Bengio · 2013
              </a>{' '}
              — Why do long recurrent paths become unstable, and when does clipping help?
            </p>
            <p>
              <a href="https://proceedings.mlr.press/v9/glorot10a.html">Glorot &amp; Bengio · 2010</a>{' '}
              and <a href="https://arxiv.org/abs/1502.01852">He et al. · 2015</a> — What changes when a
              layer discards negative inputs?
            </p>
            <p>
              <a href="https://arxiv.org/abs/1603.05027">He et al. · 2016</a> — Which path stays open
              when a residual branch goes quiet?
            </p>
          </StudyLayer>
        </ChapterResources>
        <ChapterLinks
          previous={['backpropagation', 'Backpropagation']}
          next={['optimizers', 'Optimizers']}
        />
      </article>
    </div>
  )
}
