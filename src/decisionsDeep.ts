import type { Decision } from './decisionSpec.ts'

export const deep: Record<string, Decision> = {
  'neural-networks': {
    why: 'A hidden unit can turn on for a particular combination of clues. Later layers combine these learned features into a decision.',
    use: 'Try a small network when a straight boundary misses repeatable patterns in a large collection of labeled sensor readings.',
    avoid:
      'With 40 labeled parts and 200 inputs, a wide network has ample room to memorize individual parts.',
    alternative:
      'Logistic regression with a few known interactions needs less data, but you must specify which inputs work together.',
    symptom:
      'A factory grades tiles by gloss and color. A new network classifies every training tile correctly but fails on half the next batch.',
    test: 'Compare units and input ranges for old and new tiles.',
    distractor: 'Add more hidden units and train on the same tiles.',
    reason:
      'Extra capacity can fit the original tiles again without telling you whether the new data reaches the network in the same form.',
    result: 'The same reference tile scores 0.82 for gloss during training and 82 on the new line.',
    fix: 'Convert both scales in one shared input function. Replay reference tiles through both paths, then score a fresh batch.',
    challenge:
      'A lamp should turn on when exactly one of two switches is up. Would one weighted sum and a cutoff suffice? Defend the simplest design.',
    answer:
      'Opposite corners of the four possible inputs light up. A straight line cannot isolate both. Use an explicit exclusive OR rule. Consider a learned network if noisy continuous sensors replace the switches and errors persist.',
  },
  activations: {
    why: 'Stacking weighted sums still gives one weighted sum. A ReLU adds a bend, letting the next layer combine regions with different slopes.',
    use: 'Use ReLU in a hidden layer for cheap bends and a steady slope on the positive side.',
    avoid:
      'A final ReLU rules out negative predictions. That makes it a poor fit for forecasting signed changes in temperature.',
    alternative:
      'Leaky ReLU preserves a small negative slope so quiet units can recover. It gives up exact zeros for negative inputs.',
    symptom:
      'After one large update, a hidden channel outputs zero on every batch. Other channels keep learning.',
    test: 'Measure the channel before ReLU across several different batches.',
    distractor: 'Raise the learning rate to amplify the next gradient.',
    reason:
      'Multiplying a zero gradient by a larger step still gives zero and can disrupt the other channels.',
    result:
      'All 500 inputs to this ReLU fall between −9 and −3. Gradients reach its output but stop there.',
    fix: 'Restore the earlier weights and retry with a smaller step. Count active examples per channel and compare validation loss.',
    challenge:
      'A model must distribute one unit of probability across three mutually exclusive routes. Which output transformation would you choose, and why?',
    answer:
      'Softmax exponentiates the scores and divides by the sum of those values, so the three shares total one. If several routes can be valid together, use one sigmoid per route and check each separately.',
  },
  backpropagation: {
    why: 'Starting from one loss, the chain rule reuses intermediate slopes to compute how every weight affects the outcome in one backward pass.',
    use: 'Use it when many trainable weights feed a differentiable loss, including weights reused at several positions.',
    avoid:
      'A hard choice such as selecting the largest score gives no useful local slope for changes that leave the winner unchanged.',
    alternative:
      'Finite differences estimate slopes by nudging weights. They make good spot checks but need two extra evaluations per checked weight.',
    symptom:
      'A custom layer uses one weight in two branches. Training moves it in the wrong direction even on a fixed, noise-free example.',
    test: 'Compare its backward slope with two small opposite nudges.',
    distractor: 'Double the batch size to average away noisy updates.',
    reason: 'Repeating one fixed example cannot reveal a missing term in the derivative.',
    result:
      'The two branches contribute +3 and −5. Nudging the shared weight gives a slope of −2, but the custom code returns +3.',
    fix: 'Accumulate both branch contributions before updating. Check agreement at several smooth points and confirm a small downhill step lowers loss.',
    challenge:
      'An engineer replaces a sum of eight example losses with their mean. How should plain gradient descent change to keep the same update?',
    answer:
      'Averaging divides the gradient by eight. Multiply the learning rate by eight for that same batch. Recompute the full update if clipping or a separate penalty also changes its size.',
  },
  'network-from-scratch': {
    why: 'With only four switch settings you can check every prediction, trace one weight by hand and see exactly where a training loop goes wrong.',
    use: 'Build a tiny network by hand when you need to understand how the forward calculation and its gradients fit together.',
    avoid:
      'If the switches are reliable and the lamp rule is fixed, training adds failure modes to a problem you can solve directly.',
    alternative:
      'For binary inputs, testing whether the two bits differ gives the exact XOR answer without training.',
    symptom:
      'You want one update using the mean gradient of all four rows. The first weight goes from 1.5 to 1.476. Reset and reverse the rows, and it goes from 1.5 to 1.505.',
    test: 'Check whether all four rows use the same starting weights.',
    distractor: 'Run more updates and compare the final lamp predictions.',
    reason:
      'Averaging the same four gradients in reverse order should only change tiny rounding errors. More training could hide a mistake in the first update.',
    result:
      'The update runs inside the loop. The code applies each row’s share of the step immediately, so later rows can see a different network.',
    fix: 'Sum the gradients, divide by four and update once after the loop. The first weight should stay at 1.5 on this step. Its two nonzero gradients, −0.25 and +0.25, cancel in either order.',
    challenge:
      'The lamp now lights when either switch is on, including when both are on. Do you still need a hidden layer? Give a simpler rule and a test that distinguishes it from XOR.',
    answer:
      'Add the two bits and light the lamp when the sum is at least 1. One weighted sum and a cutoff suffice. Try (1, 1) first. Its sum is 2, so the new rule lights the lamp and XOR leaves it dark. Check the other three settings too.',
  },
  'vanishing-gradients': {
    why: 'Each layer multiplies the training signal by a local slope. Following those products helps locate where learning fades or becomes unstable.',
    use: 'Compare gradient sizes by depth when the last layer learns quickly but the first layers barely change.',
    avoid:
      'A small gradient near a good solution can be appropriate. Check loss and prediction quality before trying to amplify it.',
    alternative:
      'Residual connections add a short route for gradients. Clipping instead limits oversized gradients and can shrink useful components too.',
    symptom:
      'The first layer of a deep sigmoid network barely moves. Loss stays high while gradients at the output remain substantial.',
    test: 'Inspect activation ranges and gradient sizes across consecutive layers.',
    distractor: 'Clip the total gradient to a smaller maximum norm.',
    reason:
      'Clipping can only shrink an oversized gradient. It cannot reveal whether earlier signals disappeared gradually or stopped at one operation.',
    result:
      'Most sigmoids output above 0.999. Gradient norms fall from 0.4 to 0.000002 over three layers.',
    fix: 'Standardize inputs and check preactivation scales at initialization. Repeat the same batch and look for stronger early gradients and decreasing loss.',
    challenge:
      'A network trains steadily except for sudden gradient spikes on long sequences. How would you decide between clipping and changing the data pipeline?',
    answer:
      'Replay the long batches and check padding, loss averaging and finite inputs. Fix inconsistent scaling first. If valid batches still spike, compare clipping thresholds on long-sequence validation performance.',
  },
  optimizers: {
    why: 'A gradient points uphill locally. Momentum smooths successive directions, while Adam also rescales each coordinate using its recent squared gradients.',
    use: 'Try Adam when different weights receive gradients of very different sizes and you need a useful first training run.',
    avoid:
      'Adam stores two moving averages per weight. Those buffers can crowd out training examples on a memory-limited device.',
    alternative:
      'Plain stochastic gradient descent uses less memory. A well-tuned learning rate schedule may take more trial runs to find.',
    symptom:
      'Training was smooth yesterday. Reloading the same model weights today causes a loss jump on the very next Adam update.',
    test: 'Replay one batch with saved versus freshly initialized optimizer state.',
    distractor: 'Switch to a larger batch for the whole resumed run.',
    reason:
      'A different batch changes the gradient and obscures whether lost update history caused the jump.',
    result:
      'Starting with identical weights, gradients and learning rates, only the fresh optimizer increases loss. The saved state reproduces yesterday’s update.',
    fix: 'Save the moving averages, step counter and learning rate schedule with the weights. Verify the next update matches an uninterrupted run.',
    challenge:
      'Adam reaches a target validation score in 30 epochs and SGD in 45. You pay by the hour. Which measurement decides the choice?',
    answer:
      'Time both runs to the same validation target across seeds. Prefer SGD if cheaper steps outweigh extra epochs. Include tuning time if you must repeat the search for each new dataset.',
  },
  convolution: {
    why: 'One small filter scans every position. An edge learned on the left can therefore be detected on the right with the same weights.',
    use: 'Use local filters when nearby readings form meaningful patterns that can recur in many places, such as seams in fabric.',
    avoid:
      'Arbitrarily ordered spreadsheet columns give neighboring entries no reliable spatial meaning. Reusing the same local pattern can be misleading.',
    alternative:
      'A fully connected layer gives each location independent weights. It can learn fixed positions but costs more parameters on large grids.',
    symptom:
      'A fabric detector misses fine seams when a camera shifts sideways by one pixel. Its first convolution advances two pixels at a time.',
    test: 'Slide one seam across adjacent pixels and compare first-layer responses.',
    distractor: 'Increase the number of filters while keeping the same stride.',
    reason:
      'More filters change what the detector can learn. Sliding a seam with the weights fixed isolates the effect of the sampling grid.',
    result:
      'The peak response alternates between 0.9 and 0.1. Running the same weights at stride one restores the peak at every interior position.',
    fix: 'Detect seams at stride one before reducing resolution. Recheck recall by pixel offset and time the extra work per image.',
    challenge:
      'A detector must find a badge anywhere, but only badges in the upper left count. Would global averaging alone preserve enough information?',
    answer:
      'Averaging equal responses at different positions erases their location. Pool within the permitted region or retain coordinates. Use global pooling if the rule later accepts every position.',
  },
  'integrated-gradients': {
    why: 'A score can flatten near the input. Accumulating slopes from a reference to that input can still reveal where the score changed.',
    use: 'Use it to investigate which pixels account for a particular score difference relative to a meaningful reference image.',
    avoid:
      'An attribution depends on the reference and path. A bright patch cannot establish that the object there caused the real-world outcome.',
    alternative:
      'Occlusion tests how the score responds to replacing a region. It needs repeated predictions and the replacement may introduce unfamiliar edges.',
    symptom:
      'A classifier’s score rises from 0.1 to 0.9, yet the signed pixel contributions sum to only 0.3 using eight integration steps.',
    test: 'Repeat with finer steps, holding score and reference fixed.',
    distractor: 'Choose a darker reference that makes the pattern clearer.',
    reason:
      'Changing the reference changes the score difference being explained. A clearer picture cannot diagnose numerical error.',
    result:
      'At 64 steps the sum reaches 0.78 and at 256 steps it reaches 0.799, close to the expected 0.8.',
    fix: 'Increase step count until the sum and important regions stabilize. Repeat with other plausible references to assess sensitivity.',
    challenge:
      'A wildlife classifier credits a date stamp more than the bird. What evidence would justify removing stamps from training images?',
    answer:
      'Swap stamps across matched images while preserving the bird and compare with equal-size background edits. If predictions follow the stamp, retrain without it. If both edits matter equally, investigate editing artifacts first.',
  },
  'word-vectors': {
    why: 'A learned vector gives related words shared directions. Matching a query can then work even when the document uses different spelling or vocabulary.',
    use: 'Use static vectors for quick similarity searches over a stable vocabulary where most terms have one dominant meaning.',
    avoid:
      'A single vector for “bass” blends fish and music. Queries that depend on the surrounding sentence need more context.',
    alternative:
      'A contextual encoder produces different vectors for different uses of a word, at the cost of running a model over each sentence.',
    symptom:
      'After switching from cosine similarity to dot products, the same popular word tops dozens of unrelated queries.',
    test: 'Inspect vector lengths and rank the same candidates after normalization.',
    distractor: 'Train wider vectors on the same collection of sentences.',
    reason:
      'Extra dimensions change the representation and leave open whether vector length alone drove the ranking change.',
    result:
      'The popular word has a vector ten times longer than typical candidates. Scaling every nonzero vector to unit length restores the old rankings.',
    fix: 'Use cosine similarity if direction carries the intended meaning. Compare relevant results in the first five matches for rare and common queries.',
    challenge:
      'A parts catalog contains codes ZX41 and ZX14 as well as informal descriptions. Which search design would you trust for both kinds of queries?',
    answer:
      'Route exact codes to a literal lookup and compare descriptions by vector similarity. Measure mistaken substitutions separately. If codes are frequently mistyped, offer verified near matches for confirmation.',
  },
  recurrent: {
    why: 'A recurrent layer mixes the next observation with a running state. The same update rule can process streams of many different lengths.',
    use: 'Try a small recurrent network when a sensor must update its forecast immediately using limited memory and recent history.',
    avoid:
      'A simple recurrence must carry every useful clue through each intervening update. Long gaps can erase early evidence.',
    alternative:
      'A temporal convolution processes a full window in parallel, but its filter sizes and depth limit how far back it can see.',
    symptom:
      'The same song receives a different opening genre prediction depending on which song played just before it. Inference uses a persistent state.',
    test: 'Replay identical opening frames with and without a state reset.',
    distractor: 'Use a larger hidden state for the next training run.',
    reason:
      'A larger state may retain even more history from the previous song. It cannot identify where the unwanted context entered.',
    result:
      'After a reset, the opening score is always 0.72. With state carried over, it ranges from 0.18 to 0.91.',
    fix: 'Reset state at song boundaries and preserve it between chunks of the same song. Verify invariance to playlist order.',
    challenge:
      'A factory transmits one continuous stream in packets of 100 readings. Should the state start over after each packet?',
    answer:
      'Keep state across contiguous packets so events crossing a boundary remain visible. Reset on machine changes and test a reset after long gaps if stale readings hurt forecasts.',
  },
  lstm: {
    why: 'An LSTM adds new information to a memory cell while a forget gate controls how much old information survives each step.',
    use: 'Choose gated memory when a streaming task mixes distractions with occasional clues that must survive for many steps.',
    avoid:
      'For a short fixed window, learning several gates can consume time and memory without improving prediction.',
    alternative:
      'A GRU combines some gate functions and uses one state. It saves parameters at equal width but gives up a separate output gate.',
    symptom:
      'A model remembers a color after five blank frames but forgets after 100. No new color appears during the gap.',
    test: 'Track the memory cell, new writes and forget gates through blanks.',
    distractor: 'Raise the output gate to expose more of the final cell.',
    reason:
      'A wider output gate helps only if the memory still contains the color. It cannot recover a value already erased.',
    result:
      'New writes are negligible. The forget gate stays at 0.97, leaving about 0.97¹⁰⁰ or 5% of the original signal.',
    fix: 'Train with longer gaps and test a more positive initial forget bias. Score retention and the ability to replace an outdated color.',
    challenge:
      'A model remembers the first destination but ignores later corrections. What would you measure before increasing its memory capacity?',
    answer:
      'Inspect whether correction tokens open the input gate and reduce old memory. If the cell updates correctly but predictions stay fixed, inspect the output gate and classifier instead.',
  },
  'audio-convolution': {
    why: 'A one-dimensional filter slides along time. The same learned pattern can respond to a sharp onset wherever it falls in the recording.',
    use: 'Use short filters for recurring local sounds such as drum attacks, with a sampling rate that preserves the relevant timing.',
    avoid: 'A filter spanning a few milliseconds has little evidence about the tempo of an entire song.',
    alternative:
      'A spectrogram displays frequency patterns over time. Longer analysis windows distinguish close pitches better but blur precise onset times.',
    symptom:
      'A tap detector trained at 16,000 samples per second misses taps on a recorder that saves 48,000 samples per second.',
    test: 'Resample the same recorder clips to the training rate and compare.',
    distractor: 'Lower the detection threshold for all clips from the recorder.',
    reason:
      'A lower threshold admits weaker matches and more false alarms. It cannot tell whether the learned filter covers the wrong duration.',
    result:
      'A 160-sample filter spans 10 ms in training and only 3.3 ms on raw recorder audio. Resampling recovers 18 of 20 taps.',
    fix: 'Use a common sample rate with anti-alias filtering before downsampling. Recheck onset timing and false alarms across devices.',
    challenge:
      'An app must distinguish two sustained notes only 5 Hz apart. Would you start with an onset detector or a longer analysis window?',
    answer:
      'Try a longer window so the pitches accumulate a measurable phase difference. Compare pitch errors on held-out instruments. Shorten the window if fast note changes cause more mistakes than pitch confusion.',
  },
  autoencoders: {
    why: 'Reconstructing an input through a narrow code rewards features that preserve recurring structure when some detail must be discarded.',
    use: 'Try an autoencoder to compress plentiful unlabeled readings that vary together in nonlinear ways.',
    avoid:
      'Low reconstruction error can occur on unusual inputs. A decoder that copies both sensors may reproduce a dangerous joint shift perfectly.',
    alternative:
      'Principal component analysis gives a cheap linear compression baseline with visible directions, but curved relationships may require more components.',
    symptom:
      'A compressor reproduces motor speed almost perfectly while losing small pressure pulses. Its loss averages squared errors in raw sensor units.',
    test: 'Break the reconstruction loss down by sensor and inspect scales.',
    distractor: 'Increase the number of values in the compressed code.',
    reason:
      'More capacity may reduce error but leaves the relative cost of missing each sensor unexplained.',
    result:
      'A speed error of 20 contributes 400 before averaging. A critical pressure error of 0.2 contributes only 0.04.',
    fix: 'Scale errors by meaningful tolerances before squaring. Check pulse recovery and speed error separately on unseen operating cycles.',
    challenge:
      'Your new encoder halves average reconstruction error but doubles missed warning pulses at the same false alarm rate. Should it replace the old encoder?',
    answer:
      'Keep the old encoder when missed pulses drive the cost. Reconsider if a tuned detector on the new code recovers pulse recall within the same alarm budget.',
  },
  variational: {
    why: 'A variational autoencoder learns a distribution of codes per input. A penalty encourages overlap with a prior from which we can draw new codes.',
    use: 'Use it to sample variations of familiar shapes when fast decoding and a compact representation both matter.',
    avoid:
      'Strong pressure toward the prior can erase distinctions you need for faithful reconstruction, such as the exact lettering on a sign.',
    alternative:
      'An ordinary autoencoder can devote its code to accurate copies, but random points between its codes may decode poorly.',
    symptom:
      'A sketch generator reconstructs common outlines, yet changing the input sketch hardly changes its output. The KL penalty is almost zero.',
    test: 'Shuffle codes between sketches and measure reconstruction error again.',
    distractor: 'Draw more random samples from the prior and inspect variety.',
    reason:
      'Random samples test variety. They cannot establish whether a particular reconstruction uses information from its own encoded sketch.',
    result:
      'Shuffling codes changes average reconstruction loss from 0.081 to 0.082. Encoder means cluster around zero with spreads near one.',
    fix: 'Try gradually increasing the KL weight during training. Look for a clear shuffle penalty while checking samples from the prior remain plausible.',
    challenge:
      'Your best reconstructions come from a model whose random samples are mostly illegible. Which model should power a random icon generator?',
    answer:
      'Compare validity and variety of icons drawn from each prior. Favor reliable samples. If the product shifts to editing uploaded icons, test reconstruction fidelity and local edits before choosing again.',
  },
  diffusion: {
    why: 'Training on many noise levels teaches a sequence of smaller denoising decisions. Repeated steps can turn different noise draws into diverse samples.',
    use: 'Try diffusion when several outputs are plausible for the same prompt and you can afford repeated network evaluations.',
    avoid:
      'Generated details can be plausible inventions. Avoid using them as evidence of what an obscured original actually contained.',
    alternative:
      'A single-pass decoder lowers latency, though it may smooth out competing possibilities under a squared error objective.',
    symptom:
      'A new sampler produces washed-out textures from an unchanged noise predictor. Its first reconstructed clean estimate already has extreme values.',
    test: 'Replay a known noisy pair using its exact injected noise.',
    distractor: 'Train the noise predictor longer on the same examples.',
    reason:
      'Extra training is expensive and leaves the sampler’s reconstruction arithmetic untested. Exact noise removes model error from this check.',
    result:
      'For a clean value of 1, signal scale 0.6 and noise scale 0.8, injecting 0.5 gives 1.0. The sampler returns 0.6 instead of 1.',
    fix: 'After subtracting scaled noise, divide by the nonzero signal scale. Test recovery at multiple noise levels before comparing generated samples again.',
    challenge:
      'A designer wants four diverse previews within a second, then a polished image overnight. Would you use the same sampling schedule for both?',
    answer:
      'Benchmark fewer steps for previews and allow more refinement for the chosen design. Keep a single schedule if extra steps add no perceptible quality or previews diverge from the final composition.',
  },
  'graph-networks': {
    why: 'Each node combines messages from connected neighbors. The same update can handle different numbers of neighbors without imposing an arbitrary grid.',
    use: 'Use message passing when relationships carry predictive evidence, such as incoming delays on connected train lines.',
    avoid:
      'A graph built with connections created after prediction time can leak future information into an apparently accurate forecast.',
    alternative:
      'A table of past neighbor counts and delays trains quickly with a tree model, but you must design the summaries yourself.',
    symptom:
      'A station model predicts identical crowding for one arriving bus and ten identical arriving buses. It averages incoming messages.',
    test: 'Duplicate one incoming message and inspect the aggregate before prediction.',
    distractor: 'Stack more layers to gather information from distant stops.',
    reason:
      'A larger neighborhood changes which routes contribute. It cannot show whether averaging already erased the local passenger count.',
    result:
      'One bus carrying 20 contributes a mean of 20. Ten copies still yield 20, although the arriving passenger total reaches 200.',
    fix: 'Sum passenger messages or supply the arrival count alongside the mean. Verify predictions across quiet stops and busy hubs.',
    challenge:
      'You need the average delay per arriving train. Which summary would you use, and what should happen when every train is duplicated?',
    answer:
      'The typical delay should stay fixed, so start with a mean and check it on duplicated arrivals. For passenger-weighted delay, use passenger counts as weights when train loads differ.',
  },
  contrastive: {
    why: 'Training pulls matching views closer than competing examples. The way you construct each pair teaches the model which differences it can ignore.',
    use: 'Use contrastive learning to build a searchable representation when you can identify reliable pairs but lack detailed category labels.',
    avoid:
      'Pairing a product with a color-altered copy teaches a harmful similarity when color distinguishes two product codes.',
    alternative:
      'A supervised classifier uses explicit category labels and simplifies evaluation, but adding new categories may require updating the classifier.',
    symptom:
      'A catalog search model finds exact photos but rarely retrieves a second camera angle of the same item. Every other photo in a batch counts as a competitor.',
    test: 'Check whether competing photos share the query’s product ID.',
    distractor: 'Increase batch size to expose the model to more competitors.',
    reason:
      'Larger batches can contain more accidental matches. They cannot tell you whether the training objective pushes valid matches apart.',
    result:
      'In 32 of 100 batches, another view of the requested item competes against the designated match.',
    fix: 'Treat verified same-item views as additional matches or exclude them from competitors. Recheck cross-angle recall and confusion between similar products.',
    challenge:
      'For music retrieval, should clips shifted up one octave count as matching examples? Explain which user goal decides the answer.',
    answer:
      'For melody search, test octave shifts as matches because the note pattern survives. For identifying an exact performance, keep pitch evidence and verify whether shifts increase false matches.',
  },
  'policy-gradient': {
    why: 'Sampling an action reveals its outcome. Weighting the change in its log probability by reward above a baseline favors better-than-expected choices.',
    use: 'Try policy gradients in a simulator where early decisions affect later rewards and many alternative trajectories can be sampled safely.',
    avoid:
      'An ordinary on-policy update assumes actions came from the policy being trained. Fixed logs from a different policy can bias the update.',
    alternative:
      'A contextual bandit simplifies learning when each action affects only immediate reward. It misses consequences that unfold over later decisions.',
    symptom:
      'A game agent earns more points each run but finishes fewer levels. It receives a small bonus every time it collects a regenerating coin.',
    test: 'Break episode reward down by coin pickups and completed levels.',
    distractor: 'Reduce the learning rate to smooth fluctuations between episodes.',
    reason:
      'Smaller updates can still improve the wrong goal. They cannot show which behavior the reward favors.',
    result:
      'Circling one coin yields 30 points. Finishing quickly earns just 12, including the completion bonus.',
    fix: 'Limit repeat rewards or tie progress to new checkpoints. Compare level completion and time to finish across unseen maps.',
    challenge:
      'A robot earns 4 points in an easy room averaging 7 and 2 points in a hard room averaging 0. Which sampled choice gets reinforced?',
    answer:
      'Against these state baselines the advantages are −3 and +2. The hard-room action gets positive credit. If the estimates omit important future rewards, recompute with full returns before trusting the signs.',
  },
  attention: {
    why: 'A query scores available keys, then mixes their values. Each position can draw on a different part of the input in one step.',
    use: 'Try attention when a relevant clue can occur far away and its location depends on the current question.',
    avoid:
      'Full attention compares every pair of tokens. Doubling the sequence roughly quadruples the number of scores.',
    alternative:
      'A sliding attention window bounds comparisons per token but needs more layers to connect distant clues.',
    symptom:
      'After widening the keys from 16 to 256 coordinates, one head gives almost all its weight to one token even at initialization.',
    test: 'Compare raw score spread and weights before and after scaling.',
    distractor: 'Shrink the value vectors to make each output smaller.',
    reason:
      'Values are mixed after the weights are assigned. Changing their magnitude cannot directly soften this head’s current weight distribution.',
    result:
      'The raw scores have a standard deviation near 16. Dividing by the square root of 256 brings it near one and spreads the weights.',
    fix: 'Divide query-key dot products by the square root of key width before softmax. Recheck weight concentration and validation loss after training.',
    challenge:
      'Two sources have weights 0.8 and 0.2. Their scalar values are 1 and −10. Which one determines the sign of this head’s output?',
    answer:
      'The contributions are +0.8 and −2, so the second source makes the output negative. If its value rose above −4, the first would win. Inspect later layers before explaining the final prediction.',
  },
  'attention-in-context': {
    why: 'After one layer gathers nearby clues, later queries and keys can represent a word’s meaning in this sentence, even with a shared initial embedding.',
    use: 'Use a bidirectional encoder when classifying a complete passage and words on either side can clarify an ambiguous phrase.',
    avoid:
      'A live captioner cannot use words that have yet to arrive. Future clues in its evaluation can inflate apparent accuracy.',
    alternative:
      'A causal decoder respects the visible prefix. Its earlier states cannot absorb later corrections unless you revisit them or read a later state.',
    symptom:
      'A live translator changes its first prediction when you replace an unseen ending. Randomness is off and the visible token IDs match.',
    test: 'Inspect the visible weight total after masking at each layer.',
    distractor: 'Collect more examples of sentences with ambiguous endings.',
    reason:
      'Ambiguity explains why an ending would be useful. It cannot explain how unseen words altered an earlier computation.',
    result:
      'Future entries display zero, yet visible weights sum to 0.21. The code zeroes future weights only after normalizing over the full sentence.',
    fix: 'Exclude future scores before softmax. Verify visible weights sum to one and replay several changed endings to check identical prefix predictions.',
    challenge:
      'A decoder reads “The bat” followed by either “flew” or “cracked.” Which position would you inspect to distinguish the meanings, and why?',
    answer:
      'Inspect the state after the third word, where the clue is visible. A causal state at “bat” sees identical inputs. In a bidirectional encoder, the “bat” position itself can reflect both endings.',
  },
  transformers: {
    why: 'Attention moves information across positions, a feed-forward layer transforms each position, and residual additions let later blocks refine earlier features.',
    use: 'Use a causal transformer when next-token predictions depend on flexible relationships across a context that fits your compute budget.',
    avoid:
      'A cache of earlier keys and values grows with the sequence. Unbounded streams on small devices may exhaust memory.',
    alternative:
      'A recurrent model stores a fixed-size summary, trading direct access to earlier tokens for predictable memory use.',
    symptom:
      'A decoder generates sensible text when it recomputes the prefix. With cached keys and values it diverges on the first incremental step.',
    test: 'Compare logits and position indices on the same forced prefix.',
    distractor: 'Lower sampling temperature until both outputs use similar words.',
    reason:
      'Sampling happens after the logits are computed. Similar sampled words could hide different internal predictions.',
    result:
      'After a six-token prefix the cached path gives the next token position 0. The full pass uses position 6.',
    fix: 'Offset new positions by the cached prefix length. Compare logits within numerical tolerance across several prefix lengths before enabling sampling.',
    challenge:
      'A document tagging service sees the entire file at once. Would a causal decoder or a bidirectional encoder better support labels clarified by later sentences?',
    answer:
      'Start with the encoder so each token can read later evidence directly. Switch to a causal design if the service must emit irreversible labels as the document arrives.',
  },
  'induction-heads': {
    why: 'One head can record the previous token beside its successor. A later head can then match a repeated cue and copy what followed it.',
    use: 'Investigate this circuit when a model adapts to fresh cue-answer pairs in a prompt without changing its weights.',
    avoid:
      'Copying a repeated pattern can mimic reasoning on familiar prompts. An attention map alone cannot establish which circuit produced the answer.',
    alternative:
      'Input swaps can reveal dependence on examples without access to hidden states, but they cannot locate the internal path carrying the evidence.',
    symptom:
      'A model answers every color-code prompt correctly. The queried color always appears first, so copying the first number could explain its success.',
    test: 'Shuffle pair order while keeping each color and number together.',
    distractor: 'Add more colors but keep the queried pair first.',
    reason:
      'Both a position shortcut and a genuine cue match still predict the first number if that layout never changes.',
    result:
      'When the requested color moves to third place, the model copies the first number on 47 of 50 prompts.',
    fix: 'Balance cue positions and randomize codes in each prompt. Score accuracy separately by position before testing candidate heads with controlled interventions.',
    challenge:
      'Patching one head’s output restores a correct answer on one corrupted prompt. What would convince you this effect is specific to that head?',
    answer:
      'Repeat on fresh codes and compare equal-size patches at other heads and positions. If many unrelated patches rescue the score equally well, investigate a broader disruption before attributing a specific mechanism.',
  },
  retrieval: {
    why: 'Retrieval selects relevant passages for a generator to read. Updating the index can change available facts without retraining the generator.',
    use: 'Use retrieval when manuals change frequently and each answer must point readers to the correct product edition.',
    avoid:
      'A request for an exact total across every record is risky with a shortlist. A missing row can silently change the answer.',
    alternative:
      'A database query can aggregate complete structured records precisely, but free-form explanations may still require searching text.',
    symptom:
      'A support assistant quotes an expired return window. Both the current and previous editions of the policy are in its index.',
    test: 'Inspect retrieved edition dates, then supply the correct passage alone.',
    distractor: 'Ask for shorter answers with a lower sampling temperature.',
    reason:
      'A consistent short answer can still quote obsolete evidence. Changing style cannot separate a search error from a reading error.',
    result:
      'All five retrieved chunks are from last year. With the current passage supplied directly, the assistant gives the right window.',
    fix: 'Filter by effective date before ranking and keep edition metadata with each chunk. Recheck current and historical questions against cited passages.',
    challenge:
      'A two-passage budget must cover both a warranty and its exclusions. The top two matches repeat the warranty. Which evidence should reach the generator?',
    answer:
      'Keep one authoritative warranty passage and retrieve the missing exclusions for that same edition. If no matching exclusion evidence exists, state the gap and withhold a definitive coverage claim.',
  },
  'visual-dilation': {
    why: 'Spacing a filter’s taps farther apart widens the area it can inspect without adding weights or reducing output resolution.',
    use: 'Use dilation when a pixel needs wider context, such as deciding whether a line continues as part of a long road.',
    avoid:
      'Repeated equal gaps can leave entire rows and columns invisible to an output, even when its overall field looks wide.',
    alternative:
      'Pooling followed by dense filters sees a wider area cheaply, but shrinking the grid can erase narrow structures.',
    symptom:
      'A stack of three stride-one filters with dilation two misses alternating rows of a thin fence despite wide coverage on paper.',
    test: 'Move a single bright pixel across the center output’s input grid.',
    distractor: 'Add another layer with the same spacing to see farther.',
    reason:
      'Every path still moves by multiples of two. More reach cannot fill the missing odd offsets.',
    result:
      'With all filter weights set to one, offsets 0, 2 and 4 affect the center. Offsets 1, 3 and 5 have no effect.',
    fix: 'Try successive rates 1, 2 and 4. Repeat the impulse test away from borders and verify fence recall across shifts.',
    challenge:
      'A 3 × 3 filter at dilation three spans a 7 × 7 region. Would you trust it alone to spot any single missing pixel inside that square?',
    answer:
      'It samples only nine of 49 positions for one output. Choose dense coverage for that guarantee. Reconsider dilation if an earlier dense layer already spreads each defect to sampled neighbors.',
  },
  'visual-depthwise': {
    why: 'A depthwise filter looks for spatial patterns within each channel. A pointwise filter then mixes channels, avoiding a separate spatial filter for every input-output pair.',
    use: 'Try this split in wide mobile vision layers where full spatial convolutions consume much of the computation.',
    avoid:
      'With just one output channel, a depthwise 3 × 3 plus pointwise mix needs ten weights per input channel. A full filter needs nine.',
    alternative:
      'A full convolution learns different spatial patterns for each input-output pair. It costs more in wide layers but can use highly optimized kernels.',
    symptom:
      'A phone model now performs far fewer multiplications after replacing its spatial filters. Frame time still rises from 16 to 21 ms.',
    test: 'Time both versions on the phone at identical input shapes.',
    distractor: 'Recount trainable weights and compare the saved file sizes.',
    reason:
      'File size measures storage. It misses the cost of moving intermediate maps and launching separate operations on the device.',
    result:
      'After warm-up, the depthwise step takes 8 ms and its mix takes 5 ms. The original full layer took 8 ms total.',
    fix: 'Keep the faster full layer there or benchmark a fused implementation. Check whole-frame latency and accuracy before accepting the swap.',
    challenge:
      'A 3 × 3 layer maps 32 channels to eight. Ignoring biases, how many weights would the split save, and what would make you reject it?',
    answer:
      'The full layer uses 2,304 weights. The split uses 288 plus 256, saving 1,760. Reject the change if measured latency or validation accuracy misses the deployment target.',
  },
  'visual-normalization': {
    why: 'Layer normalization centers and rescales the features within one token. A learned scale and offset then adjust each coordinate.',
    use: 'Normalize across the feature axis when a token should behave consistently across different batch companions and sequence lengths.',
    avoid:
      'If absolute intensity carries the label, subtracting a row’s mean can make two samples differing only in brightness look identical.',
    alternative:
      'Batch normalization uses per-feature statistics across examples during training. It can suit image batches but needs representative running statistics for evaluation.',
    symptom:
      'Padding a sentence with extra blank tokens changes the first token’s normalized values before any attention runs.',
    test: 'Inspect the axes used to compute the mean and variance.',
    distractor: 'Increase the small constant under the normalization square root.',
    reason:
      'The constant stabilizes division when variance is tiny. It cannot prevent unrelated tokens from entering a shared average.',
    result:
      'The implementation averages over both time and features. Adding eight zero rows to eight real tokens halves the mean used for the first token.',
    fix: 'Normalize only the feature dimension for each token. Verify the same token has identical normalized values across padding lengths and batch sizes.',
    challenge:
      'Two inputs contain [2, 4, 6] and [12, 14, 16]. Can a classifier seeing only their layer-normalized vectors distinguish them?',
    answer:
      'Both center to [−2, 0, 2] with equal variance, so shared scale and offset cannot separate them. Pass the original mean alongside the vector if absolute level matters.',
  },
  'visual-maps': {
    why: 'A feature map records where one filter responds. Comparing stages can reveal the first point at which a useful pattern disappears.',
    use: 'Inspect matched maps when a detector finds wide stripes but loses thin ones after reducing resolution.',
    avoid:
      'Independently scaled pictures can make a weak channel look as bright as a strong one. Brightness alone also says little about downstream use.',
    alternative:
      'Zeroing a channel and measuring the prediction change tests its influence, though unusual internal values can distort the result.',
    symptom:
      'A channel looks equally bright on images with and without a tiny logo. The viewer rescales every image independently.',
    test: 'Plot both maps on one fixed scale and inspect raw peaks.',
    distractor: 'Color each map with a palette that emphasizes its brightest cells.',
    reason:
      'A more vivid palette still expands a tiny response to fill the available range. It cannot reveal the original magnitude.',
    result:
      'The map peaks at 4.2 with the logo and 0.03 without it. The viewer had colored both peaks white.',
    fix: 'Use shared limits when comparing responses. Replace the logo on matched images and measure both activation and final score changes.',
    challenge:
      'A channel responds strongly to wheels, yet removing it barely changes vehicle scores. Does the model ignore wheels?',
    answer:
      'Other channels may carry the same evidence. Compare wheel edits with matched background edits across many vehicles. If predictions stay stable under both tests, the case for wheel dependence weakens.',
  },
  'visual-squeeze': {
    why: 'Averaging each feature map summarizes the whole image. A small network reads those summaries and scales each channel according to the scene.',
    use: 'Use squeeze and excitation when the relative usefulness of color, texture or edges changes from one image to the next.',
    avoid:
      'One multiplier per channel cannot preserve a stripe on the left while suppressing an identical stripe on the right within that channel.',
    alternative:
      'Spatial attention assigns different multipliers to locations. It retains positional control at the cost of computing another map.',
    symptom:
      'A tiny bright defect creates a strong local response but hardly changes the channel gate. Larger patches at the same brightness do.',
    test: 'Hold peak brightness fixed and vary the activated area.',
    distractor: 'Increase peak brightness and patch area at the same time.',
    reason:
      'Changing two inputs together obscures whether the gate responds to the peak or to how much area it covers.',
    result:
      'On an otherwise empty 8 × 8 map, one unit pixel gives a mean of 1/64. Sixteen such pixels give 1/4.',
    fix: 'Compare mean pooling with a mean-plus-maximum summary. Check small-defect recall and false alarms from isolated noise pixels.',
    challenge:
      'A stripe slides across a feature map while every channel total stays fixed. Predict how the gates and scaled maps will change.',
    answer:
      'The means and gates stay fixed, while the scaled stripe moves with the input. If the gate itself must react to position, retain a spatial summary or use location-specific weights.',
  },
  'visual-unet-path': {
    why: 'Pooling helps the encoder gather context but can discard exact edges. A skip connection supplies earlier, finer features directly to the decoder.',
    use: 'Use aligned skips for pixel masks when both the object’s identity and the exact outline determine success.',
    avoid:
      'High-resolution skips consume memory and may carry irrelevant texture into the decoder. They add little value when only an image label is needed.',
    alternative:
      'A decoder using only compressed features stores fewer maps, but it must infer any fine detail lost during downsampling.',
    symptom:
      'After adding random crops, predicted outlines consistently sit one pixel to the right of the target even on high-contrast training images.',
    test: 'Pass a marked grid and matching mask through the crop pipeline.',
    distractor: 'Widen the decoder so it can represent sharper outlines.',
    reason:
      'A wider decoder may sharpen a misplaced boundary. It cannot establish whether image and target coordinates agree before training.',
    result: 'A marker originally at column 12 lands at column 7 in the image and column 6 in its mask.',
    fix: 'Apply the same crop coordinates to image and mask. Verify exact alignment on grids, then retrain and measure boundary overlap.',
    challenge:
      'Removing the finest skip saves 30% of memory and barely changes overall Dice. Would you keep the smaller model for tracing hairline cracks?',
    answer:
      'Check recall on the thinnest cracks and measure boundary error separately. Keep the smaller model only if these meet target, since thick regions can dominate the overall score.',
  },
  'visual-attention-maps': {
    why: 'CBAM first scales entire feature channels. It then uses their pooled responses to assign one additional multiplier at each spatial location.',
    use: 'Try both gates when clutter varies across images and across locations within the same image, such as glare near one corner.',
    avoid:
      'A bright spatial gate is a multiplier shared across channels. Treating it as a calibrated object probability can produce false detections.',
    alternative:
      'A channel-only gate needs less spatial work. It may suffice if the same texture is distracting everywhere in an image.',
    symptom:
      'A conveyor model misses parts beside shiny bolts. The spatial map is bright on the part, but the edge channel looks faint after gating.',
    test: 'Trace the same edge value before and after each gate.',
    distractor: 'Lower the final mask threshold until the missing part appears.',
    reason:
      'Lowering the cutoff may recover some pixels, but it cannot identify which gate weakened the edge signal.',
    result:
      'An edge value of 8 becomes 0.4 after a channel gate of 0.05. The spatial gate of 0.9 leaves 0.36.',
    fix: 'Compare matched models with and without channel gating. Check part recall near bolts and false positives on bolts alone.',
    challenge:
      'At one pixel you need to keep a shape feature while suppressing a reflection feature. Can the spatial gate alone do that?',
    answer:
      'Both features receive the same spatial multiplier, preserving their ratio when it is nonzero. Test channel gating if the preference holds everywhere. If it reverses elsewhere, try separate spatial weights per channel.',
  },
}
