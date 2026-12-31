<p align="center">
  <a href="https://gradient-descent-ai.vercel.app/"><img src="public/gradient-descent.svg" width="78" height="78" alt="Gradient Descent Field logo"></a>
</p>

<h1 align="center">Gradient Descent</h1>

<p align="center">
  An interactive textbook for machine learning and deep learning.<br>
  Explore a model in 3D, step through the math, and run Python in your browser.
</p>

<p align="center">
  <strong><a href="https://gradient-descent-ai.vercel.app/#first-lab">Start the first lesson</a></strong>
  &nbsp; · &nbsp; <a href="https://gradient-descent-ai.vercel.app/#curriculum">Browse the curriculum</a>
  &nbsp; · &nbsp; <a href="https://gradient-descent-ai.vercel.app/#path-numpy">Build a network from scratch</a>
</p>

<a href="https://gradient-descent-ai.vercel.app/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/overview-dark.png">
    <img src="docs/images/overview-light.png" width="100%" alt="Gradient Descent home page with a three-dimensional loss surface. An orange path follows the training steps downhill.">
  </picture>
</a>

## Where to start

You can start without an account, an API key, or a local Python installation.

| If you want to… | Start here |
| --- | --- |
| Learn from the beginning | [See how a machine learns a rule](https://gradient-descent-ai.vercel.app/#first-lab), then test it on new examples. |
| Find gaps in what you know | [Answer ten questions](https://gradient-descent-ai.vercel.app/#skill-check) to get a suggested reading plan. |
| Learn the math and Python as you go | [Build a digit recognizer in 35 lessons](https://gradient-descent-ai.vercel.app/#path-numpy/numbers), starting with addition. |
| Understand a particular model | [Explore 33 architecture guides](https://gradient-descent-ai.vercel.app/#architectures) by name or by the problem you want to solve. |
| Practice on a project | [Choose a project](https://gradient-descent-ai.vercel.app/#projects), download the data, and work through the notebook. |

## What makes the lessons different

### Change one word and follow its effect

**“We saw a fire and felt ___.”** You probably have a guess. Now replace *fire* with *snowstorm*. Does the model need to pay more attention to the new word to change its answer?

[Open the Transformer lesson](https://gradient-descent-ai.vercel.app/#transformers), choose **Heads**, and switch between the two words. In this small, hand-built model, the attention share stays at **31.7%**. What changes is the information the word carries. Follow it to **Result** and the favorite ending flips from *warm* to *cold*.

<a href="https://gradient-descent-ai.vercel.app/#transformers">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/attention-dark.png">
    <img src="docs/images/attention.png" width="100%" alt="The snowstorm token sends a stronger cold signal to felt. The attention head still assigns the clue 31.7% of its attention.">
  </picture>
</a>

### Find the line where training goes wrong

[Try the six-line Python walkthrough](https://gradient-descent-ai.vercel.app/#gradient-descent/code-walk). The model starts with a weight of 2 and a loss of 4. The lower the loss, the better. A learning rate of 0.5 lands exactly at the bottom of the curve. What happens if you raise it to 1.1?

Select `w = w - step` to see the new weight on the graph. **Run** executes the program. The weight jumps past zero to −2.4, and the loss climbs to **5.76**. Try 0.8 next. Can the weight cross zero and still improve?

<a href="https://gradient-descent-ai.vercel.app/#gradient-descent/code-walk">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/python-trace-dark.png">
    <img src="docs/images/python-trace.png" width="100%" alt="Line five updates the weight from 2 to −2.4. The graph shows the overshoot and Python prints 5.76.">
  </picture>
</a>

### Test your own network on your handwriting

In the [NumPy path](https://gradient-descent-ai.vercel.app/#path-numpy), your first network learns when two switches should light a lamp. Your second learns to read handwriting. You write the prediction, backpropagation, and training code yourself. The final lesson checks each function separately, then connects **your trained weights** to the drawing pad.

Here’s a mistake from the reference run. The picture is labeled **5**, but the network assigned **88.4%** of its probability to **6**. That number describes one prediction. To measure accuracy, you need many examples the model never trained on.

<p align="center">
  <a href="https://gradient-descent-ai.vercel.app/#path-numpy/recognizer">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/digit-recognizer-dark.png">
      <img src="docs/images/digit-recognizer.png" width="620" alt="A handwritten 5 misclassified as 6. The drawing pad shows 784 input pixels, 32 hidden signals, and ten output probabilities.">
    </picture>
  </a>
</p>

The reference network trained on 5,000 [MNIST images](public/digits/README.md) and classified **890 of 1,000 held-out images** correctly. [Investigate the mistakes](https://gradient-descent-ai.vercel.app/#path-numpy/mistakes) or [try the final build](https://gradient-descent-ai.vercel.app/#path-numpy/recognizer). After you pass, **Rebuild from memory** gives you a separate draft with only the data loader.

## Explore the course

The [77 chapters](https://gradient-descent-ai.vercel.app/#curriculum) span four paths and 12 modules. Each module ends with a project. The NumPy path and architecture guides are separate, so you can follow them at your own pace.

| Path | A question to investigate |
| --- | --- |
| [Foundations](https://gradient-descent-ai.vercel.app/#path-1) | Did a store earn more revenue, or did it count some orders twice? |
| [Machine learning](https://gradient-descent-ai.vercel.app/#path-2) | Why can a model get better at training examples and worse at new ones? |
| [Deep learning](https://gradient-descent-ai.vercel.app/#path-3) | How do nine pixels reveal the edge of a butterfly’s wing? |
| [Applied AI](https://gradient-descent-ai.vercel.app/#path-4) | Why does a chess engine change its move when it looks one turn further ahead? |

To practice making decisions, [compare methods](https://gradient-descent-ai.vercel.app/#compare-methods), [debug a failed training run](https://gradient-descent-ai.vercel.app/#debug-lab), or [defend your design](https://gradient-descent-ai.vercel.app/#design-challenges) before reading the worked example.

**Your work stays in this browser.** Clearing site data removes your progress, notes, NumPy drafts, and trained recognizer. Use **Save .py** to keep your own code. **Download notebook** gives you the exercises, data, and reference solutions.

## Run locally

You’ll need **Node.js 24** and npm.

```sh
git clone https://github.com/FarisFadilArifin/gradient-descent.git
cd gradient-descent
npm ci
npm run dev
```

Open the local URL printed by Vite. The site bundles Python and NumPy for browser exercises. The [project notebooks](materials/) and [PyTorch workshops](materials/pytorch/) run in a separate Python environment.

| Command | What it checks |
| --- | --- |
| `npm test` | Calculations, lesson coverage, runnable Python examples, and model outputs |
| `npm run build` | TypeScript and the production build in `dist/` |
| `npm run test:layout` | Desktop and phone interactions, saved work, and layout stability |
| `npm run test:routes` | Navigation, controls, and overflow across course pages |

The browser tests use Chrome or Chromium. If neither is installed, run `npx playwright install chromium`.

## Contribute

Found a confusing step? [Open an issue](https://github.com/FarisFadilArifin/gradient-descent/issues/new) with the lesson link, what you expected, and the first point where the explanation stopped making sense.

- [Teaching guide](TEACHING.md) · Write a lesson around a question the learner can answer before seeing the formula.
- [Development guide](docs/development.md) · Find the relevant source files, refresh examples, and test a change.
- [Experiments and notebooks](docs/experiments.md) · Reproduce the measurements, inspect the datasets, and see which results come from saved runs.
