# Gradient Descent course and verification plan

## Visual stories

| Experiment | Verification |
| --- | --- |
| Gradient descent | With curvature 2 and rate 1, the weight alternates without losing magnitude. A smaller rate of 0.8 produces shrinking bounces. |
| Optimizer race | Compare SGD, momentum, Nesterov, RMSProp and Adam using matched random tilts on a quadratic bowl. Change batch size and curvature. |
| Activation functions | Compare slopes and outputs of ReLU, Leaky ReLU, sigmoid, tanh, approximate GELU and a linear baseline. At zero, both rectifiers have a corner. |
| Gradient boosting | Fit decision stumps to hourly café order residuals. At rate 0.4 validation MSE drops below 60 by tree 12 and rises later. |
| Regularization | On a standardized orthogonal design, λ = 0.35 leaves four active Lasso weights and six Ridge weights. |
| Hyperparameter tuning | On the synthetic response surface, seed 3 gives a better score for nine random draws than all 25 grid points. This can change with the seed. |
| What does “it” mean? | Switch the adjective and inspect the weighted vectors on the Context step. The example uses a handcrafted bidirectional query. |

## Course map

The eight core modules begin with question framing, data quality, Python and SQL. Learners progress through mathematics, uncertainty, classical ML, evaluation, neural networks, language models and production decisions. The table below records the original model experiments. Each experiment pairs an adjustable visualization with a four-step walkthrough, worked arithmetic and a short quiz.

| Phase | Lesson | Experiment and expected observation |
| --- | --- | --- |
| 2 | Linear regression | Fit monthly rent to 22 apartment sizes. At learning rate 0.2, training brings MSE below 30,000. At 0.9 the updates overshoot. |
| 3 | Logistic regression | Classify fruit from redness. With the original curve and a 75% cutoff, five apples and zero oranges enter the apple bin. |
| 5 | Overfitting | Compare café orders across polynomial degrees. Degree two has validation MSE near 3.1. Degree nine reduces training error but raises validation MSE to about 89.8. |
| 1 | Neural networks | Inspect dense layers for fruit or email. Reducing redness and smoothness to 0.10 reverses the fruit prediction. |
| 4 | Backpropagation | Follow forward, loss, backward and update phases for 50 rounds. At the default settings the first fruit loss falls from about 1.677 to 0.793. |
| 6 | Convolution | Edit a 7 × 7 bitmap. Scan a shared 3 × 3 filter, inspect ReLU and read the pooled outputs. |
| 6 | Self-attention | Select felt, keep the temperature head and set attention temperature to 0.2. The fourth word receives about 78% of the weight. |
| 6 | Transformers | Switch fire to snowstorm and inspect two heads, residuals, the feed-forward calculation and next-token scores. At temperature 0.2 the probability of cold exceeds 85%. |

## Modeling scope

- All datasets are simulated. The classifier illustrates a fixed sigmoid and adjustable threshold. The apartment experiment trains by full-batch gradient descent using size in hundreds of square meters.
- The café example fits least-squares polynomials to a fixed training split and evaluates on separate points. Validation helps select complexity. A final estimate would require independent test data.
- The networks begin with hand-set weights. Training uses one labeled item, so lowering the example loss does not establish generalization.
- The CNN experiment isolates filtering, ReLU and max pooling. It uses hand-set kernels and no padding.
- The miniature decoder uses hand-set embeddings, a single simplified causal block and three possible continuations. It omits positional encoding and normalization. It does not generate unrestricted text.

## Data science course checks

- Open the study guide and check each module and project link. Each lesson should appear once in the progress index.
- At 32% checkout reach and 60% completion the funnel should report 1,920 purchases. Verify a one-point increase in reach adds 60 purchases.
- For a defect rate of 1% and false-alarm rate of 5%, verify 95 true and 495 false flags. In the two-sided z-test, ±2 should yield the same p-value near 0.0455.
- Compare the tree split at six active days with neighboring cutoffs. Verify the cost lab reaches $40 at a 30% threshold.
- Confirm all eight CSV downloads have matching embedded data in the notebooks. Verify the project checklist persists after reloading. Project checkmarks are separate from quiz completion.
- Execute tests/notebooks.py with the Python dependencies from the README to run each reference workflow independently.

## Release checks

1. Run `npm test` and `npm run build`.
2. Test each experiment against the observations above. Check play, pause, one step, reset, keyboard controls and diagram expansion.
3. Navigate between lessons, then return to the original experiment. Check that inputs survive navigation and hidden experiments stop playing.
4. Check compact layouts, dark theme, glossary search, quiz feedback and local completion persistence.
5. Check the deployed Vercel preview on a phone and a desktop before publishing.

## Later learning research

Observe a beginner using one lesson without help. Ask them to predict the effect of a control before moving it, explain one calculation, and identify a limitation of the example. Use points of confusion to revise the corresponding walkthrough.


