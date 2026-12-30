export default {
  'neural-networks': {
    lead: 'An apple and a traffic light can be exactly the same red. How does a network turn a handful of measurements into a useful guess?',
    heading: 'How much should red count?',
    story:
      'Imagine sorting apples from oranges on a conveyor belt. A camera gives each fruit a redness score between zero and one. For this fruit it reads 0.8. One small calculation inside the model, called a neuron, doubles that reading. The multiplier is a weight. A larger weight would give redness more influence.',
    reasoning:
      'Now subtract 0.5 and keep only positive results. That offset, called a bias, sets the threshold for passing a signal along. Other neurons can respond to texture or shape. A later layer gets to combine those responses, so the effect of redness can depend on what else the camera saw.',
    takeaway:
      'Trace one prediction by separating the measurements that change with each example from the weights and biases learned during training.',
  },
  activations: {
    lead: 'Put two straight ramps end to end and you can make a bend. Stacking two ordinary weighted sums cannot do that. A tiny switch makes the difference.',
    heading: 'A bend at zero',
    story:
      'Suppose a fruit sorter should start counting evidence for redness only after a threshold. Subtract the threshold first. A pale fruit might score −3 and a slightly redder one −1. Both fall short. The rectified linear unit, or ReLU, turns both scores into zero and passes every positive score through unchanged.',
    reasoning:
      'This bend changes how learning works. On the positive side, a tiny increase in the input gives the same increase in the output. On the negative side, nothing changes. Training follows those sensitivities backward, so a neuron that stays below zero for every example gets no learning signal through this path.',
    takeaway:
      'When a ReLU layer seems stuck, measure how often each neuron produces a positive value across a representative batch.',
  },
  backpropagation: {
    lead: 'A prediction overshoots by two. Should a weight fall by two, by a tenth, or by something else? The answer depends on how strongly that weight influenced the prediction.',
    heading: 'Follow the mistake to its source',
    story:
      'A model multiplies an input of 2 by a weight of 3. It predicts 6 when the target is 4. Imagine nudging the weight up by 0.01. The prediction would rise by 0.02 because the input doubles every change. That tells us how sensitive the prediction is to the weight.',
    reasoning:
      'We measure the cost of a miss as half the squared error. At this prediction, the cost rises about two units per small unit of prediction change. Multiply that slope by the input of 2 and the slope with respect to the weight is 4. Backpropagation repeats this chain of local calculations through the network.',
    takeaway:
      'Check a gradient by nudging just one weight and comparing the actual loss change with the gradient times the nudge.',
  },
  optimizers: {
    lead: 'Two batches of training examples tell a weight to move down. The next batch says up. How quickly should an optimizer change its mind?',
    heading: 'One batch gets one vote',
    story:
      'A gradient tells us which way the loss rises on the current examples. If a batch happens to contain unusually difficult cases, its advice may differ from the next batch’s. Momentum keeps a running average of those slopes so the optimizer can give a consistent direction more influence.',
    reasoning:
      'Start at zero and keep 90% of the previous average each time. Two slopes of +4 bring the average to 0.76. A slope of −1 only pulls it back to 0.584. Subtracting a multiple of this average still lowers the weight. The same persistence can carry us past a good solution when the slope really does reverse.',
    takeaway:
      'Compare optimizers on the same batch sequence so a lucky run of easy examples cannot masquerade as a better update rule.',
  },
  convolution: {
    lead: 'A window frame stays recognizable when it moves from one side of a photograph to the other. One small filter can find its edge in either place.',
    heading: 'Look for a change in brightness',
    story:
      'Picture a patch of nine pixels. The left two columns are dark and the right column is bright. In each row, subtract the brightness on the left from the brightness on the right. The three differences all point the same way. Adding them gives a strong response along the vertical edge.',
    reasoning:
      'Now brighten every pixel by the same amount, without clipping. Both sides gain equally, so their difference survives. Slide those same nine weights across the picture and record each response at its location. This new grid is a feature map. Sharing the filter lets one learned pattern work at many positions.',
    takeaway:
      'Test an edge detector on a flat patch, a brightness shift and a reversed edge to find out what its response actually measures.',
  },
  'word-vectors': {
    lead: 'A reader searches for “ocean” and hopes to find a book titled “Life Beneath the Waves.” How can a search engine connect them without a shared word?',
    heading: 'Give each book an address',
    story:
      'An encoder turns a phrase into a list of numbers, called an embedding. Another encoder does the same for a book. Training on search phrases paired with useful books gives those numbers a job. When a book fits the request, the two lists should produce a high score together.',
    reasoning:
      'Take a query with coordinates [1, 0]. Multiply corresponding coordinates and add the products. This dot product reads only the first coordinate of each book here. A book at [2, 1] scores 2. Against a rival scoring 1, a rule called softmax gives it about 73% of the probability across these two choices.',
    takeaway:
      'Evaluate search with relevant books that use different wording and irrelevant books that repeat the exact query.',
  },
  recurrent: {
    lead: 'Two shops have identical sales this hour. One had a rush an hour ago. A recurrent network can carry a trace of that difference into its forecast.',
    heading: 'What remains after a rush?',
    story:
      'Give the model a small memory called a hidden state. At each hour it combines the new reading with its previous state, then applies a function called tanh that keeps the result between −1 and 1. A single spike of 1 in an empty memory leaves a state of about 0.76.',
    reasoning:
      'Suppose every later reading is zero. The model multiplies its memory by 0.8 and applies tanh again each hour. By hour four, only about 0.32 remains. During training, the influence of a distant event must also pass through each of those steps. Repeated shrinking can make that influence hard to learn.',
    takeaway:
      'Inject one isolated event and measure how long its effect survives compared with the delay your task requires.',
  },
  lstm: {
    lead: 'A store announces a holiday closure weeks in advance. A forecast needs to remember the date even on days when that detail barely changes sales.',
    heading: 'Keeping a fact and using it are separate decisions',
    story:
      'A long short-term memory network, usually called an LSTM, gives memory a dedicated path through time. It learns a few controls called gates. Each gate produces a fraction between zero and one. One decides how much old information survives, another how much new information enters, and a third how much becomes visible.',
    reasoning:
      'Take a stored value of 0.8. Keeping 85% leaves 0.68. Writing a quarter of a new candidate worth 0.4 brings the memory to 0.78. The output gate can reveal only part of that value while leaving the full 0.78 available for the next step. This separation helps useful information survive quiet stretches.',
    takeaway:
      'Track the stored memory alongside the exposed output before concluding that a quiet LSTM has forgotten an event.',
  },
  'audio-convolution': {
    lead: 'The first instant of a drum hit can tell you more than the loudest instant. A short filter can pick out that change as it travels through a waveform.',
    heading: 'Why the peak can give a small response',
    story:
      'A digital recording is a sequence of measurements called samples. Take three at a time. Subtract the first sample from the last and ignore the middle one. If the sound rises from 0.1 to 0.6 across that window, the response is +0.5. Sliding forward by one sample changes what the filter can see.',
    reasoning:
      'When the peak reaches the middle, its weight is zero. Only the samples on either side count, and those may be nearly equal. A moment later the peak is on the left and the response turns negative. The sign tells us which way the waveform changes, while the magnitude tells us how much.',
    takeaway:
      'Convert a filter’s width from samples to milliseconds before deciding whether it can capture the sound pattern you care about.',
  },
  autoencoders: {
    lead: 'Two sensors usually agree. If you had room to save only one number per second, which part of their readings would you sacrifice?',
    heading: 'The cost of keeping the average',
    story:
      'An autoencoder learns to reproduce its input after passing it through a restricted representation. The encoder compresses the readings into a code. The decoder tries to rebuild them. In a tiny example, the encoder stores the average of 4 and 6, and the decoder copies that 5 into both outputs.',
    reasoning:
      'Both reconstructed readings miss by one. That disagreement can help us spot a faulty sensor if ordinary pairs track each other closely. But a pair of readings at 100 and 100 passes through perfectly. This model can detect a broken relationship while completely missing an extreme change shared by both sensors.',
    takeaway:
      'Test a reconstruction alarm with several kinds of faults, including one that preserves the relationship the model learned.',
  },
  variational: {
    lead: 'Record the same note twice and the waveforms will differ a little. A variational autoencoder gives one recording a whole neighborhood of possible codes.',
    heading: 'How to learn through a random draw',
    story:
      'Instead of picking a single code, the encoder predicts the center and spread of a bell curve. For one sound, the center is 1 and the spread is 0.5. The decoder practices rebuilding the sound from different points around that center. Nearby codes get a chance to produce similar recordings.',
    reasoning:
      'Draw a random number from a standard bell curve first. Multiply it by the spread and add the center. A draw of +1 gives a code of 1.5. Hold the draw fixed for this calculation and the effect of moving the center is clear. Gradients can now travel through the sample to train the encoder.',
    takeaway:
      'To separate variation from a change in the encoder, compare several draws while keeping the same input and encoder parameters.',
  },
  diffusion: {
    lead: 'Finding a clean recording for every noisy sound is hard. A diffusion model gets a training target for free by adding the noise itself.',
    heading: 'A model can practice undoing damage',
    story:
      'Start with a point on a clean sound wave at 0.8. Shrink the signal to 80% of its height and add 60% of a random noise value of 0.5. The resulting point is 0.94. We know precisely which noise we added, so we can score a network’s estimate of it.',
    reasoning:
      'The network sees the corrupted wave and the noise level. If it estimates 0.3, too little noise comes off and the reconstructed point ends up too high. During generation, a sampler starts with random noise and uses a sequence of estimates at different noise levels to build a new signal.',
    takeaway:
      'Inspect denoising at several noise levels because the same prediction error matters more when little of the original signal remains.',
  },
  'graph-networks': {
    lead: 'Two stations may be close on a map yet an hour apart by train. For predicting crowds, a direct route can matter more than distance.',
    heading: 'Let the routes decide who contributes',
    story:
      'Represent each station as a point, called a node, and each direct route as a link, called an edge. Together they form a graph. Station A currently has a load of 2. Its neighbors B and C report 6 and 4. A graph network can use those nearby readings to update its picture of A.',
    reasoning:
      'Average the two incoming readings to get 5. Giving equal weight to that average and A’s own reading gives 3.5. Swapping the order of B and C changes nothing, which is useful because the route list has no natural order. A second round can bring in news from stations two stops away.',
    takeaway:
      'If the number of routes matters, keep a neighbor count alongside the average so two quiet routes and twenty quiet routes remain distinguishable.',
  },
  contrastive: {
    lead: 'Two speakers say “go” in different voices. How can a model recognize their shared command and distinguish it from “stop”?',
    heading: 'Why give the model a rival?',
    story:
      'Imagine giving every recording the same arrow. The two voices saying “go” now match perfectly. So does “stop”. Asking the model to choose between B and C exposes this shortcut. If all arrows are identical, the correct recording gets only half the vote.',
    reasoning:
      'Return to the recordings. With temperature 0.5, B scores 0.8 ÷ 0.5 = 1.6 and C scores 0.2 ÷ 0.5 = 0.4. Softmax turns these scores into weights of about 4.95 and 1.49. B’s share is 4.95 ÷ (4.95 + 1.49), about 77%.',
    takeaway:
      'Try a harder test. Have a new speaker say “go” and the original speaker say “stop”. If the model follows the familiar voice, it has learned a shortcut.',
  },
  'policy-gradient': {
    lead: 'A robot turns left and earns three points. Whether it should turn left more often depends on what usually happens from that same starting position.',
    heading: 'Three points compared with what?',
    story:
      'The robot’s policy assigns probabilities to possible actions. Start with an even chance of left or right. The robot samples left and earns 3 points over the rest of its run. From this position it expected 1 point. The difference, called the advantage, is +2. Left did better than expected this time.',
    reasoning:
      'A policy gradient uses that advantage to change how likely the sampled action is. A positive advantage pushes its probability up. If the robot had expected 5 points, the same reward of 3 would push it down. A lucky bounce can affect a single run, so training averages evidence from many attempts.',
    takeaway:
      'Judge an action against an expectation for the state where it was taken, and check the updated policy across fresh runs.',
  },
  attention: {
    lead: '“We saw a fire and felt…” To predict the next word, the model has to bring an earlier clue back into the sentence.',
    heading: 'A question, a match and a message',
    story:
      'At the word “felt,” the model builds a list of numbers called a query. Earlier words provide keys that the query can match against. Each word also carries a value, the information it can contribute. A good match gives that word a larger say in the result.',
    reasoning:
      'Imagine two possible sources. “Fire” scores 2 and a neutral word scores 0. Softmax converts those scores into shares of about 88% and 12%. Attention uses the shares to mix the values. If the two values are +1 and −1, the mixture is about +0.76. Both sources still contribute.',
    takeaway:
      'To understand an attention result, inspect what each source contributed as well as how much weight it received.',
  },
  'attention-in-context': {
    lead: '“The ice hit the cup. It melted.” The closest noun to “it” is the cup. Why do most readers reach past it to the ice?',
    heading: 'One verb changes the evidence',
    story:
      'Replace “melted” with “shattered” and read the sentence again. The nouns stayed in the same positions, yet the likely interpretation changed. A model that has seen the full sentence can use evidence from the verb when building the representation it uses to resolve the pronoun.',
    reasoning:
      'In one simplified attention calculation, the melting clue gives ice a score of 3 and cup a score of 1. Ice gets roughly 88% of the mixture. Timing matters here. A model reading strictly left to right has no access to “melted” at the instant it reads “it.” It can use that clue once the verb arrives.',
    takeaway:
      'Before interpreting an attention pattern, check which words were actually available to the model at the position you are studying.',
  },
  transformers: {
    lead: 'A language model can read a whole prompt in parallel, yet it generates the answer one piece at a time. Both behaviors come from the same prediction task.',
    heading: 'Learning from six positions at once',
    story:
      'Take the six words “We saw a fire and felt” as six tokens, the pieces this example processes. During training the whole sequence is available. A mask hides future words from each position. This lets the model practice many next-token predictions in parallel without seeing the answers ahead.',
    reasoning:
      'Inside a transformer layer, several attention calculations gather clues in parallel. Their combined update gets added to the existing representation, preserving a path for earlier information. Another small network refines each position. At generation time the last position supplies scores for words such as “warm” and “cold.” The chosen word becomes part of the next prompt.',
    takeaway:
      'Test for future information leaking through the mask by changing the suffix and checking that earlier prediction scores stay the same.',
  },
  retrieval: {
    lead: 'A customer wants to return a sale item. A search engine finds the store’s return policy immediately, yet the assistant can still give the wrong answer.',
    heading: 'The missing sentence is an exception',
    story:
      'The first passage lists eligible categories. A second result advertises a sale. Only the third passage explains which discounted goods are excluded. A system that retrieves text before writing an answer can use current store rules, but the writer can only ground its answer in the evidence it receives.',
    reasoning:
      'With one result, every retrieved passage is relevant. That gives perfect precision. Yet the search has found only one of the two passages we need, so recall is half. Reading three results brings back the exception along with an irrelevant ad. A useful search balances coverage against the space and attention that distractions consume.',
    takeaway:
      'When an answer goes wrong, first check whether the necessary evidence reached the writer, then check whether each claim follows from that evidence.',
  },
}
