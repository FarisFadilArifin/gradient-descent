# What does the motion explain?

This review covers the introduction, all 59 chapter openings and the seven linked visual lessons. The questions below are checks to try while watching. They also give us a way to test comprehension with a learner later. This is a design and implementation review. No learner study has been run.

The visible opening repeats its current operation. Guided scenes briefly hold the result before replaying. Named steps let the reader choose which operation to inspect. Where available, View exposes a calculation timeline alongside the angle control. Drag the timeline to inspect a partial result. Tilt changes the projection of surfaces, tiles and stacked layers. In diagrams that need fixed axes or aligned text, it changes the relief of individual objects. The alternate diagram shows the same step. Some chapters deliberately share an interactive lesson with a standalone route.

## Data and uncertainty

| Route | Visual decision | What to check |
| --- | --- | --- |
| first-lab | Keep the fitted probability surface and the same held-out observations. | When the model changes, which points move across the 50% boundary? |
| framing | Shade checkouts and sales inside the original visits. | How can 60% of checkouts be only 19.2% of visits? |
| python | Fold identical receipts together, convert B from cents and keep C blank. | Can you explain why $20 is only a subtotal? |
| sql | Copy the order total into both item rows, then collapse the copies. | How did one $30 payment become a $60 sum? |
| exploration | Drive four trips along the same time scale, redistribute minutes, then select the middle two. | Which estimate moves farther after an 84-minute delay? |
| vectors | Double the quality tokens and cancel positive and negative pairs. | Which two points survive the dot product? |
| calculus | Put the sold tickets beside the revenue curve and show the local slope. | At $5 why does a tiny price change have almost no effect? |
| pca | Keep the diagonal and its two coordinate changes. | How can a single distance recover both readings in this example? |
| bayes | Keep countable groups. Start at 100 parts per mark and zoom to individual flags. | Why are there 495 false alarms and only 95 true ones? |
| sampling | Retain earlier curve outlines on one horizontal scale. | How much larger must the sample get to halve the spread? |
| hypotheses | Show the observed saving and both equally extreme tails. | Why is the left tail relevant when the observed saving is positive? |
| experiments | Keep equal-size groups and place the interval against the one-point target. | Does the whole interval clear the business target? |
| causality | Rebalance loyal and new customers while keeping their buying rates fixed. | Can changing the mix erase the apparent benefit of a coupon? |

## Fitting, updating and checking a model

| Route | Visual decision | What to check |
| --- | --- | --- |
| linear-regression | Count floor tiles into rent, lift the line by the base charge, mark the listing. | Which part of $1,500 remains unexplained? |
| logistic-regression | Follow a score up the sigmoid, then move the cutoff past the estimate. | Can 62% produce two different decisions? |
| gradient-descent | Keep the loss track and successive weight positions. | Can a step cross zero and still reduce loss? |
| optimizers | Add signed arrows for retained memory and the new slope. | Why does subtracting 0.1 leave momentum positive? |
| activations | Follow each input along the flat or rising part of the ReLU ramp. | Which two inputs end up at exactly zero? |
| gradient-boosting | Draw the suggested correction, the half step taken and the remaining gap. | Why does a proposed increase of 16 move 30 to 38? |
| regularization | Measure length and square area using the same weight. | When length halves, how much area remains? |
| hyperparameter-search | Place the four trial trees at the intersections of rate and depth. | Which comparisons change just one setting? |
| overfitting | Highlight each validation gap against an illustrative fit. | Where does extra flexibility hurt the fit on a new lunch rush? |
| trees | Split ten customers into two labeled branches and preserve the cancellation counts. | Which child is more mixed? |
| clustering | Keep observations on the spending axis and move their assigned centers. | Would the shopper at 4 switch groups after the update? |
| evaluation | Sort predictions into four trays and compare the costs of the two mistakes. | Why do three misses cost more than eight false alarms? |
| forecast | Mark extra and missing loaves against 76 actual sales. | How does the older forecast win by 22 loaves of error? |
| pipelines | Replace desktops with phones in the same 100 visits. | Is the shift from 20% to 45% evidence of worse predictions on its own? |
| decisions | Show the people called, extra sales and cost of all calls separately. | When do six $50 units of cost exceed the benefit? |

## Neural networks and language

| Route | Visual decision | What to check |
| --- | --- | --- |
| neural-networks | Follow the apple reading through weighting, bias, ReLU and sigmoid. | Which operation changes a score into a probability? |
| backpropagation | Reverse the arrows through the actual calculation, then update all three displayed values. | Where do the two factors of 2 in the weight gradient come from? |
| attention | Connect the query to two keys, divide one unit of attention and mix signed messages. | How does an 88% share turn into a context near 0.76? |
| attention-in-context | Reveal the verb, connect the pronoun to competing nouns and compare their scores. | Why does the toy head favor ice? This example allows the later verb as a clue. |
| transformers | Keep selectable rows, blocked future positions and exact head weights. | Can the selected query read a word to its right? |
| word-vectors | Project the book vector onto the query direction. | What happens to the loss when the relevant score falls below the other score? |
| recurrent | Send the old state into the next hour with the chosen multiplier. | Does the rush persist once the new inputs are zero? |
| lstm | Track the stored, discarded and exposed amounts in separate tanks. | Why can the exposed value be smaller than the stored value? |
| audio-convolution | Place the three filter weights under a waveform and measure the signed end difference. | Which window produces a negative response? |
| autoencoders | Keep the two sensor readings, one stored average and two reconstructions. | Which difference is lost in compression? |
| variational | Place a noise draw relative to the mean and scale it by the spread. | What does a negative draw do to the code? |
| diffusion | Compare the same window in two night scenes as noise changes its brightness. Show clipping separately from the number. | What prediction of the noise exactly restores 0.8? |
| graph-networks | Route neighbor values into a mean before combining that mean with A. | Does changing B affect the two averages equally? |
| contrastive | Pair illustrative recordings with supplied similarity scores and temperature. | Can sharpening the probabilities reverse the ranking? |
| policy-gradient | Show the sampled turn separately from the next choice probabilities. | Can a positive return make left less likely? |


## Vision and linked lessons

| Route | Visual decision | What to check |
| --- | --- | --- |
| convolution | Follow the scan from the butterfly through the filter to the output. Inspect a fixed set of nine numbers while the scan continues. | Why does a uniform patch give zero? |
| cbam | Follow a round part through learned maps and cover it for a second inference. | Where does the predicted mask change? |
| unet | Rejoin low-resolution context with saved edges, then compare masks. | How does the threshold trade extra pixels for misses? |
| channel-attention | Compare heights before and after one shared gate. | Why does scaling leave a zero cell at zero? |
| spatial-attention | Multiply corresponding locations by the learned spatial gate. | What changes by position and what stays shared across channels? |
| segmentation-training | Align two pixel masks and color the three regions separately. | Can you count the 30 common pixels used twice in Dice? |
| visual-dilation | Change the spacing on a magnified wing. Check the resulting edge map and inspect the gaps after three layers. | How can a filter see farther while skipping nearby pixels? |
| visual-depthwise | Follow the three visible color channels through separate filters and a weighted sum. Change the output count to see how reuse affects the number of weights. | Which weights have to be learned again for each output? |
| visual-normalization | Anchor 9 in a matrix and switch the highlighted statistical group. | Why does changing the top left cell affect only the column calculation? |
| visual-maps | Share the trained CBAM example. Explore individual channel responses. | Does masking the object affect the measured result? |
| visual-squeeze | Keep four patterns, the averages and their learned multipliers side by side. | Does each cell in one map get the same factor? |
| visual-unet-path | Share the U-Net pass. Follow the two paths into the decoder. | Which path supplies the high-resolution features? |
| visual-attention-maps | Share the spatial-attention pass. Compare mean and maximum before gating. | Can a small peak matter despite a low average? |

## Search, recommendations and decisions

| Route | Visual decision | What to check |
| --- | --- | --- |
| chess-engine | Keep the pieces, the opened attack line and the undo. | Why is moving the pinned rook sideways illegal? |
| chess-evaluation | Animate the capture and recapture on the board. | Why does a gain of five end as a loss of four? |
| minimax | Keep the reply tree and carry the smaller score up each branch. | Why does the quiet move beat a tempting capture? |
| alpha-beta | Cross out the unneeded branch as soon as the bound settles the choice. | Can the unknown leaf still improve the decision? |
| recommender | Line up two viewers’ stars at their personal means. | How can different raw ratings express the same preferences? |
| neighbor-scores | Apply both signed adjustments to a partially filled star. | Why does the estimate finish at 3.6? |
| ranking | Reveal film cards in order and track the first hit. | Why does finding C second earn 0.5 reciprocal rank? |
| retrieval | Reveal actual example passages with relevant facts and a distracting promotion. | When do you have enough evidence to answer? |
| anomaly-detection | Compare round and correlated contours around the same motor readings. | Why does the pair look stranger than either measurement alone? |
| mahalanobis | Keep the motor location and show the long axis of the healthy band. | Why does moving across the band count more than moving along it? |
| alert-policy | Price each false alarm and miss separately, then reveal test costs. | Why does the medium cutoff win on validation? |

## Other motion and limits

- The course overview now labels measurements and classes and shows one layer transition at a time. It illustrates direction. The numerical neural-network lab uses signed, weighted contributions and reverse gradient terms. Hover an edge to inspect its product.
- The contextual attention experiment uses the same traversal duration for both arcs. Width carries the attention weight. Speed has no probabilistic meaning.
- Calculation traces, training runs, comparison plots and code walkthroughs keep their own intermediate values and selected examples. A progress indicator describes playback only. A moving highlight alone provides no evidence that a model improved.
- Coverage is per opening and shared animation family. Browser checks cover rendering, motion, controls and reduced motion. They do not exhaust every combination of embedded lab settings or establish learning outcomes.


## Supporting animation review

| Family | What moves and why |
| --- | --- |
| Alternate diagrams and prediction prompts | Keep values available for comparisons and conceal future answers where the question requires it. Suppress decorative bar growth, bouncing maps, blinking markers and brightness changes in the alternate diagrams. Brightness can itself be the measurement. |
| Foundation experiments | Advance one named input and recalculate the outcome. A sweep illustrates sensitivity. It cannot establish a cause on its own. |
| Fitted plots | The regression line changes with training, the classification threshold moves through the sample and the polynomial degree changes the fit. Watch the error or counts alongside the curve. |
| Descent and optimizer comparisons | Retain paths from a common start and compare loss at the same update number. |
| Activation, boosting and penalty experiments | Sweep the input against the local slope, add one correction at a time or change the penalty on the same features. |
| Search experiments | Compare which settings grid and random search actually try under the selected budgets. |
| Neural and language labs | Follow a selected neuron, patch, query or decoder stage. Changing the selected query changes which earlier positions are available. |
| Deep learning labs | Keep the four computed states, manual selection and challenge sliders. Check the changed state against the live calculation. |
| Butterfly field study and vision lab | Keep the before-and-after wipe, local scan and channel selection. The wipe reveals corresponding pixels. The model supplies the learned maps. |
| Movie, sensor and chess labs | Follow one viewer, one observation or one legal continuation at a time. Changing the selected example can change the recommendation, alert or evaluation. |
| Training walkthroughs | Keep the six stages of recorded runs. Separate sample inspection, layer geometry, batch output, parameter change, epoch history and checkpoint evaluation. Schematic layers only show structure. |
| Calculation traces and intervention studies | Trace inputs to the highlighted term or compare the changed output with the control. A highlighted connection indicates the calculation being inspected. |
| Navigation and presentation | Page transitions, scroll positioning and playback timers carry no model values. They are excluded from the count of teaching figures. |

