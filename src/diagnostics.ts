// A prediction, a mechanism, and a discriminating check for every chapter.
export const diagnostics: Record<string, [string, string, string]> = {
  'first-lab': [
    'Two models both get 90 of 100 dots right. Which one can find a teal dot?',
    'There are 90 blue dots and 10 teal ones. Always guessing blue scores 90% and finds zero teal dots. A second rule gets 82 blue and 8 teal dots right. It still scores 90%, yet it finds 8 out of 10 teal dots.',
    'Give each color equal weight. The first rule averages (100% + 0%)/2 = 50%. The second averages (82/90 + 8/10)/2 ≈ 85.6%. Count the blue dots it mistakenly sends to teal before choosing a rule.',
  ],
  framing: [
    'You replay the same ten shoppers’ activity. Why does conversion fall from 20% to 12.5% without losing an order?',
    'A shorter inactivity timeout split six visits in two. Two purchases now divide by 16 visits instead of ten. With two distinct buyers, conversion per shopper stays at 2/10.',
    'Build visits twice from the same timestamps using both timeout rules. Compare visit counts, unique buyers and purchase IDs.',
  ],
  python: [
    'Can removing duplicates erase real purchases even when every amount is correct?',
    'One customer buys two $8 tickets in the same minute. A retry sends the first ticket twice. Summing all three rows gives $24. Keeping one row per customer, minute and amount gives $8. Only two distinct ticket IDs support $16.',
    'Give the three rows IDs A, B, A. Test your code on A, B, A, B too. The total should stay at $16.',
  ],
  sql: [
    'Why can an apparently correct running total jump by two payments on the first row?',
    'A default RANGE window can include all peers with the same timestamp. Two simultaneous $5 payments can both display $10.',
    'Order by timestamp and unique payment ID, then specify ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. Expect $5 and $10.',
  ],
  exploration: [
    'Can a stable median hide a service outage?',
    'If 90% of deliveries still arrive in ten minutes, slowing the remaining 10% by hours leaves the median at ten.',
    'Track the 95th percentile and the share beyond a fixed promise. Include unresolved deliveries in a separate count.',
  ],
  vectors: [
    'Can duplicating a feature change nearest neighbors without adding information?',
    'Squaring distances counts the copied coordinate twice. A point at (2, 0) beats (0, 2.5) from the origin until copying the first coordinate raises its distance to √8.',
    'Remove the duplicate or divide each copy by √2. Verify the original ranking returns.',
  ],
  calculus: [
    'How can a gradient check pass with two wrong partial derivatives?',
    'Suppose the true gradient is (3, 1) and the code returns (2, 2). Increasing both inputs by h gives a slope of 4 in either calculation. The errors cancel in that direction.',
    'Try the direction (1, −1) on f(x, y) = 3x + y. Divide the change by h. The observed slope is 2, while the code predicts zero.',
  ],
  pca: [
    'Two runs flip every sign in a component. Has the reconstruction changed?',
    'An eigenvector and its negative define the same axis. Both the projected coordinate and the basis vector flip, canceling during reconstruction.',
    'Compare projection matrices uuᵀ. With tied eigenvalues, compare the full retained subspace instead of individual axes.',
  ],
  'gradient-descent': [
    'Why can a learning rate work for one feature and explode for another?',
    'For curvature λ, the error multiplies by 1 − ηλ. With η = 0.1, curvatures 2 and 30 give multipliers 0.8 and −2. One shrinks while the other alternates and grows.',
    'Track error by coordinate and rescale inputs. For this quadratic, require 0 < η < 2/30.',
  ],
  bayes: [
    'Can the same alarm mean “probably a fault” on one line and “probably fine” on another?',
    'Catch 90% of faults and flag 10% of healthy parts. In 1,000 parts with 10 faults, 9 of 108 alarms are genuine. With 200 faults, 180 of 260 alarms are genuine. The sensor performance stayed fixed.',
    'Set the fault share to 10%. Count 90 true and 90 false alarms per thousand. Which side of this break-even point is your line on?',
  ],
  sampling: [
    'Do larger samples help if the busiest customers answer more often?',
    'Ten frequent shoppers spend $40 each and 90 others spend $10 each. The mean is $13. If everyone in the first group responds and only ten others do, the survey mean is $25. Repeating that pattern makes $25 look increasingly precise.',
    'Give each of the ten occasional respondents weight 9. Recompute the mean and name the assumption you need about the 80 missing shoppers.',
  ],
  hypotheses: [
    'How surprising is one p-value below 0.05 among 20 independent true nulls?',
    'The chance of at least one is 1 − 0.95²⁰, about 64%. Selecting the smallest p-value changes the experiment you must evaluate.',
    'For family-wise error control, compare each with 0.05/20. Report every comparison.',
  ],
  experiments: [
    'Why can filtering a randomized trial to people who clicked introduce bias?',
    'Treatment may create additional clicks among people with lower purchase intent. The two sets of clickers then differ even if assignment was random.',
    'Compare purchases per assigned user first. Treat conversion among clickers as a diagnostic, with its selection caveat.',
  ],
  causality: [
    'A store always sends coupons to new shoppers and never to returning ones. Can matching on customer type recover the coupon effect?',
    'Suppose 20 of 100 new shoppers buy. If 10 would have bought without the coupon, it added ten sales. If 30 would have bought, it cost ten. Both stories fit every observed row because no new shopper went without a coupon.',
    'Tabulate customer type against coupon status. Find the two empty cells. Randomly hold out coupons within each type in a future trial to fill the missing comparisons.',
  ],
  'linear-regression': [
    'Two print-time models agree on every training job. Why do they disagree when the printer switches to double-sided printing?',
    'Model A predicts one minute per page. Model B predicts one minute per sheet. All training jobs were single-sided, so pages equaled sheets. For 20 pages printed on 10 sheets, A predicts 20 minutes and B predicts 10. The old data cannot tell us which quantity drives the time.',
    'Print 20 pages both ways on the same machine. A predicts no change. B predicts a 10-minute drop. A smaller drop suggests both page count and sheet handling may matter.',
  ],
  'logistic-regression': [
    'A classifier gives 50% probability to an event that happens only 10% of the time. Can both numbers be right?',
    'In a group of similar cases, 10 are positive and 90 negative. Keep all positives but only one in nine negatives. The training group now has 10 of each. A model fitted to that group estimates 50%. Sampling multiplied the odds by nine.',
    'Divide the fitted odds of 1 by 9, then convert back to probability with (1/9) ÷ (1 + 1/9) = 10%. Check this correction on untouched cases. It assumes sampling within each class was independent of the features.',
  ],
  trees: [
    'A tree separates training values 1 and 9 perfectly. Can taking square roots change its prediction for 4.5?',
    'Suppose the tree puts a split halfway between successive training values. The original threshold is 5, so 4.5 goes left. After taking square roots the two values are 1 and 3. Their midpoint is 2, equivalent to 4 on the original scale. Now 4.5 goes right.',
    'Try inputs 3, 4.5 and 6. Only the middle decision flips. Next multiply both training values and test inputs by 100. A linear rescaling carries the midpoint with it and all three decisions should match the original tree.',
  ],
  'gradient-boosting': [
    'How can a tree give a zero correction to a leaf full of wrong predictions?',
    'For binary log loss, a row’s correction target is its label minus its predicted probability. A positive case scored 0.1 asks for +0.9. A negative scored 0.9 asks for −0.9. Both decisions are wrong. A leaf fitted to the mean correction returns zero because the requests cancel.',
    'Give the tree a feature that separates these cases. The two new leaves should predict opposite corrections. Add them to the raw scores and check that both true-label probabilities rise. Do not add them directly to the probabilities.',
  ],
  overfitting: [
    'How can a test set with completely new rows still reward memorization?',
    'Suppose each of 50 devices sends two readings and has one fixed label. Put the first reading of each device in training and the second in testing. A lookup by device ID gets 50 out of 50 right. It learned nothing about a device it has never seen.',
    'Hold out both readings for ten devices, five of each class. If the lookup guesses the same default for unknown IDs, it now gets 10 of 20 right. Choose the split to match whether tomorrow’s devices are familiar or new.',
  ],
  regularization: [
    'Why can copying the whole training table change a ridge fit?',
    'Suppose the sum of squared errors is (w − 4)² and the penalty is w². Their sum is smallest at w = 2. Duplicating every row doubles the error term while leaving the penalty fixed. Now the slope of the objective is 4(w − 4) + 2w, which vanishes at w = 8/3.',
    'Repeat with mean squared error. Duplicating every row leaves that mean and the fit unchanged. If your library uses summed error, doubling the penalty as well should restore the original weight.',
  ],
  'hyperparameter-search': [
    'Can the same two settings appear 28 points apart on validation even though their averages tie?',
    'Suppose A scores 95% and 65%, while B scores 93% and 67%. Both average 80%. Comparing A’s easy-fold score of 95% to B’s hard-fold score of 67% suggests a 28-point advantage. Comparing the same rows instead gives differences of +2 and −2 points.',
    'Run both settings on the same third fold. If A scores 81% and B scores 84%, their three paired differences average −1 point. Freeze the choice before testing on a fresh set.',
  ],
  evaluation: [
    'Can a detector catch 90% of issues and still send reviewers mostly false alarms?',
    'In 10,000 cases, 100 are real issues. Catching 90% sends 90 true issues to review. At a 2% false alarm rate, the other 9,900 cases send 198 false alarms. Only 90/288 ≈ 31.25% of reviews find a real issue.',
    'Keep the two detection rates fixed but raise the issue count to 1,000. Now 900 true alerts compete with 180 false alerts. Precision becomes 900/1,080 ≈ 83.3%. Check the issue rate in the actual deployment queue.',
  ],
  'neural-networks': [
    'Can two hidden neurons start so alike that one is wasted?',
    'With identical incoming parameters and equal outgoing weights, both receive the same updates under deterministic gradient descent. Their symmetry persists.',
    'Perturb one incoming weight and compare activation correlations. Independent initialization usually breaks this symmetry.',
  ],
  activations: [
    'Can an inactive ReLU recover without a gradient through its own gate?',
    'Other examples can still update its weights. Earlier layers can move its input. A unit negative on every example with frozen inputs and plain gradient descent has no such route.',
    'Log the fraction of positive preactivations over the entire dataset rather than one batch.',
  ],
  backpropagation: [
    'How can caching one branch leave the prediction unchanged but cut the gradient in half?',
    'At w = 2, two branches both return 3w = 6. Their sum has gradient 6. Freeze the second result as a stored number and the sum stays 12 at this point, but only the first branch sends a gradient. The derivative falls to 3.',
    'Compare 3w + 3w with 3w + 6 at w = 2.01. Expect 12.06 and 12.03. Check for a detached tensor if a branch has silently stopped learning.',
  ],
  optimizers: [
    'Is accumulating four microbatches identical to one large Adam step?',
    'Only if they produce the same averaged gradient at fixed weights and the optimizer steps once. Batch-dependent normalization, clipping each partial gradient or unequal batch sizes can break equivalence.',
    'Compare gradients before the update. Weight each microbatch mean by its sample count, then clip once.',
  ],
  convolution: [
    'Can two 3 × 3 filters see the same area as one 5 × 5 filter?',
    'At stride one and dilation one, each output reaches a 5 × 5 input region. For equal channel width C, two layers use 18C² weights versus 25C², ignoring biases. A nonlinearity between them changes the functions they can express.',
    'Trace one central output back to all reachable input positions. Check borders separately.',
  ],
  'word-vectors': [
    'Can both words in a title get closer to a query while their average becomes a worse match?',
    'For query (1, 0), the word vectors (1, 1) and (1, −1) each have cosine 0.707. Together they point exactly along the query. Replace both with (1, 0.5). Each cosine improves to 0.894, but the average loses its perfect alignment.',
    'Draw the two sums. Inspect the vertical errors before averaging. Opposite errors cancel and matching errors survive.',
  ],
  recurrent: [
    'Can a padding token change a prediction even when its embedding is all zeros?',
    'With hₜ = 0.5hₜ₋₁ + xₜ, a final state of 8 becomes 4, then 2 after two zero inputs. Reading the last padded state makes a sentence depend on the length of its batch neighbors.',
    'Run the same sequence alone and beside a longer one. Gather the state at the last real token or preserve the state on padded steps, then repeat.',
  ],
  lstm: [
    'Does a forget gate of 0.99 preserve most of a memory over 500 steps?',
    'With no writes, the original contribution is 0.99⁵⁰⁰ ≈ 0.0066. A small per-step leak compounds. The direct memory path is only one part of the full gradient.',
    'Compute its half-life as ln(0.5)/ln(0.99), about 69 steps. Compare with the actual delay in your task.',
  ],
  'audio-convolution': [
    'Can a forecasting model leak the future even with a causal kernel?',
    'Normalizing each recording by its full duration uses future peaks. Earlier normalized inputs then change when the recording is extended.',
    'Append a loud future sample and compare every earlier output. Use fixed training statistics or a causal running estimate.',
  ],
  autoencoders: [
    'Does doubling every hidden value change a linear autoencoder’s reconstruction?',
    'An encoder sends 3 to 6 and a decoder halves it back to 3. Change the encoder to multiply by 4 and the decoder to divide by 4. The reconstruction stays exact while the squared latent value grows from 36 to 144.',
    'Try a second input. Compare both reconstruction losses, then add a penalty on the squared hidden value. Which pair of weights does the new objective favor?',
  ],
  variational: [
    'Why can sampling still allow a gradient to reach the encoder?',
    'Write z = μ + σ ε with ε drawn independently. For fixed ε the derivatives with respect to μ and σ are 1 and ε. The randomness is outside the learned transformation.',
    'Hold ε fixed for both sides of a numerical gradient check. Fresh random draws would swamp the small difference.',
  ],
  diffusion: [
    'Why is estimating a clean image unstable at very noisy steps?',
    'For xₜ = a x₀ + b ε, a noise error δ becomes −bδ/a in the reconstructed clean estimate. Small a amplifies the error.',
    'Keep δ fixed and compare b/a across two timesteps. Avoid dividing by zero at an endpoint.',
  ],
  'graph-networks': [
    'Can a mean aggregator count identical neighboring nodes?',
    'One neighbor with feature 3 and ten neighbors with feature 3 both send a mean of 3. A later layer cannot recover a count lost from otherwise identical inputs.',
    'Add degree as a feature or test sum aggregation, then compare equal-mean neighborhoods.',
  ],
  contrastive: [
    'Can a perfect positive match still have a loss of at least 0.693?',
    'If a duplicate candidate has the same score as the designated match, softmax gives the designated one at most half the probability. Its negative log probability is at least ln 2, even if every other candidate scores far below both.',
    'Use scores [8, 8, 0]. Halve the temperature and compare the top two probabilities. Then remove the duplicate and repeat.',
  ],
  'policy-gradient': [
    'Can subtracting a baseline change the expected policy gradient?',
    'For a state-only baseline treated as constant in the score term, its expected contribution is zero because the probabilities sum to one. An arbitrary action-dependent baseline can bias the update.',
    'Enumerate both actions of a coin-flip policy and sum probability times the score gradient before and after subtracting the baseline.',
  ],
  attention: [
    'If a sentence repeats the same clue twice, can attention change even though the clue carries no new information?',
    'Give two tokens equal scores and values 6 and 0. Their average is 3. Copy the first key and value, keeping all scores equal. Each of three positions now receives a third of the weight. The output becomes (6 + 6 + 0)/3 = 4.',
    'Subtract ln 2 from the scores of the two copies. Exponentiation halves each copy’s mass. Together they again weigh as much as the other token and the output returns to 3. Keep positional effects off to isolate repetition.',
  ],
  'attention-in-context': [
    'Can padding change a sentence’s meaning even when every padding value is zero?',
    'Consider a query with two visible words of equal score and values 4 and 8. It returns 6. Add two padding positions on the left, also with equal scores. A mask that only blocks the future still allows both. They carry zero but take half the attention, reducing the output to 3.',
    'Run the same sentence alone and in a padded batch. Keep real-word positions fixed and exclude padding keys before softmax. The selected word should return 6 in both runs. If it changes, inspect how the two masks combine.',
  ],
  transformers: [
    'Can a cached prefix be reused after editing its first word?',
    'Later keys and values can encode the old first word through earlier attention layers. Matching token IDs at the end does not guarantee matching hidden states.',
    'Reuse only a verified unchanged prefix with consistent positions and model settings. Compare the next logits with a full recomputation.',
  ],
  retrieval: [
    'Every claim in a support answer has a citation. Why can the answer still be wrong?',
    'Passage A gives the Basic plan a 30-day return window. B gives the Pro plan free return shipping. A system that ignores plan names can combine both facts into “Basic customers have 30 days and free shipping.” Two citations support only one of the two claims for Basic.',
    'Ask the identical question for each plan. Require the plan name and policy date to match each cited fact. With only these two passages, the system should withhold the shipping claim for Basic and the time limit for Pro.',
  ],
  clustering: [
    'Can two stable k-means solutions disagree about the best pickup locations?',
    'Homes sit at blocks 0, 4 and 9. Centers at 0 and 6.5 keep the last two homes together. Their squared cost is 2.5² + 2.5² = 12.5. Centers at 2 and 9 keep the first two together, costing 2² + 2² = 8. Neither assignment changes after recomputing its means.',
    'Start once at 0 and 4, then once at 4 and 9. The first run should settle at cost 12.5 and the second at 8. A stable assignment tells you the update stopped improving, without proving the best possible cost.',
  ],
  forecast: [
    'Can a forecast win on daily totals and lose on every shift?',
    'The café sells 30 lunches and 70 dinners. Forecast A predicts 50 and 50. Its total is exact, but each shift misses by 20. Forecast B predicts 32 and 72. Its daily total misses by four, but each shift misses by just two.',
    'Compare the absolute error of the sum with the sum of absolute errors. A scores 0 versus 40, B scores 4 versus 4. If unsold lunch stock cannot be used at dinner, evaluate the shifts separately.',
  ],
  pipelines: [
    'How can a replay change a prediction made at noon even when every transaction happened before noon?',
    'A transaction at 11 a.m. was recorded as $20. At 2 p.m. someone corrected it to $80 while keeping its original event time. Replaying the latest table for noon would cross a $50 alert threshold that the actual system never crossed.',
    'Keep both versions with their recording times. At noon select the latest version already recorded, then repeat at 3 p.m. You should see $20 and $80. Compare each with the exact features logged when the system made its decision.',
  ],
  decisions: [
    'Can a reminder campaign bring in ten more booked attendees without creating a single extra visit?',
    'A class has 100 seats and a waiting list. Before reminders, 80 booked attendees and 20 walk-ins arrive. After reminders, 90 booked attendees arrive and only 10 walk-ins fit. A report tracking bookings alone credits reminders with ten extra visits. Total attendance stays at 100.',
    'Randomly assign whole classes to reminders or control and record walk-ins, turnaways and total visits. Repeat for classes with spare seats. If crowding explains the result, the total gain should be larger when another attendee can fit.',
  ],
  'chess-engine': [
    'Can a broken move generator pass a test that counts every legal continuation?',
    'Two errors can cancel. One opening move might produce an extra reply while a different move loses one. The total at depth two still agrees even though the engine explores the wrong positions.',
    'Group the counts by first move and compare each group against a trusted generator. Inside a mismatched group, compare the actual reply sets. Repeat after reversing the move order to catch faulty undo logic.',
  ],
  'chess-evaluation': [
    'How can two positions with identical material be a win and a draw?',
    'A terminal outcome overrides the material estimate. When the side to move has no legal moves, check decides the result. A king under attack is checkmated. A safe king means stalemate, a draw.',
    'Give White a king on c6 and Black a king on a8. With Black to move, place a white queen on b7 for mate, then on c7 for stalemate. Both boards have the same material. Check the terminal result before applying the depth cutoff.',
  ],
  minimax: [
    'Can a deeper search prefer a move with a lower immediate score?',
    'A tempting gain may permit a forced reply worth more to the opponent. At depth two, the opponent chooses the worst continuation for you.',
    'Record the best line at both depths and find the first reply that reverses the ranking.',
  ],
  'alpha-beta': [
    'Why can two correct searches return different best moves?',
    'Equal-valued moves can tie. Visiting a different move first can change which tie is retained even when the root value stays identical.',
    'Compare the exact root score and membership in the optimal set. Do not treat a cutoff bound as an exact score.',
  ],
  cbam: [
    'Can one CBAM block produce effective multipliers [[0.8, 0.2], [0.2, 0.8]] on a single input?',
    'For two channels and two locations the multipliers are products of one channel term and one location term. Multiplying opposite corners therefore gives the same result on both diagonals. Here 0.8 × 0.8 differs from 0.2 × 0.2, so these masks cannot realize the request.',
    'Multiply the two generated masks and check the diagonal products before applying them to the features. Repeat on the final feature values. They can break the equality because the input features themselves can differ by channel and location.',
  ],
  unet: [
    'If zeroing the skip barely changes Dice, can the skip still carry useful detail?',
    'Most foreground pixels in a large solid object lie away from its edges. Losing a narrow strip can have little effect on total overlap. The same error can erase a thin wire or close a small gap.',
    'Keep the trained weights fixed and zero the skip at evaluation. Compare Dice, recall on thin objects and errors near the true boundary. If only boundary performance falls, report that distinction. Training a new network without a skip tests a different question.',
  ],
  'channel-attention': [
    'Can a global average gate tell whether a bright spot is on the left or right?',
    'A spatial permutation preserves each channel mean. Given only those means, the gate must output identical weights. The underlying feature maps can still carry location.',
    'Shuffle spatial positions just before pooling. Compare gate outputs separately from the gated maps.',
  ],
  'spatial-attention': [
    'Can two different feature tensors give the same spatial gate?',
    'A channel permutation preserves the per-pixel maximum and average. A spatial gate built only on those summaries cannot distinguish the permutations.',
    'Permute immediately before the spatial stage. Repeating before channel attention can change the result.',
  ],
  'segmentation-training': [
    'Why can a model score 99% pixel accuracy and miss every lesion?',
    'If foreground occupies 1% of pixels, predicting background everywhere gets the other 99% right and produces zero foreground overlap on a positive image.',
    'Report foreground recall and Dice on positive images. State separately how empty masks are handled.',
  ],
  recommender: [
    'Why can missing ratings bias the mean even after removing zeros?',
    'People choose what to watch and what to rate. The observed mean describes that selected sample. It need not represent all available films.',
    'Compare rating coverage by exposure and sample a small randomized set of recommendations to measure selection effects.',
  ],
  'neighbor-scores': [
    'Two reviewers have perfect positive correlation. Why might you still ignore the match?',
    'With two shared, distinct ratings, centering on those two ratings makes the deviations exact opposites within each reviewer. If the reviewers agree on which film is better, their centered vectors point in the same direction. A correlation of one can then rest on a single ordering.',
    'Require more co-rated films or shrink the similarity by n/(n + λ), where n counts shared ratings. Check predictions on held-out films from low-overlap pairs.',
  ],
  ranking: [
    'How can every candidate list be perfectly ordered while most viewers never see a favorite?',
    'The ranking stage can move a film only if retrieval supplied it. If 30 of 100 viewers have their hidden favorite in the candidate pool and all 30 see it first, conditional reciprocal rank is 1. The full system averages just 0.30.',
    'Log the candidate IDs before scoring. Report the fraction containing the target, the ranking score conditional on inclusion and the score over all viewers. A perfect reranker cannot overcome the missing 70 targets.',
  ],
  'anomaly-detection': [
    'Can a perfectly healthy motor trigger a disagreement alarm because one sensor is late?',
    'During a rapid warmup, current heat can exceed the previous vibration reading even when both signals rise together. A one-minute delay turns a shared rise of two standardized units into a gap of two. With gap spread 0.5 that scores four.',
    'Replay a healthy ramp with one stream shifted by one sample, then align by measurement time. Check for a returning fault signal on genuinely abnormal runs. For a live system, count any extra waiting time needed for alignment.',
  ],
  mahalanobis: [
    'Can converting temperature from degrees to tenths of a degree change Mahalanobis distance?',
    'If you transform the reference and the new measurement together, the distance is invariant. Multiplying heat by ten scales its variance by 100 and its covariance with vibration by ten. The inverse covariance cancels the unit change.',
    'Refit on the converted raw readings and compare distances. Try adding 0.01 to both raw covariance diagonals in each unit system. That same number now represents a different temperature tolerance. Standardize first or scale the added variance consistently.',
  ],
  'alert-policy': [
    'Can the lower-risk motor deserve the last inspection slot?',
    'Different consequences can reverse the ranking. A motor with 40% fault risk and a $100 missed-fault cost offers expected savings of $40 − $3 = $37. A motor at 80% risk with a $30 miss cost offers $24 − $1 = $23. Both use a $5 false-alarm fee.',
    'Group reports by incident, estimate the avoidable loss for each and replay the queue at fixed staffing. If repairs take different amounts of time, compare feasible sets of jobs under the shift’s time limit.',
  ],
}
