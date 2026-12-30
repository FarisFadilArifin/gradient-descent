// A single pair of stars marks the key phrase in each of the three perspectives.
type Notes = [why: string, apply: string, trap: string]

const lessons: Record<string, Notes> = {
  framing: [
    'Follow the first three steps. Of every 100 visits, 32 reach checkout. Only *those 32* can complete it, so 60% completion means about 19 purchases.',
    'Keep reach at 32%. To get 2,400 sales from 3,200 checkouts, aim for *75% completion*. Which step can your team change?',
    'More visitors might reach checkout with less intent to buy. At 40% reach and *48% completion*, sales stay at 1,920.',
  ],
  python: [
    'Both rows for A record *one sale*. Count distinct order IDs to count orders. Count all rows to see how many records arrived.',
    'In the experiment, A01 and A04 both cost $35. Keep *both order IDs*. Remove the second copy of A01, then convert A02 from cents.',
    'If A appears at both $12 and $15, keeping the first row hides a conflict. *Flag the order* and check the source receipt.',
  ],
  sql: [
    'A join creates *one row per match*. Two items copy the $30 order total twice. The $60 bar shows how an innocent sum can double revenue.',
    'Group items by order ID and count them first. Join that summary to orders, then verify *one row per order* and the original total.',
    'Two different $30 orders should sum to $60. *SUM(DISTINCT amount)* would keep only one of those prices.',
  ],
  exploration: [
    'In this group of four, an extra 36 minutes on the slowest trip would raise the mean by 9. The *two middle trips* would still average 13.',
    'In the experiment, move the slowest of 15 deliveries from 75 to 120 minutes. The mean gains *45 ÷ 15 = 3 minutes*. Watch the median stay at 25.',
    'Removing the longest trip cuts the mean from 30 to 12. Check for a *recording error* before erasing a real delay.',
  ],
  vectors: [
    'Each weight is a trade. One extra quality point adds 2 to the score, exactly offsetting *two extra units of cost*.',
    'The experiment uses weights [2, 1] for size and access. Set size to 1 and access to −2. Their effects *cancel exactly*, giving a score of zero.',
    'Switching dollars to cents multiplies cost by 100. To keep the same rankings, change its weight from −1 to *−0.01*.',
  ],
  calculus: [
    'Raise the price from 4 to 5. Revenue climbs from 24 to 25. At 6 it falls back to 24. The slope *changes sign* because higher prices cost you sales.',
    'The experiment uses a bigger market. Set the price to $25. A *horizontal tangent* means the next tiny price increase adds almost no revenue.',
    'A flat tangent can also mark a minimum. Here the curve *bends downward* and both neighboring prices earn less.',
  ],
  pca: [
    'Both sensors sit 2 units above their means. One diagonal coordinate preserves both readings because *they moved together*.',
    'On paper, try [5, 2]. Subtract the means to get [2, 0]. The closest point on the diagonal is [1, 1]. Add the means back to get *[4, 3]*.',
    'A small difference between sensors could signal a fault. PCA favors directions with more variation. Check if the *discarded difference* predicts failures.',
  ],
  'gradient-descent': [
    'On this bowl, every update multiplies the weight by *1 − 2 × rate*. At 0.8 the factor is −0.6, so each jump crosses zero but lands closer.',
    'Start at weight 2 with curvature 2. Rate 0.5 lands at zero in one step. Rate 1 *bounces between 2 and −2* with unchanged loss.',
    'Crossing the minimum can be fine. Watch the *size of the swings*. If it grows each step on this bowl, lower the rate.',
  ],
  bayes: [
    'There are *99 working items per defect*. False alarms on just 5% of working items fill most of the flag bar, even with 95% of defects caught.',
    'In the experiment, keep defects at 1%. Lower false alarms from 5% to 1%. True catches stay at 95, but false alarms *fall from 495 to 99*.',
    'Catching 95% of defects answers a different question from “Is this flag real?” For that, divide 95 by *all flags*.',
  ],
  sampling: [
    'Random fluctuations partly cancel. With independent draws, *four times the sample* cuts typical error in half, from 10 to 5 points here.',
    'The experiment uses 60% support. Compare 100 and 400 responses. The survey results should *cluster more tightly* around 60% in the larger samples.',
    'Surveying the same 25 people four times can repeat their preferences. Count *independent people* before using the smaller error bar.',
  ],
  hypotheses: [
    'A standard error measures how much a sample average typically varies. The 2-minute saving is *2.5 standard errors* from zero because 2 ÷ 0.8 = 2.5.',
    'Set the observed z score to 2.5, then −2.5. The *two-sided p-value stays at 1.24%*. Both scores are equally far from zero.',
    'The 1.24% is the chance of seeing a gap this extreme or larger in either direction *assuming no effect*. The chance the route works is a different question.',
  ],
  experiments: [
    'Random assignment balances shopper differences on average. With equal groups, the *40 extra purchases* estimate the lift from changing checkout.',
    'In the experiment, raise each group from 2,000 to 8,000 visitors. The interval becomes *half as wide*. Its lower end now clears the one-point goal.',
    'From 10% to 12% is *2 percentage points* or a 20% relative increase. Specify which one your launch rule uses.',
  ],
  causality: [
    'Loyal shoppers buy more often and get more offers. That alone produces the *26% versus 14%* gap here, even with no effect on either kind of shopper.',
    'In the experiment, set the true effect to 0 and loyal share to 70%. The raw gap is *16 points*. Balancing the groups makes it disappear.',
    'Balance traits that existed *before the offer*. Grouping by clicks on the offer could erase a real path from receiving it to buying.',
  ],
  'linear-regression': [
    'On the last step, the $1,400 estimate sits $100 below the actual rent. Raising the slope by *$2 per m²* closes this gap but shifts the whole line.',
    'Plot actual rent minus predicted rent against size. A rising pattern suggests the line is *too shallow*. Check again on unseen apartments.',
    'The $300 intercept anchors the line. Predicting rent for *a zero-size home* goes beyond what ordinary apartment data can tell you.',
  ],
  'logistic-regression': [
    'Find 0 on the horizontal axis. The curve gives *50% apple probability* there. Moving right to 0.49 raises that chance to roughly 62%.',
    'Reset the experiment, then change the threshold from 50% to 70%. One fewer orange goes in the apple bin, but *one more apple is missed*.',
    'Moving the cutoff changes the bin, but the model still says 62%. Check calibration by counting actual apples among *similar predictions*.',
  ],
  trees: [
    'Draw two accounts at random, putting the first back. Their outcomes differ 48% of the time. Drawing within a branch cuts this to *about 32%* on average.',
    'In the experiment, split at 6 active days. Look for *5 cancellations on the left and 1 on the right*. Use only activity known by the prediction date.',
    'One cancellation in a group of one gives a 100% rate. Require *several examples per leaf* and check the rates on new accounts.',
  ],
  'gradient-boosting': [
    'After the first tree, the café forecast rises to 38. The next tree learns from the *remaining gap of 12*, so it need only correct what is left.',
    'In the experiment, turn on Residuals. Add one tree at a time. Do gaps shrink for *every hour*, or does helping one hour hurt another?',
    'Halving the learning rate shrinks each correction. Give the smaller rate *more rounds* before comparing its best validation score.',
  ],
  overfitting: [
    'A lunch peak repeats across days. Random bumps rarely do. A *single bend* captures the peak and cuts validation error from 18 to 6.',
    'The experiment measures squared errors, which penalize large misses more. Go from degree 2 to 9. Validation error *jumps from 3.1 to 89.8*.',
    'Picking a curve on Friday’s orders makes Friday part of tuning. Save *another untouched day* to estimate how well the chosen curve will work.',
  ],
  regularization: [
    'At weight 3, shrinking the weight a little saves about *six times as much* penalty under L2 as under L1 here. Squaring makes large weights expensive.',
    'Put features on similar scales using the training data. Otherwise, switching from meters to centimeters can *shrink a weight* and its penalty for free.',
    'A zero L1 weight can mean a similar feature already carries the signal. Check *correlated features* before discarding a measurement.',
  ],
  'hyperparameter-search': [
    'Compare A with B and C with D. Increasing the rate cuts loss by *0.08 and 0.07* at the two depths. Holding depth fixed isolates the change.',
    'The experiment compares a grid with random trials. Hold the budget fixed and change the seed. How often does *the winner change*?',
    'Trying more settings gives luck more chances to win. Freeze the winner before opening the *final test set*.',
  ],
  evaluation: [
    'One miss costs as much as *six false alarms*. Catching one more problem at the price of five extra false alarms saves $5, if the team has time.',
    'The experiment has 20 cases. Set the cutoff to 60%. Two false alarms cost $10 and two misses cost $60. Can another cutoff *beat $70*?',
    'The cheapest rule may flood the team. In the 100-case example, 24 of 25 review slots are taken. A new rule can add *only one extra review*.',
  ],
  'neural-networks': [
    'On this one path, the neuron doubles redness and subtracts 0.5. ReLU drops anything below zero. A signal gets through *above 0.25 redness*.',
    'Trace redness 0.2 by hand. The single hidden unit goes silent and the output is *50%*. In the full experiment, other paths can still affect the vote.',
    'Stacking only weighted sums and biases gives another straight-line rule. The bend at zero lets a network *combine different rules* across inputs.',
  ],
  activations: [
    'At −3 and −1 the output stays zero. A tiny weight change leaves it there, so this path sends *no gradient* back to the weight.',
    'In the experiment, compare ReLU and Leaky ReLU at −1. The second lets *10% of the gradient* through here. Check the slope with Show tangent.',
    'One silent example is normal. A unit may be stuck if it stays off for *every training example* and never receives a useful update.',
  ],
  backpropagation: [
    'At weight 3, nudging the weight changes the prediction twice as much. The loss also has slope 2 there. Multiply the two slopes to get *gradient 4*.',
    'Check the gradient with two forward passes. At weights 3.01 and 2.99, the losses differ by 0.08. Divide by 0.02 to recover *slope 4*.',
    'Adding 0.4 to the starting weight raises loss to *3.92*. Subtracting it gives 0.72. The experiment uses a different loss but still steps downhill.',
  ],
  optimizers: [
    'The last slope is −1, yet the running average stays *positive at 0.584*. Two earlier slopes of +4 still outweigh the reversal.',
    'Compare Momentum with SGD in the experiment. Use batch size 1, then 64. Watch how *averaging more examples* changes the path through the valley.',
    'Here each new slope contributes *one tenth* of its value. The experiment’s Momentum adds the full slope. Check that detail before copying a learning rate.',
  ],
  convolution: [
    'Every row subtracts left brightness from right brightness. Adding the same light to both sides cancels out, so the filter sees *contrast*.',
    'Choose Vertical in the experiment. Make each row in the patch [1, 0, 0]. The raw signal becomes *−3*, then ReLU clips it to zero.',
    'A vertical edge changes brightness *horizontally*. Comparing above and below instead detects a horizontal edge.',
  ],
  dilation: [
    'At rate 2 in step two, each sample skips a neighbor. The same nine weights span *five pixels per side*. Count the unlit squares between them.',
    'In step four, switch the rate from 1 to 2. Three layers reach *49 positions* either way, but the width grows from 7 to 13 pixels.',
    'A large bounding box can hide blind spots. With only rate-2 layers and stride one, an *odd offset* is always out of reach.',
  ],
  depthwise: [
    'A full filter learns a spatial pattern for every input-output pair. Sharing *one spatial filter per input* leaves only the mixing step to repeat.',
    'Set 64 outputs. Count 288 spatial weights plus 2,048 mixing weights. Compare *2,336 versus 18,432* before timing both on your device.',
    'A single depthwise filter may miss a second pattern in the same input. Check *accuracy as well as size* when replacing a full convolution.',
  ],
  'word-vectors': [
    'With query [1, 0], only the book’s first number affects the score. Raise it from 1 to 2. The relevant book’s share grows from a tie to *73.1%*.',
    'For a query like “ocean ecology”, include a tempting wrong book on sea travel. A *close competitor* helps teach the model which differences matter.',
    'Adding another book with score 1 drops the score-2 book’s share from 73% to *58%*. A probability depends on the candidate list.',
  ],
  recurrent: [
    'After the spike, each hour reuses the last state. At weight 0.8 each pass keeps *less than 80%* of a positive signal because tanh compresses it again.',
    'Set the weight to −0.8. With no new input, the state *alternates sign*. Check whether that pattern makes sense for your demand series.',
    'Near outputs of +1 or −1, the tanh curve is almost flat. Only a tiny learning signal travels back through it, making *earlier inputs hard to learn from*.',
  ],
  lstm: [
    'At a forget gate of 0.85, the cell keeps 0.68 of the old 0.8. The new input adds 0.1, so the cell stores *0.78* before the output gate acts.',
    'Set the gate to 0.875. The old memory contributes 0.7 and the write adds 0.1, leaving *0.8 unchanged* for this step.',
    'Closing the forget gate clears old memory, but a new write still arrives. At zero retention the cell holds *0.1*.',
  ],
  'audio-convolution': [
    'Watch the weights under the samples. In the third window the adjustable sample sits over *weight zero*. Even a huge spike there leaves that answer unchanged.',
    'Raise the peak from 0.6 to 0.9. Window two grows by 0.3 and window four falls by 0.3. Use *both signs* to mark a pulse.',
    'This filter reads two samples ahead of the first tap. In live detection, timestamp its result at the *last sample* to avoid looking into the future.',
  ],
  autoencoders: [
    'The code stores only the average. Both [4, 6] and [5, 5] become *the same code, 5*. Once compressed, the decoder cannot tell them apart.',
    'Set the second sensor to 6, then 8. Doubling the gap from 2 to 4 makes the squared error jump *from 1 to 4*.',
    'Two sensors can drift together and still reconstruct perfectly. Track their *shared level* alongside reconstruction error.',
  ],
  variational: [
    'Imagine adding 0.1 to the mean while keeping the noise draw fixed. The code also goes up by 0.1. This gives training a *predictable effect* to learn from.',
    'Try noise draws −1 and +1. Amplitudes move from *0.25 to 0.75* while the distribution penalty stays fixed. Compare many draws for one input.',
    'Always decoding the mean hides variation. To test generation, draw *new codes from a standard normal distribution* and inspect the sounds they produce.',
  ],
  diffusion: [
    'In step four, set predicted noise to 0.5. Subtracting 0.6 × 0.5 from 0.94 leaves 0.64. Divide by 0.8 to *recover the clean 0.8*.',
    'Try noise predictions 0.4 and 0.6. The center sample lands *0.075 above and below* the target. Watch the solid curve cross the dashed original.',
    'The clean target is available during training. At generation time the model must work from *the noisy sample and timestep* without seeing that target.',
  ],
  'graph-networks': [
    'The center gets half the weight. The other half splits equally between two neighbors. Each extra unit at B adds *one quarter* to the new center value.',
    'Raise B from 6 to 8. The center rises by 0.5. If one route carries more passengers, test a *traffic-weighted mean*.',
    'Two neighboring stations at load 5 and ten at load 5 give the same mean. Include *neighbor count* if total incoming traffic matters.',
  ],
  contrastive: [
    'The score gap is 0.6. Dividing it by temperature 0.5 doubles the gap to 1.2. The leading match gets *a bigger share* without changing the ranking.',
    'Try temperature 0.2. The scaled gap reaches 3 and the matching recording gets *95.3%*. Check whether unseen speakers still match.',
    'If every “go” comes from one speaker, the model may learn the voice. Pair *different speakers saying the same word* during training.',
  ],
  'policy-gradient': [
    'A return of 3 beats the expected 1. The robot becomes more likely to turn left. On the *last step*, watch its chance rise from 50% to 59.9%.',
    'Set the return to 1, then 0.5. A tie gives no update. Even a *positive return* can discourage left when the robot expected more.',
    'One lucky trip can reward a poor turn. Average updates over *many routes* and evaluate the new policy on separate runs.',
  ],
  attention: [
    'The thicker path carries more of its value. Fire supplies +1 and the other word supplies −1. The mix is *0.88 − 0.12 = 0.76*.',
    'In the experiment, choose “felt” and the Temperature head. Switch Fire to Snowstorm. The fourth word keeps *the same weight* but sends a different value.',
    'An 88% attention weight describes this head’s mixture. It gives *no direct probability* for the next word. The decoder must still combine the signals.',
  ],
  'attention-in-context': [
    'Softmax compares *score differences*. Ice leads cup by 2, so scores [3, 1] and [2, 0] both give ice about 88%.',
    'In the experiment, set clue strength to 3 and switch Tired to Heavy. Now “box” receives *89% of the attention* in the new sentence.',
    'The example uses the later word “melted”. A causal decoder at “it” *cannot see ahead*. Inspect a later position to study that clue.',
  ],
  transformers: [
    'The block adds about 0.817 to the original heat coordinate of 0.75. This *shortcut around the layer* keeps the old signal available while adding new context.',
    'Switch to Snowstorm and lower attention temperature to 0.2. The chance of “cold” *rises to about 86%*.',
    'A model trained to predict the next word could peek at it in the training sentence. A *causal mask* blocks access to later words.',
  ],
  normalization: [
    'Layer normalization compares each number with the other features *in its own row*. A different token cannot change that row’s mean or spread.',
    'Move the slider from 7 to 25. The Batch result changes. The Layer result *stays fixed* because it uses only the bottom row.',
    'Four identical features give zero variance. Add a small positive number *inside the square root* so division stays finite.',
  ],
  retrieval: [
    'The first passage covers eligibility but misses exclusions. That gives *perfect precision and only half the recall* at rank one.',
    'In the experiment, request one passage, then three. The request comes within 30 days, but *the third passage rules out sale items*.',
    'Finding both passages guarantees access to the facts. The answer can still ignore an exception. Test *a return that should be refused*.',
  ],
  clustering: [
    'Moving the first center from 2 to 3 cuts the sum of squared distances *from 4 to 2*. The two shoppers now sit one unit on either side of their center.',
    'Move the experiment’s Update rounds slider from 3 to 4, then 5. Watch the centers and total error. When *assignments stop changing*, so do the means.',
    'Spend in cents can dominate visits measured in single digits. Choose *comparable scales* before computing distances.',
  ],
  forecast: [
    'The previous Monday shares the weekly shopping cycle. Its prediction misses by 4 loaves, while yesterday’s misses by *26*.',
    'The experiment compares last week with a seven-day average. Set the last observed day to 11. Last week predicts 92, just *3 loaves above actual sales*.',
    'One Monday could be a holiday. Tag unusual days and report errors *with and without holidays* before choosing a forecast.',
  ],
  pipelines: [
    'Mobile traffic grows from 20% to 45%. If predictions are harder on mobile, overall accuracy can drop even with *no change within each device group*.',
    'The experiment starts at 30% mobile. Raise the live share to 50%. The change reaches *20 percentage points*, enough to trigger investigation.',
    'A shift in inputs alone cannot tell you if predictions got worse. Check *outcomes as they arrive* before replacing the model.',
  ],
  decisions: [
    'Each saved customer is worth $50. Six extra saves pay for the $300 campaign. Profit starts with the *seventh extra save*.',
    'The experiment models a larger campaign. Set lift to 3 points and the range to ±1. The central estimate earns $4,000 but the *low case loses $4,000*.',
    'A customer who would stay anyway adds no benefit from contact. Ranking by cancellation risk alone can miss *who is persuadable*.',
  ],
  'chess-engine': [
    'The rook on e2 shields the king. Moving sideways exposes an attack down the e-file. This is a *pin* and the move is illegal.',
    'Choose Pinned rook in the experiment and select e2. The legal moves stay *on the e-file*. Trace the line from the black rook to see why.',
    'Undoing just the piece positions can corrupt later moves. Compare the entire position, including *castling rights and side to move*.',
  ],
  'chess-evaluation': [
    'The capture adds 5 only until Black answers. Removing the queen then costs 9, turning an apparent win into *a four-pawn loss*.',
    'Choose Poisoned rook in the experiment. Compare search depths 1 and 2. At depth 2 the engine can see *the pawn’s reply* before choosing a move.',
    'A material score can favor a checkmated player. Check *terminal positions* before adding up piece values.',
  ],
  minimax: [
    'White chooses the move, Black chooses the reply. The quiet move guarantees *at least +1* here because even Black’s better reply leaves White ahead.',
    'On paper, replace the −4 reply with +3. The capture now guarantees +3 and *beats the quiet move*. Recompute the tree from the leaves up.',
    'Averaging replies assumes the opponent might cooperate. For a worst-case guarantee, take *the smallest White score* on Black’s turn.',
  ],
  'alpha-beta': [
    'White can already get 3. Once Black can hold the other branch to 2, another reply can only *keep or lower that minimum*.',
    'In the experiment, use the same position and depth with pruning on and off. Compare *how many positions the engine visits* and the final score.',
    'The skipped reply might score −5. Store 2 as *an upper bound* on this branch if you cache the search result.',
  ],
  cbam: [
    'After pooling, a single cell summarizes a larger region. The network can compare *a local edge with its surroundings* to help identify a circle.',
    'In the final step, compare Prediction with New mask. The patch covers the part, so *the input changed*. The model still uses the same weights.',
    'Each feature map has its own brightness scale. Two equally bright cells in different maps can represent *different activation strengths*.',
  ],
  unet: [
    'Copying one coarse value into a 2 × 2 block cannot reveal which pixel held an edge. The skip supplies *detail from before pooling*.',
    'Trace the decoder input. Eight enlarged maps meet four detailed ones, making *12 channels*. Check both height and width before joining.',
    'Raising the threshold shrinks or preserves the mask. If a thin boundary disappears, compare *the probability map* before blaming the decoder.',
  ],
  'channel-attention': [
    'The mean sees overall activity. The maximum keeps the strongest response. Maps [2, 2, 2, 2] and [0, 0, 2, 6] share a mean but have *different peaks*.',
    'Apply the same 0.731 gate to both active cells. They become 1.46 and 4.39, preserving their *three-to-one ratio* before rounding.',
    'A sigmoid gate below one reduces positive activations. A feature can become relatively stronger because *other channels shrink more*.',
  ],
  squeeze: [
    'The stripe fills 16 of 64 cells. Set its brightness to 80%. The mean is *0.8 × 16 ÷ 64 = 0.20*. The other 48 cells are dark.',
    'On step three, change the stripe from 80% to 100%. Even Map 2 gets *a different multiplier*. The small network mixes information from all four maps.',
    'A tiny feature can vanish in a global average. Compare mean-only gating with *mean and maximum* on images with small parts.',
  ],
  'spatial-attention': [
    'The channel gate assigns eight weights. The spatial gate then assigns one to each of *256 locations*, shared across the eight channels.',
    'In the last step, change the bridge channel. The channel view changes, but the *spatial gate stays fixed*. It uses all eight channels together.',
    'A bright attention patch shows where features pass through. Check *the final mask* before concluding that the model found the part.',
  ],
  'segmentation-training': [
    'Of 40 predicted pixels, 30 are correct. Of 50 true pixels, 30 are found. Dice balances *75% precision and 60% recall* in a single score.',
    'Try a lower threshold on validation images. Count the *missed pixels recovered* and how much extra background enters the mask.',
    'Two empty masks give a zero denominator. Decide how to score *empty scenes* before comparing models, and report them separately.',
  ],
  recommender: [
    'Subtracting each viewer’s usual rating removes generosity. A 5 from A and a 4 from B both mean *one star above usual*.',
    'On paper, give B ratings [2, 4] instead of [4, 2]. The centered scores point in opposite directions. Cosine similarity falls from *+1 to −1*.',
    'A viewer who rates every film 3 has a zero centered vector. Cosine would divide by zero. Use *a fallback ranking* for that viewer.',
  ],
  'neighbor-scores': [
    'The closer neighbor gets four times the weight. Opposite opinions of equal size leave *a 0.6-star lift* above the viewer’s usual rating.',
    'Halve both weights to 0.4 and 0.1. The weighted change is 0.3 ÷ 0.5, so the prediction *stays at 3.6*. Relative influence matters here.',
    'If no eligible neighbors rated the film, you cannot divide by their total weight. The experiment falls back to *the film’s training average*.',
  ],
  ranking: [
    'A favorite in slot two counts as a hit only once you show two films. Reciprocal rank gives it *half the credit* of first place.',
    'If the interface shows one recommendation, measure *Hit@1*. Compare with a popularity list using the same hidden films and candidates.',
    'Hide only the target viewer’s rating before computing similarities. Keep the film in *the candidate list* so the model can still recommend it.',
  ],
  'anomaly-detection': [
    'Heat and vibration usually rise together. One up and the other down puts this pair *across the narrow part* of the healthy cloud.',
    'In the experiment, choose reading 84 and cutoff 3. Toggle correlation. The dot remains a known fault, but only *the tilted boundary* flags it.',
    'A sensor swap or a new operating mode can also break the pattern. Check *sensor history* before diagnosing a mechanical fault.',
  ],
  mahalanobis: [
    'At correlation 0.9, the contrast direction has a standard deviation of 0.316. Divide the shift of 1.414 by that to get *4.47 standard deviations*.',
    'In the experiment, toggle correlation off. The boundary becomes a *circle*. Every direction now has equal spread.',
    'Here the diagonal entries are 1. The experiment uses *1.01* to limit how much tiny differences between nearly identical sensors can inflate distance.',
  ],
  'alert-policy': [
    'Moving from low to medium saves $40 in false alarms and adds $30 in missed faults. The queue gets quieter and *cost falls by $10*.',
    'Here a miss costs six false alarms. In the experiment it costs *eight*. Change the cutoff and check whether one fewer miss pays for the extra reviews.',
    'Test cost rose to $105. Retuning on those same readings would spoil the estimate. Collect *fresh validation data* for the next revision.',
  ],
}

// Three vision lessons open directly on a clip. Their two URLs share one explanation.
const clipLessons: Record<string, string> = {
  maps: 'cbam',
  'unet-path': 'unet',
  'attention-maps': 'spatial-attention',
}

export function lessonInsights(slug: string): Notes | undefined {
  return lessons[clipLessons[slug] ?? slug]
}
