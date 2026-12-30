import { concepts } from './concepts.ts'
import { buildTerms } from './buildTerms.ts'
export const terms = {
  'Vanishing gradient': [
    'A learning signal that shrinks as it travels backward.',
    'Local slopes multiply along a path. Repeated small factors can make early layers nearly insensitive to the final loss. Inspect the gradient at each layer before changing the learning rate.',
    'Starting at 1 and halving eight times leaves 1/256.',
  ],
  'Exploding gradient': [
    'A learning signal that grows excessively during the backward pass.',
    'Repeated amplification can make one step dominate training. Measure the raw gradient norm, check your starting weights and inspect examples that cause spikes.',
    'A multiplier of 2 repeated eight times takes a gradient from 1 to 256.',
  ],
  'Gradient clipping': [
    'A limit on the size of a gradient before the optimizer uses it.',
    'Global norm clipping rescales the whole vector when its length exceeds a threshold. It preserves direction and cannot restore a signal that faded.',
    'Clipping (3, 4) to length 1 gives (0.6, 0.8).',
  ],
  Saturation: [
    'The flat region where changing an input barely changes the output.',
    'Near either extreme of tanh or sigmoid the slope becomes tiny, so very little gradient crosses that operation.',
    'A sigmoid output of 0.99 has a local slope of 0.0099.',
  ],
  'Recurrent state': [
    'A vector carried between sequence steps.',
    'A recurrent cell uses the current input and previous state to compute a new state with shared weights. The state is a compressed record of earlier inputs.',
    'A demand spike can affect forecasts several hours later.',
  ],
  LSTM: [
    'Long short-term memory, a recurrent cell with gated storage.',
    'Input and forget gates control updates to the cell state. An output gate controls the exposed hidden state. Gates are computed separately for each coordinate.',
    'A forget gate of 0.8 preserves 80% of a coordinate before new information is written.',
  ],
  'Temporal convolution': [
    'A shared filter operating along time.',
    'The same weights read successive windows of a sequence. For a causal forecast, every window must end at or before the prediction time.',
    'The kernel [−1, 0, 1] responds to increasing amplitude.',
  ],
  Autoencoder: [
    'An encoder and decoder trained to reconstruct an input.',
    'A bottleneck, noise or other constraint encourages the model to keep useful structure. A decoder with too much capacity may copy anomalies.',
    'Project two correlated readings to one number and reconstruct both.',
  ],
  'Variational autoencoder': [
    'A generative model with a learned approximate posterior over latent variables.',
    'An encoder predicts distribution parameters. Training balances reconstruction likelihood with a divergence from a prior. To generate, sample the prior and apply the decoder.',
    'A normal posterior with mean 1 and scale 0.5 generates the code 1 + 0.5ε.',
  ],
  'Diffusion model': [
    'A model that learns to reverse a gradual corruption process.',
    'A forward schedule mixes data and noise. A time-conditioned network estimates a denoising direction used to generate samples over multiple steps.',
    'A denoiser learns to predict noise added to a speech feature at a sampled time.',
  ],
  'Message passing': [
    'Updating a graph node with information from its neighbors.',
    'Compute edge messages, aggregate without depending on neighbor ordering and combine the result with the current node state.',
    'A station reads the mean congestion of its neighbors before updating its forecast.',
  ],
  'Contrastive learning': [
    'Learning representations by comparing related and unrelated examples.',
    'A contrastive objective rewards higher similarity for a positive pair relative to competing negatives. The choice of positives defines which differences may be ignored.',
    'Two microphone recordings of a word can form a positive pair.',
  ],
  'Policy gradient': [
    'A gradient of expected return with respect to policy parameters.',
    'A sampled estimate weights the gradient of an action’s log probability by a return or advantage. A suitable action-independent baseline can reduce variance.',
    'A robot increases the probability of an action that performed better than expected.',
  ],
  ...buildTerms,
  ...concepts,
  Gradient: [
    'The direction of fastest local increase.',
    'Each component is a partial derivative. For small steps on a smooth loss, moving opposite the gradient reduces the loss unless the gradient is zero.',
    'For L = x² + 5y², the gradient at (2, 1) is (4, 10).',
  ],
  'Local minimum': [
    'A point whose nearby alternatives have no lower loss.',
    'The lowest point in one valley need not be the lowest point across the entire landscape. A zero gradient alone can also occur at a maximum or saddle.',
    'Two training runs from different initial values may settle in different valleys.',
  ],
  Convergence: [
    'A sequence approaches a limiting value.',
    'A small change in loss is one possible stopping signal. Check gradient size and held-out performance too. Tiny updates can also result from a tiny rate.',
    'Multiplying a weight by −0.5 each step alternates signs while approaching zero.',
  ],
  SGD: [
    'Stochastic gradient descent estimates the gradient from sampled data.',
    'A single observation or a mini-batch provides a noisy estimate of the full gradient. Each update subtracts the estimate times a learning rate.',
    'A gradient estimate of −3 with rate 0.1 moves the parameter up by 0.3.',
  ],
  'Mini-batch': [
    'A subset of examples used for one gradient estimate.',
    'Averaging independent samples reduces the variance of the estimate. A larger batch also costs more per step.',
    'For a batch of four independent samples, the standard deviation of their average halves relative to one sample.',
  ],
  Momentum: [
    'An update rule that remembers past gradients.',
    'In this lab the buffer is v ← 0.9v + g. The next position is w − ηv. Consistent gradients accumulate while alternating signs partly cancel.',
    'If v = 2 and g = 1, the next buffer is 2.8.',
  ],
  Nesterov: [
    'Momentum with a look-ahead gradient.',
    'Evaluate the slope where momentum alone would carry the parameter. That information can help correct excessive motion before the update.',
    'With w = 2, v = 1 and η = 0.1, the lab reads the gradient at 1.91.',
  ],
  RMSProp: [
    'An optimizer with a separate scale per coordinate.',
    'Track a moving average of squared gradients and divide each gradient by its running root mean square plus a small stabilizer.',
    'At the same learning rate, a coordinate with large recent gradients gets a smaller multiplier.',
  ],
  Adam: [
    'An optimizer that tracks both mean gradient and mean squared gradient.',
    'It corrects the moving moments for their zero initialization and divides the first estimate by the square root of the second plus a small constant.',
    'The first update of a coordinate with nonzero gradient is approximately one learning rate opposite its sign.',
  ],
  'Bias correction': [
    'A correction for initializing a moving average at zero.',
    'At step t divide the accumulated average by 1 − βᵗ. This removes the initial attenuation when the underlying mean is stationary.',
    'With β = 0.9, a first observation of 3 contributes 0.3. Dividing by 0.1 recovers 3.',
  ],
  'Leaky ReLU': [
    'A rectifier that retains a small slope for negative inputs.',
    'For x below zero return αx. Otherwise return x. This leaves a gradient path on the negative side.',
    'With α = 0.1, an input of −2 gives −0.2.',
  ],
  Tanh: [
    'A smooth activation centered around zero.',
    'Its output lies between −1 and 1. Its derivative is 1 − tanh²(x), which is largest at zero and fades in the tails.',
    'At zero the value is zero and the slope is one.',
  ],
  GELU: [
    'A smooth gate based on a Gaussian distribution.',
    'The exact function is xΦ(x), where Φ is the standard normal cumulative distribution. This lab uses a common tanh approximation.',
    'At x = 1 the output is about 0.841. Small negative signals can pass through.',
  ],
  'Dead neuron': [
    'A ReLU unit that stays inactive across its inputs.',
    'If every score remains negative, the zero derivative blocks incoming weight gradients through that unit. One negative sample alone does not establish that a unit is dead.',
    'A large negative bias can keep a unit off for an entire dataset.',
  ],
  'Decision stump': [
    'A decision tree with one split.',
    'For regression it returns a constant prediction on each side of a threshold. Squared error is minimized by the average target on that side.',
    'Split café hours into before and after lunch, then predict a separate correction for each group.',
  ],
  'Gradient boosting': [
    'A sequence of models that add small corrections.',
    'Each weak learner approximates the negative loss gradient with respect to the current predictions. For half squared error, the correction targets are the residuals.',
    'If a stump predicts +8 and the rate is 0.25, increase the current estimate by 2.',
  ],
  'Random forest': [
    'An ensemble of randomized decision trees.',
    'Trees often use bootstrap samples and random subsets of features at each split. For regression their outputs are averaged to reduce variance.',
    'Three trees predicting 35, 41 and 44 give an average forecast of 40.',
  ],
  'Early stopping': [
    'Ending training before the last possible update.',
    'Monitor validation loss and keep the best checkpoint. Patience allows several unhelpful rounds before stopping.',
    'If adding another tree keeps improving training error but makes validation worse, consider the earlier ensemble.',
  ],
  Regularization: [
    'A way to discourage overly flexible solutions.',
    'A penalty trades training fit for a preference such as small weights. Choose its strength on validation data. A large penalty can also cause underfitting.',
    'With an L1 penalty, weak signals may receive exactly zero weight.',
  ],
  'L1 · Lasso': [
    'A penalty proportional to the sum of absolute coefficients.',
    'In the orthogonal example each absolute coefficient is reduced by λ and floored at zero. With correlated columns, coefficients must be fitted jointly.',
    'An unpenalized coefficient of −0.22 becomes zero at λ = 0.3.',
  ],
  'L2 · Ridge': [
    'A penalty proportional to the sum of squared coefficients.',
    'It discourages large magnitudes smoothly. Standardizing features first makes coefficient penalties more comparable.',
    'In the lab at λ = 1, a coefficient of 1.8 shrinks to 0.9.',
  ],
  Hyperparameter: [
    'A setting chosen outside the model’s parameter update.',
    'Examples include depth limits, learning rate and regularization strength. Evaluate choices on validation data.',
    'Tree depth is set before fitting. The selected split is learned during fitting.',
  ],
  'Grid search': [
    'Testing every combination of a fixed list of settings.',
    'A systematic grid is easy to reproduce. Trial count grows as the product of the numbers of choices along each axis.',
    'Five rates times five depths cost 25 fits.',
  ],
  'Random search': [
    'Drawing trial configurations from chosen distributions.',
    'A continuous setting can take a fresh value on almost every draw. Results depend on ranges, distributions and the seed.',
    'Nine draws can explore nine learning rates but may still miss a narrow optimum.',
  ],
  Query: [
    'The vector describing what a token is looking for.',
    'A learned projection usually builds it from the current hidden representation. Compare it with keys to decide how much of each value to use.',
    'A query aligned with the object coordinate gives a larger score to the box.',
  ],
  Key: [
    'The vector used to match a token to a query.',
    'The scaled dot product between a query and key yields an attention score before masking and softmax.',
    'A key of [2, 0] and query [1, 0] have a dot product of 2.',
  ],
  Value: [
    'The information a token contributes to an attention head.',
    'After scores are normalized, multiply the value vectors by their respective weights and sum. The combined vector becomes the head output.',
    'A value [2, 4] with weight 0.25 contributes [0.5, 1].',
  ],
  'Linear regression': [
    'Predict a number using a weighted sum of features plus an intercept.',
    'With one feature the prediction is a straight line, ŷ = mx + b. The slope m tells you how much the prediction changes per unit of x. Least squares chooses parameters that minimize squared errors on the training data.',
    'At $20 per square meter and a $400 intercept, a 60 m² apartment has a predicted rent of $1,600.',
  ],
  Residual: [
    'The observed value minus the model prediction.',
    'A positive residual means the model predicted too little. The distance from a dot to a fitted line is measured vertically in the same units as the target.',
    'If the observed rent is $1,830 and the prediction is $1,280, the residual is +$550.',
  ],
  'Mean squared error': [
    'The average of the squared prediction errors, often called MSE.',
    'Squaring makes all contributions nonnegative and makes large misses more costly. Taking the square root gives RMSE in the original units.',
    'Errors of +3 and −5 give (9 + 25) ÷ 2 = 17 square units.',
  ],
  'Learning rate': [
    'The multiplier that sets the size of a gradient update.',
    'A tiny rate may require many updates. A large one can jump past a minimum or even make the loss grow. The useful range depends on how the features are scaled.',
    'With a gradient of −10 and a rate of 0.2, subtracting the scaled gradient adds 2 to the parameter.',
  ],
  Epoch: [
    'One full pass through a training dataset.',
    'An epoch can involve many updates if the data is split into mini-batches. Full-batch gradient descent uses all examples in one update.',
    'With 100 samples and batches of 10, one epoch contains 10 updates.',
  ],
  Target: [
    'The answer a supervised model is asked to predict.',
    'Training compares the model output to the observed target. A numeric target suggests regression and a category suggests classification.',
    'In a rental listing, size is an input and monthly rent is the target.',
  ],
  Threshold: [
    'A cutoff that converts a score into a decision.',
    'A binary classifier can label scores at or above a chosen cutoff as positive. Changing the cutoff changes the decisions without refitting the model.',
    'A score of 0.65 passes a 0.50 threshold but misses a 0.70 threshold.',
  ],
  Precision: [
    'The fraction of positive predictions that are correct.',
    'Divide true positives by all predicted positives. High precision helps when acting on a false alarm is expensive. With no positive predictions the ratio is undefined.',
    'If 8 of the 10 predicted apples are apples, precision is 80%.',
  ],
  Recall: [
    'The fraction of actual positives that were found.',
    'Divide true positives by the sum of true positives and false negatives. A lower threshold can increase recall while introducing more false alarms.',
    'Finding 6 of 8 apples gives 75% recall.',
  ],
  'Validation set': [
    'Held-out examples for comparing model choices.',
    'Fit parameters using training observations only. Use validation error to select options like polynomial degree. Keep a separate test set for the final evaluation.',
    'A café fits hourly orders and checks its predictions against separate half-hour samples.',
  ],
  Underfitting: [
    'Failing to capture a useful pattern even in training data.',
    'A model may be too limited or trained too briefly. Check whether both training and validation errors are large compared with a more suitable baseline.',
    'A straight line cannot rise to a lunch peak and then fall.',
  ],
  Convolution: [
    'A local operation repeated across a grid with shared weights.',
    'Most CNN implementations slide a filter without flipping it, technically cross-correlation. Padding controls the border and stride controls the spacing between evaluations.',
    'A 3 × 3 filter slides over 25 valid locations in a 7 × 7 image at stride one.',
  ],
  Kernel: [
    'A small array of shared filter weights.',
    'Multiply each weight by the pixel at the matching location and sum the products. A filter can respond strongly to a particular pattern.',
    'A vertical edge detector subtracts the left column from the right column.',
  ],
  ReLU: [
    'An activation that returns the larger of zero and its input.',
    'The rectified linear unit keeps positive scores and blocks negative ones. It adds nonlinearity between linear transformations.',
    'Scores [−2, 0, 3] become [0, 0, 3].',
  ],
  Pooling: [
    'A local summary of a feature map.',
    'Max pooling retains the strongest activation within each window. A stride greater than one reduces spatial resolution and loses some position information.',
    'The maximum of [1, 3, 0, 2] is 3.',
  ],
  Token: [
    'One unit of text processed by a language model.',
    'A tokenizer maps text to IDs. A token can represent a word, a fragment, punctuation or another piece of text.',
    'In this toy sentence each word is a single token, including snowstorm.',
  ],
  Embedding: [
    'A vector that represents a discrete item.',
    'An embedding table maps token IDs to numerical vectors. Learned vectors can encode many relationships across their dimensions. The demo uses hand-written vectors for readability.',
    'In the experiment, fire has coordinates [1, 0, 2, 0].',
  ],
  'Self-attention': [
    'A way for each token to gather information from the same sequence.',
    'Compare a query with the available keys and normalize their scores. Use those weights to average the corresponding values. Heads can learn different projections.',
    'Weights [0.8, 0.2] and values [10, 5] give 0.8 × 10 + 0.2 × 5 = 9.',
  ],
  'Causal mask': [
    'A rule that blocks attention to later positions.',
    'Before softmax, replace scores for future tokens with negative infinity. An autoregressive decoder can then train on full sequences without revealing future answers.',
    'The second token can attend only to positions one and two.',
  ],
  Transformer: [
    'A neural architecture built around attention and feed-forward layers.',
    'A typical decoder combines masked self-attention, residual connections, normalization and per-token transformations in repeated blocks. A final projection scores possible next tokens.',
    'The miniature decoder compares three continuations after the word felt.',
  ],
  'Residual connection': [
    'A shortcut that adds a block’s input to its transformed output.',
    'For an input vector x, the output is x + F(x). This preserves a direct path through the computation, which also helps gradients flow backward.',
    'If x is [1, 2] and F(x) is [0.3, −0.1], the result is [1.3, 1.9].',
  ],
  Logit: [
    'An unnormalized score before conversion to a probability.',
    'Scores may be negative or larger than one. Softmax compares all logits, so adding the same constant to each leaves probabilities unchanged.',
    'Logits [2, 2] assign equal probability to two outcomes.',
  ],
  Neuron: [
    'A unit that combines inputs to produce one value.',
    'Each incoming value is multiplied by a weight. The neuron adds the products and a bias, then applies an activation function. In a dense layer, every neuron receives all the outputs from the layer before it.',
    'The first hidden neuron in the fruit example starts with 3 × 0.85 + 0.60 + 0.75 − 2.5 = 1.40. Its sigmoid turns that score into 0.80.',
  ],
  Weight: [
    'A number that scales the signal on a connection.',
    'The sign determines whether a larger input raises or lowers the receiving score, holding other inputs fixed. The magnitude sets the strength of this direct effect. Multiple paths through a network mean that one weight alone cannot tell you the effect on the final prediction.',
    'A redness weight of 3 means that increasing redness by 0.10 adds 0.30 to the receiving score before activation.',
  ],
  Bias: [
    'An offset added to the weighted inputs.',
    'Bias lets a neuron shift the point where it becomes active. When all inputs are zero, the score before activation equals the bias. Each hidden and output neuron in this demo has its own bias.',
    'A bias of −2.5 puts the sigmoid halfway point at a weighted sum of 2.5, because sigmoid(0) = 0.5.',
  ],
  'Activation function': [
    'A rule that transforms a neuron’s score into its output.',
    'Nonlinear functions let stacked layers represent relationships that a single linear map cannot capture. Common choices include sigmoid, which compresses scores into the interval from 0 to 1, and ReLU, which keeps positive scores and sets negative ones to zero.',
    'For a score of −1, ReLU outputs 0 while sigmoid outputs about 0.27.',
  ],
  'Machine learning': [
    'A way to learn patterns from examples.',
    'Training adjusts a model using data and an objective. In supervised learning, examples come with target answers. Performance on new examples helps tell whether the model learned a useful pattern.',
    'You could learn to classify fruit using measurements from many apples and oranges. This lab skips training and uses hand-set parameters.',
  ],
  'Deep learning': [
    'Machine learning with multiple layers of learned representations.',
    'Layers transform data in stages. Training can change how early layers encode information and how later layers use it. A deeper network has more stages of computation, which does not guarantee better predictions.',
    'An image classifier can combine local edges into textures and shapes before scoring object categories.',
  ],
  'Neural network': [
    'A model built from connected layers of simple computations.',
    'A feedforward network passes values in one direction from inputs to outputs. Weights and biases specify its behavior. During training they can be adjusted to reduce a loss. During inference they stay fixed.',
    'The lab has three input features, two hidden layers with four and three neurons, and two output scores.',
  ],
  Feature: [
    'A measurable property used as an input.',
    'A feature turns some aspect of an example into a value the model can use. Features can be scaled to comparable ranges. The same scaling must be applied when the model receives new examples.',
    'A smoothness value of 0.75 describes a fruit on our rough-to-smooth scale. It is not a 75% probability of being an apple.',
  ],
  'Hidden layer': [
    'An intermediate group of neurons between inputs and outputs.',
    'Each layer transforms the previous values into a new representation. Hidden neurons can respond to combinations of features. There is no guarantee that one neuron corresponds to a human-readable concept.',
    'The first hidden layer maps three fruit measurements to four numbers. The second maps those four numbers to three.',
  ],
  'Forward pass': [
    'The sequence of calculations from input to prediction.',
    'Each layer uses the values already computed by the previous layer. The pass ends with scores or predictions. A forward pass can happen during training or when using a trained model.',
    'Play follows one pass from three measurements through two hidden layers to two class probabilities.',
  ],
  Sigmoid: [
    'A smooth S-shaped function that maps a score between 0 and 1.',
    'The formula is σ(z) = 1 / (1 + exp(−z)). Values change most rapidly near zero and very slowly for large positive or negative scores. Applied separately to hidden neurons, the results need not sum to one.',
    'A score of 1.4 becomes about 0.802. A score of −1.4 becomes about 0.198.',
  ],
  Softmax: [
    'A function that converts a list of scores into probabilities.',
    'For each class, divide the exponential of its score by the sum of the exponentials of all scores. The outputs sum to one. A higher score increases that class’s share. The resulting probabilities can still be poorly calibrated.',
    'Equal scores for two classes give 50% each. Raising one score pushes its probability above 50%.',
  ],
  Classification: [
    'Predicting which category an example belongs to.',
    'A classifier can assign a score to each possible class. For mutually exclusive classes, one decision rule is to choose the largest score. That choice can be wrong even with a high model probability.',
    'This fruit classifier only has two options. It will still assign scores to apple and orange if you describe a banana.',
  ],
  Loss: [
    'A measure of how far a prediction is from a training target.',
    'A training algorithm tries to reduce the average loss. For a single classification example, cross-entropy with a known class is the negative natural logarithm of the probability given to that class.',
    'If the true class is apple, predicting 0.8 for apple costs about 0.22. Predicting 0.2 costs about 1.61.',
  ],
  'Gradient descent': [
    'A method that adjusts parameters to reduce loss.',
    'The gradient tells us how sensitive the loss is to each parameter. Gradient descent subtracts the gradient multiplied by a learning rate. Large steps may overshoot, while very small steps may take many iterations.',
    'For a weight of 2, a gradient of 0.4 and a learning rate of 0.1, the updated weight is 2 − 0.1 × 0.4 = 1.96.',
  ],
  Backpropagation: [
    'A way to calculate gradients by working backward through a network.',
    'Starting from the loss, the chain rule combines local derivatives along paths through the model. Shared intermediate results make this efficient. An optimizer then uses those derivatives to update parameters.',
    'If a hidden value changes the loss at a rate of 2 and a weight changes that hidden value at a rate of 0.3, this path contributes 0.6 to the weight gradient.',
  ],
  Overfitting: [
    'Learning details of training data that fail to generalize.',
    'A model may fit noise or accidental shortcuts in the examples it saw. Compare performance on training data and separate validation data to look for a widening gap as training continues.',
    'If every training apple is red, a classifier may rely on redness and fail when it sees a green apple.',
  ],
  Inference: [
    'Using a model to predict an answer for an input.',
    'During inference the learned parameters usually stay fixed. Changing the input affects the intermediate values and prediction without updating the model itself.',
    'Dragging a slider runs inference again. The weights and biases stay the same.',
  ],
}
export type Term = keyof typeof terms
export const names = Object.keys(terms) as Term[]
