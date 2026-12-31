# Gradient Descent

An interactive textbook for machine learning and deep learning. Explore 77 chapters, 33 model guides and 12 Python projects. Each chapter pairs a visual explanation with code you can step through, a decision about when to use the technique and a failure to diagnose. The course runs in the browser without an account or API keys.

## Explore the figures

[Neural networks from scratch with NumPy](./#path-numpy) is a separate 35-lesson path for beginners. Start with arithmetic, build a network for two switches, then train a handwritten digit recognizer. The final project checks seven functions individually and lets you draw with the weights you trained. The browser keeps progress, code and the most recently completed model on this device.

The [MNIST subset](public/digits/README.md) contains 5,000 training pictures and 1,000 held-out examples. The notebook download includes those pictures. Run its data cell before the digit exercises. The reference network uses 784 inputs, 32 ReLU units and 10 outputs. The drawing pad centers your strokes and uses the saved weights locally. The percentage next to a guess is the model’s assigned probability and can be high even when the guess is wrong.

See [Teaching a chapter through one example](TEACHING.md) for the design, research and checks behind the lessons.

Open [Build a neural network from scratch](./#network-from-scratch) in module 6. Follow one pair of switches through two ReLU units, work out a gradient by hand, and train all nine parameters on the four XOR examples in plain Python. The code runs locally in the browser and can be saved as a Python file.

Each of the 77 chapters, 33 model guides and seven visual variants starts with an ungraded question about its example. Try an answer or go straight to the figure. In **Recap**, choose a replay link to return to that step in the walkthrough. Try the new situation in your own words before selecting **Show answer**. These steps leave quiz and case progress unchanged.

In **Transformers**, switch between fire and snowstorm on the **Heads** step. Notice what changes even though the temperature head gives each clue the same share in this small model. Continue to **Result** to compare the chances of each ending. **Practice** uses the same clue you selected.

Use **In this chapter** to jump between the example, practice, code and reference material. On smaller screens, swipe across the section names or use **All sections** for the full list. Choosing a section opens any folded material around it.

**Continue learning** and **My study** reopen the section where you left off. Once you have passed either the quiz or the case review, these links take you to the remaining activity. The Python walkthrough keeps the selected input and line in this browser. To start at the introduction, open a chapter from the course outline or search by title or number, such as `2.5`.

**Quick check** explains an answer immediately. You can keep going after a miss and retry just the questions you missed at the end. This practice does not affect chapter credit.

Each chapter opens with a short idea and a worked example. The visible 3D example repeats its current operation automatically. Select a named step to compare stages, or choose Next to move forward. Use Show calculation for the arithmetic. The final step points to an experiment or a slider in the figure.

Drag the scene to orbit the model horizontally or vertically. Pinch, use the + and − controls, or click the scene and scroll to zoom from 50% to 400%. While zoomed in, use the hand tool or Shift-drag to pan. Click the percentage to reset just the zoom and pan. Double-click or press Home to reset the camera. With the scene focused, Shift and the arrow keys rotate it in small steps. On the butterfly, click a pixel to inspect it. Open View for the alternate diagram. Where a timeline is available, drag it to inspect a partial result. Playback resumes after a short delay. The first lab, convolution scan, attention terrain and sensor example have controls specific to their examples. Full screen is available in browsers that support it. Playback stops off screen and follows the system setting for reduced motion.

Use the shortcuts under the introduction to open the technical material directly. **3D lab** in Gradient descent and Optimizers compares two update rules in the same valley. The research workspace includes **Compare two settings** for inspecting paired measurements and saving the run with its Python source. Each of the 33 architecture lessons has a **Research** shortcut to a trained experiment, a derivation and a suggested follow-up test.

See the [chapter opening review](OPENING_SCENE_REVIEW.md), [practice review](PRACTICE_SCENE_REVIEW.md) and [architecture review](ARCHITECTURE_SCENE_REVIEW.md) for the operations represented and the simplifications made by each scene. The [animation audit](ANIMATION_AUDIT.md) lists the comparison to try in each opening.

## Reproduce the trained experiments

Open **Research** in any architecture lesson and switch between **Trained model** and **Theory & derivation**. The **3D lab** in Gradient descent and Optimizers also tests learning rates on a real classifier. Charts read saved CPU measurements. The GRU inspector performs live browser inference for 24 passenger forecasts, with all 16 state coordinates available for inspection.

The [training script](public/trials/train.py) runs compact CPU models with three seeds on one split per task. Scores are exploratory, especially where model design was adjusted after seeing held-out performance. They do not estimate the performance of full-size published checkpoints.

| Family | Learning task and data |
| --- | --- |
| Transformer, BERT, GPT, Llama, MoE, Word2Vec | Word order, masked words, next words or neighboring words in [Alice’s Adventures in Wonderland](https://www.gutenberg.org/ebooks/11). Chapters 11–12 are reserved for evaluation. The 511-word training vocabulary leaves about one fifth of held-out words unknown. Word prediction skips unknown targets. The Transformer readout was revised after looking at the held-out result. |
| RNN, LSTM, GRU, selective recurrence | [AirPassengers](https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/AirPassengers.html) through December 1958 for training. Each forecast in 1959–60 uses only observations available before its target month. The baseline repeats the same month one year earlier. |
| WaveNet | Next-sample prediction on [Free Spoken Digit Dataset](https://github.com/Jakobovski/free-spoken-digit-dataset) speech. Training and evaluation use different recordings from one speaker. The adapted archive includes CC BY-SA 4.0 attribution. |
| Vision, generation and contrastive learning | [Fruits-360 subset, credits and license](public/trials/vision_data.md). Hold out fruit varieties. Boxes and masks come from contrasting fruit with a white background. CLIP pairs photos with short class descriptions written for the lesson. |
| GCN and graph attention | [Zachary’s karate club](https://networkx.org/documentation/stable/reference/generated/networkx.generators.social.karate_club_graph.html). All 34 members and ties are visible, with 8 labels for training and 26 for evaluation. |
| Optimizer comparison | Thirteen standardized measurements from [UCI Wine](https://archive.ics.uci.edu/dataset/109/wine), Aeberhard and Forina, 1992, CC BY 4.0. Only training rows determine the scaling. |

Use Python 3.12, PyTorch 2.16.0 CPU, NumPy 2.5.5, NetworkX 3.7 and scikit-learn 1.10.0. Run `python public/trials/train.py all --replay` to recompute metrics from the saved weights. The GRU replay also exports browser inputs and weights. To train one case, save the links under **Training record & weights** in an empty folder and run `python train.py gru` there. Substitute any model ID or `descent`. The script writes beside itself, replacing outputs with the same names. Run `node --test tests/trained.test.mjs` to verify the data and browser GRU predictions against the saved results.

Try the following comparisons.

- In `/#first-lab`, switch models. Each point keeps its class color while its height shows the estimated probability of class B.
- In `/#transformers`, choose a row or select a column in the scene. The percentages below the matrix refer to the selected query. Compare the two heads on the same words.
- In `/#audio-convolution`, drag the window or press the left and right arrow keys. The response is the last sample minus the first. The middle sample has zero weight.
- In `/#unet`, change the threshold to compare the predicted mask with the target. The same trained model supplies both the flat and raised maps.

## Run locally

Use Node.js 24. Install with `npm ci`, then start the development server with `npm run dev`. Open the local URL printed by Vite.

| Command | Purpose |
| --- | --- |
| `npm test` | Run numerical tests with Node's test runner |
| `npm run test:layout` | Build and check layout stability, mouse clicks, touch input and loading states in headless Chrome or Chromium. Run `npx playwright install chromium` if Chrome is unavailable. |
| `npm run test:routes` | Check course pages at phone and desktop widths for overflow, load errors and movement when opening sections or changing diagram views and steps. |
| `npm run build` | Type-check and generate the static site in `dist/` |
| `npm run preview` | Serve the last production build locally |
| `npm run studies` | Replay all 59 browser research scripts and regenerate `src/studyRuns.json` |
| `npm run format` | Format the source and tests with Prettier |

## Learning review

See the [readability audit](READABILITY_AUDIT.md), [learning audit](LEARNING_REVIEW.md) and [proposed transfer tasks](CHAPTER_CHECKS.md).

Start at `/#skill-check` for ten short diagnostic questions. Missed and uncertain answers suggest specific lessons. In a chapter, try predicting the Python output, then choose **When to use it** to compare the method with an alternative, investigate a failure and defend a decision in a different scenario.

A new chapter pass requires a correct knowledge check and a reviewed case, in either order. Select the diagnostic test, write your plan and the evidence that would change your mind, then compare with a worked answer. The learner self-assesses written reasoning. Existing passes stay valid. Drafts and progress stay in the current browser. Optional architecture guides and visual lessons have their own cases outside chapter totals.

Use `/#compare-methods` to change constraints in six decisions. In `/#debug-lab`, inspect a small model’s loss, gradients and data, then rerun training with one change. In `/#design-challenges`, write an independent plan before opening the expert comparison and linked project.

Open `/#convolution` to scan the butterfly. Drag on the picture or use arrow keys to inspect a patch. The scan resumes automatically. Expand **How is one edge calculated?** to keep a snapshot of the selected patch while the scan moves. **Inspect this patch in Python** runs the same calculation. The height of each peak is proportional to the absolute response relative to the strongest edge in that map.

Switch to **Dilated** above the picture. Set the rate to 1, 2 and 4 to compare a 3 × 3, 5 × 5 and 9 × 9 window. Each uses nine samples. The third step recomputes the edge map with no padding. The last step shows which pixels are reachable through three layers with equal spacing. Switch to **Depthwise** to see three color channels filtered and mixed. The weight counts use a 32-input layer with one spatial filter per input in the split version. The displayed maps are illustrative responses from the three visible channels.

Open `/#autoencoders` and compare **Same** with **Far apart**. The small marks show the original readings on the rebuilt bars. The figures respect system reduced-motion settings.

## Model architectures

Open `/#architectures` or choose **Model architectures** in the deep learning module. Browse seven families, or search by name or by the problem a model solves. Each lesson pairs an adjustable example with a Python calculation, an architecture question and a primary paper. The library is optional and does not change the 77-chapter progress total.

Open **Experiment** in `/#model-lstm`, `/#model-gru`, `/#model-resnet` or `/#model-cbam` to run a tiny working cell or block. Each uses hand-picked weights to isolate a mechanism. Read the trained-model test underneath for the controls needed to make a stronger claim.

## Chapter experiments

Choose **Trace code** in any of the 77 chapters, seven visual lessons or 33 architecture lessons. Select a Python line or use the up and down arrows to see its value, diagram and explanation. Change the input to compare that same line in three scenarios. **Run** executes all six lines in the browser. The download button saves the displayed program as a Python file.

Try `/#gradient-descent` and select `w = w - step`. Where will the dot land if you change the learning rate from 0.5 to 1.1? Choose **Next line** to compare the loss with the starting value of 4. For a different experiment, open `/#visual-dilation` and count the gaps between the nine sampled pixels. Compare that footprint with the densely connected region in `/#model-vgg`.

The walkthrough registry lives in `src/codeWalks.ts`. The examples in `src/walkLibrary.ts` use recorded Python values so stepping works before the interpreter loads. After changing those programs, run `node scripts/record-code-walks.mjs`, then `npm test`. The tests run each preset, check the intermediate values and verify coverage against the course, visual and architecture lists.

Start at **Overview** to compare a straight line with a neural network on unseen examples. Each of the 59 chapters and the opening lesson links one idea to a worked example, an animated 3D exercise, and a check on the same concept. The seven visual variations have their own exercises and checks. Their answers are saved separately from main chapter completion. On a wrong answer, return to the model to try the comparison again.

Try closing the output gate at `/#lstm` and watching what happens to the stored memory. Use **Go deeper** after the chapter check for other problems and deeper study. Each numbered chapter also links to its module’s project, which starts with a small case you can solve before opening the notebook.

In the 58 chapters with a shared layout, **Math** walks through the numbers and **Python** starts from the illustrated example before introducing another application. The opening activity and Transformer chapter have their own guided examples. In **Research**, predict a change, inspect measurements and edit the program. For instance, at `/#unet` you can follow one bright pixel and compare two ways of cropping a grid. **Extra practice** lets you retry a different problem.

The interactive calculations live in `src/traces*.ts` and the runnable studies in `src/studies*.ts`. After editing a study, run `npm run studies` and `npm test`. The tests compare each stored measurement against the program running in Pyodide. These small experiments isolate mechanisms under specific assumptions. The Transformer training study below has its own reproduction steps.

The first **Run** loads a local Pyodide worker. The build includes about 13.5 MB of uncompressed runtime files in `dist/python-runtime/`. Serve the full build at the site root over HTTP, with JavaScript MIME types for `.mjs` and `application/wasm` for `.wasm`. Each run starts with fresh Python globals. **Stop** terminates the worker, **Reset** restores the lesson, and **Save .py** downloads the current edit. Edits last until you leave the chapter. Use trusted code only. The separate PyTorch workshops and project notebooks still use their own environments.

## Transformer chapter

Open `/#transformers` for the chapter 7.3 pilot. Switch the fourth word, compare heads in 3D or as a flat matrix, and follow the same query through the derivation. The editable Python decoder uses the same four-coordinate vectors as the diagram. The PyTorch model is a separate, trainable version with learned positions, two heads, one pre-normalized block and a nine-word vocabulary.

With PyTorch 2.x installed, run [the training script](materials/pytorch/train_decoder.py) using `python materials/pytorch/train_decoder.py`. The research section compares five runs with seeds 7 through 11 on CPU using PyTorch 2.9.1. To reproduce another run, change `torch.manual_seed(7)` in a working copy. Both sentences are training examples. The results measure sensitivity to removing a head on these prompts. They cannot establish how it behaves on unseen text.

## Explore

The homepage introduces a paired block-removal experiment. Open `/#cases` for 20 interactive architecture questions, or `/#case-resnet` to change the training seed and bypass any subset of five blocks. The browser displays saved results. Reproduce them locally using Python with NumPy and `python scripts/ablate_blocks.py --out ablationRuns.json`. Compare the JSON with `src/ablationRuns.json`. See [the curriculum audit](COURSE_AUDIT.md) for scope and limitations. The interactive forward and backward diagram is below the learning paths. Choose **Start learning** or open `/#first-lab` to compare two decision boundaries. Expand **Train your first model** to predict a mystery dot’s group, then train a straight-line classifier and a network with two hidden layers on the same synthetic dataset. Compare predictions on the validation split, scrub through training and open **See inside the network** to calculate one activation. The four learning paths group all 12 modules. The study guide at `/#study-guide` explains how AI, ML and deep learning fit together and compares four sources of feedback.

Open **Computer vision** under Hands-on labs or visit `/#wing-study`. Drag the divider to compare the butterfly to a 60 × 40 pixel grid or its edge map. Inspect a 3 × 3 patch, calculate horizontal and vertical Sobel responses, scan a row and investigate what grayscale misses. Use the arrow keys on the figure for precise selection.

Open a chapter such as `/#framing` to read a worked example, explore a diagram, follow the calculation, and check your understanding. The course outline groups chapters by module. Use **On this page** to jump to a section or **Course outline** to choose a different chapter. Practice is optional and the links at the foot of the page move between chapters. **Try the experiment** opens the full lab. **Read chapter** returns to the article. The seven additional examples remain available in the related chapters and at their original addresses such as `/#visual-dilation`.

Open **Deep learning** at `/#module-6` for 15 lessons. The ten additional labs cover embedding retrieval, recurrent networks, LSTM gates, temporal convolution, autoencoders, variational inference, denoising, graph message passing, contrastive learning and policy gradients. They compute small numerical examples locally. Each has a challenge, a derivation, further study notes, a quiz and an independent experiment prompt.

Open `/#curriculum` for all 12 modules. In each lesson, **Focus** hides surrounding navigation and optional reference material. **Pin values** keeps a baseline beside the readings while you adjust a control. In the chess and segmentation modules, **Steps** pairs each step with a separate interactive figure. Exit Focus and open **Explore walkthrough & code** for the full implementations.

Start in Data foundations. Move checkout reach from 32% to 40% with completion fixed at 60% and compare buyer counts. Use the Study guide to find prerequisites, exercises and advanced tracks. In Mathematics for ML, open Gradient descent. Follow 65 updates on a two-weight surface, then hold one weight at zero in the practice scene. Set the learning rate to 0.8 and watch the remaining weight cross zero while the loss decreases. Open **Go deeper** and **Python** to reproduce both calculations.

The visual stories use original SVG graphics and locally computed results. The seven stories and the backpropagation experiment link to the Instagram posts that inspired them. No Instagram media or scripts are embedded.

Each lesson has a challenge, a quiz with feedback and related glossary terms. Search with Ctrl K or use the search button in the top bar. The progress ring opens an ordered lesson index. A lesson URL such as `/#attention` can be bookmarked. The last lesson, explanation step, experimental inputs, pinned readings, notes, quiz completions, project checklists and preferences use local storage on that browser and origin. The opening examples loop without advancing the lesson or changing your inputs. Separate experiments have their own controls. With reduced motion enabled, use the step controls to advance manually. Clearing site data removes the saved work.

## Build and train in PyTorch

Choose **Build in PyTorch** on any of the 15 chapters in module 6. Start with [handwritten digits](http://127.0.0.1:4173/#torch-neural-networks), then fit the recurrent and LSTM models on the same passenger history. Each workshop provides six runnable cells, a Python script, recorded CPU measurements, prediction questions, debugging hints and an independent variation. The site animates saved traces. Execute your own changes in Python. The current stage and manually checked cells stay in local storage.

Create a fresh Python 3.12 environment, install dependencies with `python -m pip install torch scikit-learn matplotlib jupyterlab` and run `python -m jupyterlab`. Open a notebook from `materials/pytorch` and run the cells in order. No GPU or model download is needed. Use a fresh kernel when changing a configuration. The recorded run used PyTorch 2.16.0+cpu, scikit-learn 1.10.0 and matplotlib 3.11.2. Results may differ across versions.

The workshops use [handwritten digits](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html), [historical passenger counts](https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/AirPassengers.html), an authored bookstore catalog and simulated motor, transport and routing tasks. Each notebook identifies the source and the limits of its evaluation.

The executable cells live in `scripts/torch_course.py`. Run `python -B scripts/train_course.py` to regenerate `src/torchRuns.json`. The browser downloads come from this file. Run `npm run notebooks` to export missing notebooks without overwriting local edits. Back up existing copies before regenerating them. Run `python -B tests/training.py` to execute the exported notebooks and compare their scores, gradients and shapes against the recorded runs.

## Portfolio projects

Each module ends with a short brief, three deliverables, a downloadable CSV and a self-contained Jupyter notebook. The browser generates all datasets locally. To work through the notebooks, use a Python 3 kernel with NumPy, pandas and matplotlib. The predictive modeling and neural network projects also use scikit-learn. Install chess for the engine notebook and PyTorch plus Pillow for segmentation. Run the setup cell, attempt the exercises and compare with the reference section. Run `python tests/notebooks.py` in that environment to execute all reference cells.

## Application modules

Use the homepage shortcuts to jump straight to one of four builds. Each chapter has an interactive example, a worked explanation, an implementation excerpt, a debugging exercise and a link to its full notebook. Run npm run notebooks to create local copies under materials. Existing copies are preserved so that work in progress is safe.

- #chess-engine builds a two-player negamax engine on top of chess.js move generation. Try the poisoned rook at one and two plies. A web worker runs both full and pruned searches. The browser caps search at three plies. The Python implementation uses the chess package.
- #cbam traces a trained one-level U-Net with CBAM. Regenerate the browser parameters and the PyTorch comparison fixture with python tests/train_vision.py. The notebook trains on generated paired images and includes a PNG loader. Training uses 192 images, validation 32 and testing 32. The demonstration uses five validation images. The numbers are specific to this toy problem.
- #recommender follows user-centered cosine similarities through scoring and leave-one-out ranking.
- #anomaly-detection uses reference-only standardization, regularized Mahalanobis distance and validation costs to choose an alarm policy.

## Where to make changes

- src/path.ts defines module order, projects and generated data. src/notebooks.ts generates the notebook downloads.
- src/Foundation.tsx, src/caseMath.ts and src/derivations.ts provide 19 experiments with worked examples. src/Guide.tsx contains the study guide.

- `src/App.tsx` handles navigation, progress and search.
- `src/Paths.tsx`, `src/Signal.tsx` and `src/studio.css` define the overview, diagrams, theme and four learning paths. `src/FirstLab.tsx` and `src/moonModel.ts` provide the beginner lab and its training calculations. `src/Insights.tsx` and `src/insights.ts` supply the lesson notes.
- `src/course.ts`, `src/storyCourse.ts` and `src/terms.ts` contain lessons, quizzes and 148 glossary entries together with src/learning.ts and src/concepts.ts.
- `src/Stories.tsx`, `src/storyMath.ts` and `src/stories.css` implement the seven visual stories, their numerical models and the animation timelines.
- `src/ChapterReader.tsx`, `src/chapters*.ts` and `src/reader.css` provide the chapter text, navigation, practice and reading layout.
- `src/IntroFigure.tsx` plots the two trained decision boundaries and held-out predictions.
- `src/Guided.tsx`, `src/predictions.ts` and `src/guided.css` provide practice questions, answer feedback and lab controls.
- `src/VisualLessons.tsx`, `src/ExampleFigure.tsx`, `src/examples.ts` and `src/visuals.ts` implement the animated examples. `src/deep.ts`, `src/deepSteps.ts` and `src/DeepLab.tsx` supply the additional deep learning material.
- `src/Lab.tsx` provides shared controls, animation timing, challenge feedback and lesson tabs.
- `src/Plots.tsx`, `src/Neural.tsx` and `src/Language.tsx` render the interactive experiments.
- `src/Network.tsx` draws a fixed 3 → 4 → 3 → 2 network. `src/Art.tsx` supplies the lesson artwork.
- `src/math.ts` and `src/model.ts` calculate predictions, gradients and metrics independently of React.
- `tests/` covers the numerical calculations, including finite differences for every network parameter.

## Vercel

The production site is [Gradient Descent](https://gradient-descent-ai.vercel.app). Progress and bookmarks are local to each browser and site address.

Connect the GitHub repository to the `gradient-descent` Vercel project using the Vite preset, Node 24, the repository root and output directory `dist`. With the Git integration active, pushes to `main` deploy to production and other branches get preview deployments. No Vercel token is needed in GitHub.

[`vercel.json`](vercel.json) runs the unit tests before the production build and sets the content types for the in-browser Python interpreter. To check the layouts and interactions before merging changes, run `npm run test:layout` and `npm run test:routes`. See the [course checklist](PLAN.md) for the manual review.

Examples use small models and a mix of recorded and simulated data. Reported metrics apply only to the specified splits.
