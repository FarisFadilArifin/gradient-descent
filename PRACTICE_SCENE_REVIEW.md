# Guided practice scene review

This review covers the 60 exercises in `lessonPlan.plan` and the seven optional comparisons in `visionPractice`. It counts drawing functions, including ones that can be replaced by a chapter-specific demonstration. Chapter openings and model architecture pages have separate renderers.

## Criteria

Each control must change the diagram itself. A numeric caption alone does not demonstrate a mechanism. The diagram must show what stayed fixed, use the lesson's actual input and result, retain depth when rotated, and keep the answer readable between animation cycles.

## Changes by exercise

| Group | What was missing | What to inspect now |
| --- | --- | --- |
| First lab | A cylinder showed cost without showing the rule. | The true-color probability selects a point on the negative log curve. |
| Framing, Python, SQL, exploration | Counting, joining and the effect of a long delay were hard to trace after turning a diagram. | Compare the two conversion grids, follow a repeated order, or check which sorted trips determine the median. |
| Vectors, calculus, PCA | The relationship between the inputs and the result was mostly drawn with lines. | Follow signed displacements, count price-by-quantity tiles, or inspect the perpendicular projection onto the shared direction. |
| Bayes, sampling, hypotheses, experiments, causality | Different denominators, uncertainty and group composition can look like the same kind of change. | Separate true and false alarm contributions, compare widths at a common height, inspect both tails, move the break-even plane relative to the interval or vary the mix at fixed conversion rates. |
| Linear and logistic regression, trees, gradient boosting | Changing a prediction and changing a decision rule looked similar. | Compare the rent gap with a fixed score and a movable cutoff. Count cancellations in each branch and trace the accepted corrections to the bakery forecast. |
| Overfitting, regularization, hyperparameter search, evaluation | The exercises lacked a clear visual distinction between model size, penalty and decision cost. | Compare schematic fits, side length and area, tree depths, and actual queue sizes against the 25-slot limit. |
| Convolution, recurrent networks, LSTM, audio convolution, autoencoders | The order of operations or the original input could disappear when inspecting the result. | Read a signed kernel row, compare the gate before or after tanh, measure a window's signed change, or inspect the original marks left on the decoded values. |
| Variational models, diffusion, policy gradient, Transformers, retrieval | Several diagrams showed only the endpoints. | Follow a latent draw into a waveform, watch one pixel recover, compare the two action probabilities, vary a residual contribution without disturbing the shortcut or inspect which passages answer the question. |
| Clustering, forecasting, pipelines, decisions | Generic traces did not explain the units of the gap. | Compare distances from flags, move the actual sales plane between fixed guesses, count phones per 100 visits, or inspect the number of $50 units needed to cover calling costs. |
| Chess engine and evaluation, minimax, alpha-beta | Piece geometry and winning replies were hard to identify in orbit. | Inspect a blocking rook, compare capture values, follow the minimizing replies or find the branch that can be pruned. |
| Channel attention, segmentation training | A gate and overlap counts could be mistaken for unrelated readouts. | One gate rescales both peaks. A fixed grid separates correct, missing and extra predictions. |
| Recommender, neighbor scores, ranking, alert policy | The baseline for each decision could be missed. | Compare stars relative to each user's baseline, combine signed votes, change the visible slots or separate false-alarm and missed-fault costs. |
| Dilation, depthwise, normalization, maps, squeeze, U-Net path, attention maps | Rest and orbit used separate drawings. Highlights left some comparisons implicit. | All seven use a single physical relief from the first frame. Match a sample to the region, track reused weights, compare the row with the column or inspect linked positions, gates and errors. |

The 45 replacement drawings share the same world projection as 14 earlier native 3D exercises. Those retained exercises cover the neural gate, activations, backpropagation, optimizers, word vectors, graph networks, contrastive learning, both attention examples, CBAM, U-Net, spatial attention, anomaly detection and Mahalanobis distance. Gradient descent keeps its dedicated loss landscape. The seven optional practice diagrams reuse the existing data, including trained vision outputs for feature maps, segmentation and attention.

## Checks and limits

- Run `node --test tests/practiceGeometry.test.mjs` to verify drawing commands at both control extremes and after camera rotation. It compares geometry without relying on a change of wording.
- A local headless Chrome sweep exercised every renderer at its default, low and high values and in a rotated compact dark view. These are direct canvas renders, not full-page mobile interaction checks.
- The audit found that tree membership, the sign of a convolution response and the normalization input could change only color or wording at the extremes. The revised scenes also change physical height.
- These exercises are worked examples. For instance, the four lunch-stand curves illustrate complexity and use the stated errors. They do not report newly trained regressions. The sampling comparison normalizes peak height to focus on spread.
- At steep angles some labels can cover geometry. The two vision boards turn about their own centers so each stays paired with its readout. Reset the camera to recover the reading orientation.

