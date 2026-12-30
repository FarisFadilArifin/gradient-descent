// One idea before the worked example. The examples themselves explain how it happens.
export const chapterIdeas: Record<string, string> = {
  'first-lab':
    'A model learns a rule from examples. Try two rules on the same dots and see which one makes fewer mistakes on new data.',
  framing:
    'A percentage depends on who you count. Follow one group from visiting a store to paying for an order.',
  python:
    'Before adding up sales, check what each row means. A second receipt can describe the same payment, and different prices can use different units.',
  sql: 'A join creates one row for each match. Watch what happens to a single payment when the order contains two items.',
  exploration:
    'A single long delay can pull the average far away from a typical trip. Compare two ways of finding the middle.',
  vectors:
    'A model gives each feature a vote. Multiply each measurement by its weight, then add the votes to get a score.',
  calculus:
    'The slope tells you what a small change will do. Raise a ticket price and each sale earns more, but fewer people buy.',
  pca: 'When two readings move together, one number can describe much of their movement. Measure how far they travel along their shared direction.',
  'gradient-descent':
    'Training changes a weight to reduce mistakes. The slope points uphill, so the model takes a small step the other way.',
  bayes:
    'An alarm can be reliable and still be wrong most of the time. Count how many healthy parts had a chance to set it off.',
  sampling:
    'Two polls can give different answers even when nothing has changed. A larger sample narrows the usual range of results.',
  hypotheses:
    'Imagine the routes are equally fast. How often would random variation alone produce a time difference this large in either direction?',
  experiments:
    'Compare two groups that got different versions of the same product. A small lift might be real and still be too small to matter.',
  causality:
    'A coupon can look effective just because loyal customers got more of them. Compare groups with the same mix of shoppers.',
  'linear-regression':
    'A straight line gives each extra square meter the same price. Add a fixed starting amount to estimate the rent.',
  'logistic-regression':
    'A model estimates the chance that a fruit is an apple. You choose how high that chance has to be before calling it one.',
  trees:
    'A decision tree asks a question that separates mixed examples into groups with more predictable outcomes.',
  'gradient-boosting':
    'Each new tree tries to correct the mistakes left by earlier trees. Watch the gap between a bakery’s forecast and the orders it needed.',
  overfitting:
    'A flexible model can learn the quirks of one busy day. Check it against the next lunch rush to see which patterns last.',
  regularization:
    'A rent model can lean too heavily on one clue. Regularization adds a cost for giving that clue a large weight. See how two ways of charging that cost behave when the weight is cut in half.',
  'hyperparameter-search':
    'Before training, you choose settings such as tree depth and learning rate. Compare them on the same unseen examples so the scores mean the same thing.',
  evaluation:
    'A false alarm and a missed fault have different consequences. Count each kind of mistake and put a price on it.',
  'neural-networks':
    'A neuron turns a measurement into a signal. Follow the redness of one apple as the neuron scales it, shifts it and decides what to pass on.',
  activations:
    'An activation decides what passes through a neuron. ReLU keeps positive inputs and sends every negative input to zero.',
  backpropagation:
    'To find which weight to change, trace a mistake backward. At each operation, ask how much a small input change would affect the result.',
  optimizers:
    'Momentum remembers some of the previous slopes. One downhill reading may take time to reverse the direction of the running average.',
  convolution:
    'A filter asks the same question about every small patch of an image. Here it compares opposite sides of nine pixels to find an edge.',
  'word-vectors':
    'A model represents words with arrows. The part of a book’s arrow that points along the search query contributes to its score.',
  recurrent:
    'A recurrent network carries a number from one moment to the next. Follow a single rush of customers through three quiet hours.',
  lstm: 'An LSTM can keep a memory, add to it and reveal only part of it. Separate gates control each decision.',
  'audio-convolution':
    'A sound is a sequence of measurements. Slide a filter across three at a time to tell whether the signal rose or fell.',
  autoencoders:
    'An autoencoder squeezes several readings into a smaller code, then tries to rebuild them. Which details survive if it stores only their average?',
  variational:
    'A variational autoencoder learns a range of plausible codes. Start at the center and see how one random draw changes the result.',
  diffusion:
    'A diffusion model learns to estimate the noise mixed into data. Try restoring the brightness of one pixel with an imperfect guess.',
  'graph-networks':
    'A graph connects related things. Each node can update its own reading by listening to its neighbors.',
  contrastive:
    'A model can learn what two recordings have in common by comparing a matching pair with a different word.',
  'policy-gradient':
    'A robot learns from how much better or worse a turn worked out than it expected. The result changes the odds of its next choice.',
  attention:
    'Attention lets a word borrow information from other words. Better matches get a larger share of the message.',
  'attention-in-context':
    'The meaning of “it” depends on the surrounding words. A model that can read the whole sentence can use the verb as a clue.',
  transformers:
    'A Transformer predicts the next word by combining clues from earlier words. Change one clue and see which prediction moves.',
  retrieval:
    'Before writing an answer, a system can look up relevant passages. A result that repeats the question’s words may still miss the rule you need.',
  clustering:
    'Clustering groups similar examples without labels. Assign each shopper to the nearest center, then move each center to its group’s average.',
  forecast:
    'The most recent day may be a poor guide to next Monday. Compare two forecasts against the loaves the bakery actually sold.',
  pipelines:
    'A model can meet a different mix of users after launch. Track how the share of visits from phones changes over time.',
  decisions:
    'A prediction only helps if acting on it is worthwhile. Compare the extra customers a call keeps with the cost of calling everyone.',
  'chess-engine':
    'A piece can have a clear path and still be unable to move. Try moving the rook and look at what happens to its king.',
  'chess-evaluation':
    'A capture can look profitable for one move. Count both the piece you take and the piece your opponent can take in reply.',
  minimax:
    'Choose a move assuming your opponent will find the strongest reply. Compare what each move still guarantees you.',
  'alpha-beta':
    'You can stop searching a branch once a reply proves it cannot beat your best option. Follow the scores back up the tree.',
  cbam: 'An image model learns maps that respond to different patterns. Cover part of the object and see how its prediction changes.',
  unet: 'A U-Net shrinks the image to gather context and saves fine detail along the way. It brings both together to label individual pixels.',
  'channel-attention':
    'A channel is a map of one pattern. Channel attention turns the strength of that entire map up or down with a single number.',
  'spatial-attention':
    'Spatial attention decides where to focus. Each location gets a multiplier that applies across all pattern maps.',
  'segmentation-training':
    'A segmentation model marks the pixels it thinks belong to an object. Lay its prediction over the true shape to see what it missed.',
  recommender:
    'Some viewers give high ratings to almost everything. Compare each film with the viewer’s usual score to reveal shared tastes.',
  'neighbor-scores':
    'People with similar tastes can help predict your rating. Start with your own average and adjust it using their reactions.',
  ranking:
    'A useful recommendation appears early. Hide a favorite film and count how many suggestions it takes to find it again.',
  'anomaly-detection':
    'Heat and vibration normally rise together. Two ordinary readings can make an unusual pair when they move in opposite directions.',
  mahalanobis:
    'A step across a narrow band of healthy readings is more surprising than the same step along it. Mahalanobis distance accounts for that difference.',
  'alert-policy':
    'A lower alarm threshold catches more faults but creates more false alarms. Choose the cutoff by comparing the costs of both mistakes.',
  dilation:
    'Dilation is the distance between the pixels a filter reads. At rate 1 it reads neighbors. At rate 2 it skips a pixel between them. Watch the same nine samples spread out.',
  depthwise:
    'A channel is one layer of an image. First find edges in each layer separately. Then mix the results at the same spot to make a new image.',
  normalization:
    'Normalization compares a number with a group of other numbers. Switch from a column to a row to see why the choice of group matters.',
  squeeze:
    'A whole pattern map can be summarized by its average. A small network uses those averages to choose a multiplier for each map.',
  maps: 'Different filters can respond to different parts of the same picture. Follow one image into the model and see which patterns survive.',
  'unet-path':
    'The decoder gets two views of the image. One carries broad context and the other brings back details saved earlier.',
  'attention-maps':
    'A model can emphasize a pattern across the image or a location across all patterns. Follow the two multiplications in order.',
}
