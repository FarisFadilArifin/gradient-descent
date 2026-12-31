import { useState, type ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, ChevronDown, List } from 'lucide-react'
import { Dialog } from './Lab'
import { ChapterNavigation } from './ChapterNavigation'
import { ChapterLinks, ChapterResources } from './ChapterEnding'
import { chapterNumbers, scratchChapter } from './readingOrder'
import { Recall } from './ModelGuide'
import { scratchReview } from './scratchReview'
import { ScratchNetworkLab } from './ScratchNetworkLab'
import { scratchPython, scratchOutput } from './scratchNetwork'
import { StudyLayer } from './StudyLayer'
import { reveal } from './StudyShortcuts'
import { Prediction } from './ChallengeLab'
import { CodeWalkthrough } from './CodeWalkthrough'
import { PythonEditor } from './PythonExample'
import { DecisionLesson } from './DecisionLesson'
import './scratchChapter.css'

const calculations = [
  {
    title: 'Give each switch a weight',
    text: 'A weight says how much an input counts. A bias is the starting amount, even when both inputs are zero. Use the first switch on and the second off. Multiply each input by its weight, add the products, then add the bias.',
    formula: 'z₁ = 1.5 × 1 + (−0.5) × 0 − 0.5',
    prompt: 'What total reaches the first neuron?',
    answer: 1,
    hint: 'The second input contributes zero. Add the bias of −0.5 to 1.5.',
    why: 'The first total is 1. The second neuron swaps the weights, so its total is −0.5 × 1 + 1.5 × 0 − 0.5 = −1.',
  },
  {
    title: 'Turn two totals into one score',
    text: 'ReLU keeps a positive total and replaces a negative one with zero. That gives two hidden values, 1 and 0. The output neuron takes another weighted sum. Its bias starts at zero.',
    formula: 'score = 0.5 × 1 + 0.5 × 0 + 0',
    prompt: 'What score does the network give?',
    answer: 0.5,
    hint: 'Only the first hidden value contributes. Multiply it by 0.5.',
    why: 'The score is 0.5. We classify scores of 0.5 or higher as on. The class is correct, but the score still falls short of the target 1.',
  },
  {
    title: 'Measure the miss',
    text: 'Subtract the target from the score to get a signed error. Squaring it makes misses in both directions costly. We halve the square so its slope has a particularly simple form.',
    formula: 'error = 0.5 − 1 = −0.5     ·     loss = error² ÷ 2',
    prompt: 'What is this row’s loss?',
    answer: 0.125,
    hint: 'A negative number times itself is positive. Divide 0.25 by two.',
    why: 'Loss is 0.125. To see the slope, change the error by a tiny amount t. The change in loss is error × t + t²/2. Divide by t and let t shrink toward zero. The slope approaches the error itself, −0.5.',
  },
  {
    title: 'Follow the slope backward',
    text: 'A derivative measures how quickly one number changes when you nudge another. Here the first ReLU is active, so a nudge of 0.01 passes straight through. Its slope is 1. Multiply the slopes along the path from weight to loss. This is the chain rule.',
    formula: '∂loss / ∂w₁₁ = 1 × 1 × 0.5 × (−0.5)',
    prompt: 'What is the slope for this weight?',
    answer: -0.25,
    hint: 'Keep the minus sign. A small increase in the weight would lower this row’s loss.',
    why: 'The four factors are the input, ReLU slope, output weight and error. Their product is −0.25. Backpropagation starts with the error and reuses these products as it works backward. The second neuron’s negative total makes its ReLU slope zero. At exactly zero we also choose a slope of zero.',
  },
  {
    title: 'Update a weight using all four rows',
    text: 'Now look at the first output weight v₁. Its slope on each row is error × h₁. In order 00, 01, 10, 11 the slopes are 0, 0, −0.5 and 0.25. Their mean is −0.0625. Subtract the mean slope times the learning rate, 0.5.',
    formula: 'new v₁ = 0.5 − 0.5 × (−0.0625)',
    prompt: 'What is the new output weight?',
    answer: 0.53125,
    hint: 'Subtracting a negative number increases the weight. Add 0.03125 to 0.5.',
    why: 'The new weight is 0.53125. Compute all nine gradients using the same old parameters before changing any of them. That keeps the backward pass consistent with the prediction you measured.',
  },
]

function SwitchMap() {
  const [both, showBoth] = useState(false)
  return (
    <figure className="switchMap">
      <svg
        viewBox="0 0 264 218"
        role="img"
        aria-label={
          both
            ? 'Two boundaries pick out both lit corners, 10 and 01.'
            : 'One boundary picks out 10 but misses the other lit corner, 01.'
        }
      >
        <path d="M60 37H204V181H60Z" fill="none" stroke="var(--border)" strokeWidth="2" />
        <path d="M132 181H204V109Z" fill="currentColor" opacity=".14" />
        <path d="M124 189L212 101" fill="none" stroke="currentColor" strokeWidth="2" />
        {both && (
          <>
            <path d="M60 37H132L60 109Z" fill="currentColor" opacity=".14" />
            <path d="M52 117L140 29" fill="none" stroke="currentColor" strokeWidth="2" />
          </>
        )}
        {[
          [0, 0],
          [0, 1],
          [1, 0],
          [1, 1],
        ].map(([x, y]) => {
          const on = x !== y
          return (
            <g key={x * 2 + y} transform={`translate(${60 + x * 144} ${181 - y * 144})`}>
              <circle
                r="9"
                stroke={on ? 'currentColor' : 'var(--muted)'}
                fill={on ? 'currentColor' : 'var(--paper)'}
                strokeWidth="2"
              />
              <text y={y ? -19 : 28} textAnchor="middle" fill="var(--ink)">
                {x}
                {y} · {on ? 'On' : 'Off'}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption>
        <strong>Which corners can we separate?</strong>
        <p aria-live="polite">
          {both
            ? 'The second line isolates 01. Add the two detectors and both lit corners are covered.'
            : 'This line isolates 10. The other lit corner, 01, is still on the same side as both dark corners.'}
        </p>
        <button aria-pressed={both} onClick={() => showBoth(!both)}>
          {both ? 'Remove second line' : 'Add a second line'}
        </button>
      </figcaption>
    </figure>
  )
}

function PencilPractice() {
  const [step, setStep] = useState(0)
  const [input, edit] = useState('')
  const [checked, check] = useState(false)
  const q = calculations[step]
  const correct = !!input.trim() && Number(input.replace('−', '-').replace(',', '.')) === q.answer
  function change(i: number) {
    setStep(i)
    edit('')
    check(false)
  }
  return (
    <section className="scratchMath" id="worked" aria-labelledby="pencil-title">
      <span className="lessonKicker">
        Practice by hand · {step + 1} of {calculations.length}
      </span>
      <h2 id="pencil-title">{q.title}</h2>
      <p>{q.text}</p>
      <div className="scratchFormula">{q.formula}</div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          check(true)
        }}
      >
        <label htmlFor="step-result">{q.prompt}</label>
        <div>
          <input
            id="step-result"
            value={input}
            onChange={(e) => {
              edit(e.target.value)
              check(false)
            }}
            autoComplete="off"
            placeholder="Your result"
          />
          <button type="submit" disabled={!input.trim() || (checked && correct)}>
            Check
          </button>
        </div>
      </form>
      <div role="status">
        {checked && (
          <p>
            <strong>{correct ? 'Correct. ' : 'Try again. '}</strong>
            {correct ? q.why : q.hint}
          </p>
        )}
      </div>
      {!(checked && correct) && (
        <details key={step}>
          <summary>
            Show the reasoning <ChevronDown size={16} />
          </summary>
          <p>{q.why}</p>
        </details>
      )}
      <div className="scratchActions">
        <button
          disabled={!step}
          onClick={(e) => {
            change(step - 1)
            reveal('worked', e.currentTarget.closest('article'))
          }}
        >
          Back
        </button>
        <button
          className={checked && correct ? 'ready' : 'skip'}
          onClick={(e) => {
            const article = e.currentTarget.closest('article')
            if (step === calculations.length - 1) reveal('code-walk', article)
            else {
              change(step + 1)
              requestAnimationFrame(() => reveal('worked', article))
            }
          }}
        >
          {step === calculations.length - 1
            ? 'Trace the Python'
            : checked && correct
              ? 'Next calculation'
              : 'Skip calculation'}{' '}
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  )
}

type Props = {
  outline: ReactNode
  pass: () => void
  passed: boolean
  previous: [string, string]
  next: [string, string]
}

const starter = `def neuron(x, w, bias):
    total = 0  # Replace 0 with the weighted sum and bias
    return max(0, total)

for x, w, bias, expected in [
    ([1, 0], [1.5, -0.5], -0.5, 1),
    ([0, 1], [1.5, -0.5], -0.5, 0),
    ([1, 1], [1.5, -0.5], -0.5, 0.5),
    ([0, 0], [-2, 3], 0.25, 0.25),
]:
    value = neuron(x, w, bias)
    print(x, "got", value, "expected", expected)
    if value != expected:
        print("Check both products and the bias.")
        break
else:
    print("All four checks passed.")`

const { id, title } = scratchChapter
export default function ScratchChapter({ outline, pass, passed, previous, next }: Props) {
  const [drawer, show] = useState(false)
  return (
    <div className="readingGrid" data-guided="">
      <article className="chapterPage scratchReader" data-lesson={id}>
        <div className="readerTrail">
          <nav aria-label="Course chapters">
            <button className="showChapters" onClick={() => show(true)}>
              <List /> Course outline <ChevronDown />
            </button>
          </nav>
          <span className="trailChapter">
            {chapterNumbers[id]} <span>Deep learning</span>
          </span>
          <ChapterNavigation check="progress" />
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
          <h1>{title}</h1>
          <p className="chapterIdea">{scratchReview.intro}</p>
        </header>
        <div className="modelReader walkIntro">
          <ScratchNetworkLab route={id} />
          <Recall questions={scratchReview.recall} practice="math" />
        </div>
        <section className="scratchWhy" id="math">
          <h2>Why two hidden neurons?</h2>
          <p>
            Put the four settings at the corners of a square. The two lit corners, 01 and 10, sit
            diagonally opposite each other. Any straight line that puts both lit corners on one side also
            puts at least one dark corner there. This pattern is called <strong>exclusive OR</strong>, or
            XOR.
          </p>
          <SwitchMap />
          <p>
            One neuron can pick out “first switch only.” Another can pick out “second switch only.” A
            final neuron combines their signals. ReLU lets each detector switch off. Without that bend,
            stacking weighted sums would still give one straight boundary.
          </p>
          <p>
            Each of the three neurons has two weights and one bias. That makes{' '}
            <strong>nine numbers to learn</strong>. We picked starting values that make the arithmetic
            easy. On 11 both hidden units initially send 0.5, enough to light the lamp by mistake. After
            training they both send zero for that input.
          </p>
          <details>
            <summary>
              Check the straight-line argument <ChevronDown size={16} />
            </summary>
            <p>
              Call the four scores s₀₀, s₀₁, s₁₀ and s₁₁. For any rule a × x₁ + b × x₂ + c, both diagonal
              sums equal a + b + 2c. If both lit scores were at least 0.5, their sum would be at least 1.
              Both dark scores must be below 0.5, making their sum less than 1. Equal sums cannot do
              that.
            </p>
          </details>
        </section>
        <PencilPractice />
        <CodeWalkthrough slug={id} next="code" />
        <section className="scratchCode" id="code">
          <span className="lessonKicker">Build in Python</span>
          <h2>Write a neuron</h2>
          <p>
            Replace the zero on line 2 with the two products and the bias. Python counts from zero, so
            the first product is <code>x[0] * w[0]</code>. Run your function until all four checks pass.
          </p>
          <PythonEditor slug="my-neuron" code={starter} />
          <details>
            <summary>
              Show the missing line <ChevronDown size={16} />
            </summary>
            <p>
              <code>total = x[0] * w[0] + x[1] * w[1] + bias</code>
            </p>
            <p>
              The last check uses a different bias. That catches a formula that only works for the
              original neuron.
            </p>
          </details>
        </section>
        <section className="scratchCode" id="train-network">
          <h2>Train the whole network</h2>
          <p>
            Find <code>steps = 50</code>. Try 0 steps, then 1, then 50. Which two rows get worse on the
            first update even as the average loss falls?
          </p>
          <p>
            The first hidden unit uses <code>w[0]</code> and <code>b[0]</code>. Read <code>forward</code>{' '}
            for the prediction, then <code>batch_gradient</code> for the slopes. The training loop
            changes all nine parameters together.
          </p>
          <PythonEditor slug={id} code={scratchPython} expected={scratchOutput} />
          <details>
            <summary>
              Compare your runs <ChevronDown size={16} />
            </summary>
            <p>
              After one update, 00 rises from 0 to 0.0625 and 11 rises from 0.5 to about 0.5605. Both
              move away from zero. The gains on 01 and 10 outweigh those misses. After 50 updates, the
              two dark settings score about 0.0084 and the lit ones about 0.9919.
            </p>
            <p>
              All four predictions now match the table. These are the same four examples used for
              training. To assess performance on unseen data in a larger task, reserve a separate test
              set.
            </p>
          </details>
          <details>
            <summary>
              Build it again without the solution <ChevronDown size={16} />
            </summary>
            <p>
              Save the file. In the editor, erase the body of <code>forward</code> and rebuild it using
              the two sums and ReLU. Return the totals, hidden values and score. With training turned
              off, check that the initial loss is 0.09375.
            </p>
            <p>
              Next, rewrite <code>batch_gradient</code>. Start the accumulators at zero, add a quarter of
              each example’s gradient and return the four groups of slopes. Run 50 steps and compare
              every score with the reference. Reset restores the original program.
            </p>
          </details>
        </section>
        <DecisionLesson slug={id} />
        <StudyLayer
          id="progress"
          passed={passed}
          label={passed ? 'Passed' : 'Chapter check'}
          title="Why did the score change when both switches were off?"
        >
          <Prediction
            pass={pass}
            question={[
              'At 00 both hidden values stayed zero, but the first update raised the score to 0.0625. What could cause that?',
              'The output bias changed.',
              'The first output weight grew.',
              'Both weighted products are zero. Only the output bias remains. It is shared across all four rows, so the other examples can move it even when 00 starts with no error.',
            ]}
          />
        </StudyLayer>
        <ChapterResources
          links={
            <nav aria-label="Related lessons">
              <a href="#path-numpy">
                Learn from zero with NumPy <ArrowUpRight/>
              </a>
              <a href="#vectors">
                Vectors and weighted sums <ArrowUpRight />
              </a>
              <a href="#calculus">
                Derivatives and slopes <ArrowUpRight />
              </a>
              <a href="#backpropagation">
                Backpropagation <ArrowUpRight />
              </a>
              <a href="#torch-neural-networks">
                Build in PyTorch <ArrowUpRight />
              </a>
            </nav>
          }
        >
          <StudyLayer
            id="study"
            label="Check your work"
            title="Test a gradient with two small nudges"
            icon={<BookOpen />}
          >
            <p>
              Copy this block just before the first print in the full program. It estimates the slope for
              the first output weight by measuring the mean loss on either side. Restore the weight
              before training.
            </p>
            <pre>
              <code>{`eps = 0.0001
old = v[0]
v[0] = old + eps
above = mean_loss()
v[0] = old - eps
below = mean_loss()
v[0] = old
print((above - below) / (2 * eps))
print(batch_gradient()[2][0])`}</code>
            </pre>
            <p>
              Both numbers should be close to −0.0625. A factor of four suggests you summed one gradient
              and averaged the other. A sign flip suggests the error or the subtraction was reversed.
            </p>
          </StudyLayer>
        </ChapterResources>
        <ChapterLinks previous={previous} next={next} />
      </article>
    </div>
  )
}
