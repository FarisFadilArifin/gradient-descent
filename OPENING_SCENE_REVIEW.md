# Opening visuals and model fidelity

This review covers the first worked demonstration on the introductory page, 59 core chapters and seven variations. A scene can show a complete small calculation without showing every layer of a trained network. The notes below distinguish the two.

## What changed

These 21 openings use objects built in model coordinates. Rotate the camera to see which paths bypass an operation, which measurements share an axis and which values contribute to the result.

| Chapter | What to inspect | Boundary of the example |
| --- | --- | --- |
| Recurrent neural networks | Set the weight to −0.9. Signed heights alternate above and below zero as one shared cell is unrolled through four hours. The curved surface maps the input to tanh. | One hidden coordinate, unit input weight, zero bias and one pulse. |
| LSTM | Follow the old cell through the forget multiplier, the separate candidate write into the sum and the bounded output copy. Set the forget gate to zero. The write remains 0.1. | A scalar cell update using supplied gate values. A full LSTM learns affine projections of the input and previous hidden state. The three gates apply sigmoid and the candidate applies tanh. These projections are outside this demonstration. |
| Backpropagation | Trace predictions forward and sensitivities backward. At the updated weight 2.6, the loss is 0.72 and the new weight gradient is 2.4. | One weight with input 2 and target 4. The update uses the old gradient 4. |
| Graph networks | A bypass connects A directly to the final merge. A has weight one half while B and C have a quarter each. | One mean aggregation with an explicit self contribution. Different graph convolutions normalize edges differently. |
| Word vectors | Move the relevant book. The foot of each vector on the unit query axis determines its score. | Two documents and a fixed unit query. The second coordinate of the other book is illustrative. |
| Contrastive learning | Compare two unit-vector projections. Temperature changes the score scale and probability without changing either angle. | Supplied embeddings, two candidates. Probability is specific to this pair. |
| Variational autoencoders | The same draw moves from the standard normal curve to a shifted, narrower code distribution. The waveform uses the signed decoder output. | One latent coordinate and a linear decoder. |
| Audio convolution | Follow all three taps on a six-sample signal. The zero tap has no connection to the output sum. The four signed responses stay on the same scale. | Stride one, no padding, deep learning cross-correlation convention. |
| Policy gradient | Compare the sampled route with the odds of a future choice. Below-baseline return lowers its probability. | A binary policy, fixed right logit and one sampled left action. |
| Sampling | Rotate to compare four density profiles with common horizontal and vertical scales. More responses narrow the spread and raise the peak. | Normal approximations for an independent binary sample at 50%. |
| Hypothesis testing | Both tails beyond ±2 minutes are highlighted. | The stated two-sided probability uses the entire normal tails. The plotted range is finite. |
| Anomaly detection | The surface narrows as correlation increases. A reading close to the center in ordinary distance can have low density. | A standardized two-variable Gaussian. Surface height is density relative to its peak. |
| Mahalanobis distance | Project the motor reading along and across the ridge. The across direction has standard deviation √0.1. | Correlation 0.9 and unit marginal variances. |
| Framing | Follow a common 10,000-visit cohort through three trays. Each tile represents 100 visits. Fractional tiles preserve 1,920 purchases. | The changed checkout goal holds completion fixed. |
| Causality | Rotate the two rows of shoppers, then match their composition. Both expected purchase rates become 20%. | Ten equally weighted shopper groups per row. This is an illustrative mixture with fixed conditional purchase rates. |
| Decisions | Relate the raised customers to $50 coins and compare them with the cost of all 100 calls. | Incremental retention is supplied as a scenario. |
| Forecast | Compare two trays with the same 76-loaf outcome. Highlight the four excess and 26 missing loaves. | One forecast date with two historical baselines. |
| Pipelines | Follow the change from the original 20 phones to 45 while retaining a common total of 100 visits. | Input drift alone does not prove a model lost accuracy. |
| Neighbor scores | Each rating star has ten equal-area facets. The partial fourth star rotates with the others. | Fixed similarities and two centered ratings. |
| Recommender | Translate the two rating scales until their means align. Their centered movie preferences coincide. | The cosine comparison uses only the two shared movies. |
| Alert policy | Compare false alarms and misses on a common dollar scale. A $30 miss is six times as tall as a $5 false alarm. | The last tray applies the chosen threshold to test data. |

## Remaining reviewed openings

The other 35 shared renderers retain their existing visual encodings. The review included views at rest and after camera rotation.

- Data and statistics include Python, SQL, exploration, Bayes, experiments and calculus.
- Prediction and optimization include linear regression, logistic regression, regularization, trees, gradient boosting, hyperparameter search, clustering, PCA, overfitting, optimizers, activations and vectors.
- Network and image examples include attention, attention in context, channel attention, diffusion, normalization, segmentation training, maps, attention maps, squeeze and the U-Net path.
- Applied examples include ranking, retrieval, evaluation, chess engine, chess evaluation, minimax and alpha-beta.

The 11 additional routes use specialized viewers or reuse image renderers. These are the first lab, gradient descent, neural networks, convolution, Transformers, CBAM, U-Net, spatial attention, autoencoders, dilated convolution and depthwise separable convolution. The first view of a chapter can focus on one operation. For instance, the Transformer opener shows a next-token example, not the complete internals of a decoder block.

## Checks and limitations

- Headless Chrome exercised the 56 shared renderers at each of four steps with default settings, lower controls on a compact view, and upper controls on a rotated dark view. Static scenes have no input range. Each frame was checked for exceptions and nonempty drawing. Contact sheets were used to inspect the default and rotated views.
- A separate browser check exercised the 11 special routes and ten other lesson routes. Camera rotation changed the rendered picture on every page.
- Run `node --test tests/openingMath.test.mjs tests/render.test.mjs` to compare all selectable recurrent, LSTM and audio outputs against their worked examples and check lesson rendering.
- Intermediate motion illustrates the transition between calculations. Read the completed step for the numerical result. Labels stay upright when the camera turns. At extreme viewing angles, objects can hide one another. Home restores the teaching view.
- The checks cover rendering and numerical agreement. They do not establish that every learner will understand the diagrams or that a trained network will give the same results as a controlled example.
