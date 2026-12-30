# Gradient Descent course audit

## Where the course needed more depth

The existing course teaches calculations, gives learners working Python examples and lets them adjust parameters. Its short completion quizzes often check one operation in isolation. In the convolution chapter, for example, getting an output width right tells us little about whether a learner can diagnose a model that fails after a camera moves one pixel.

The audit covered the opening lesson and the 59 chapter topics, their formulas, exercises and checks. It focused on how well the material teaches mechanisms, counterexamples and experimental controls. The additions preserve existing completion records. Answering the advanced questions is optional, so a completed chapter alone still cannot establish mastery.

| Module | Reasoning gap | New example of the skill being tested |
| --- | --- | --- |
| Opening lesson | An unchanged score can hide learning | Compare improvements in log loss with unchanged accuracy |
| Data foundations | A true summary can mislead | Hold country mix fixed and retest checkout conversion |
| Mathematics for ML | An equivalent representation can look different | Compare the reconstructed data after a PCA sign flip |
| Probability and statistics | Selection can change the population | Explain why filtering on clicks can undermine randomization |
| Predictive modeling | Correct classifications can carry learning signals | Compare the next boosting residuals for confident and uncertain correct examples |
| Model evaluation | One metric can hide calibration failure | Square probability scores and check which metrics stay invariant |
| Deep learning | Deleting a component tests its actual role | Compare bypasses, dead gates, noise amplification and gradient paths |
| Language models | A locally plausible implementation can leak information | Perturb a suffix and check unchanged prefixes, then inspect stale cache entries |
| Data science in practice | Offline records can contain information from the future | Replay inputs using their actual availability times |
| Chess engine | Search correctness differs from score quality | Check the selected move against the entire optimal set |
| Image segmentation | Equal tensor shapes do not guarantee aligned features | Trace an impulse through asymmetric padding and skip paths |
| Recommenders | High similarity can rest on too little evidence | Compute a perfect correlation from only two co-rated items |
| Equipment anomalies | Adaptive reference data can absorb the fault | Replay an incident with frozen and rolling baselines |

Each chapter ends with **One step further**. Try to name the changed quantity and an observable that would distinguish two competing explanations before revealing the answer. The full set is in [diagnostics.ts](src/diagnostics.ts).

## Architecture lab

The [case catalog](src/caseCatalog.ts) lists 20 questions. Each case offers a prediction, an intervention, an explanation, a boundary condition, a follow-up and a research link. The 19 parameterized visualizations compute small, explicit mathematical examples. The residual-network experiment uses measured results. These two kinds of evidence answer different questions.

| Topic | Cases |
| --- | --- |
| Training | Residual bypasses, batch statistics, low-rank gradients, direct preference optimization, stochastic depth |
| Language models | Grouped-query attention, rotary positions, online softmax, expert capacity, nucleus sampling |
| Vision | Patch cost, aliasing, suppression of overlapping detections, signed evidence in attention gates |
| Generative and multimodal systems | Classifier-free guidance, caption competition, latent collapse |
| Speech, graphs and control | CTC alignment, oversmoothing, Double Q-learning |

## Evidence for the featured experiment

[Veit, Wilber and Belongie, figure 3 and section 4.1](https://arxiv.org/pdf/1605.06431#page=5) compared a specially configured VGG with a residual model on CIFAR-10. They preserved the shortcut when removing a residual branch. Their comparison does not imply that arbitrary same-size networks always behave this way. [He et al.](https://arxiv.org/abs/1603.05027) explain how the shortcut and placement of nonlinearities affect direct propagation.

Our smaller study uses four balanced spiral classes and five equal-width dense transformations. It holds initialization, parameter counts, examples, optimizer settings, minibatch order and test points constant within each pair. One model adds the incoming state at each middle transformation. The intervention is applied only during evaluation. Each cell below is accuracy on 800 held-out points, rounded to two decimals.

| Seed | Intact plain / residual | Bypass block 3 | Bypass block 5 |
| --- | --- | --- | --- |
| 7 | 100% / 100% | 7.13% / 36.63% | 3.75% / 95% |
| 19 | 100% / 100% | 29.38% / 68.38% | 1% / 99.63% |
| 43 | 99.88% / 99.88% | 7.38% / 41% | 39.25% / 98.25% |

**Counterexample.** With seed 43 and only block 1 bypassed, the plain model scored 58% and the residual model scored 55.13%. A shortcut gives a route through the network. The usefulness of what travels along it depends on the learned representation and the downstream task.

Run `python scripts/ablate_blocks.py --out ablationRuns.json` with NumPy installed. The [recorded results](src/ablationRuns.json) contain 192 evaluations. Each mask encodes the bypassed blocks with bit zero for block 1. Each pair stores the number of correct predictions and the number of changed predictions relative to that model's intact run. The three seeds include different data draws. Results can vary with numerical libraries.

This small study is not a replication on image data. The controls do not isolate the training effect of adding shortcuts from the representations that training subsequently learns. A separate investigation would be needed to assess generalization across real image datasets, model sizes or training recipes.

## Verification scope

The repository tests check chapter coverage, example output, rendered study pages, diagnostic completeness, experimental ranges and representative numerical results. These checks do not substitute for independent scientific review of every lesson, rerunning all external notebooks or observing what learners retain.
