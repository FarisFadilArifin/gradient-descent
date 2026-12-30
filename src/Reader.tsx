import { useContext } from 'react'
import { ArrowRight, CodeXml, Download } from 'lucide-react'
import { Course } from './Lab'
import { lessons } from './course'
import { modules } from './path'
import { notebook, practice } from './notebooks'

const exercises: Record<string, [number, string, string, string]> = {
  'chess-engine': [
    0,
    `Change the perft base case to return the number of legal moves. Predict the count at depth one.`,
    `You have searched one extra turn. The start returns 400 instead of 20. At depth zero the current path contributes one, even when no moves are available.`,
    `Print each root move and its subtotal at depth three. Verify that the board matches its initial state after every branch.`,
  ],
  'chess-evaluation': [
    1,
    `Omit the sign flip for Black in evaluate. Compare depths one and two.`,
    `At odd depths White starts optimizing the wrong direction. The same placement with opposite turns should change sign if the score has no tempo bonus.`,
    `Give each piece a separate activity weight. Find a position where the preferred move changes.`,
  ],
  minimax: [
    1,
    `Replace score = -reply with score = reply. Does the engine still avoid Qxd5?`,
    `Black now helps White choose a response. Each recursive call represents a different player. Every return across an edge needs exactly one negation.`,
    `Collect an exact reply for every root move by searching each child with an unrestricted window. Compare with the browser bounds.`,
  ],
  'alpha-beta': [
    2,
    `Order captures early, then reverse that ordering. What changes?`,
    `Root values agree. The number of cutoffs can change dramatically. If a value changes, inspect negated bounds and ensure every mutation is undone.`,
    `Add iterative deepening for depths one through three. Try the previous best move first and compare node counts.`,
  ],
  cbam: [
    0,
    `Shift only the mask two columns right in the generator. Train again and inspect the edges.`,
    `Loss can decrease even though predictions are systematically displaced. Plot image and label together before optimizing.`,
    `Replace the disk with two parts. Decide whether one binary mask is enough to count them when they touch.`,
  ],
  unet: [
    1,
    `Omit the skip from torch.cat but keep the original decoder.`,
    `The convolution expects 12 channels and receives eight. Change its input count to eight, retrain and compare boundary errors.`,
    `Double the image dimensions and print shapes after each layer. Handle odd input sizes by interpolating to skip.shape[-2:].`,
  ],
  'channel-attention': [
    1,
    `Replace the two shared MLP calls with independently initialized networks.`,
    `The branch grows from 42 to 84 parameters. Output shapes stay fixed. Test whether sharing matters across several seeds.`,
    `Register a forward hook on the shared network. Add its two outputs and verify their sigmoid matches the recorded channel gate.`,
  ],
  'spatial-attention': [
    1,
    `Change the 7 × 7 filter to 3 × 3 but leave padding at three.`,
    `The output grows from 16 to 20 cells per axis. Multiplication fails. Padding one restores the shape with 18 weights and one bias.`,
    `Compare the two kernel sizes. Report validation Dice, gate saturation and trainable parameter counts.`,
  ],
  'segmentation-training': [
    2,
    `Threshold probabilities before computing the Dice loss.`,
    `A discrete mask has no useful gradient through the comparison. BCE can still reduce the loss and hide this bug. Check each loss gradient separately.`,
    `Repeat five paired seeds. Estimate uncertainty by resampling images while keeping both predictions for each sampled image together.`,
  ],
  recommender: [
    0,
    `Fill missing ratings with zero before centering.`,
    `Maya’s observed mean is 3. Adding four fake zeroes gives 1.5, changing both the dot products and denominators.`,
    `Require two shared ratings for a neighbor. Count how many predictions now need a fallback.`,
  ],
  'neighbor-scores': [
    1,
    `Omit the fallback for movies with no positive neighbors.`,
    `The denominator becomes zero. Missing evidence needs a catalog prior or a content model.`,
    `Shrink each similarity by overlap / (overlap + 2). Inspect the ranking for a viewer with few co-rated films.`,
  ],
  ranking: [
    2,
    `Include the hidden film in the seen-item exclusion set.`,
    `The positive cannot be retrieved. Assert that each held-out film is in the candidate pool exactly once.`,
    `Add Hit@1 and Hit@3. Explain the ceiling effect of evaluating four unseen candidates.`,
  ],
  'anomaly-detection': [
    0,
    `Normalize using the entire dataset.`,
    `Future readings change past scores. A faulty regime can pull the reference toward itself. Fit preprocessing on healthy history only.`,
    `Change measurement units. Check that standardized distances remain stable after fitting the matching reference.`,
  ],
  mahalanobis: [
    1,
    `Duplicate a sensor and omit diagonal regularization.`,
    `The covariance becomes singular. Regularization moves the zero eigenvalue away from zero and stabilizes the solve.`,
    `Plot distances for [1, 1] and [1, −1] as correlation approaches one. Compare with independent sensors.`,
  ],
  'alert-policy': [
    2,
    `Increase the cost per miss from 8 to 40 and retune.`,
    `The optimum can stay unchanged on perfectly separable data. Add overlapping observations and repeat before drawing conclusions.`,
    `Implement an alarm cooldown. Measure elapsed time between each fault and its first alert.`,
  ],
}

export function Reader() {
  const { id } = useContext(Course)
  const lesson = lessons[id]
  const index = modules.findIndex((m) => m.ids.includes(lesson.id))
  const mod = modules[index]
  const [step, problem, diagnosis, task] = exercises[lesson.id]
  return (
    <div className="reader">
      <section className="paper reading">
        <div className="kicker">Walkthrough · {mod.title}</div>
        <h2>Follow the computation</h2>
        <div className="readGrid">
          {lesson.steps.map(([title, body], i) => (
            <div key={title}>
              <h3>
                <span>0{i + 1}</span>
                {title}
              </h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
        {index < 10 && (
          <div className="row sources">
            {[
              ['Chess Programming Wiki · Alpha–beta', 'https://www.chessprogramming.org/Alpha-Beta'],
              ['Woo et al. · CBAM', 'https://arxiv.org/abs/1807.06521'],
              ['Ronneberger et al. · U-Net', 'https://arxiv.org/abs/1505.04597'],
            ]
              .slice(index === 8 ? 0 : 1, index === 8 ? 1 : 3)
              .map(([name, url]) => (
                <a className="link" href={url} target="_blank" rel="noreferrer" key={name}>
                  {name} ↗
                </a>
              ))}
          </div>
        )}
      </section>
      <div className="coding">
        <section className="paper sourceCode">
          <h3 className="row">
            <CodeXml />
            Python · Reference step {step + 1}
          </h3>
          <p>{mod.tasks[step]}</p>
          <pre>
            <code>{practice[index].steps[step]}</code>
          </pre>
        </section>
        <section className="paper codingTask">
          <div className="kicker">Debug the implementation</div>
          <h3>Predict the failure</h3>
          <p>{problem}</p>
          <details>
            <summary>Reveal the diagnosis</summary>
            <p>{diagnosis}</p>
          </details>
          <h3>Implement it yourself</h3>
          <p>{task}</p>
          <a
            className="primary"
            href={'data:application/x-ipynb+json;charset=utf-8,' + encodeURIComponent(notebook(index))}
            download={mod.ids[0] + '.ipynb'}
          >
            <Download />
            Get full notebook
          </a>
          <small>
            Run in Jupyter with NumPy, pandas and matplotlib
            {index === 8 ? ' plus chess' : index === 9 ? ' plus PyTorch and Pillow' : ''}. Start with the
            setup cell.
          </small>
          <a href={'#project-' + (index + 1)} className="link">
            Project checklist <ArrowRight />
          </a>
        </section>
      </div>
    </div>
  )
}
