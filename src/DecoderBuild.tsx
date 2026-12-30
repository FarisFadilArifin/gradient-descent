import { useState, type CSSProperties } from 'react'
import { ChevronDown, Download } from 'lucide-react'
import { PythonExample } from './PythonExample'
import { decoderExample, decoderTraining } from './decoderCode'
import './decoderBuild.css'

const stages = [
  [
    'Inputs',
    'ids =',
    'width, heads',
    '2 × 6 → 2 × 6 targets',
    'Each sentence has seven IDs. The last input is “felt”. Its target is the seventh word. If the two slices start at the same index, the model can minimize loss by copying.',
  ],
  [
    'Split heads',
    'batch, time =',
    'z = F.',
    '2 × 6 × 16 → three tensors of 2 × 2 × 6 × 8',
    'The projection stores Q, K and V next to one another. Reshape exposes those axes. Permute puts the three-way axis first so Python can unpack it, then puts each head before the six positions.',
  ],
  [
    'Attend',
    'z = F.',
    '# Bring both',
    '2 × 2 × 6 × 8 → 2 × 2 × 6 × 8',
    'The attention call handles scaling, masking, softmax and value mixing. The optional intervention selects both sentences, one head, the last position and all eight features. Leave it off for training.',
  ],
  [
    'Join',
    'joined = z.',
    'model = Decoder()',
    '2 × 2 × 6 × 8 → 2 × 6 × 9',
    'Transpose before reshaping. Otherwise 16 adjacent entries would combine different positions of the same head. The shape would look correct while the contents were wrong. The readout gives nine logits per position.',
  ],
  [
    'Optimize',
    'opt =',
    'model.eval()',
    '12 × 9 logits → one mean loss',
    'Flatten only the batch and position axes. Cross-entropy needs raw logits and integer targets. Clear old gradients, differentiate the loss, then update the weights. Step zero records a baseline before any update.',
  ],
] as const

function TorchWalkthrough() {
  const [step, select] = useState(0)
  const [, start, end, shape, why] = stages[step]
  const from = decoderTraining.indexOf(start)
  const indent = from - decoderTraining.lastIndexOf('\n', from) - 1
  const code = decoderTraining
    .slice(from - indent, decoderTraining.indexOf(end, from))
    .trimEnd()
    .split('\n')
    .map((line) => line.slice(indent))
    .join('\n')
  return (
    <div className="trTorchWalk">
      <div role="group" aria-label="Explore training code">
        {stages.map(([name], i) => (
          <button key={name} aria-pressed={step === i} onClick={() => select(i)}>
            {name}
          </button>
        ))}
      </div>
      <pre>{code}</pre>
      <div aria-live="polite">
        <b>{shape}</b>
        <p>{why}</p>
      </div>
    </div>
  )
}

function LossFloor() {
  const [fire, setFire] = useState(75)
  const p = fire / 100
  const loss = -(Math.log(p) + Math.log(1 - p)) / 12
  return (
    <figure className="decoderFloor">
      <div className="decoderFloorHeader">
        <label htmlFor="decoderSplit">After “We saw a …”</label>
        <output htmlFor="decoderSplit">Mean loss {loss.toFixed(4)}</output>
      </div>
      <div className="decoderFloorShares">
        <span>fire {fire}%</span>
        <span>snowstorm {100 - fire}%</span>
      </div>
      <input
        id="decoderSplit"
        type="range"
        min={1}
        max={99}
        style={{ '--pos': ((fire - 1) / 98) * 100 + '%' } as CSSProperties}
        value={fire}
        aria-valuetext={`${fire}% fire, ${100 - fire}% snowstorm`}
        onChange={(event) => setFire(event.target.valueAsNumber)}
      />
      <figcaption>
        Assume the other ten predictions are perfect. Move the split until the mean loss across all
        twelve targets is as small as possible.
      </figcaption>
    </figure>
  )
}

export function DecoderBuild() {
  return (
    <>
      <h2 id="python">Build the decoder and catch a silent bug</h2>
      <p>
        Run the six words through both heads in plain Python. Change <code>clue</code> to{' '}
        <code>"snowstorm"</code> and run again. Which position should be able to see the clue, “a” or
        “felt”?
      </p>
      <details className="answerFold decoderGuide">
        <summary>
          How to read the three tricky lines <ChevronDown />
        </summary>
        <p>
          <strong>Slice.</strong> Each of six rows has four numbers. <code>row[start:start+2]</code>{' '}
          takes the first pair for setting or the second for temperature. This tiny model reuses each
          pair as query, key and value.
        </p>
        <p>
          <strong>Mask.</strong> Future scores become <code>-inf</code> before softmax, so their
          exponentials are zero. Subtracting the largest visible score scales every exponential by the
          same factor. It cancels in the ratio and keeps the largest exponential at one.
        </p>
        <p>
          <strong>Join.</strong> Adding two Python lists places them end to end. That restores four
          coordinates. For the residual, <code>zip</code> pairs matching coordinates so we can add their
          numbers. The length check catches a short list that zip would silently trim.
        </p>
      </details>
      <PythonExample slug="transformers" lesson={decoderExample} />
      <h2 id="torch">Train a decoder in PyTorch</h2>
      <p>
        This second model learns its embeddings, positions, projections and feed-forward weights. It
        predicts every next word from the full nine-word vocabulary. The two training sentences end in
        “fire and felt warm” and “snowstorm and felt cold”.
      </p>
      <a
        className="paperLink decoderDownload"
        download="train_decoder.py"
        href={'data:text/plain;charset=utf-8,' + encodeURIComponent(decoderTraining)}
      >
        <Download size={16} /> Download train_decoder.py
      </a>

      <p>
        With PyTorch 2.x installed, run <code>python train_decoder.py</code> locally. The last three
        lines of output reproduce the head experiment below. Explore the script in five steps.
      </p>
      <TorchWalkthrough />
      <details className="answerFold decoderTorch">
        <summary>
          Can the training loss reach zero? <ChevronDown />
        </summary>
        <p>
          Both examples start with “We saw a”. A causal model must give the same odds to both examples at
          that point. Imagine dividing all the probability between “fire” and “snowstorm”.
        </p>
        <LossFloor />
        <p>
          <strong>The best split is 50/50.</strong> With probability <i>p</i> for “fire”, the two losses
          sum to −ln[p(1 − p)]. The product peaks at ¼, so the lowest possible average is 2 ln(2) / 12 ≈
          0.1155. Our CPU run reached 0.1179 after 100 updates. That shows the model can fit these
          examples. To measure generalization, test on new sentences.
        </p>
        <p>
          Set <code>is_causal=False</code> in the{' '}
          <a href="https://docs.pytorch.org/docs/2.9/generated/torch.nn.functional.scaled_dot_product_attention.html">
            attention call
          </a>
          . Our loss dropped to 0.0027 because the model could read ahead. Expect the assertion to fail
          when it compares the scores on the shared prefix.
        </p>
      </details>
    </>
  )
}
