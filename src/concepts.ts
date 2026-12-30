export const concepts = {
  'Null hypothesis': [
    'The reference claim tested against the data.',
    'Specify the parameter, population and assumptions that determine the reference distribution before inspecting results.',
    'Mean delivery time is unchanged by a new route.',
  ],
  'P-value': [
    'How extreme the observed statistic is under the null model.',
    'Assuming the null and model assumptions hold, this is the probability of a statistic at least as extreme as the observed one in the prespecified direction or directions.',
    'A two-sided z-test at z = 2 has p ≈ 0.0455.',
  ],
  'Statistical power': [
    'The chance a test rejects the null under a specified alternative.',
    'Power depends on the effect, variability, sample size and rejection rule. Use it to design a study before data collection.',
    'At 80% power, about 20% of repetitions miss the specified effect.',
  ],
  Metric: [
    'A number used to track a goal.',
    'Specify the population, time window, event and denominator so two analysts compute the same result.',
    'Weekly conversion counts unique buyers divided by unique visitors that week.',
  ],
  Grain: [
    'What a single row represents.',
    'A table can represent a person, session or event. Changing the grain changes the meaning of counts and sums.',
    'One order with three items becomes three rows at item grain.',
  ],
  'Conversion rate': [
    'The share of eligible units completing an action.',
    'Use consistent units and let every eligible unit finish its observation window.',
    '60 buyers among 1,000 visitors give 6%.',
  ],
  Guardrail: [
    'A measure that protects against unwanted effects.',
    'Choose a tolerance before launching and monitor the measure alongside the primary outcome.',
    'Stop a checkout test if payment errors rise above an agreed limit.',
  ],
  DataFrame: [
    'A table with named columns and labeled rows.',
    'In pandas each column has a data type. Calculations can align values by their index labels.',
    'orders.groupby("store").size() counts rows by store.',
  ],
  Missingness: [
    'The pattern of absent observations.',
    'Missing values may depend on observed or unseen factors. Dropping those rows can change the population you describe.',
    'An offline register may omit a whole day of transactions.',
  ],
  'Primary key': [
    'A unique non-null row identifier.',
    'A key can combine several columns. Check uniqueness before using it as the one side of a join.',
    'An air travel booking might need both flight ID and seat number.',
  ],
  Join: [
    'A way to match records across tables.',
    'The condition determines which pairs appear. A left join also keeps unmatched left rows, with missing values on the right.',
    'Join orders to customer details using customer_id.',
  ],
  'Window function': [
    'A calculation across related rows that preserves individual records.',
    'Partition determines the group. Ordering and frame determine which records enter each calculation.',
    'Compute a running balance per customer sorted by posting time and ID.',
  ],
  Median: [
    'The midpoint of an ordered sample.',
    'For an even number of observations the usual sample median averages the two central values.',
    'The median of 2, 4 and 900 is 4.',
  ],
  Quantile: [
    'A cutoff corresponding to a fraction of a distribution.',
    'Sample quantiles can use different interpolation conventions. Report which method you used for small datasets.',
    'The 90th percentile describes the upper end of typical response times.',
  ],
  Outlier: [
    'An observation unusually far from others.',
    'Check measurement, units and context before correcting or excluding it. Compare results with and without influential records.',
    'A 240-minute delivery might reflect a snowstorm.',
  ],
  'Sampling bias': [
    'Systematic distortion in who enters a sample.',
    'Increasing the size of a biased sample can produce a precise estimate of the wrong quantity.',
    'A survey in an app excludes customers who uninstalled it.',
  ],
  Vector: [
    'An ordered list of numbers.',
    'Coordinates can describe features or a direction. Their order and units matter.',
    '[3, 4] has length 5 under Euclidean distance.',
  ],
  Matrix: [
    'A rectangular array of numbers.',
    'Matrix multiplication forms dot products of rows of the first matrix with columns of the second.',
    'A 4 × 2 matrix stores two features for four products.',
  ],
  'Dot product': [
    'The sum of matching coordinate products.',
    'It measures alignment scaled by the lengths of both vectors. Perpendicular vectors have zero dot product.',
    '[2, 1] · [3, −1] = 5.',
  ],
  Derivative: [
    'The local rate of change of a function.',
    'For one input this is the limiting slope of a line through two nearby points as their separation shrinks to zero.',
    'The derivative of x² at x = 3 is 6.',
  ],
  'Chain rule': [
    'The rule for differentiating composed functions.',
    'Multiply local derivatives along each path and add contributions across paths.',
    'For y = (3x + 1)² the derivative is 2(3x + 1) × 3.',
  ],
  PCA: [
    'Principal component analysis.',
    'Find orthogonal directions of high variance in centered data. Keeping only the first few directions gives a lower-dimensional approximation.',
    'Compress two closely related length measurements to one score.',
  ],
  Variance: [
    'Average squared distance from the mean in a population.',
    'The usual unbiased sample estimate divides the sum of squared deviations by n − 1 for independent identically distributed samples.',
    'The population variance of 0 and 4 with equal weights is 4.',
  ],
  Projection: [
    'The component of a vector along a direction or subspace.',
    'For a unit direction u, the scalar coordinate is x · u and the projected point is (x · u)u.',
    'Projecting [3, 2] onto the horizontal axis gives [3, 0].',
  ],
  'Base rate': [
    'How common an event is before a new observation.',
    'An event’s prevalence affects precision even when detection rates stay fixed.',
    'If 10 of 1,000 parts fail, prevalence is 1%.',
  ],
  'Bayes’ rule': [
    'A way to update a probability after observing evidence.',
    'Multiply the prior probability by the likelihood of the evidence under that event. Divide by the overall probability of the evidence.',
    'With 95 true and 495 false flags, P(defect given flag) = 95/590.',
  ],
  'Standard error': [
    'Standard deviation of an estimator over repeated samples.',
    'It measures sampling variability. Dependence between observations may require cluster or time-aware estimates.',
    'For independent Bernoulli trials the sample proportion has standard error √(p(1−p)/n).',
  ],
  'Confidence interval': [
    'A range built by a procedure with specified long-run coverage.',
    'Under its assumptions a 95% procedure covers the fixed true value in about 95% of repetitions. Individual intervals can miss.',
    'A lift interval from −1 to +3 percentage points allows harm and benefit.',
  ],
  Randomization: [
    'Assignment by a chance mechanism.',
    'Random assignment balances baseline characteristics in expectation. Check adherence, missing outcomes and interference.',
    'Allocate eligible users randomly to one checkout version each.',
  ],
  Confounder: [
    'A common cause of exposure and outcome.',
    'Confounding can create a misleading association. Use a causal model to decide what to adjust for.',
    'Loyalty affects both coupon targeting and future purchases.',
  ],
  Counterfactual: [
    'What would happen under an alternative action.',
    'For one subject we observe the result under the action taken. Estimating an alternative requires a credible comparison.',
    'What would a recipient have spent without the coupon?',
  ],
  'Selection bias': [
    'Distortion from the process determining who is observed or analyzed.',
    'Restricting analysis to a group affected by treatment and outcome determinants can create a misleading association.',
    'Comparing only users who stayed active after an experiment can distort the effect.',
  ],
  'Gini impurity': [
    'Probability that two independent labels drawn from a node’s class distribution disagree.',
    'Subtract the sum of squared class probabilities from one. Trees can favor splits reducing the weighted child impurity.',
    'A 50/50 binary node has impurity 0.5.',
  ],
  'Confusion matrix': [
    'A table crossing predicted and actual classes.',
    'The diagonal counts correct classifications when the class order matches. Off-diagonal cells expose different types of mistakes.',
    'A flagged legitimate order is a false positive.',
  ],
  Calibration: [
    'Agreement between predicted probabilities and observed frequencies.',
    'Compare mean predictions with event rates within score bins on unseen data. Small bins give noisy estimates.',
    'Among 100 cases scored near 0.7, expect around 70 events.',
  ],
  'Data leakage': [
    'Using information during development that would be unavailable at prediction time or reserved for evaluation.',
    'Fit preprocessing within training folds and audit when each feature was recorded.',
    'A refund status can reveal whether a past order went wrong.',
  ],
  'Cross-validation': [
    'Repeating training and evaluation across different held-out subsets.',
    'Choose splits matching deployment. For repeated people keep groups together. For time series train only on earlier data.',
    'Five folds each hold out about a fifth of observations once.',
  ],
  'Cosine similarity': [
    'The dot product divided by both vector lengths.',
    'For nonzero vectors it ranges from −1 to 1 and compares direction independently of magnitude.',
    '[1, 2] and [2, 4] have cosine similarity 1.',
  ],
  Retrieval: [
    'Selecting stored evidence for a query.',
    'Search can use keywords, embedding similarity or a combination. Evaluate whether the returned set covers the evidence needed.',
    'Find the refund rules before answering a support question.',
  ],
  Clustering: [
    'Grouping observations by similarity without known target labels.',
    'Distance, scaling and model assumptions influence the grouping. Check stability under resampling.',
    'Group stores by weekday and weekend sales patterns.',
  ],
  Centroid: [
    'The coordinate-wise mean of a group of points.',
    'It minimizes the sum of squared Euclidean distances to those points. It can lie between real observations.',
    'The centroid of [1, 4] and [3, 6] is [2, 5].',
  ],
  Seasonality: [
    'Variation that repeats on a calendar or other regular cycle.',
    'Compare corresponding positions across cycles while accounting for trend and special events.',
    'Demand spikes every Saturday.',
  ],
  Backtesting: [
    'Replaying past decisions using information available at each cutoff.',
    'Move the cutoff forward and summarize out-of-sample errors over several periods. Keep the forecast horizon consistent.',
    'Every Monday predict the next week’s orders.',
  ],
  'Data drift': [
    'A change in the distribution of observed inputs.',
    'A shift may come from changes in behavior, measurement or collection. Evaluate performance separately once outcomes arrive.',
    'Mobile traffic grows from 30% to 60% of requests.',
  ],
}
