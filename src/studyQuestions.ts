// ~ and @ refer to the two printed settings, not to the plotted measurements.
export const studyQuestions: Record<string, string> = {
  'first-lab':
    'Ask @ nearby dots to vote instead of ~. What happens to the number of mistakes on the training dots?',
  framing: 'If West gets @% of the visits instead of ~%, what happens to the overall purchase rate?',
  python:
    'Start reading at row @ instead of row ~. If the last price wins, what happens to the total in cents?',
  sql: 'The first order has @ items instead of ~. What happens to the refund total if we join the tables before adding?',
  exploration:
    'Keep promising the median time. If each late minute costs @ points instead of ~, what happens to the total cost?',
  vectors:
    'Increase the gap between cost weights from ~ to @. What happens to the error in estimated quality?',
  calculus:
    'Estimate the slope from the cheaper side. What happens to that estimate if you use a price step of $@ instead of $~?',
  pca: 'Keep only the shared rise. When the size of the fault grows from ~ to @, what happens to the squared error?',
  'gradient-descent':
    'Keep the learning rate at 0.1 for both weights. What happens to the loss between updates ~ and @?',
  bayes:
    'If the second scanner copies the first @% of the time instead of ~%, what happens to the chance of a fault given two alarms?',
  sampling:
    'Count every reply as independent. When each person sends @ replies instead of ~, how does the share of intervals that contain the truth change?',
  hypotheses:
    'Increase the number of trips from ~ to @ per study. How does the share of studies showing a saving above zero change?',
  experiments:
    'Give the redesign @% of visitors instead of ~%. What happens to the lowest gain inside the 95% interval?',
  causality:
    'More new shoppers click the coupon, from ~% to @%. Across everyone assigned, what happens to the difference in purchase rates?',
  'linear-regression':
    'The delayed job grows from ~ to @ pages. If you keep the original rule, what happens to the predicted time for the same test job?',
  'logistic-regression':
    'Without a penalty on large weights, what happens to the slope between updates ~ and @?',
  trees:
    'Flip @% of the labels in each group instead of ~%. After asking only A, what happens to the Gini impurity?',
  'gradient-boosting':
    'Keep half of each correction. When the model grows from ~ to @ trees, what happens to its mean squared error?',
  overfitting:
    'Switch off @% of units at random instead of ~%. What happens to the expected squared error during training?',
  regularization:
    'Fit ridge regression with @ copies of the same feature instead of ~. What happens to their combined weight?',
  'hyperparameter-search':
    'With independent trials, what happens to the expected lowest error as the list grows from ~ to @ entries?',
  evaluation:
    'Use the displayed scores to pick cases. As the power applied to the scores changes from ~ to @, what happens to expected savings?',
  'neural-networks':
    'Increase the hidden multiplier from ~ to @. Before training, how does the predicted probability change?',
  activations:
    'As the temperature rises from ~°C to @°C, what happens to the slope of the fan rule that uses ReLU?',
  backpropagation:
    'Move the shared weight from ~ to @. What happens to the slope estimated by nudging that weight?',
  optimizers:
    'Process the positive examples first. If the learning rate rises from ~ to @, what happens to the final weight?',
  convolution:
    'Move the first bright pixel from position ~ to @. If we sample every other position, what happens to the sum of responses?',
  'word-vectors':
    'Scale the first part of the query by @ instead of ~. If we also rebuild the index, what happens to the gap between the two articles’ scores?',
  recurrent:
    'Start with an empty memory. After @ quiet steps instead of ~, how sensitive is the last state to a tiny change at the start?',
  lstm: 'One sequence has a weak step that rises from ~% to @%. How does the share of memory left in the constant sequence change?',
  'audio-convolution':
    'A later sound grows from ~ to @. If we scale the whole recording at once, how does the earlier response change?',
  autoencoders: 'Move both sensors together by @ units instead of ~. What happens to the squared error?',
  variational:
    'Move the two groups’ centers farther apart, from ±~ to ±@. How does the share of correct guesses change when the code depends on the label?',
  diffusion:
    'Increase the amount of clean signal from ~ to @. When the model predicts noise, what happens to the absolute error in the restored pixel?',
  'graph-networks':
    'On the straight route, increase the number of message rounds from ~ to @. What happens to the gap in delay between the end stations?',
  contrastive:
    'Allow just one correct listing. As duplicate listings increase from ~ to @, what happens to the training loss?',
  'policy-gradient':
    'Raise the chance of taking the short route from ~% to @%. With average reward as the baseline, how does the variance of the update change?',
  attention:
    'Remove the strongest match. When its original message goes from ~ to @, does the size of the error from removing it rise, fall or stay the same?',
  'attention-in-context':
    'Block future words in both layers. If the value at position three changes from ~ to @, what happens to the output at position two?',
  retrieval:
    'Read passages in rank order. If the space available grows from ~ to @ tokens, what happens to the number of claims we can support?',
  clustering:
    'Copy the horizontal measurement @ times instead of ~. In the ordinary fit that ignores the copies, what happens to the left center’s horizontal position?',
  forecast:
    'If reports arrive @ days late instead of ~, what happens to the average error for a forecast that uses the final sales records anyway?',
  pipelines:
    'Keep launch error rates for each group. When urgent tickets rise from ~% to @%, how many mistakes do we expect per thousand tickets?',
  decisions:
    'Always text the highest-risk customers. As the cost per text goes from $~ to $@, what happens to net earnings?',
  'chess-engine':
    'Keep White’s right to castle. As the search goes from ~ to @ half-moves, what happens to the number of legal paths?',
  'chess-evaluation':
    'Stop as soon as the depth limit is reached. As the limit goes from ~ to @ half-moves, what happens to White’s score?',
  minimax:
    'Give Black @ favorable replies for White instead of ~. What happens to White’s worst score after the capture?',
  'alpha-beta':
    'Move the −2 reply from place ~ to place @. Without skipping any branches, what happens to the count of final positions examined?',
  cbam: 'Keep both masks fixed. If the first cell changes from ~ to @, what happens to the largest difference between the two gate orders?',
  unet: 'Move the bright pixel from position ~ to @. When we crop the right side, what happens to the share recovered?',
  'channel-attention':
    'Raise the peak from ~ to @ while keeping the mean fixed. How sensitive is the gate to a small change at the peak?',
  'spatial-attention':
    'Fill the space beyond the edge with zeros. Move the filter center from ~ to @. What happens to the weight at that spot?',
  'segmentation-training':
    'Raise the cutoff from ~ to @. What happens to the Dice score when we count pixels across all images together?',
  recommender:
    'The viewer likes the picks of the neighbor with less history. Raise the penalty from ~ to @. How does the average rating error change?',
  'neighbor-scores':
    'Keep every copy of a review. If B’s rating appears @ times instead of ~, what happens to the predicted star rating?',
  ranking:
    'The first hit stays first. Move the next hit from place ~ to @. What happens to reciprocal rank in the top five?',
  'anomaly-detection':
    'Keep the healthy reference fixed. Between minutes ~ and @ of the fault, what happens to the alarm score?',
  mahalanobis:
    'As the healthy sensors’ correlation rises from ~ to @, what happens to the distance using the original measurements of spread?',
  'alert-policy':
    'Rank each report separately. As motor A sends @ reports instead of ~, what happens to the dollars lost?',
}
export function studyQuestion(slug: string, first: number, next: number) {
  return studyQuestions[slug].replace('~', String(first)).replace('@', String(next))
}
