export default {
  framing: {
    lead: 'The checkout team reports a 60% success rate. The shop owner sees fewer than one purchase per five visits. How can both numbers be right?',
    heading: 'Who made it to checkout?',
    story:
      'Picture a counter above the door and another at checkout. On each visit, the first counter ticks once. The second ticks only if that visit reaches checkout. A shopper who returns tomorrow starts a new visit.',
    reasoning:
      'To check the payment form, start with visits that reached checkout. To check the whole store, start with all visits. Both questions count a visit as successful if at least one payment went through.',
    takeaway:
      'Before calculating a rate, name the starting group, the event you count as success and the time allowed for it to happen.',
  },
  python: {
    lead: 'A checkout terminal loses its connection just after a payment clears. It sends the receipt again. What should your Python program count when both copies arrive?',
    heading: 'Four rows, three orders, one unknown',
    story:
      'An event log records every message the store received. Read it into a Python table and each message gets a row. Two rows show order A for $12. Before dropping either, compare their IDs, prices and units. A repeated ID with a different price could be a correction.',
    reasoning:
      'Now look at the remaining receipts. Order B says 800, but its unit is cents. Order C has a blank price. Python can add the available numbers without knowing what they mean. Converting B to dollars and keeping track of the missing price gives a total you can explain.',
    takeaway:
      'Pair a cleaned total with counts of repeated, conflicting and incomplete records so the next reader knows exactly what it covers.',
  },
  sql: {
    lead: 'One customer paid $30 for two items. A few lines of SQL later, the sales report shows $60. The money appeared when two tables met.',
    heading: 'A join changes what one row means',
    story:
      'Imagine two lists on the packing desk. The first has one line per order, including the full amount paid. The second has one line per item, including the order ID. To print a packing slip, match each item to its order using that ID.',
    reasoning:
      'SQL calls this operation a join. It creates a row for each matching pair, so both items carry the same $30 total. That repetition is useful on a packing slip. It becomes expensive in a revenue report because SUM adds every copy it sees.',
    takeaway:
      'For a report with one row per order, first group the items by order ID, then join their counts back to the orders.',
  },
  exploration: {
    lead: 'A dispatcher needs to schedule drivers. A customer wants to know when lunch usually arrives. The same four delivery times give them good reasons to use different averages.',
    heading: 'The trip that took 84 minutes',
    story:
      'Three deliveries take 10, 12 and 14 minutes. Their mean is 12 minutes, and so is their median, the middle time when you sort the trips. Then a road closure sends a fourth driver on an 84-minute detour. How much should that trip change your answer?',
    reasoning:
      'The mean shares every minute equally across all four trips. Multiply it by four and you recover the full two hours of driver time. The median depends on the two middle positions. A longer detour leaves those positions alone, which helps explain why the typical lunch still arrives fairly quickly.',
    takeaway:
      'Use the mean to plan total workload, the median to describe a typical case, and a separate measure of delays to show who waited longest.',
  },
  vectors: {
    lead: 'Would you pay a little more for a better product? A recommendation system has to make that trade over and over, sometimes across thousands of measurements.',
    heading: 'Putting a price on one point of quality',
    story:
      'Give a product a quality rating of 3 and a cost rating of 4. Write the pair in a fixed order. That list is a vector, and each measurement is a feature. A second vector holds the rules for scoring the features, in exactly the same order.',
    reasoning:
      'Suppose each quality point adds two to the score and each cost point subtracts one. Multiply each feature by its matching weight, then add the results. This operation is a dot product. Stack many products as rows of a matrix and the same pair of weights can score the whole catalog.',
    takeaway:
      'Check feature order and units before reusing a weight vector, since even a price change from dollars to cents changes the trade you encoded.',
  },
  calculus: {
    lead: 'Raise a ticket price and each sale brings in more money. Some buyers also walk away. A derivative tells you which effect wins near today’s price.',
    heading: 'What happens to the next small increase?',
    story:
      'Suppose a small venue expects to sell ten tickets at a price of zero and one fewer for every dollar it charges. At $4 it expects six buyers. A small price increase earns a little more from each remaining buyer while costing the venue some sales.',
    reasoning:
      'Treat expected demand as a smooth line so we can consider changes smaller than a dollar. The derivative measures how fast revenue changes at a particular price. It starts positive and falls as the price rises. Where the slope passes from positive to negative, revenue reaches a peak.',
    takeaway:
      'When a slope reaches zero, check what happens on both sides before calling the point a maximum.',
  },
  pca: {
    lead: 'Two instruments sit on the same machine. Their readings start at different levels but usually rise together. Could we store just one number and recover both readings?',
    heading: 'Measure movement along a shared direction',
    story:
      'One sensor usually reads 3 and the other reads 2. Today they read 5 and 4. Subtract each sensor’s usual value and the pair becomes much easier to recognize. Both moved up by two. Plotted as a point, that change sits exactly on a diagonal.',
    reasoning:
      'Principal component analysis, or PCA, finds the direction along which the training points spread out most. Here we assume it is that diagonal. We store the signed distance along it. When a point falls off the line, its sideways displacement disappears, so two different points can produce the same saved number.',
    takeaway:
      'Fit the center and directions on training data, then check which differences disappear when you reconstruct unseen examples.',
  },
  'gradient-descent': {
    lead: 'A model can jump past the best answer on every update and still improve. The trick is to measure how far it lands from the target.',
    heading: 'Crossing the bottom of the bowl',
    story:
      'Imagine a model with one adjustable number, its weight. Give it a penalty equal to the square of that weight. This penalty is the loss we want to minimize. At a weight of 2 the loss is 4, and the slope of the loss curve is positive.',
    reasoning:
      'Gradient descent moves against the slope. A learning rate controls how much of the slope to subtract. Here a rate of 0.8 carries us past zero to −1.2. The next slope points the other way and is smaller, so the following jump covers less ground. That shrinking distance is what makes learning settle.',
    takeaway:
      'Watch the loss across several updates before changing the learning rate, since alternating weights can still be closing in on a solution.',
  },
  bayes: {
    lead: 'A factory scanner catches 95% of defective parts. When it flashes red, the part in your hand is probably fine. How can both statements be true?',
    heading: 'Two ways to end up in the reject bin',
    story:
      'Start with 10,000 parts. Only 100 are defective, so catching 95% puts 95 faulty parts in the reject bin. Now count the good parts. There are 9,900 of them, and even a small false alarm rate can send hundreds into the same bin.',
    reasoning:
      'To judge one red light, stand at the reject bin and ask what fraction of its contents are defective. Bayes’ rule organizes that change of perspective. The original share of faulty parts, called the base rate, controls how many chances the scanner has to make each kind of decision.',
    takeaway:
      'When moving a detector to a new population, recalculate the fraction of alerts you expect to be genuine using the local base rate.',
  },
  sampling: {
    lead: 'Two pollsters ask the same question on the same afternoon and get different answers. Even a perfectly fair draw can give one pollster a few more supporters.',
    heading: 'How much would another poll move?',
    story:
      'Suppose exactly half the population supports a proposal. Randomly ask 25 people and the split might come out 13 to 12 or 10 to 15. Imagine repeating the poll many times. The spread of the resulting percentages is the standard error of the sample proportion.',
    reasoning:
      'Independent responses tend to cancel some of one another’s random fluctuations. The typical fluctuation in the count grows with the square root of the sample size, while the total number of responses grows faster. Divide the count by that total and the percentage becomes steadier, with diminishing returns.',
    takeaway:
      'Budget four times as many independent responses to halve sampling error, and check separately whether entire groups are missing from the survey.',
  },
  hypotheses: {
    lead: 'A new delivery route saves two minutes on average. Traffic varies every day, so how surprising would a difference this large be if the routes were equally fast?',
    heading: 'Imagine a city where the shortcut does nothing',
    story:
      'Start with a precise assumption, called the null hypothesis. In this city both routes have the same average travel time. Individual trips still vary, so repeated comparisons sometimes favor one route and sometimes the other. We want to locate our observed saving among those possible results.',
    reasoning:
      'Suppose the estimated average difference has a standard error of 0.8 minutes. A two-minute saving sits 2.5 standard errors from zero. A two-sided test counts equally large delays too. The probability of seeing a result at least that extreme under the null model is called the p-value.',
    takeaway:
      'Report the size of the effect alongside the p-value, since even a well-established time saving may be too small to justify changing routes.',
  },
  experiments: {
    lead: 'A checkout redesign produced forty extra purchases in a trial. The team needs at least one extra purchase per hundred visitors to cover the cost. Should it launch?',
    heading: 'Give both checkouts a fair chance',
    story:
      'Randomly send 2,000 visitors to the original checkout and 2,000 to the redesign. Random assignment makes differences in shopping intent tend to balance out over repeated trials. Count everyone in their assigned group, including people who give up before the payment page loads.',
    reasoning:
      'The old checkout records 200 purchases and the new one records 240. Their observed rates differ by two percentage points. A fresh trial could produce a different gap. A confidence interval uses the variation we expect from sampling to show how much uncertainty surrounds the estimated improvement.',
    takeaway:
      'Set the smallest worthwhile improvement before the trial, then compare it with the full interval when deciding whether to launch.',
  },
  causality: {
    lead: 'Customers who get a coupon buy far more often. A marketing team could spend a fortune reproducing that result without causing a single extra sale.',
    heading: 'Who was already going to buy?',
    story:
      'Imagine that loyal shoppers buy on 30% of visits and new shoppers buy on 10%. In this example a coupon changes neither rate. Yet the store sends most coupons to regulars, so the people receiving offers start out with a much stronger tendency to buy.',
    reasoning:
      'Loyalty affects both who receives a coupon and who buys. A variable with that role is called a confounder. Compare the groups using the same mix of loyal and new shoppers and the apparent advantage disappears. In real data, unrecorded differences in buying intent can survive this adjustment.',
    takeaway:
      'Before treating a gap as a causal effect, trace how people entered each group and look for earlier factors that also influence the outcome.',
  },
  'linear-regression': {
    lead: 'An apartment listing shows the floor area but hides the rent. A line through nearby listings can give you a first estimate and show exactly where it fell short.',
    heading: 'The value of one more square meter',
    story:
      'Put floor area on the horizontal axis and monthly rent on the vertical axis. Each apartment becomes a dot. A straight line through this cloud makes one promise about its predictions. Every extra square meter adds the same amount, whether the apartment is a studio or a penthouse.',
    reasoning:
      'The slope gives that amount, here $22 per square meter. A second number, the intercept, lifts every estimate by $300. Subtract the estimate from the actual rent to get a residual. Fitting a line by least squares chooses the slope and intercept that minimize the sum of squared residuals.',
    takeaway:
      'Plot the residuals against floor area after fitting the line, since a visible bend suggests that one fixed price per square meter is missing a pattern.',
  },
  'logistic-regression': {
    lead: 'A sorting machine gives a fruit a 62% chance of being an apple. Two packing houses can use that same estimate and send it to different bins.',
    heading: 'From redness to a decision',
    story:
      'A camera measures redness. Multiply the measurement by a weight and add a constant, called a bias. The resulting score can be negative or greater than one. To express it as a probability, logistic regression passes it through an S-shaped function called the sigmoid.',
    reasoning:
      'The middle of the S is steep, so a small change near an even chance can move the estimated probability noticeably. The ends flatten toward zero and one. The packing house then picks a cutoff. A stricter cutoff admits fewer fruits to the apple bin, including some genuine apples.',
    takeaway:
      'Choose the cutoff using the cost of each kind of sorting mistake, then measure both kinds on fresh fruit.',
  },
  trees: {
    lead: 'Four of ten subscribers cancel. You can ask one question about each account before predicting who leaves. How would you tell whether you picked a useful question?',
    heading: 'Find a question that separates outcomes',
    story:
      'Ask whether the subscriber has been active recently. Three of the four inactive subscribers cancel, compared with just one of the six active subscribers. This single question creates two groups with very different cancellation rates. A decision tree can repeat the process inside either group.',
    reasoning:
      'To measure how mixed a group is, draw two accounts independently with replacement and ask how often their outcomes disagree. That probability is called Gini impurity. A useful split lowers the average impurity. Weighting each group by its size keeps a tiny, perfectly sorted group from dominating the decision.',
    takeaway:
      'Check how many examples support each final prediction, especially when a branch claims that everyone in it behaves the same way.',
  },
  'gradient-boosting': {
    lead: 'A café prepares for thirty orders and gets fifty. Tomorrow’s forecast can use that mistake directly by asking a small tree to predict how much the first estimate missed.',
    heading: 'Give the next tree a smaller job',
    story:
      'Start every hour with the same forecast, the average across the training hours. Subtract that forecast from each observed count. The differences are residuals. Busy lunches tend to have positive residuals, while quiet stretches may have negative ones. A small decision tree can look for patterns in those differences.',
    reasoning:
      'For squared error, fitting a tree to these residuals moves the forecast in a direction that reduces the loss. Add only a fraction of its correction, then calculate fresh residuals for the next tree. Each new tree works on the errors the whole team of earlier trees still makes.',
    takeaway:
      'Track error on later days as you add trees, and keep the stage that predicts those days best.',
  },
  overfitting: {
    lead: 'Yesterday’s lunch rush peaked twice because a bus arrived late. A very flexible model can learn both peaks perfectly. Should the kitchen prepare for two rushes tomorrow?',
    heading: 'Which bends survive another day?',
    story:
      'Fit a straight line to orders by time of day. It cannot rise toward noon and fall again, so it misses a dependable pattern. A quadratic curve can make that turn. Giving the model still more bends lets it follow smaller details, including the late bus.',
    reasoning:
      'Set aside fresh days before fitting any curves. These validation days let us see which details repeat. When extra flexibility reduces mistakes on the training days but makes forecasts worse on the held-out days, the model is overfitting. It has started relying on accidents of the training sample.',
    takeaway:
      'Choose flexibility on validation days and reserve untouched test days for an honest estimate of the chosen model’s future error.',
  },
  regularization: {
    lead: 'Two rental models fit last month’s listings equally well. One changes its estimate dramatically when a measurement shifts a little. How can we encourage a steadier prediction?',
    heading: 'Make a large weight earn its keep',
    story:
      'A large weight amplifies every change in its input, including measurement noise. First put the rental features on comparable scales. Then add a charge for large weights to the error the model already minimizes. This technique, called regularization, makes sensitivity worthwhile only when it buys enough improvement in the fit.',
    reasoning:
      'Ridge regression charges the square of a weight, so each extra unit gets more expensive as the weight grows. Lasso charges its absolute value. Near zero, that charge still falls at a steady rate as a weight shrinks, which can drive weak contributions all the way to zero.',
    takeaway:
      'Standardize features using training data and choose the penalty strength by testing predictions on held-out examples.',
  },
  'hyperparameter-search': {
    lead: 'You have enough time to train four models. Should you spend it trying deeper trees, changing how quickly they learn, or testing how those settings work together?',
    heading: 'A fair contest with four places',
    story:
      'Training learns where to split each tree. You decide how deep the trees may grow and how much each tree changes the prediction. These settings are called hyperparameters. Choosing two depths and two learning rates gives four combinations. Trying every combination is a grid search.',
    reasoning:
      'Keep the training and validation examples the same across runs. Otherwise one setting might win simply because it faced easier cases. Testing combinations matters because deeper trees can make more detailed corrections, and a learning rate that works for shallow trees may give those corrections too much influence.',
    takeaway:
      'Keep test data out of the search and record every run, including the settings and random seeds of the losing models.',
  },
  evaluation: {
    lead: 'A review team can inspect only a quarter of incoming cases. A missed problem costs six times as much as a false alarm. Which alerts should reach the queue?',
    heading: 'Put a price on each kind of mistake',
    story:
      'Suppose a model flags 24 out of 100 cases. Reviewers find eight harmless ones in the queue. A later audit finds three real problems among the cases that slipped through. Counting all eleven mistakes together hides an important difference in what the team had to pay.',
    reasoning:
      'An unnecessary review costs $5, while a missed issue costs $30. Lowering the alert threshold can catch more genuine problems, but it also sends more cases for inspection. A cutoff that looks inexpensive on paper can still leave the team with more work than it can finish.',
    takeaway:
      'Compare the total cost of mistakes among cutoffs that fit the review budget, then check both workload and cost again on untouched cases.',
  },
}
