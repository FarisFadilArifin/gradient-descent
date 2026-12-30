import type { Decision } from './decisionSpec.ts'

export const basics: Record<string, Decision> = {
  'first-lab': {
    why: 'A rule learned from labeled examples can sort a new apple by a measurement it shares with familiar apples.',
    use: 'Try one weight cutoff when heavier fruit usually needs a bigger box and you can check past packing decisions.',
    avoid: 'A single cutoff fails when dense little apples weigh as much as large, airy ones.',
    alternative:
      'Measure diameter with a ring gauge. It tests fit directly but adds a step at the packing station.',
    symptom:
      'The scale is accurate. Moving the cutoff down sends too many small apples to big boxes. Moving it up crushes large apples.',
    test: 'Compare box sizes for apples of the same weight.',
    distractor: 'Try smaller steps between the two cutoff weights.',
    reason:
      'Finer steps can move the dividing line. Apples at exactly the same weight will still get the same guess.',
    result: 'Of ten 160 g apples, four need large boxes and six fit small ones.',
    fix: 'Add a diameter check near the cutoff. Count crushed apples and wasted boxes on the next crate.',
    challenge:
      'A sorter has only a camera. Tall and short jars have the same lid. Could a view from above sort them by height? Explain your first test.',
    answer:
      'Start with a side view and a reference ruler. Keep the overhead camera if known-height jars show a reliable change in apparent lid size at its fixed position.',
  },
  'features-labels': {
    why: 'Features are clues available when you make a prediction. The label records the outcome you can later learn from.',
    use: 'For a wait estimate at checkout, pair the current queue length with the minutes until that order is ready.',
    avoid:
      'A field updated when the order closes can reveal the answer during training and disappear at checkout.',
    alternative:
      'Estimate waits from the usual time for that queue length. This needs fewer fields but misses unusually complex orders.',
    symptom:
      'A café predicts waits within seconds on old receipts. At checkout, its strongest clue, the final order status, is always “pending”.',
    test: 'Rebuild each receipt as it appeared at checkout and rescore.',
    distractor: 'Hold out more completed receipts from the same archive.',
    reason:
      'Every completed receipt can include the same future information, even if the model has never seen that receipt.',
    result: 'The average miss jumps from 12 seconds to four minutes when fields are frozen at checkout.',
    fix: 'Train on checkout snapshots with pickup times kept separately as labels. Compare against actual waits on the next shift.',
    challenge:
      'A bike station predicts empty docks at noon. A rider can book a return at 9 am and cancel later. Which booking information belongs in a 10 am prediction?',
    answer:
      'Count bookings still active at 10 am. Learn from the actual noon count. Include later cancellations only if the prediction itself moves to a later time.',
  },
  'learning-from-error': {
    why: 'A loss turns each miss into a cost. Squaring a miss makes errors in either direction count and gives large misses extra weight.',
    use: 'Choose squared error when a ten-minute miss really hurts much more than two separate five-minute misses.',
    avoid:
      'One broken timer can dominate a whole shift of small, genuine errors when you square the minutes.',
    alternative:
      'Absolute error charges the same amount per extra minute. It limits the pull of extreme waits but cares less about rare disasters.',
    symptom:
      'A café usually takes five minutes. After one shift, the model adds three minutes to every estimate even though most orders are unchanged.',
    test: 'Rank yesterday’s orders by their share of total squared error.',
    distractor: 'Make each adjustment smaller and train for twice as long.',
    reason:
      'Smaller adjustments change how fast the model moves. They leave the cost of each miss unchanged.',
    result:
      'One order logged a 95-minute wait. Its 90-minute miss contributes 8,100 points. Ninety other one-minute misses contribute just 90.',
    fix: 'Check the pickup log. Correct confirmed timer errors, then compare typical and worst misses on another shift.',
    challenge:
      'Every minute early or late costs the same. Would you predict the average or the middle of past journey times? What if arriving late costs a missed flight?',
    answer:
      'For equal costs per minute early or late, the middle value minimizes absolute error. If late arrivals cost much more, plan for a higher percentile and measure missed flights.',
  },
  'honest-splits': {
    why: 'Training examples shape the rule. Validation examples help choose a version. A final untouched test measures how that choice travels.',
    use: 'Keep the latest weeks aside when you will use the model to predict future orders.',
    avoid:
      'Randomly mixing rows can leak clues across sets when many rows describe one order, customer or recording.',
    alternative:
      'Hold out entire customers to measure performance on strangers. This gives you fewer independent groups for comparison.',
    symptom:
      'A bird classifier scores 99% on shuffled audio clips and 61% on fresh recordings. Each recording produced fifty adjacent clips.',
    test: 'Compare the original recording IDs across the training and validation sets.',
    distractor: 'Repeat the random clip split with a different seed.',
    reason:
      'Another shuffle still scatters neighboring clips across sets, letting background noise identify the recording.',
    result:
      'Every validation recording also appears in training. Holding out whole recordings drops validation accuracy to 63%.',
    fix: 'Split by recording before cutting clips. Tune on separate recordings and check once on a fresh set from the intended locations.',
    challenge:
      'You predict tomorrow’s demand for twenty existing shops. A colleague suggests testing only on a new shop. What would that tell you, and which test fits launch?',
    answer:
      'Hold out recent days across the twenty shops to mimic launch. A shop held out entirely measures transfer to new locations. Prioritize that test if expansion becomes the goal.',
  },
  framing: {
    why: 'Dividing successes by eligible opportunities separates a change in behavior from a change in traffic.',
    use: 'Count one outcome per invited person when the decision is whether to send one invitation to each customer.',
    avoid:
      'A checkout completion rate hides people who never reach checkout. A redesign can change who enters that group.',
    alternative:
      'Track purchases per visitor across the full journey. This captures lost visits but needs step counts to locate the problem.',
    symptom:
      'After a redesign, checkout completion rises from 50% to 75%. Traffic is steady, yet fewer visitors buy.',
    test: 'Count visitors, checkout starts and buyers before and after the change.',
    distractor: 'Break completion rates down by payment method at checkout.',
    reason:
      'Payment methods describe people who reached checkout. They miss visitors who never saw a payment option.',
    result:
      'Per 100 visitors, checkout starts fell from 40 to 20. Purchases fell from 20 to 15 despite better completion.',
    fix: 'Use purchases per eligible visitor as the outcome. Test a clearer checkout button and track starts and completions separately.',
    challenge:
      'An app sends reminders until a learner returns. Each person can receive five messages. How would you judge whether the reminder policy helps?',
    answer:
      'Randomly assign people to policies and compare returns per assigned person over one week. If message costs are limiting, also compare extra returns per extra message.',
  },
  python: {
    why: 'A cleaning script makes the same unit conversions and identity checks on every import, so retries cannot quietly change a total.',
    use: 'Use Python when several small files need different parsers and you can test each source against known receipts.',
    avoid:
      'Keeping the last row per order is unsafe when updates arrive out of order or one order has several genuine payments.',
    alternative:
      'Enforce unique payment IDs in a database for continuous imports. It handles concurrent writers but requires a reliable identifier.',
    symptom:
      'After a second register joins the export, a day with normal order counts shows almost fifty times the usual revenue.',
    test: 'Compare one raw amount per register with its printed receipt.',
    distractor: 'Remove identical rows before summing the combined export again.',
    reason: 'Removing retries cannot reveal a systematic unit mismatch in unique rows.',
    result: 'For the same $8 drink, one register exports 8 dollars and the other exports 800 cents.',
    fix: 'Convert each source to integer cents before combining. Test both $8 receipts and check the total against each register.',
    challenge:
      'A transit file has three identical $2 fares on one card in one minute. How would you decide whether to keep all three?',
    answer:
      'Request tap IDs and preserve distinct taps, since a family may share a card. Collapse matching retries only after confirming the ID rule. Flag conflicting amounts for review.',
  },
  sql: {
    why: 'A join produces one row for every matching pair. A window can then place a total beside each row while keeping the detail.',
    use: 'Use a running sum when a ledger must show both each payment and the balance after that payment.',
    avoid:
      'Summing order totals after joining orders to individual items repeats the total once for every item.',
    alternative:
      'Group items by order before joining. You preserve one row per order but lose individual item detail in that result.',
    symptom:
      'Joining deliveries to driver stops raises the reported delivery fee total. Each delivery has a single fee and can have several stops.',
    test: 'Count joined rows per delivery and inspect a three-stop delivery.',
    distractor: 'Sum the distinct fee amounts across the joined table.',
    reason:
      'Two unrelated deliveries can both cost $5. Deduplicating amounts would count only one of them.',
    result: 'One delivery’s $7 fee appears on all three stops and contributes $21 to the sum.',
    fix: 'Aggregate stops per delivery, then join to the fee table. Reconcile the delivery count and total fees with the original ledger.',
    challenge:
      'Two deposits arrive at the same second. The statement must print a balance after each one. How would you order and total them?',
    answer:
      'Use the ledger sequence to break timestamp ties and a running SUM with a ROWS frame. If only the closing balance per second matters, group deposits by second first.',
  },
  exploration: {
    why: 'A distribution shows how often different values occur. A few very long trips can pull the mean far above a typical trip.',
    use: 'Report the median for a typical wait and an upper percentile when customers need a time most orders can meet.',
    avoid:
      'Pooling quiet mornings with busy evenings can make a promise that neither shift can use reliably.',
    alternative:
      'Plot a time series to see when a slowdown starts. You lose the direct count of trips in each duration range.',
    symptom:
      'A courier reports a steady 12-minute median. Complaints about delays beyond 40 minutes have doubled, mostly after dinner.',
    test: 'Compare the share over 40 minutes by shift across weeks.',
    distractor: 'Compute the overall median to another decimal place.',
    reason: 'Even a precise midpoint can stay fixed while the longest journeys become much slower.',
    result:
      'The dinner shift went from 4 in 100 trips over 40 minutes to 15 in 100. Lunch stayed at 2 in 100.',
    fix: 'Investigate dinner routes and try extra evening coverage. Track late shares and the median for each shift after the change.',
    challenge:
      'A museum wants to promise that nine visitors in ten will enter on time. You have only eight waits from launch day. What would you report?',
    answer:
      'Show the eight waits and describe the uncertainty. Collect more days, including weekends, before quoting a 90th percentile. Separate the promise by day if queues differ consistently.',
  },
  'missing-data': {
    why: 'Keeping unknown outcomes visible lets you bound a success rate by counting all missing cases first as failures and then as successes.',
    use: 'Calculate both bounds when a service promise depends on incomplete pickup records and you know how many orders exist.',
    avoid:
      'Averages over complete orders can look too good if staff skip recording the longest waits during a rush.',
    alternative:
      'Estimate missing outcomes from similar orders with recorded times. This narrows the range but assumes those orders are comparable.',
    symptom:
      'A café claims 90% of pickups meet its target. Only 80 of 100 orders have pickup times, and the promise is at least 85%.',
    test: 'Compute the lowest and highest possible rates across all orders.',
    distractor: 'Fill missing waits with the median recorded wait.',
    reason:
      'Filling every gap with a typical wait silently assumes those missing orders met the target.',
    result:
      'Of 80 recorded pickups, 72 were on time. The overall rate could be anywhere from 72% to 92%.',
    fix: 'Recover missing timestamps from tickets. Confirm at least 13 of the 20 were on time before claiming 85%.',
    challenge:
      'A survey has 95 responses from 100 people. Of those, 91 are satisfied. Can you defend a 90% target even if busy people skipped the survey?',
    answer:
      'Yes for these 100 people. Even five unhappy nonrespondents leave 91% satisfied. For a 95% target I would need four more satisfied responses or report the uncertainty.',
  },
  vectors: {
    why: 'A dot product matches each measurement to its weight and adds the contributions. Stacking weight rows gives several scores from one input.',
    use: 'Use a weighted score when an extra point of quality can compensate for a higher price at a steady rate.',
    avoid:
      'When the budget is a hard limit, a high quality score could still push an unaffordable product to the top.',
    alternative:
      'Filter out unaffordable items before scoring. This respects the limit but can discard close options for flexible buyers.',
    symptom:
      'After prices switch from dollars to cents, a product ranker chooses the cheapest item almost every time. The weights are unchanged.',
    test: 'Print each weighted contribution for the same product in both units.',
    distractor: 'Divide every final score by one hundred and compare rankings.',
    reason:
      'Scaling all scores by the same positive number preserves their order. You need to isolate which term changed.',
    result:
      'Quality still contributes 8 points. A $30 price used to contribute −3 points and now contributes −300.',
    fix: 'Convert prices back to dollars before scoring or divide the price weight by 100. Check identical rankings on converted examples.',
    challenge:
      'Two listeners play songs in the same proportions. One plays ten times as much music. How would you match listeners by taste?',
    answer:
      'Normalize each nonzero play vector to length one and compare dot products. This removes volume. Keep total plays as a separate clue if engagement also matters.',
  },
  calculus: {
    why: 'A derivative measures local change per unit. The chain rule multiplies changes through linked steps, such as price affecting demand and then revenue.',
    use: 'Use a slope to estimate the effect of a small input change when the response varies smoothly nearby.',
    avoid:
      'A slope inside a flat pricing tier can miss a fee that switches on as soon as you cross its boundary.',
    alternative:
      'Evaluate each permitted price directly. This handles jumps but becomes costly with many interacting prices.',
    symptom:
      'A ticket calculator predicts that a tiny price increase will raise revenue. Nearby test prices in the same simulator show a loss instead.',
    test: 'Nudge price both ways and recompute demand on each run.',
    distractor: 'Nudge price both ways while holding ticket sales fixed.',
    reason:
      'Holding sales fixed measures just the direct price effect. The calculator may already be missing the demand response.',
    result:
      'At $20, sales are 100. Demand falls by six tickets per extra dollar, so the local revenue slope is 100 − 20 × 6 = −20.',
    fix: 'Include both terms when differentiating price times demand. Compare the corrected slope with smaller two-sided nudges at several prices.',
    challenge:
      'A delivery company pays a fixed fee for every extra van. The cost slope at 39 boxes is zero and a van holds 40. How would you price two more boxes?',
    answer:
      'Compare the cost at 39 and 41 boxes. Crossing capacity adds a van. A local slope becomes useful for a separate charge that scales smoothly with weight.',
  },
  pca: {
    why: 'Projecting centered data onto the direction of greatest spread keeps as much variation as possible in one straight line.',
    use: 'Compress two sensors into one number when they rise together and small reconstruction errors in either channel are acceptable.',
    avoid:
      'A tiny difference between sensors may signal a fault even when the shared motion explains almost all variation.',
    alternative:
      'Transmit the difference between sensors for fault detection. It preserves disagreement but discards their shared level.',
    symptom:
      'A compressor keeps 99% of variation in paired wheel speeds. A slip alarm built on its single component now misses most slips.',
    test: 'Compare original and reconstructed speed differences during labeled slips.',
    distractor: 'Measure total variance retained over a longer normal drive.',
    reason:
      'Total variance is dominated by ordinary acceleration. A longer normal drive says little about a rare disagreement.',
    result:
      'During a slip, speeds of 30 and 20 reconstruct as 25 and 25. The ten-unit difference vanishes.',
    fix: 'Preserve the difference as a second signal or send it alone for alarms. Recheck slip recall and false alarms on new drives.',
    challenge:
      'A weather logger records temperature in degrees and pressure in pascals. Pressure dominates the first component. How would you decide whether to rescale?',
    answer:
      'Start with training-set standardization if relative errors matter equally. Compare held-out errors in physical units. If each sensor has a specified tolerance, scale by those tolerances instead.',
  },
  'singular-values': {
    why: 'Singular values measure how strongly a linear map stretches particular input directions. A zero stretch erases every difference along that direction.',
    use: 'Inspect large and small stretches when a layer keeps average signal size but loses distinctions between similar inputs.',
    avoid:
      'The stretches of one weight matrix cannot describe an entire network if nonlinear gates shut off between layers.',
    alternative:
      'Perturb real inputs and track changes through the whole network. This includes gates but covers only the cases you probe.',
    symptom:
      'A two-channel encoder maps left and right turns to identical codes. Its average output size looks normal and it only performs a matrix multiplication.',
    test: 'Probe equal and opposite channel changes through the encoder separately.',
    distractor: 'Measure average output length over more ordinary turns.',
    reason: 'A large stretch in one direction can hide a completely erased direction in the average.',
    result: 'The encoder sends (1, 1) to (2, 2) and (1, −1) to (0, 0). Only the shared motion survives.',
    fix: 'Keep an independent channel for the difference. Check that opposite turns now produce distinct codes and survive reconstruction.',
    challenge:
      'A decoder divides by stretches of 1 and 0.001. Input noise in the second measured channel is about 0.01. Would you invert both directions exactly?',
    answer:
      'Exact division amplifies that noise to about 10 units. Dampen the weak direction and compare reconstruction errors. Restore it if cleaner measurements recover an important signal reliably.',
  },
  'gradient-descent': {
    why: 'The gradient points toward the steepest local increase in loss. A small step in the opposite direction can reduce the error.',
    use: 'Use repeated gradient steps when a smooth loss depends on many weights and solving for every weight at once is expensive.',
    avoid:
      'A fixed large step can bounce across a narrow valley and increase the loss even with a correct gradient.',
    alternative:
      'Try a line search that shortens a step until loss falls. It costs extra evaluations and needs comparable loss measurements.',
    symptom:
      'On a fixed batch, a weight alternates sides of the minimum while its loss grows from 1 to 4 to 16.',
    test: 'Replay the first update at one tenth the step size.',
    distractor: 'Run twenty more updates with the original step size.',
    reason:
      'Continuing repeats the unstable jump. A smaller step tests whether the direction helps over a shorter distance.',
    result: 'From the same starting point, the smaller step drops the loss from 1 to 0.49.',
    fix: 'Lower the learning rate and trace several updates. Check that loss keeps falling and that learning still progresses on other batches.',
    challenge:
      'A training curve falls quickly and then barely changes. Before raising the learning rate, how would you tell whether a larger step might help?',
    answer:
      'Inspect gradient size and compare a few trial steps from the same weights on the same batch. Increase only if larger steps help consistently. Near a minimum, they may overshoot.',
  },
  bayes: {
    why: 'Bayes’ rule counts true and false alarms together. The share of real faults among alerts depends on how common faults were before scanning.',
    use: 'Update the chance of a fault after a positive reading when you know the local fault rate and scanner behavior.',
    avoid:
      'Reusing yesterday’s alert reliability can mislead you after a new supplier changes the share of faulty parts.',
    alternative:
      'Inspect a random sample of alerts directly. This measures current reliability but can be slow when alarms are rare.',
    symptom:
      'A scanner still catches nine in ten faults, yet inspectors at a new factory find that most flagged parts are healthy.',
    test: 'Label a random sample of all parts and count both alarm types.',
    distractor: 'Run the scanner again on a set of known faults.',
    reason:
      'Known faults reveal the chance of detection. They leave out both healthy parts and their chance of triggering an alarm.',
    result:
      'Among 1,000 parts, ten are faulty. Nine faults and 33 healthy parts trigger alerts. Only 9 of 42 alerts indicate faults.',
    fix: 'Estimate alert reliability from local counts. Pilot a second check and track both missed faults and unnecessary inspections.',
    challenge:
      'Two sensors inspect the same box. Both flash red. When could multiplying their separate likelihood ratios exaggerate the evidence?',
    answer:
      'Shared dust can fool both sensors together. Measure joint alarm rates in faulty and healthy boxes. Multiply separate ratios only if alarms are conditionally independent in both groups.',
  },
  sampling: {
    why: 'A random sample gives each eligible unit a known chance to appear. Different draws show why a measured average has uncertainty.',
    use: 'Sample across the whole customer list when interviewing everyone is costly and you need an estimate for all customers.',
    avoid: 'More responses from a voluntary pop-up can reinforce bias when only frequent users see it.',
    alternative:
      'Sample separately within usage groups and weight by population share. You need group counts and enough responses in each group.',
    symptom:
      'A 10,000-response app survey reports nearly universal daily use. Account logs show fewer than half of customers open the app daily.',
    test: 'Compare usage groups in the responses and the full account list.',
    distractor: 'Calculate a tighter interval using another week of pop-up responses.',
    reason:
      'A tighter interval can describe the same selected crowd more precisely while still missing infrequent users.',
    result:
      'Daily visitors make up 94% of respondents and 42% of accounts. Customers who never open the app had no way to respond.',
    fix: 'Invite a random sample of accounts through a separate channel. Check response rates by usage group and compare estimates with logs.',
    challenge:
      'Only 2% of riders travel after midnight. You need a precise late-night rating and a citywide rating from 500 interviews. How would you sample?',
    answer:
      'Reserve extra interviews for late-night riders and weight their mean by 2% in the city total. Use a simple random sample if only the overall rating matters and costs are equal.',
  },
  'paired-bootstrap': {
    why: 'Resampling whole pairs keeps each case’s difficulty shared between models. Repeated draws show how the average difference varies with the cases.',
    use: 'Compare two delivery models on the same independent orders when a few large errors make an average hard to interpret.',
    avoid:
      'Resampling individual orders gives false precision if many share the same driver, route and delay.',
    alternative:
      'Resample independent drivers with all their orders together. This keeps within-driver dependence but leaves fewer independent units.',
    symptom:
      'Two models differ by exactly one minute on every test order, yet a bootstrap report shows a wide interval for their average difference.',
    test: 'Print the old and new order IDs in one resample.',
    distractor: 'Increase the number of bootstrap draws from 1,000 to 10,000.',
    reason:
      'More draws stabilize an interval for the same sampling procedure. They cannot restore a broken pairing.',
    result:
      'The first draw compares old order A with new order C. Resampling matched IDs gives a one-minute difference in every draw.',
    fix: 'Compute the difference per order before resampling. Verify the constant-gap example and repeat on real paired errors.',
    challenge:
      'One team evaluated its model on Monday trips and another on Tuesday trips. Can you pair the first trip from each day to estimate the improvement?',
    answer:
      'Trip order carries no matching guarantee. Score both models on the same held-out trips if possible. For genuinely independent comparable samples, resample each separately and state the day difference.',
  },
  hypotheses: {
    why: 'A hypothesis test asks how unusual a result this extreme would be under a specified baseline, accounting for sampling variation.',
    use: 'Plan the comparison, smallest useful effect and sample size before testing whether a new route reduces trip times.',
    avoid:
      'Repeatedly checking a fixed-sample test and stopping at the first small p-value increases the chance of a false alarm.',
    alternative:
      'Use a planned sequential test for early decisions. It requires boundaries that account for when and how often you look.',
    symptom:
      'A team repeats its usual 5% test daily on identical route policies. It reports too many apparent wins after a month.',
    test: 'Simulate identical policies and replay the complete daily stopping rule.',
    distractor: 'Simulate identical policies and test only the last day.',
    reason:
      'Testing once measures a different procedure. It excludes the many earlier chances to announce a win.',
    result:
      'In 1,000 simulated months, 212 crossed the daily boundary at least once. A single planned endpoint flagged 48.',
    fix: 'Choose one endpoint or a sequential design. Replay it under no effect and under a useful saving to check false alarms and power.',
    challenge:
      'A route trial shows a one-minute saving with a 95% interval from −2 to +4 minutes. A three-minute saving matters. Can you rule it out?',
    answer:
      'The interval includes both zero and a useful saving. Plan a larger trial for three minutes. An upper bound below three would argue against that target under the same assumptions.',
  },
  experiments: {
    why: 'Random assignment makes competing versions comparable on average. Tracking everyone assigned preserves the original comparison even if few people click.',
    use: 'Run an A/B test when you can assign eligible users before exposure and keep their experience consistent.',
    avoid:
      'Randomizing individual teammates can mix treatments when one shared workspace changes for everyone.',
    alternative:
      'Assign whole workspaces and analyze at that level. This limits spillover but gives fewer independent comparisons.',
    symptom:
      'A new checkout appears to convert twice as well. The treatment log contains only half as many people as the control despite equal assignment.',
    test: 'Reconcile assigned IDs with logged visitors in each version.',
    distractor: 'Compare purchase rates only among visitors who loaded checkout.',
    reason:
      'A loading failure can remove the very people harmed by the new version from a comparison of successful loads.',
    result:
      'Both groups had 1,000 assignments. Only 500 treatment pages loaded. Each group made 80 sales, so both converted 8% of assignments.',
    fix: 'Log assignment before loading and repair the failing page. Rerun the test and monitor load failures alongside sales per assigned visitor.',
    challenge:
      'A ride app trials a driver bonus. Drivers can move between nearby zones, changing wait times for other riders. How would you separate the effects?',
    answer:
      'Randomize sufficiently separated markets and measure waits across each market. Check cross-market travel. If movement is common, compare randomized time blocks with enough time for effects to fade.',
  },
  causality: {
    why: 'A causal question compares what would happen with and without an action. A fair comparison needs groups that could plausibly receive either option.',
    use: 'Adjust for measured factors that influence both assignment and outcome when comparable cases exist and important shared causes are recorded.',
    avoid:
      'Adjusting for behavior caused by the action can hide part of its effect or introduce a new bias.',
    alternative:
      'Randomly hold back the offer for some eligible customers. This balances causes on average but delays offers for that group.',
    symptom:
      'Coupon recipients buy twice as often as others. The marketing system sends offers primarily to people with large carts.',
    test: 'Compare offer rates and purchases within cart sizes recorded before assignment.',
    distractor: 'Compare purchases among customers who redeemed a coupon.',
    reason:
      'Redemption happens after the offer and may require a purchase. Selecting redeemers builds success into the group.',
    result:
      'Every large cart got an offer and no small cart did. Within each cart size, the comparison group is missing.',
    fix: 'Randomize offers within eligible cart sizes. Verify both options appear in each group and compare purchases per assigned shopper.',
    challenge:
      'A tutoring program attracts students whose grades were already rising. Their scores improve again afterward. What comparison would persuade you the program helped?',
    answer:
      'Use a lottery for scarce places and compare everyone offered a place with everyone waitlisted. Without a lottery, look for comparable prior trends and explain which other changes could still account for the gain.',
  },
  'linear-regression': {
    why: 'A line assigns the same change in prediction to each extra unit of input. Fitting by squared error balances misses across the data.',
    use: 'Start with a line for rent when another square meter has a roughly steady effect within the observed size range.',
    avoid:
      'A line fitted to studio apartments can give implausible rents for mansions far outside the training range.',
    alternative:
      'Fit a continuous line with a bend at a chosen size. It allows two rates but needs evidence on both sides.',
    symptom:
      'A rent model has almost zero average signed error. Agents still report that it overprices medium homes and underprices larger ones.',
    test: 'Plot actual minus predicted rent against floor area on unseen homes.',
    distractor: 'Check whether the average signed error stays near zero in training.',
    reason:
      'Positive and negative misses cancel. With an intercept, ordinary least squares already makes their training sum zero.',
    result:
      'Average misses are +$120 for small apartments, −$180 for medium ones and +$140 for large ones.',
    fix: 'Try a bend in the size effect. Compare held-out absolute error and recheck the pattern in every size group.',
    challenge:
      'A print shop charges a setup fee and a price per page. Should a cost model be forced through zero if you only observe orders above ten pages?',
    answer:
      'Keep an intercept to represent setup. Verify it with small orders before quoting them. Force zero only if the fee is removed and small jobs support proportional pricing.',
  },
  'correlated-features': {
    why: 'When two inputs move together, many weight combinations make nearly identical predictions. Separate changes reveal which contributions the data can distinguish.',
    use: 'Probe weight stability when two sensors track the same quantity and you need to interpret their individual coefficients.',
    avoid:
      'A large coefficient alone gives weak evidence of individual importance when another input can substitute for it.',
    alternative:
      'Combine calibrated readings into one average. This can reduce independent noise but hides useful disagreement between sensors.',
    symptom:
      'Two scanner weights change from 0.9 and 0.1 to −0.4 and 1.4 after adding a few rows. Predictions hardly move.',
    test: 'Compare scanner differences and the sum of weights across refits.',
    distractor: 'Rank scanners by absolute coefficient in the latest fit.',
    reason:
      'One ranking hides how easily another fit transfers weight between clues without changing its predictions.',
    result:
      'Scanners agree on 998 of 1,000 orders. Both fitted weight pairs sum to 1, so they agree whenever the scanners match.',
    fix: 'Collect verified cases where scanners disagree. Until then, report their combined effect and test predictions on a separate disagreement set.',
    challenge:
      'An apartment model includes area in both square feet and square meters. Would shrinking the weights tell you which unit really drives rent?',
    answer:
      'Both columns encode the same quantity. Shrinkage picks a split that depends on scale. Keep one unit unless the sources are independent measurements whose discrepancies need investigation.',
  },
  'logistic-regression': {
    why: 'A weighted score can run from negative to positive without bound. The sigmoid turns it into a probability between zero and one.',
    use: 'Use logistic regression as a fast baseline for two outcomes when a straight boundary in your features is plausible.',
    avoid:
      'A single straight boundary cannot enclose a pocket of positive cases surrounded by negatives in the original two coordinates.',
    alternative:
      'Add squared distance from a known center to model a circular boundary. This stays compact but assumes a useful center.',
    symptom:
      'A churn dashboard labels many more customers high risk after an update. The displayed probabilities for familiar customers look unchanged.',
    test: 'Replay both decision rules on the same saved probabilities.',
    distractor: 'Refit the probability model with more training iterations.',
    reason:
      'Refitting changes the scores before you know whether the decision rule alone explains the difference.',
    result:
      'At a cutoff of 0.5, 60 of 500 customers qualify. At 0.3, the same scores flag 140. The update changed the cutoff.',
    fix: 'Choose the cutoff using validation costs and outreach limits. Test the frozen rule on fresh scores and count contacts and missed cancellations.',
    challenge:
      'A model assigns 0.8 to a group where only half actually cancel. Can changing the cutoff fix the probability estimates? What would you check?',
    answer:
      'A cutoff changes actions. Compare predicted and observed rates across score bands on fresh data. Recalibrate if the gap persists across enough cases. Revisit only the cutoff if the rates already agree.',
  },
  trees: {
    why: 'Each split asks a simple question. Later splits can use different rules in each branch, so one clue can change the value of another.',
    use: 'Try a shallow tree when staff need a short decision path and the effect of usage depends on account age.',
    avoid:
      'Deep leaves supported by one or two observations can turn random accidents into confident predictions.',
    alternative:
      'Average many trees in a random forest. This reduces sensitivity to a single split but makes individual decisions harder to explain.',
    symptom:
      'A cancellation tree assigns 100% risk to some customers after a single missed login. The rule disappears when one training week is removed.',
    test: 'Count training examples and cancellations in each extreme-risk leaf.',
    distractor: 'Inspect which feature the tree chose at its first split.',
    reason:
      'The first question covers the whole sample. An unstable prediction can arise several questions later in a tiny branch.',
    result:
      'The 100% leaf contains two customers, both from the removed week. Only one of ten similar validation customers canceled.',
    fix: 'Raise the minimum leaf size or prune the branch. Compare validation loss and the stability of high-risk groups across weeks.',
    challenge:
      'A tree predicts heating demand from outdoor temperature. Training never went below freezing. What happens at −10°C, and would you trust it?',
    answer:
      'With other inputs fixed, colder values reach the same outer leaf. I would test a model with a plausible cold-weather slope unless winter data show demand levels off.',
  },
  'gradient-boosting': {
    why: 'Each new tree fits corrections suggested by the current loss. Adding a fraction of each correction lets later trees refine the prediction.',
    use: 'Try boosting on tabular data when a simpler model repeatedly misses combinations such as busy stores on rainy weekends.',
    avoid:
      'Extra rounds can chase mislabeled exceptions after most repeatable patterns have already been learned.',
    alternative:
      'A random forest trains trees independently and can run in parallel. It may need many trees to capture a small systematic correction.',
    symptom:
      'A demand forecaster keeps adding trees. Training error falls each round, yet its forecasts for next week are getting worse.',
    test: 'Score each saved round on the same later validation weeks.',
    distractor: 'Increase tree depth and inspect the final training error.',
    reason:
      'Deeper trees give the model more ways to reduce training error, including fitting noise that disappears next week.',
    result:
      'Validation error falls from 14 to 8 orders by round 35, then rises to 12 by round 150 as training error keeps falling.',
    fix: 'Choose the round count using validation history. Check the selected model on untouched later weeks and compare with a seasonal baseline.',
    challenge:
      'A squared-error model underpredicts weekday sales by ten and overpredicts weekend sales by ten in one equally mixed leaf. What correction can that leaf learn?',
    answer:
      'The average correction is zero. Let a tree split by weekday if the pattern repeats on fresh weeks. If the gaps vanish, keep the simpler leaf.',
  },
  overfitting: {
    why: 'Comparing training and fresh errors separates improvements that carry over from changes that fit quirks of the training examples.',
    use: 'Track both curves as training proceeds, keeping evaluation conditions identical and the validation examples separate.',
    avoid:
      'A large gap alone cannot prove memorization if the validation sample comes from a different season, location or labeling process.',
    alternative:
      'Replay performance across several time windows. This reveals sensitivity to seasonal changes but requires repeated fits.',
    symptom:
      'A lunch model improves on last month’s orders and fails this month. School holidays began exactly when the validation period started.',
    test: 'Compare unseen school days and holiday days at the same checkpoint.',
    distractor: 'Stop training earlier and report only the combined monthly error.',
    reason:
      'One monthly number mixes new seasonal conditions with possible memorization. It cannot tell you which cases failed.',
    result:
      'Mean error is four meals in training, five on unseen school days and 28 on holidays. The gap concentrates on holidays.',
    fix: 'Collect prior holiday examples and add a calendar clue. Compare errors across both kinds of day in a later untouched period.',
    challenge:
      'Training loss falls for 40 rounds. Validation loss reaches its minimum at round 12 and rises steadily afterward under matched conditions. What would you keep?',
    answer:
      'Keep the round-12 checkpoint as a candidate and test it on fresh examples. If other validation splits keep improving beyond 12, revisit whether this split is unusually noisy.',
  },
  regularization: {
    why: 'Adding a penalty for large weights makes the model trade a closer training fit for smaller reactions to individual inputs.',
    use: 'Try a squared-weight penalty when several noisy clues predict the same outcome and fitted weights swing across samples.',
    avoid:
      'Applying one penalty to very different units can favor a feature simply because its numerical values are larger.',
    alternative:
      'An absolute-weight penalty can set some coefficients to zero. It simplifies the model but may select different members of a correlated group across samples.',
    symptom:
      'A regularized rent model relies much less on floor area after the team switches from square feet to square meters. Only the units changed.',
    test: 'Standardize using training statistics and refit both unit versions.',
    distractor: 'Increase the penalty equally in both raw-unit versions.',
    reason:
      'A smaller numerical input needs a larger coefficient for the same effect. A stronger penalty can amplify that disadvantage.',
    result:
      'After standardization, both versions give the same predictions. Before it, the larger coefficient per square meter was penalized more heavily.',
    fix: 'Fit scaling inside each training split, then tune penalty strength. Check held-out error and confirm predictions survive unit conversions.',
    challenge:
      'After you strengthen the penalty, both training and validation errors rise sharply. Should you keep shrinking the weights to make them more stable?',
    answer:
      'Compare weaker penalties on the same splits. Excessive shrinkage can erase genuine signal. Accept a little extra error only if measured stability is worth the cost for this application.',
  },
  'hyperparameter-search': {
    why: 'Settings such as depth or learning rate shape what training can find. Comparing candidates on common held-out examples makes the trade-offs visible.',
    use: 'Set a trial budget and validation metric before searching when each training run is expensive.',
    avoid:
      'Choosing the best of hundreds of settings on the final test set turns that set into part of model selection.',
    alternative:
      'Use nested cross-validation to evaluate the selection process on separate outer folds. It costs several complete searches.',
    symptom:
      'A leaderboard shows a small win for a new learning rate. Every trial used a different validation sample, and the scores vary widely.',
    test: 'Rerun the two finalists on identical splits and matched random seeds.',
    distractor: 'Try more learning rates with fresh validation samples for each trial.',
    reason:
      'More unmatched trials give an easy validation sample more chances to make an ordinary setting look exceptional.',
    result:
      'On three matched splits the new rate wins once and loses twice. Its apparent advantage is smaller than the variation between splits.',
    fix: 'Compare paired differences across shared splits. Prefer the cheaper setting if scores remain close and evaluate the frozen choice once on untouched data.',
    challenge:
      'You can afford four fits. Learning rate might be anywhere from 0.0001 to 0.1 and depth is already reasonable. How would you spend the budget?',
    answer:
      'Hold depth fixed and try 0.0001, 0.001, 0.01 and 0.1 under the same conditions. If earlier runs already narrow the useful range, spend some fits checking repeatability.',
  },
  evaluation: {
    why: 'Moving a score cutoff changes which mistakes you make. Counting false alarms and misses separately lets you price the consequences of each rule.',
    use: 'Choose a threshold on validation cases when both error costs and the number of available reviewers are known.',
    avoid:
      'Accuracy alone rewards ignoring a rare class when most examples are negative and missing a positive is expensive.',
    alternative:
      'Review the highest scores up to a daily cap. This guarantees workload but can admit weak cases on quiet days.',
    symptom:
      'A defect model reaches 98% accuracy on 1,000 items. There are 20 defects, and the review team says the queue is empty.',
    test: 'Count caught defects, missed defects and false alarms at the current cutoff.',
    distractor: 'Calculate accuracy on another batch with the same defect rate.',
    reason:
      'The same accuracy is possible when a rule calls every item healthy. Another overall score can hide that failure.',
    result:
      'All 980 healthy items pass. All 20 defects also pass. The model catches zero defects at this cutoff.',
    fix: 'Compare cutoffs using missed-defect costs and review capacity. Check recall and queue size on new batches before adopting the rule.',
    challenge:
      'At most ten packages can be inspected each hour. Some hours have 30 high scores and others have two. How would you set the review rule?',
    answer:
      'Rank by expected benefit and review up to ten with positive benefit. If missing any high-risk case is unacceptable, measure overflow and plan extra capacity before relying on that cap.',
  },
  'conformal-prediction': {
    why: 'Sort absolute errors on separate calibration cases. A large enough error from that list gives a margin designed to cover a chosen share of future outcomes.',
    use: 'Use split conformal intervals for delivery times when you have fresh calibration examples drawn under conditions comparable to future deliveries.',
    avoid:
      'Overall 90% coverage does not promise 90% coverage for each neighborhood, especially when some routes are much less predictable.',
    alternative:
      'Calibrate separate margins for prespecified route groups. This adapts to different error sizes but needs enough comparable cases per group.',
    symptom:
      'Nine in ten deliveries fall inside the promised interval overall. Rural drivers report that their routes miss the interval much more often.',
    test: 'Count covered deliveries separately for rural and urban routes.',
    distractor: 'Recompute overall coverage using a larger sample with the same mix.',
    reason: 'A larger pooled sample can still conceal poor coverage for the smaller group.',
    result:
      'Urban routes cover 855 of 900 deliveries and rural routes cover 45 of 100. Together that is 900 of 1,000.',
    fix: 'Calibrate by route type on independent data. Check both coverage and interval width for each group on later comparable deliveries.',
    challenge:
      'A snowstorm doubles typical errors overnight. Can last month’s calibrated 90% interval still support the same promise? How would you decide?',
    answer:
      'Pause the promise while errors shift. Check recent held-out snowy routes and recalibrate with comparable conditions. Return to the old margin only if current errors again resemble its calibration sample.',
  },
}
