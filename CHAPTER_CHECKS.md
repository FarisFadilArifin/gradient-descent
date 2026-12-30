# Chapter-by-chapter review

This review predates the course-wide [interactive studies](README.md#chapter-experiments). Each chapter now includes independent practice alongside its original progress check. The suggestions here remain a bank of possible follow-up assessments. The implemented tasks use different examples in some chapters.

These are suggested **unseen tasks** for the next revision. The middle column summarizes the current graded check. The last column targets something the existing check alone cannot establish. Several chapters already explain the underlying idea in an optional experiment or worked solution. To use these tasks for assessment, change the numbers between attempts, hide the solution until the learner commits, and ask for the observation that would disprove their explanation.

The [main audit](LEARNING_REVIEW.md) prioritizes the work. Course order comes from [the curriculum](src/path.ts), with checks in [the question bank](src/course.ts). The opening activity asks learners to classify a mystery dot before training. Follow it with a fresh dot whose predicted probability improves without crossing the decision boundary. Ask why accuracy stays fixed.

## 1. Data foundations

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Framing | Halving checkout reach | Give two countries with opposite traffic shifts. Reconcile an overall decline with better results in both groups. |
| Python | Recognize a retried order | Clean a new table with one duplicate, a conflicting amount and a missing value. Rerun after shuffling rows. Explain which records need review. |
| SQL | Calculate a repeated total | Write a query that keeps an order with zero items and two distinct orders with equal fees. Verify row counts and totals. |
| Exploration | Pick a robust statistic | Choose a loss for understaffing versus overstaffing. Show why a stable median could coexist with worsening service. |

## 2. Mathematics for ML

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Vectors | Matrix dimensions | Find two different input changes with the same dot product against a given weight vector. Explain what the model cannot distinguish. |
| Calculus | Local slope | Estimate the slope from both sides at a ReLU corner. Decide whether a discrepancy with autodiff proves a bug. |
| PCA | Maximum variance | Project and reconstruct a point using the training mean. Reverse the axis and predict which quantities change. |
| Gradient descent | One learning rate | Supply two curvatures and find a rate that contracts one coordinate while the other diverges. Test both for three steps. |

## 3. Probability and statistics

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Bayes | Why flags can be false | Update the same detector’s precision after a prevalence change. Explain why a duplicated flag adds no new evidence. |
| Sampling | Sample size and error | Compare 1,000 visits from ten people with 1,000 unique people. Choose the resampling unit and defend it. |
| Hypotheses | Meaning of power | Test a small but precise effect against both zero and a minimum useful change. Explain which claim the interval supports. |
| Experiments | Absolute lift | Derive the interval for unequal arm sizes and decide whether it clears a break-even cost. |
| Causality | Adjustment variable | Show how conditioning on clicking can bias a randomized comparison. Draw the causal paths and choose the reporting population. |

## 4. Predictive modeling

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Linear regression | Use a given slope | Estimate slope and intercept from three new pairs, then explain the effect of a high-leverage observation. |
| Logistic regression | Change a cutoff | Convert a weight into an odds ratio and show why the probability increase depends on the starting score. |
| Trees | Impurity of a pure node | Compare weighted gains for two proposed splits and construct an interaction that has zero first-split gain. |
| Gradient boosting | Identify the next target | Compute the next two residuals for a shared leaf. Repeat with a smaller learning rate and explain the gap. |

## 5. Model evaluation

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Overfitting | Recognize diverging curves | Diagnose training loss above validation loss. Test whether dropout or the split explains the gap. |
| Regularization | Identify a sparsifying penalty | Rescale one feature by 100 while preserving predictions. Recompute how much the L1 and L2 penalties change. |
| Hyperparameter search | Count grid settings | Compare two search procedures with identical outer folds. Explain why selecting the best inner score biases the estimate. |
| Evaluation | Choose a tuning split | Given probabilities and a three-review limit, choose cases, compute cost and report how the policy changes if staffing halves. |

## 6. Deep learning

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Neural networks | Feature changes at inference | Trace a two-input neuron, then bypass its update. Find a small change that flips one prediction but preserves a second. |
| Activations | Negative ReLU derivative | Combine two ReLUs to build a capped ramp. Identify the intervals where the input gradient vanishes. |
| Backpropagation | Apply an already supplied gradient | Derive both paths to one shared weight, sum them and verify numerically. Show why zero total gradient can hide two active paths. |
| Optimizers | Averaging a larger batch | Compare one accumulated gradient update with four optimizer steps. State which quantities must match for equivalence. |
| Convolution | Output width | Predict the sign and location of responses after reversing an edge and shifting it one pixel under stride two. |
| Embeddings | Gradient at tied scores | Make dot product and cosine rank two documents differently. Show which operation makes the rankings agree. |
| Recurrent networks | Set recurrence to zero | Calculate the sensitivity of the final state to the first token along a saturated sequence. |
| LSTM | Identify the output gate | Choose a forget gate that retains half a signal after 100 steps without new writes. Distinguish cell state from exposed state. |
| Audio convolution | Output length | Mark the latest sample each prediction may use. Catch a future leak caused by full-record normalization. |
| Autoencoders | Zero reconstruction loss | Build one rare point with perfect reconstruction and one common point with a larger error. Recommend a second score. |
| Variational autoencoders | Identify a noise-independent term | Compare two latent distributions with identical KL cost. Show when the code can still carry no information about the input. |
| Diffusion | Direction of a noise error | Propagate the same error through two noise schedules. Predict and verify the ratio of clean-image errors. |
| Graph networks | Swap two node values | Decide whether the aggregator can count duplicate neighbors. Track a class difference over repeated message passing. |
| Contrastive learning | Temperature with tied scores | Add a false negative and compute the changed loss. Design a comparison that distinguishes label collisions from inadequate representation learning. |
| Policy gradients | Compare reward with baseline | Enumerate the expected gradient for two actions before and after a state-only baseline. Construct an action-dependent counterexample. |

## 7. Language models

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Attention | A future token’s weight | Calculate raw dot products, scaling, normalization and value contributions. Remove the highest-weight source, renormalize and predict the output. |
| Attention in context | Name the contributing vector | Change a suffix with the prefix fixed. Find the implementation that leaks future evidence through the denominator. |
| Transformers | Purpose of a residual connection | Trace a token to its next-word probabilities. Edit the first token and identify which cached quantities must be recomputed. |
| Retrieval | Classify a failure | Draft two answers with k = 2 and k = 3. Require a passage ID for each claim, including which claim to withhold at k = 2. |

## 8. Data science in practice

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Clustering | Why training error alone fails | Refit with a duplicated coordinate and explain why a point changes clusters despite identical information. |
| Forecasting | Identify leakage | Recreate three rolling cutoffs, including a reporting delay. Demonstrate that changing the future leaves earlier forecasts unchanged. |
| Pipelines | First drift investigation | Decompose the error change into shifts in traffic and within-group error using a fixed reference mix. |
| Decisions | Include risk in a memo | Select an intervention using incremental benefit, cost and uncertainty. Distinguish high risk from responsiveness. |

## 9. Game search

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Chess engine | Explain a pin | Compare legal moves for identical piece locations with different castling rights. Check counts at successive depths. |
| Chess evaluation | Flip score perspective | Trace a tempting capture and forced recapture. Explain which depth cutoff produces a misleading score. |
| Minimax | Choose a guaranteed score | Add one reply to a tree, recompute the principal line and explain why the original move changes. |
| Alpha-beta | Preserved quantity | Mark the first cutoff and its bound. Reverse move order and compare visited nodes and optimal moves, including ties. |

## 10. Computer vision and segmentation

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| CBAM | Output tensor shape | Swap frozen channel and spatial masks, then recompute the second gate after swapping. Explain why only the second experiment can differ. |
| U-Net | Joined channel count | Trace a bright pixel through an odd-sized input. Find a one-pixel alignment mismatch despite equal skip tensor shapes. |
| Channel attention | Count parameters | Build two maps with the same mean and different maxima. Predict how average-only and dual pooling differ. |
| Spatial attention | Identify reduced axes | Change one neighbor while holding the center fixed. Compute the new spatial weight from a supplied kernel. |
| Segmentation training | Identify a fair comparison | Choose a validation threshold and compare per-image and aggregate Dice on a set including empty masks. Explain the reporting convention. |

## 11. Recommendation

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Recommenders | Missing ratings | Compare a perfect match on two films with a weaker match on fifty. Evaluate a shrinkage rule on held-out ratings. |
| Neighbor scores | Weighted prediction | Construct a user with no usable neighbors. Define a fallback and calculate the effect of one barely positive match. |
| Ranking | Reciprocal rank | Create two lists with equal first hit and different relevance coverage. Decide which second metric reveals the difference. |

## 12. Anomaly detection

| Chapter | Current check | Proposed task |
| --- | --- | --- |
| Anomaly detection | Reference data | Replay a persistent fault with a frozen reference and a rolling reference. Identify when the fault begins to mask itself. |
| Mahalanobis distance | More surprising direction | Compute both distances as correlation approaches one. Compare with a small regularization term and explain the change. |
| Alert policy | Add realized costs | Choose an inspection threshold from prospective costs and a capacity limit. Evaluate missed incidents separately from duplicate alerts. |
