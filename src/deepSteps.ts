// Companion notes for the four animated scenes, including extensions beyond the small scalar examples.
export const notes: Record<string, string[]> = {
  'word-vectors': [
    'An embedding table with V entries and d columns stores V × d learned numbers. A token ID selects a row. Averaging a query’s rows is a simple baseline that ignores word order.',
    'In a two-tower retriever, the book encoder can run offline. Store one vector per book, encode the query once and use a matrix-vector product to score the whole catalog.',
    'For a batch of B matched pairs, Q times D transposed builds a B × B score matrix. The diagonal contains the matches. Other books in that batch supply cheap negatives, though some may also be relevant.',
    'Differentiate the log of the softmax. The relevant score receives p − 1 and each competitor receives its own probability. Their gradients sum to zero, consistent with adding a constant to all logits.',
  ],
  recurrent: [
    'In a vector cell, Wₓ maps d input features to H hidden units. Wₕ maps the H previous units back to H. There are Hd + H² + H parameters with one shared bias vector, independent of sequence length.',
    'Predict demand with a separate readout from the state. To forecast hour three, the last permitted input is hour two. A backward-looking network can use future context only in an offline task.',
    'At each step, the local derivative along the recurrent path is w(1 − h²). For four steps the sensitivity of the last state to the first includes three such factors. Saturated states make those factors small.',
    'Truncated backpropagation passes the numerical state across windows but cuts the gradient at their boundary. It saves memory while limiting how far an error can directly teach earlier steps.',
  ],
  lstm: [
    'The LSTM carries both a hidden vector and a cell vector. For input width d and hidden width H, concatenate the input and previous hidden state into d + H features per example.',
    'One affine layer can emit 4H numbers. Split them into forget, input, output and candidate blocks. Apply sigmoid to the three gates and tanh to the candidate.',
    'On the direct carry path the partial derivative through the previous cell is the forget gate when gate values are fixed. Across time this contribution multiplies. Other paths also exist through the hidden state.',
    'The hidden state goes to the readout and the next recurrent step. Mask padding when comparing sequences. Using a padded final state can accidentally teach the model about sequence length.',
  ],
  'audio-convolution': [
    'At 16 kHz, 320 samples span 20 milliseconds. A three-tap filter is tiny by comparison. Deeper layers can combine such local patterns into phonemes and longer events.',
    'For C input channels and F output filters of width K, the kernel tensor has F × C × K weights. A filter shares its coefficients across the entire recording.',
    'With dilation d, stride s and symmetric padding p, the valid output length is floor((L + 2p − d(K − 1) − 1) / s) + 1. A streaming detector needs left-only padding or a defined lookahead.',
    'Max pooling keeps a strong response while losing exact timing. For onset detection, keep a framewise output and evaluate time error. For clip classification, global pooling can be appropriate.',
  ],
  autoencoders: [
    'Fit the centering and scaling parameters only on training machines. Otherwise the evaluation data influence the representation. Different units can make raw squared error dominated by one sensor.',
    'Here the encoder matrix is [0.5, 0.5]. A nonlinear encoder can bend the set of reconstructable inputs. A small latent dimension alone does not guarantee useful features.',
    'The decoder matrix is [1, 1] transposed. Together the two matrices implement projection onto the diagonal. Applying this reconstruction a second time leaves the result unchanged.',
    'The two residuals have equal magnitude and opposite sign. Averaging their squares gives a quarter of the squared sensor difference. Doubling disagreement quadruples this loss.',
  ],
  variational: [
    'A diagonal Gaussian encoder often outputs a mean and log variance per coordinate. Convert log variance ℓ to standard deviation with exp(ℓ / 2). This keeps the scale positive.',
    'During training, noise comes from a fixed distribution independent of encoder weights. During unconditional generation, draw a latent vector from the prior and skip the encoder entirely.',
    'For z = μ + exp(ℓ / 2) ε, the derivatives with respect to μ and ℓ are 1 and 0.5σε. This lets the reconstruction gradient reach both encoder outputs.',
    'For a unit normal prior the KL contribution per coordinate is 0.5(μ² + σ² − 1 − ln σ²). Sum across latent dimensions. It vanishes at μ = 0 and σ = 1.',
  ],
  diffusion: [
    'Choose a sequence of small noise variances β. The cumulative product of (1 − β) gives the remaining signal power ᾱ. Taking square roots converts power fractions to amplitude factors.',
    'The closed-form noisy sample lets training choose a random timestep directly. The same clean example can generate many inputs through new noise draws and timesteps.',
    'A scalar prediction error δ shifts the clean estimate by −√((1 − ᾱ) / ᾱ) δ. At ᾱ = 0.64 the factor is −0.75. At ᾱ = 0.01 the magnitude is almost ten.',
    'A sampler combines the estimated clean signal and noise according to its schedule to reach the next timestep. Repeating this operation differs from making one large jump from pure noise.',
  ],
  'graph-networks': [
    'Represent N stations by an N × d feature matrix and store an edge list of route connections. Direction matters if congestion travels downstream. Decide whether incoming and outgoing messages should share weights.',
    'For mean aggregation, a sparse adjacency matrix A and degree matrix D give D⁻¹AH. Each nonempty row averages its neighbors. For an isolated station use a defined fallback such as a zero message.',
    'To update many coordinates, concatenate the node vector with the mean and multiply by a shared weight matrix. The example uses one coordinate and equal weights on both contributions.',
    'Repeated averaging smooths differences. Compare a node-only baseline, one layer and several layers on a time split. Watch for station representations collapsing toward the same vector.',
  ],
  contrastive: [
    'Decide which variation should disappear. For word recognition, different microphones may be valid positives. For microphone identification the same training choice would erase the target information.',
    'Normalize the encoder output before taking dot products so magnitude cannot win the comparison. Exclude the anchor itself from the candidate set to avoid an easy match.',
    'For a positive and one negative, probability depends only on the score difference divided by temperature. The positive similarity derivative of the loss is (p − 1) / τ.',
    'At very low temperature a misranked negative can cause a large gradient. Use a stable log-sum-exp calculation. Evaluate a frozen encoder on held-out speakers to test what the representation retained.',
  ],
  'policy-gradient': [
    'A policy maps a state to action probabilities. Training samples actions from the current policy. Always choosing the most likely action changes the sampling distribution and reduces exploration.',
    'For two rewards 1 and 2 at discount 0.9, the first return is 1 + 0.9 × 2 = 2.8. A value network can learn the expected return for that state and provide a baseline.',
    'For a sampled left move, differentiating ln σ(z) gives 1 − σ(z). In a network this scalar multiplies the gradient of the logit with respect to every upstream parameter.',
    'In a full actor–critic update the critic fits returns while the actor uses a detached advantage. Track entropy and return across multiple seeds. A higher probability of one action need not improve the whole policy.',
  ],
}
