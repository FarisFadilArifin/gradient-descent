import type { Decision } from './decisionSpec.ts'

export const applied: Record<string, Decision> = {
  clustering: {
    why: 'A cluster center summarizes nearby shoppers. Grouping by distance lets you discover recurring baskets before you have labels.',
    use: 'Try k-means when compact groups have meaning and each customer needs one segment.',
    avoid:
      'A chain of shops along a river may wrap around another group. Nearest centers will cut across the river.',
    alternative:
      'Density clustering can follow bent shapes and leave outliers unassigned. You must choose a neighborhood scale.',
    symptom:
      'A store groups shoppers by spending and visit count. After converting dollars to cents, nearly everyone changes groups.',
    test: 'Compare each feature’s contribution to squared distance in both units.',
    distractor: 'Run twenty more random starts on the values in cents.',
    reason:
      'New starts can improve the fit to the same distorted distances. They cannot restore the weight of visits.',
    result: 'A $2 gap contributes 4 in dollars or 40,000 in cents. Two extra visits still contribute 4.',
    fix: 'Set meaningful scales for both features using training data. Convert units again and check that the same customers stay together.',
    challenge:
      'A campaign can support three offers. Is that enough reason to fit three clusters? Propose a check.',
    answer:
      'Three is an operational limit. Compare one, two and three groups on a later month, then randomize offers within groups. If response barely differs, keep one offer.',
  },
  forecast: {
    why: 'Nearby observations share recent changes. Matching the weekday also captures a repeating pattern such as a Monday rush.',
    use: 'Try a seasonal forecast when several cycles repeat and the forecast horizon matches the ordering decision.',
    avoid: 'A new opening schedule can make the same weekday last week a misleading reference.',
    alternative:
      'A regression with calendar indicators can model holidays separately, but needs examples of comparable events.',
    symptom:
      'A bakery misses demand every Monday morning. The error averaged across all days is almost zero.',
    test: 'Compare signed errors by weekday against a last-week forecast.',
    distractor: 'Calculate the overall signed error over a longer period.',
    reason: 'Underordering on Mondays can cancel overordering on Sundays for years.',
    result:
      'Sunday’s sales underpredict Monday by 32 loaves on average. Last Monday’s miss averages four.',
    fix: 'Start with a weekly lag. Replay successive order dates and compare absolute errors and the cost of shortages.',
    challenge:
      'A stadium opens nearby. Which forecast would you trust on the first match day? Explain how you would learn from it.',
    answer:
      'Use the weekly baseline with an explicit event range based on comparable crowds. Record sellouts and leftovers. After several events, keep an event adjustment only if it reduces cost on later games.',
  },
  'forecast-gaps': {
    why: 'A row can be old while its answer is still unknown. A time gap keeps future outcomes out of the training set.',
    use: 'Separate training from evaluation by label availability when each prediction uses a future window.',
    avoid: 'A fixed seven-day gap fails when reports can arrive weeks late.',
    alternative:
      'Join on actual publication timestamps for a faithful replay. It requires keeping historical versions.',
    symptom:
      'A returns model predicts a 30-day outcome. Its backtest trains through yesterday and looks far better than the deployed model.',
    test: 'List when each training label became final at one cutoff.',
    distractor: 'Add more recent folds with the same one-day cutoff.',
    reason: 'Repeating a replay with unavailable labels repeats the advantage.',
    result:
      'At the June 1 cutoff, most May orders still have time to be returned. The table already contains their final outcomes.',
    fix: 'Rebuild each fold from fully observed cohorts and features available then. Check the largest availability timestamp before fitting.',
    challenge:
      'Positive outcomes arrive instantly but negatives take a month. Should you add every early positive to training?',
    answer:
      'That overrepresents positives in recent cohorts. Start with fully matured orders. Consider a delay-aware model only if it improves forecasts on later, fully observed cohorts.',
  },
  pipelines: {
    why: 'Packaging fitted transforms with the predictor applies the same categories, scales and missing-value rules at training and serving time.',
    use: 'Use a pipeline when several transformations must be refitted inside each training fold.',
    avoid: 'A consistent pipeline can still apply the wrong units after an upstream schema change.',
    alternative:
      'Input contracts detect invalid units and ranges earlier. They add maintenance when providers change formats.',
    symptom:
      'Scores jump immediately after a service release. Model weights and traffic volume are unchanged.',
    test: 'Replay identical raw requests through old and new transforms.',
    distractor: 'Fit new weights to this week’s traffic immediately.',
    reason:
      'Refitting changes the model before you know whether the same request now produces different features.',
    result:
      'A five-minute visit becomes 300 in the new duration feature. The training table stored minutes.',
    fix: 'Convert at the input boundary and add a unit check. Compare both feature vectors and scores on stored requests before release.',
    challenge:
      'The age distribution shifts, but replay matches production exactly. Would you retrain tonight?',
    answer:
      'Check whether the new mix reflects real traffic and compare errors by age group when labels arrive. Retrain if a candidate restores performance on representative later data.',
  },
  decisions: {
    why: 'A useful intervention changes what happens. Comparing outcomes with and without the action estimates the extra benefit it buys.',
    use: 'Use an incremental value calculation when outreach has a cost and you can estimate its causal effect.',
    avoid: 'A high risk of leaving tells you little about who will respond to a call.',
    alternative:
      'Randomized outreach estimates average impact directly but spends part of the budget learning about the intervention.',
    symptom:
      'A team credits every renewal after a call to the agent. The claimed savings exceed total churn last month.',
    test: 'Compare renewal rates in randomly assigned call and holdout groups.',
    distractor: 'Count renewals only among people who answered their phones.',
    reason: 'People who pick up may already be more inclined to renew.',
    result:
      'Of 100 assigned to each group, 82 renew with outreach and 80 without. Calling costs $3 per assignment. Each renewal earns $50.',
    fix: 'At these rates, two extra renewals earn $100 against $300 in calls. Report uncertainty and test a cheaper intervention before expanding.',
    challenge:
      'A manager wants to call only the highest-risk tenth. What result would justify that policy?',
    answer:
      'Randomize within risk bands and estimate incremental margin per assigned customer. Favor that tenth only if its extra return is positive and competitive with other bands after costs and uncertainty.',
  },
  'chess-engine': {
    why: 'Making a candidate move on a copy reveals attacks on your king that the moving piece previously blocked.',
    use: 'Filter candidate moves by king safety before searching replies or counting legal options.',
    avoid:
      'Ordinary destination checks alone miss special rules such as castling through an attacked square.',
    alternative:
      'Direct legal move generation tracks pins and attack maps. It can save work but has more special cases to test.',
    symptom:
      'A rook slides sideways in a puzzle and exposes its own king to a queen. The engine accepts the move.',
    test: 'Inspect attacks on the king after applying the candidate.',
    distractor: 'Increase the search depth to see if the opponent punishes it.',
    reason: 'Searching a forbidden position can distort every score above it.',
    result:
      'The original file is blocked. The simulated move opens an uninterrupted line from the queen to the king.',
    fix: 'Reject candidates that leave the moving side in check. Test both sideways moves and legal moves along the pin.',
    challenge: 'A king has zero legal moves and no other piece can move. Does your engine award a win?',
    answer:
      'Inspect whether the king is attacked. Check with no escape is mate. Without check it is stalemate and a draw. Keep a test position for each outcome.',
  },
  'chess-evaluation': {
    why: 'A score summarizes a position when search must stop. Piece values give the engine a cheap estimate of material balance.',
    use: 'Use a fast static score at quiet leaves where no obvious exchange is still unfolding.',
    avoid: 'Counting pieces right after the first capture can treat a temporary gain as permanent.',
    alternative:
      'A short search through forcing captures resolves many exchanges at the price of extra positions.',
    symptom:
      'The engine trades a queen for a rook whenever its search ends exactly on the rook capture.',
    test: 'Compare the leaf score before and after the forced recapture.',
    distractor: 'Raise the fixed value of a queen throughout the engine.',
    reason:
      'The queen still appears on the board at the cutoff. Its loss is invisible to any material weight there.',
    result:
      'The first capture scores +5. The only safe reply for the opponent takes a queen worth 9, leaving −4.',
    fix: 'Extend unstable leaves through tactical exchanges. Recheck the trap and measure the additional search time on quiet boards.',
    challenge:
      'Two moves keep equal material. One exposes the king. How could the engine break the tie without always choosing the safest move?',
    answer:
      'Add a modest penalty for open lines near the king. Compare attacks and quiet wins against the old evaluator at equal time. Reduce the penalty if it consistently rejects sound attacks.',
  },
  minimax: {
    why: 'At each reply the opponent can pick the outcome worst for you. Backing up that value protects against a strong response.',
    use: 'Use minimax for alternating, visible, adversarial moves with opposite objectives.',
    avoid:
      'A die roll cannot deliberately choose the most damaging face. Treating it as an opponent is too pessimistic.',
    alternative:
      'Expectiminimax averages chance outcomes by probability. Extra branches increase the work.',
    symptom:
      'A one-ply engine avoids a trap. At two plies it suddenly expects the opponent to give away a queen.',
    test: 'Trace one reply pair with all scores from White’s perspective.',
    distractor: 'Search four more plies with the same scoring convention.',
    reason: 'A sign error repeats at every reply. Depth can hide it on individual boards.',
    result: 'Black can leave White at +7 or −2. The reply node returns +7 even though Black chooses.',
    fix: 'Minimize White’s score on Black’s turns, or negate side-relative scores exactly once per move. Verify both implementations on a tiny tree.',
    challenge:
      'One move gives +8 or −3 depending on the reply. Another guarantees +1. Which would you play, and when could that change?',
    answer:
      'Against optimal opposition choose +1. If the first reply is genuinely random with known probabilities, compare its expected score against +1 instead.',
  },
  'alpha-beta': {
    why: 'Once a reply rules out improving the best available move, searching more replies cannot make that branch worth choosing.',
    use: 'Apply bounds in deterministic minimax when move ordering often puts strong candidates first.',
    avoid:
      'A cutoff can leave only a bound. Treating that bound as an exact score can corrupt later searches.',
    alternative:
      'Full minimax evaluates every reply. It is slower but makes a useful reference on small trees.',
    symptom:
      'With pruning enabled, a shallow tree returns a different root score when you reverse the move order. Depth and leaves are fixed.',
    test: 'Log the first cutoff and compare with exhaustive minimax.',
    distractor: 'Sort captures first to improve average pruning speed.',
    reason:
      'Better ordering changes how often you encounter the bug. Correct pruning must preserve the root value.',
    result:
      'The maximizing root has +3. Its next minimizing child first sees +5 and stops, skipping a reply worth −1.',
    fix: 'At that child, stop only when its upper bound falls to +3 or below. Compare root values across permutations, allowing tied moves.',
    challenge:
      'Two versions agree on every score but one visits twice as many nodes. What would you change first?',
    answer:
      'Try the previous depth’s best move first and measure nodes and time at fixed depth. Keep simple ordering if sorting overhead costs more time than the cutoffs save.',
  },
  'monte-carlo-tree-search': {
    why: 'Repeated simulations refine promising moves while an exploration bonus gives uncertain branches a chance to prove themselves.',
    use: 'Try it with a wide move tree, a simulation or value estimate, and a limited thinking budget.',
    avoid: 'A forced loss with one rare refutation can look excellent under casual random play.',
    alternative:
      'A tactical minimax search can expose short forced replies reliably, but expands quickly with depth.',
    symptom: 'A move wins 98% of simulations and loses immediately against the puzzle’s best reply.',
    test: 'Force each legal opponent reply once and inspect terminal positions.',
    distractor: 'Double random rollouts and compare only the average win rate.',
    reason: 'A rare decisive response still carries little weight under the same random policy.',
    result: 'One of 50 replies delivers mate. The other 49 lead to winning positions for the engine.',
    fix: 'Check immediate terminal replies before sampling and propagate proven losses. Verify the refutation even at a small budget.',
    challenge:
      'A move has one win in one visit. Another has 80 wins in 100. Which deserves another simulation? Which would you play now?',
    answer:
      'Explore the uncertain move if the budget allows. With no time left I favor the heavily visited move absent tactical evidence. A proven win would override visit counts.',
  },
  cbam: {
    why: 'Channel gates select useful feature types. A spatial gate then weights locations where those clues appear together.',
    use: 'Test both gates when irrelevant textures compete with small objects inside a larger image.',
    avoid: 'Attention cannot reconstruct a tiny defect already lost during downsampling.',
    alternative:
      'Retaining a finer feature grid preserves small details directly, at higher memory cost.',
    symptom:
      'Adding both gates improves large-part masks but misses thin scratches. You need to locate the first loss of detail.',
    test: 'Trace matched scratch and background patches before and after each gate.',
    distractor: 'Double the hidden size of the channel gate first.',
    reason: 'More gate capacity cannot recover a feature that never arrives at the gate.',
    result:
      'Scratch and background responses already coincide after the first pooling layer. Neither gate receives a distinct trace.',
    fix: 'Keep a higher-resolution path before pooling. Compare scratch recall and memory against the original model on the same images.',
    challenge:
      'A camera can afford only one gate. How would you choose between channel and spatial attention?',
    answer:
      'Compare channel-only, spatial-only and ungated runs at the device latency limit. Prefer whichever improves thin-defect recall at fixed false alarms. Keep neither if gains disappear across runs.',
  },
  unet: {
    why: 'The encoder collects context as resolution falls. Skip connections bring fine coordinates back to the decoder for precise outlines.',
    use: 'Try U-Net when you have aligned masks and need both object identity and exact position.',
    avoid: 'A single label per photo offers no direct supervision for the individual output pixels.',
    alternative:
      'An image classifier uses cheaper image labels but cannot directly deliver a reliable outline.',
    symptom:
      'Masks are displaced exactly one pixel to the right after a new decoder crop. Their shapes still look correct.',
    test: 'Pass a coordinate grid through corresponding crop and resize paths.',
    distractor: 'Increase the foreground weight in the training loss.',
    reason:
      'A class weight changes the cost of missing foreground everywhere. It cannot identify an asymmetric crop.',
    result: 'The leftmost skip column is discarded while the decoder drops its rightmost column.',
    fix: 'Align crop origins and padding before merging. Test odd and even image sizes using a marked corner and boundary scores.',
    challenge:
      'A mobile model finds objects but blurs edges. Would you widen its deepest layer or keep an earlier skip?',
    answer:
      'Try an early skip to restore coordinates. Measure boundary quality and peak memory. Prefer deeper context if errors are whole missing objects and the skip only sharpens already-correct shapes.',
  },
  'channel-attention': {
    why: 'Pooling each map summarizes how strongly a feature appears. A learned gate can then amplify or suppress that feature everywhere.',
    use: 'Use channel weighting when the useful detector changes between images, such as texture under changing light.',
    avoid:
      'One multiplier per map cannot keep the left scratch and suppress an identical response on the right.',
    alternative: 'A spatial gate varies by position but shares a location weight across channels.',
    symptom: 'A single glare spot causes an otherwise useful feature map to dominate the entire mask.',
    test: 'Cover only the glare and compare pooled values and gate weights.',
    distractor: 'Shuffle the locations in each map before global pooling.',
    reason:
      'Shuffling preserves both the maximum and the mean, so the channel summary will be identical.',
    result:
      'The maximum falls from 80 to 4 while the mean barely changes. The gate drops from 0.98 to 0.42.',
    fix: 'Compare mean-only pooling with the original gate on bright and dim images. Check whether small real defects also lose recall.',
    challenge:
      'Tiny bright defects cover one pixel in a thousand. Would you remove max pooling to reduce sensitivity to glare?',
    answer:
      'Keep the maximum as a candidate because averaging dilutes rare peaks. Compare false alarms under glare at matched defect recall. Drop it if the mean achieves the same recall more reliably.',
  },
  'spatial-attention': {
    why: 'Summarizing channels at each pixel creates a location map. A local filter can emphasize a rim while reducing nearby clutter.',
    use: 'Try a spatial gate when a useful pattern depends on nearby context and distractors occur elsewhere.',
    avoid: 'A shared spatial mask cannot suppress one channel while keeping another at the same pixel.',
    alternative:
      'Channel attention separates feature types more cheaply on large grids but loses exact positions when pooling.',
    symptom: 'The mask follows a bright inspection stamp even when the part moves away from it.',
    test: 'Move the stamp alone and compare gate maps and predictions.',
    distractor: 'Rotate the entire photo and its mask together.',
    reason:
      'Rotating everything preserves the link between stamp and part, so either cue can still explain the prediction.',
    result:
      'With the part fixed, the strongest gate and a false foreground patch both shift with the stamp.',
    fix: 'Randomize stamp placement independently in training. Test unstamped parts and unseen stamp positions against an ungated baseline.',
    challenge:
      'The gate lights up over a scratch. Does that prove the scratch caused the prediction? Design a stronger check.',
    answer:
      'Compare removing the scratch with removing an equal-sized nearby patch across several images. A similar effect weakens the claim. Check that editing artifacts alone do not drive the change.',
  },
  'segmentation-training': {
    why: 'Pixel loss teaches local decisions. Overlap scores measure how much of the target region those decisions recover together.',
    use: 'Track foreground intersection over union when background dominates and the whole shape matters.',
    avoid:
      'Region overlap alone can hide missing narrow structures or large errors on a few rare objects.',
    alternative:
      'Object recall counts how many targets are found but needs a matching rule and can hide sloppy boundaries.',
    symptom: 'Pixel accuracy reaches 99.5% on a defect set, yet inspectors see blank predictions.',
    test: 'Count predicted positives and true foreground pixels at the deployment cutoff.',
    distractor: 'Train until overall pixel accuracy reaches 99.7%.',
    reason: 'Almost every pixel is background. Further gains may still leave all defects invisible.',
    result: 'Of 100,000 pixels, 500 are defective. The model predicts background for every pixel.',
    fix: 'Inspect probability scores, tune the threshold on validation data and try foreground-aware sampling if scores overlap. Track missed defects and false alarms.',
    challenge:
      'Half the images have no defects. How should your report treat an empty prediction on a clean image?',
    answer:
      'Report clean-image false alarms separately and overlap on positive images. Document the empty-mask convention. If the main cost is inspection time, prioritize alerts per shift as well.',
  },
  'boundary-iou': {
    why: 'Comparing narrow bands along two outlines keeps a large, correct interior from hiding a misplaced edge.',
    use: 'Use boundary IoU when trims or seams need accurate edges even on very large objects.',
    avoid: 'An arbitrarily narrow band can measure annotator jitter more than model quality.',
    alternative:
      'Region IoU is less sensitive to small offsets on large objects but can conceal a costly edge error.',
    symptom: 'The same masks score much worse on edge quality after both image dimensions double.',
    test: 'Compare band widths in physical units before and after resizing.',
    distractor: 'Average scores over more images at the new resolution.',
    reason: 'A systematic scale mismatch survives averaging.',
    result: 'A two-pixel band once represented 1 mm. It now covers only 0.5 mm.',
    fix: 'Scale the band with pixel spacing and use the same boundary convention. Recheck paired images and report the chosen tolerance.',
    challenge:
      'Two annotators disagree by three pixels. Would you select a model on one-pixel boundary IoU alone?',
    answer:
      'Measure agreement across several band widths and request adjudication on tight tolerances. Use the narrow score only if the task needs that precision and labels support it.',
  },
  recommender: {
    why: 'Centering each viewer’s ratings reveals shared tastes even when a generous viewer uses higher numbers than a strict one.',
    use: 'Try collaborative filtering when many viewers rate overlapping titles and preferences persist.',
    avoid:
      'A new film has no co-ratings, so neighborhood evidence cannot distinguish it from other unseen titles.',
    alternative:
      'Content features can introduce new films immediately but may miss surprising cross-genre tastes.',
    symptom:
      'New releases never appear despite strong interest in their genre. Older titles still perform well.',
    test: 'Break recommendation coverage down by film age and rating count.',
    distractor: 'Increase the number of neighboring viewers for every film.',
    reason: 'More viewers cannot supply a rating for a film nobody has seen.',
    result:
      'All 18 films with zero ratings are absent from candidate lists. Most enter after the first few ratings.',
    fix: 'Seed candidates from metadata and reserve some exploration slots. Measure first-week coverage and viewer satisfaction on later releases.',
    challenge: 'You launch in a region with no viewer history. Which signal would you use on day one?',
    answer:
      'Ask for a few preferred genres and mix matching titles with local editorial picks. Compare against a broad starter list. Shift toward collaborative scores once local interactions improve held-out ranking.',
  },
  'neighbor-scores': {
    why: 'Weighting deviations from each neighbor’s usual score separates enthusiasm for this film from a habit of generous ratings.',
    use: 'Use neighbors with enough shared titles to support a stable similarity estimate.',
    avoid: 'A near-perfect match on two films can outweigh a dependable match on fifty.',
    alternative:
      'Shrink similarities toward zero when overlap is small. This stabilizes estimates but can overlook genuine niche matches.',
    symptom: 'A predicted rating swings from two stars to five after a single viewer edits a rating.',
    test: 'Remove each neighbor in turn and log overlap and prediction changes.',
    distractor: 'Round final scores to the nearest whole star.',
    reason: 'Rounding hides small changes while leaving a dominant neighbor in control.',
    result:
      'One viewer supplies 92% of the weight after just two shared ratings. Removing that viewer restores the previous estimate.',
    fix: 'Reduce low-overlap weights and fall back to a baseline when support is weak. Recheck sensitivity and error by overlap group.',
    challenge:
      'Two equally similar viewers give four stars. One usually gives five, the other three. What should happen to your baseline?',
    answer:
      'Their centered votes are −1 and +1, so equal weights leave the baseline intact. More reliable overlap for the second viewer could justify a positive adjustment.',
  },
  ranking: {
    why: 'A ranked list spends scarce screen space. Top-k metrics focus on the positions viewers can actually reach.',
    use: 'Use a position-discounted score when placing a relevant item first is worth more than placing it fifth.',
    avoid:
      'A high offline score on previously displayed titles may reward repeating old exposure patterns.',
    alternative:
      'A randomized comparison measures actual viewing behavior but takes traffic and needs safeguards against poor suggestions.',
    symptom:
      'Top-ten hit rate improves while plays on the first screen decline. Only three cards fit on screen.',
    test: 'Compare ranks of relevant titles and hit rate at three.',
    distractor: 'Extend the offline hit-rate cutoff from ten to twenty.',
    reason: 'A larger cutoff rewards additional titles outside the visible area.',
    result:
      'Many hits have moved from positions two and three to eight and nine. The extra hits are all below the fold.',
    fix: 'Select on visible-slot quality and verify with first-screen plays and completion rate in a controlled rollout.',
    challenge: 'The app now autoplays the first result. Would you still optimize recall at ten?',
    answer:
      'Measure satisfaction and skips for the first result because it starts automatically. Retain deeper-list metrics for browsing. Reweight them if most users disable autoplay.',
  },
  'exposure-bias': {
    why: 'People can only click what they see. Recording display probabilities helps separate preference from the previous ranking policy.',
    use: 'Consider inverse propensity weighting when display probabilities are known and every target action had a chance of appearing.',
    avoid: 'An item with zero display probability has no observed reward to reweight.',
    alternative: 'Randomized exploration creates missing evidence at a cost to short-term relevance.',
    symptom:
      'One click changes the estimated performance of a candidate policy by several percentage points.',
    test: 'Inspect the largest inverse weights and the impressions behind them.',
    distractor: 'Collect more clicks only from the most popular titles.',
    reason: 'Extra common examples leave rare actions poorly measured.',
    result: 'A single displayed title had probability 0.001, giving its click a weight of 1,000.',
    fix: 'Audit the probabilities and collect more exploration data. Compare capped and uncapped estimates, reporting the bias introduced by clipping.',
    challenge:
      'A new policy recommends documentaries never shown before. Can old click logs establish its value?',
    answer:
      'There is no support for that action in the logs. Start a limited randomized trial. Reuse logged estimates only for actions with known positive exposure and adequate samples.',
  },
  'anomaly-detection': {
    why: 'Learning normal combinations lets a detector flag an unusual pair even when each measurement lies inside its own range.',
    use: 'Try a novelty score when healthy runs are common and labeled failures are scarce.',
    avoid:
      'A rare operating mode may be perfectly healthy. An unusual score alone cannot establish a fault.',
    alternative:
      'A supervised classifier can target known fault types when enough verified incidents exist, but can miss new failure modes.',
    symptom:
      'The motor detector raises a burst of alerts at the start of every shift. Inspections find no damage.',
    test: 'Compare scores by time since startup on verified healthy shifts.',
    distractor: 'Raise the threshold for every minute of every shift.',
    reason: 'A global threshold may hide real faults during steady operation.',
    result:
      'Nearly all healthy starts exceed the cutoff for 40 seconds. Steady-state scores remain low.',
    fix: 'Model startup separately using healthy examples. Replay confirmed faults during startup and steady running before changing the alarm policy.',
    challenge:
      'A sensor starts reporting a constant normal-looking value. Can a pointwise anomaly score catch it reliably?',
    answer:
      'A central value can look ordinary indefinitely. Add a flatline or freshness check and test it on known shutdowns. If idle equipment is usually constant, condition the rule on machine state.',
  },
  mahalanobis: {
    why: 'Mahalanobis distance scales deviations by their usual variation along each direction. A small move across a tight relationship can score highly.',
    use: 'Try it for a single roughly elliptical healthy cloud with enough data to estimate covariance.',
    avoid:
      'Two separated operating modes can put the mean between them in a region where the machine never runs.',
    alternative:
      'Fit a reference per operating mode when the mode is known. Each reference needs sufficient healthy readings.',
    symptom:
      'Adding a redundant temperature sensor makes anomaly scores unstable. Its readings almost exactly copy the first sensor.',
    test: 'Inspect covariance eigenvalues and perturb one duplicated reading slightly.',
    distractor: 'Subtract the mean from each channel a second time.',
    reason: 'Recentering preserves the near-duplicate direction and its tiny variance.',
    result:
      'The smallest eigenvalue is near zero. A rounding change along that direction dominates the inverse-weighted score.',
    fix: 'Remove redundant inputs or shrink covariance toward a diagonal estimate. Recheck score stability and recall on actual sensor disagreements.',
    challenge:
      'Two probes normally agree within 0.1 degrees. Should you always remove one to improve numerical stability?',
    answer:
      'Keep a separate probe-difference signal if disagreement reveals failures. Compare fault recall and noise sensitivity. Drop a probe if it adds no reliable information beyond the other.',
  },
  'change-detection': {
    why: 'A cumulative sum adds repeated deviations above an allowance. Small persistent changes can cross a limit that single readings never reach.',
    use: 'Use an upward CUSUM for sustained increases against a stable reference level.',
    avoid:
      'A daily cycle can accumulate enough positive deviations to trigger a false change every afternoon.',
    alternative: 'A single-reading threshold catches sharp spikes quickly but can miss a slow drift.',
    symptom: 'The detector trips at noon on five healthy days in a row. Overnight it resets.',
    test: 'Plot residuals by hour against the baseline used by the detector.',
    distractor: 'Increase the cumulative limit until the latest alarm disappears.',
    reason: 'A higher limit hides the daily pattern and delays a genuine shift.',
    result:
      'The healthy noon mean is 3 units above the all-day baseline. The detector only allows 1 unit before accumulating.',
    fix: 'Estimate an hourly baseline from healthy days and monitor residuals. Replay untouched days and inject sustained shifts to measure delay.',
    challenge:
      'A machine needs both immediate spike warnings and early drift detection. Would you use one cumulative limit?',
    answer:
      'Combine a fast spike rule with a cumulative drift rule. Measure duplicate alerts and delay by fault type. Keep one rule if it covers both types within the response budget.',
  },
  'alert-policy': {
    why: 'Converting misses and false alarms to a shared cost lets you compare thresholds against the actual response budget.',
    use: 'Choose a policy on representative validation events when costs and response capacity are known.',
    avoid:
      'Counting every second of a single incident as a separate failure can distort the apparent benefit of repeated alarms.',
    alternative:
      'Event-level scoring with a cooldown reflects operator workload but needs a clear rule for where one incident ends.',
    symptom:
      'The lowest-cost offline setting still floods the control room. Most alerts arrive in bursts seconds apart.',
    test: 'Group alerts by incident and count dispatches per shift.',
    distractor: 'Compare overall classification accuracy at a few more thresholds.',
    reason: 'Per-reading accuracy hides repeated calls about one continuing incident.',
    result: 'One 90-second incident accounts for 80 messages. A second fault starts two minutes later.',
    fix: 'Deduplicate within the incident and define a reset condition. Replay nearby faults to ensure the second event still triggers a response.',
    challenge:
      'A lower threshold catches two extra failures but causes 30 extra inspections. Each inspection costs $20. When is it worthwhile?',
    answer:
      'Extra inspections cost $600. The two prevented losses must together exceed $600 after response costs. Reject the change if the team cannot respond in time or if gains vanish on a later shift.',
  },
}
