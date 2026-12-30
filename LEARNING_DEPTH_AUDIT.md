# Gradient Descent learning audit

## Curriculum review and new research track

The review covered the four introductory chapters, all 12 modules, the architecture guides and the existing experiments and projects. We asked four questions of the material. Can a learner explain the mechanism, predict what changes, check the prediction and say what evidence would overturn it? The recurring gap was the last step. A student could often follow a correct worked example without recognizing a setting where the conclusion fails.

The [research track](http://127.0.0.1:5864/#research) adds a lesson within each module. Each lesson starts with a concrete decision, uses an interactive 3D model and asks for a prediction on a second case. The math, editable Python, experiment design and original sources open separately. The notebook stores notes and one explicitly recorded run per lesson in this browser. Download the notes to keep a copy elsewhere.

| Module | Investigation | What the learner must distinguish |
| --- | --- | --- |
| Data foundations | [Missing data](http://127.0.0.1:5864/#missing-data) | A random missing record, missingness explained by observed information and missingness tied to the unavailable answer. |
| Mathematics | [Singular values](http://127.0.0.1:5864/#singular-values) | One measurement direction can collapse while another grows. Reversing the weak direction magnifies noise. Compare aligned and swapped axes in the Python example. |
| Statistics | [Paired bootstrap](http://127.0.0.1:5864/#paired-bootstrap) | Resampling complete examples preserves the comparison between models. Reusing a tiny sample does not create new evidence. |
| Predictive modeling | [Correlated features](http://127.0.0.1:5864/#correlated-features) | Identical predictions can hide very different coefficients. A penalty selects a solution without establishing causation. |
| Evaluation | [Conformal prediction](http://127.0.0.1:5864/#conformal-prediction) | Overall coverage can coexist with failures for a particular group. |
| Deep learning | [Integrated gradients](http://127.0.0.1:5864/#integrated-gradients) | A flat local slope can hide the effect of changing a pixel. The reference image matters. |
| Language models | [Induction heads](http://127.0.0.1:5864/#induction-heads) | Copying a pattern and memorizing an answer can look identical until you intervene on an internal key. |
| Data science | [Forecast gaps](http://127.0.0.1:5864/#forecast-gaps) | A forecast issued in the past may have a target that has yet to arrive. Replay what was available at each cutoff. |
| Chess | [Monte Carlo tree search](http://127.0.0.1:5864/#monte-carlo-tree-search) | Sampling a promising move, accounting for the other player and proving a result are different tasks. |
| Vision | [Boundary IoU](http://127.0.0.1:5864/#boundary-iou) | The same mask error can score differently depending on resolution and the width of the boundary band. |
| Recommendations | [Exposure bias](http://127.0.0.1:5864/#exposure-bias) | An unseen film is different from a rejected one. Weighting cannot recover outcomes for a group with no chance of exposure. |
| Monitoring | [Change detection](http://127.0.0.1:5864/#change-detection) | A brief spike and a persistent shift call for different tests. Compare delay at a matched false-alarm rate. |

The [foundations review](AUDIT_BASICS.md), [neural network review](AUDIT_NETWORKS.md) and [applications review](AUDIT_PRACTICE.md) give the supporting observations and limitations.

### How to judge the capstone

Open the capstone on the research track and choose one block before inspecting the results. Each pair shares a seed and training batches. Accuracy lost is the intact score minus the score after bypass. A positive paired difference means the plain model lost more. Use the downloadable CSV to check the arithmetic against the [recorded ablations](http://127.0.0.1:5864/#case-resnet). Compare the setup with [Veit, Wilber and Belongie](https://arxiv.org/abs/1605.06431).

A strong report identifies the intervention and the comparison unit, reports every pair including reversals, explains sensitivity to leaving out a seed and proposes a fresh test with a fixed block and metric. Three seeds and five blocks provide three paired runs per intervention. Treating all fifteen rows as independent replicates would overstate the evidence. The study uses dense networks on synthetic spirals and cannot establish a universal rule about vision models.

## How far can the course take a learner?

The course now gives a beginner a guided route into applied machine learning. A learner can follow a worked example, examine the math, change code, and test an explanation on a second case. The architecture guides also support specific advanced questions. Independent research remains a separate learning goal.

This is a review of course content and the interface. We have no learner study that measures retention or independent performance. Completion records tell us which checks someone passed.

## Where learners could get stuck

| Learner question | Change | How to check understanding |
| --- | --- | --- |
| Which information can the model use? | After the apple example, a café customer asks for a wait estimate. The lesson separates facts available now from the answer recorded later. | Ask whether the pickup time can help when a new order arrives. |
| How does a mistake change the rule? | The same queue now has an adjustable rate. Compare the prediction, the direction of the miss and the area of the error square. | Find two equally bad predictions on opposite sides of the target. Which rate needs to increase? |
| Why set data aside twice? | Six tickets show which answers are available when fitting, choosing and testing the rule. The last two stay sealed until the test. | Explain what changes if someone chooses a rate after seeing those two answers. |
| Where do I go after a check? | The fundamentals path shows progress. Chapter navigation is available before a quiz, and a correct answer points forward. Shortcuts keep the math, Python and challenge within reach. | Return later and find the first unfinished chapter. |
| Can I predict what happens when one assumption changes? | Each of the 59 main lessons and 33 architecture guides has a challenge with an explanation and editable Python. | Predict the result, run the example, change one input and explain any surprise. |

## Three probes for deeper understanding

- **ResNet.** Bypassing a matching block preserves its input. Removing the shortcut leaves the branch. Compare those operations with changing every shortcut at once. A single numerical example cannot establish a universal accuracy guarantee.
- **LSTM.** Look for two sequences of forget gates with the same arithmetic mean. Work out which sequence preserves more of the original memory when no new information is written. Explain why the product matters.
- **Convolution.** Predict the response at the border of an otherwise uniform image. Change the padding rule while keeping the filter fixed. Which edges come from the image?

## Deep learning audit — tracing the training signal

The earlier activation examples showed an individual slope going to zero. The recurrent guide compared two products of slopes and mentioned clipping. The residual-network experiment covered the shortcut derivative. A learner had to connect those observations across different parts of the site and had no single training run in which to check the explanation.

The new [chapter 6.4](http://127.0.0.1:5864/#vanishing-gradients) sits between backpropagation and optimizers. It gives the two failure modes names, follows one path through time, then uses a separate eight-layer network to measure training behavior. Its five scenes are deliberately simplified. The word example assumes constant multipliers to isolate distance.

| Chapter | Debugging question | Evidence learners can inspect |
| --- | --- | --- |
| Activations | Why can signal size decay even with ReLU? | A calculation of expected squared size across eight layers under two starting variances. |
| Backpropagation | Can a branch still learn when the input gradient is zero? | Exact cancellation at an addition, alongside a nonzero weight gradient. |
| Vanishing and exploding gradients | Can a dramatic loss drop hide a failed run? | Raw gradients by depth, actual weights and their next updates with and without clipping. |
| Optimizers | Does the order of clipping and averaging matter? | A counterexample in which changing the order reverses the update. |
| Recurrent networks | Can the forward state survive a training boundary? | Two identical final states with different sensitivity to the initial state. |
| LSTM | Does a weak output mean a forgotten memory? | Separate slopes for the direct carry and the current readout. |

**Reproduce the result.** In Live lab, choose Exploding. With clipping off, one update takes the first weight from 1.35 to about 0.041. The loss falls from 20.8 to about 0.0815 and stays near that value through update 60. Replay with clipping on. At update 60 the loss is about 0.000106. These are full-batch training losses on eight synthetic readings. The network has eight independently trainable scalar weights and a fixed learning rate of 0.04. This result only describes that setup.

**How to assess depth.** Ask a learner why the last layer can receive a clear signal while an earlier layer receives almost none. Then ask how to distinguish a saturated activation, a detached state, two canceling paths and a model that is already near its target. A good answer names a measurement and predicts the effect of changing just one thing.

**Remaining research gap.** A scalar trace cannot show different directions growing and shrinking at once. The chapter derives a two-axis counterexample. The next independent experiment would measure directional gradients in a trained multi-unit network, repeat across seeds and compare with held-out performance. The four papers linked in the chapter give starting points for that work.

## Coverage and limits

The four starter chapters, 59 standard lessons, gradient chapter and 12 research lessons contribute to 76 chapter checks. The 33 architecture guides are a separate library. Standard challenge lab completion records a correct prediction and a successful Python run. The gradient and research chapters mark a check passed on a correct prediction. Running Python and writing a report are separate practice. A learner can retry, edit the code or see feedback, so this is practice history. Use the trained-model experiments when a claim concerns measured performance.

For stronger evidence of mastery, add independent assessments with unseen data. A useful first project would require a learner to choose a baseline, freeze a test split, justify a metric and explain an error. A research project could repeat one architecture intervention over multiple seeds, report uncertainty and compare the conclusion with a paper. Assess those reports separately from the guided checks.
