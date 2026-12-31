import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { AttentionTerrain, DecoderStack, ShortcutScene, type Prefix } from './AttentionTerrain'
import { DecoderMath } from './DecoderMath'
import { DecoderBuild } from './DecoderBuild'
import { DecoderResearch } from './DecoderResearch'
import { Lookup, PositionProbe, TrainingStep, Transfer } from './DecoderPractice'
import { GuidedExercise } from './Coach'
import { LiveExperiment } from './LiveExperiment'
import { VisualLesson } from './VisualLessons'
import { language } from './math'
import { normalization } from './visuals'
import { StudyLayer } from './StudyLayer'
import './transformerChapter.css'

function FullBlock({ cold, blocked }: { cold: boolean; blocked: boolean }) {
  const { residual } = language(cold, 1, true, 1, 5)
  const { mean, sd, z } = normalization(residual)
  return (
    <>
      <h2 id="norm">What changes in a full decoder?</h2>
      <p>
        The{' '}
        <a
          className="trLink"
          href="https://arxiv.org/pdf/1706.03762#page=3"
          target="_blank"
          rel="noreferrer"
        >
          original Transformer
        </a>{' '}
        translated between languages. An encoder read the whole source sentence. A decoder read the
        translation so far and used <strong>cross-attention</strong> to look up source words. For
        continuation, the prompt already sits in the same stream. We can stack causal decoder blocks and
        leave out that extra lookup.
      </p>
      <p>
        Pick a word below. The blue paths show which words can send it a message. The green paths show a{' '}
        <strong>feed-forward network</strong> editing each word independently. The four platforms show
        the input, first sum, edit and final sum in our hand-built model. Height shows the strength of
        each feature.
      </p>
      <DecoderStack cold={cold} blocked={blocked} />
      <p>
        Why normalize before each operation? Double every number in both a query and a key and their
        match score quadruples. That can push almost all attention onto one word.
        <strong> Layer normalization</strong> centers and rescales each word’s numbers before the next
        operation reads them.
      </p>
      <p>
        In the version we train, each operation reads a normalized copy. Its shortcut carries the
        original vector. This arrangement is called{' '}
        <a className="trLink" href="https://arxiv.org/abs/2002.04745" target="_blank" rel="noreferrer">
          pre-normalization
        </a>
        . The original paper normalized after each addition.
      </p>
      <details className="answerFold">
        <summary>
          Does it matter which side of the shortcut gets normalized? <ChevronDown />
        </summary>
        <p>
          Imagine the update returns zero. With normalization inside the branch, adding zero leaves the
          shortcut unchanged. With normalization after the sum, the output is still rescaled. That
          difference repeats at every block.
        </p>
        <p>
          Xiong and colleagues studied how those two placements affect learning signals near the output
          at the start of training. Their experiments found that the first design could train well
          without gradually raising the learning rate in the settings they tested.
        </p>
        <div className="paperFormula">
          u = x + Attention(Norm(x))
          <br /> y = u + FeedForward(Norm(u))
        </div>
      </details>
      <details className="answerFold">
        <summary>
          Normalize the “felt” row by hand <ChevronDown />
        </summary>
        <p>
          Take our first residual [{residual.map((v) => v.toFixed(3)).join(', ')}]. Its mean is{' '}
          {mean.toFixed(3)}. Subtract that mean, square each difference, and average the four squares to
          get the variance. Add 0.00001 to keep a constant row safe. The square root is {sd.toFixed(3)}.
        </p>
        <div className="paperFormula">
          ({residual[0].toFixed(3)} − {mean.toFixed(3)}) / {sd.toFixed(3)} ≈ {z[0].toFixed(3)}
        </div>
        <p>
          Repeat across the row, then multiply and shift each coordinate by learned parameters. These
          typically start at 1 and 0. No neighboring token enters this calculation. This is an extra
          experiment. Our hand-built model keeps the original row.
        </p>
        <p>
          <a className="trLink" href="#visual-normalization">
            See the difference between layer and batch normalization
          </a>
        </p>
      </details>
      <details className="answerFold">
        <summary>
          Trace the dimensions in the PyTorch block <ChevronDown />
        </summary>
        <p>
          Two sentences × six positions × sixteen features gives a 2 × 6 × 16 tensor. Multiply the last
          axis by a 16 × 48 matrix and add a bias. Those 48 entries hold three sets of sixteen numbers.
          Split each set into two heads of eight and put the head axis before time.
        </p>
        <div className="paperFormula">
          Q, K, V → [2, 2, 6, 8] <br /> QKᵀ / √8 → [2, 2, 6, 6]
        </div>
        <p>
          The transpose swaps only the last two axes. Every query now has six scores. After masking and
          softmax, multiplying by V restores eight features per head. Move time back before heads and
          join them. The result must be 2 × 6 × 16 to add to x.
        </p>
        <p>
          The feed-forward network expands each 16-vector to 64, applies GELU, then projects back to 16.
          The nonlinear activation lets features interact in ways two linear maps alone cannot. The final
          vocabulary projection turns the normalized output into nine scores per position.
        </p>
      </details>
    </>
  )
}

export function TransformerChapter({
  resources,
  cold,
  setCold,
  blocked,
  open,
  clip,
  children,
}: Prefix & {
  blocked: boolean
  open: () => void
  clip: number
  resources: (advanced: ReactNode) => ReactNode
  children: ReactNode
}) {
  const [query, setQuery] = useState(5)
  const [head, setHead] = useState(1)
  const selection = { cold, setCold, query, setQuery, head, setHead }
  return (
    <>
      {clip >= 0 && (
        <>
          <StudyLayer id="worked" label="Practice" title="Compare two ways of normalizing">
            <figure className="workedSheet">
              <VisualLesson
                slug="transformers"
                initialClip={clip}
                hideChoices
                blocked={blocked}
                embedded
                explaining
                experiment={open}
              />
              <figcaption>
                Compare the highlighted feature across rows and within a row.{' '}
                <a
                  className="trLink"
                  target="_blank"
                  rel="noreferrer"
                  href="https://arxiv.org/abs/1607.06450"
                >
                  Layer Normalization · Ba et al.
                </a>
              </figcaption>
            </figure>
            <h2 id="norm-practice" tabIndex={-1}>
              Try it yourself
            </h2>
            <LiveExperiment slug="transformers" clip={clip} />
          </StudyLayer>
          {children}
          <details className="answerFold">
            <summary>
              Quick check. If the top row doubles, does the bottom row change?
              <ChevronDown />
            </summary>
            <p>
              For LayerNorm over features, the bottom row keeps its own mean and variance. Doubling the
              top row has no effect. Training-mode BatchNorm pools examples for each feature, so the
              bottom result can change. At evaluation, standard BatchNorm uses stored statistics.
            </p>
          </details>
        </>
      )}
      <StudyLayer
        id={clip >= 0 ? 'prediction' : 'worked'}
        label="Practice"
        title="Trace one prediction in a miniature decoder"
      >
        <AttentionTerrain {...selection} blocked={blocked} open={open} />
        <h2 id="idea">How do words become numbers?</h2>
        <p>
          Each piece of text is a <strong>token</strong>. Here each word gets four numbers. “Felt” starts
          with 0.75 for heat and 0.75 for cold. It needs an earlier clue to break the tie.
          <strong> Attention</strong> brings that clue over. A shortcut keeps the original numbers and
          adds the new message.
        </p>
        <details className="answerFold">
          <summary>
            Look up the four numbers for each word <ChevronDown />
          </summary>
          <Lookup cold={cold} setCold={setCold} />
          <p>
            A token’s ID is the address of its row. That row is its <strong>embedding</strong>. We chose
            these numbers by hand. A trained model learns them, and one idea can be spread across many
            numbers. Another model could also split “snowstorm” into two tokens.
          </p>
          <p>
            An attention <strong>head</strong> is one way of searching the sentence. One head here reads
            the first pair of numbers for setting. A second reads the last pair for temperature. They
            work in parallel, so “felt” can pick up both clues in one step.
          </p>
        </details>
        <h2 id="experiment" tabIndex={-1}>
          Try it yourself
        </h2>
        <GuidedExercise
          slug="transformers"
          blocked={blocked}
          scene={(_fraction, a, b) => <ShortcutScene a={a} b={b} blocked={blocked} />}
        />
      </StudyLayer>
      {clip < 0 && children}
      {resources(
        <>
          <StudyLayer id="math" label="Math" title="Follow one message from a word to a prediction">
            <p>
              One ingredient is still missing. The same word gets the same embedding wherever it appears.
              Our trainable decoder adds a learned vector for each position. The hand-built version
              leaves that out so we can test the consequence.
            </p>
            <PositionProbe cold={cold} />
            <DecoderMath {...selection} />
            <FullBlock cold={cold} blocked={blocked} />
            <TrainingStep cold={cold} setCold={setCold} />
          </StudyLayer>
          <StudyLayer id="cache" label="Cache" title="What can we reuse when we add a word?">
            <p>
              At generation time, run the prompt once, choose a word from the last distribution and
              append it. In the trainable model “warm” has its own input ID. In our three-choice demo it
              is only an output label, so that demo stops after one prediction.
            </p>
            <p>
              Imagine a longer context window. After appending “warm”, could “felt” change its mind about
              “fire”? In causal attention it cannot see the new word. The earlier rows stay the same all
              the way up the stack, so each layer can keep its old keys and values in a{' '}
              <strong>KV cache</strong>. Only the new query needs an answer.
            </p>
            <LiveExperiment slug="transformers" blocked={blocked} />
            <details className="answerFold">
              <summary>
                Why can generation still get slower with a cache? <ChevronDown />
              </summary>
              <p>
                Count query–key comparisons separately from fresh projections. For five one-token steps,
                the cache computes only five new key–value pairs per head, but the queries still see 1 +
                2 + 3 + 4 + 5 = 15 keys in total. With no reuse, fully recomputing the five prefixes
                visits 1 + 3 + 6 + 10 + 15 = 35 allowed query–key pairs.
              </p>
              <p>
                For n steps, the cached comparison count is n(n + 1) / 2. Write the sequence in reverse
                underneath itself. Each column sums to n + 1 and there are n columns. Divide by two
                because you counted twice. Even with caching, doubling a long sequence roughly quadruples
                that total work.
              </p>
            </details>
            <details className="answerFold">
              <summary>
                How much memory does that save or cost? <ChevronDown />
              </summary>
              <p>
                Each layer stores a key and a value per position per key–value head. Multiply by the
                features per head, bytes per number and number of sequences. For one sequence with 4,096
                tokens, 32 layers, 8 KV heads, 128 features and two bytes per number, that’s exactly 512
                MiB.
              </p>
              <div className="paperFormula">2 × 4,096 × 32 × 8 × 128 × 2 bytes</div>
              <p>
                That count excludes weights and scratch memory. Dense attention still reads a growing
                history. Keeping the other dimensions fixed, doubling the number of cached tokens doubles
                storage. See the{' '}
                <a
                  className="trLink"
                  href="https://huggingface.co/docs/transformers/en/cache_explanation"
                  target="_blank"
                  rel="noreferrer"
                >
                  illustrated cache walkthrough
                </a>
                .
              </p>
              <p>
                Can we keep 32 ways of asking a question but store fewer answers? In{' '}
                <a
                  className="trLink"
                  href="https://arxiv.org/abs/1911.02150"
                  target="_blank"
                  rel="noreferrer"
                >
                  multi-query attention
                </a>
                , all query heads share one set of keys and values. In this example changing eight
                key–value heads to one reduces the cache from 512 MiB to 64 MiB. The queries still
                compare against all 4,096 positions, and the shared keys and values must be trained for
                that role.
              </p>
            </details>
          </StudyLayer>
          <StudyLayer id="code" label="Python" title="Build the decoder, then train it in PyTorch">
            <DecoderBuild />
          </StudyLayer>
          <StudyLayer id="study" label="Research" title="What changes when we remove a head?">
            <DecoderResearch cold={cold} setCold={setCold} />
            <Transfer />
          </StudyLayer>
        </>,
      )}
    </>
  )
}
