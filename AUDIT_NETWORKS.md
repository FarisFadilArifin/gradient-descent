# Deep learning and architecture audit

## What can a learner actually explain?

I reviewed the deep learning and language modules alongside the vision, sequence and other architecture guides, worked challenges, and the architecture experiment catalog. This is a content review. Learner retention and the ability to reproduce a paper independently are still open questions.

| Area | Existing evidence | Where a learner could get stuck |
| --- | --- | --- |
| Training and recurrent models | The gradient lab separates small derivatives, cancellation, saturation and deliberately detached state. LSTM and GRU guides separate storage from the visible output. | A small local derivative can also mislead someone explaining a **prediction**. The new attribution lesson carries this distinction into vision. |
| Computer vision | The butterfly scan, stride and aliasing experiments, receptive field comparisons, CBAM and segmentation examples cover image operations in detail. | A highlighted region can mean reachability, attention, local sensitivity or contribution relative to a reference. The new star exercise makes the last two meanings produce visibly different answers. |
| Language and Transformers | The decoder covers causal masking, training, attention, positional information and generation. The experiments include KV sharing, RoPE, exact attention and low-rank adaptation. | Knowing the attention equation gives little practice identifying a behavior across layers. The new induction exercise shows how a previous-token write can change a later key while leaving the value in place. |
| Architecture guides | The guide library covers vision, recurrent and state-space models, decoders, generative models, graphs and contrastive learning. Several experiment pages already compare interventions. | A plausible diagram is a hypothesis. In both additions the math is specified, the learner changes one assumption, and the research prompt names controls that could undermine the proposed explanation. |
| Generative, graph and reinforcement learning | Existing exercises include ignored latent codes, guidance strength, smoothing and optimistic action values. | An open research exercise would compare multiple training seeds under an equal compute budget. The two additions below do not settle those questions. |

## Two tests of understanding

1. [Which pixels changed the prediction?](http://127.0.0.1:5864/#integrated-gradients) After convolution, ask why a stamp can have a zero gradient at the final image, a removal effect of 0.0625, and integrated credit of 0.25 from a blank reference. The learner should identify which input changed, which stayed fixed, and why the scores differ. The example uses two grouped pixel intensities and a known nonlinear score. The research task extends [integrated gradients](https://proceedings.mlr.press/v70/sundararajan17a.html) with [model randomization checks](https://arxiv.org/abs/1810.03292).
2. [Induction heads and in-context learning](http://127.0.0.1:5864/#induction-heads) After Transformers, ask what happens if the stored keys swap but the values stay put. With a match bonus of 3 the attention share for 3 moves from about 95% to 5%. With a bonus of zero it stays at 50%. The demonstration uses two eligible number positions and hand-built heads. The research task tests [induction head behavior](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html) by measuring downstream logits under [activation patching](https://arxiv.org/abs/2309.16042).

Both lessons include a numerical reconstruction in editable Python. Their toy calculations cannot establish what a particular trained network learned. For an independent assessment, require held-out examples, a matched negative control, several seeds, and a report of cases where the proposed interpretation failed.
