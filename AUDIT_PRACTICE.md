# Applied curriculum audit

I reviewed the 19 original lessons in modules 8–12 against their five project briefs, worked examples and research exercises. The review asked which conclusions a learner could draw from each experiment, which assumption supported the conclusion and how to test that assumption. It examined the course materials. No learner performance data was collected.

## Module 8 · Data science in practice

The bakery project covers rolling cutoffs, shortage costs and a level shift. Its instruction to monitor forecasts leaves the timing of an alert open. The new change detection lesson in module 12 supplies a method to test on signed forecast errors. Estimate a weekday baseline from earlier weeks, preserve time order and compare false alarms on held-out stable periods. A single short series gives limited evidence about rare false alarms.

## Module 9 · Chess search

The existing exercises cover legal moves, evaluation, horizon effects and exact pruning. A learner could explain why alpha–beta saves work yet have no way to decide which subtree deserves another simulation under a time budget.

The new [Monte Carlo tree search](http://127.0.0.1:5864/#monte-carlo-tree-search) lesson separates exploration, simulated replies and player-relative rewards using a solvable four-stone game. Compare the simulated decision against minimax. Visit counts and a short rollout cannot certify the best move. The selection bonus follows the tree policy in [Kocsis and Szepesvári](https://aima.cs.berkeley.edu/~russell/classes/cs294/s11/readings/Kocsis%2BSzepesvari%3A2006.pdf).

## Module 10 · Image segmentation

The CBAM U-Net project compares paired model predictions and the course already distinguishes pooled scores from image averages. Whole-mask overlap can still hide poor edge placement. In [Boundary IoU](http://127.0.0.1:5864/#boundary-iou), an 8 × 8 square translated one pixel scores 56/72 over the whole mask and 14/42 on the one-pixel rims. Adjust the width and resolution while holding the physical shift fixed.

Evaluate both metrics on the same scenes. Freeze the width policy before looking at test results and record how empty masks are handled. A boundary overlap score cannot establish a maximum physical distance error. The exercise uses inner rims on square masks to demonstrate the metric from [Cheng et al.](https://arxiv.org/abs/2103.16562).

## Module 11 · Recommendations

The course preserves unseen ratings as unknown and mentions the limits of complete relevance labels. The missing step was to quantify how an invitation rule changes an offline estimate.

In [Exposure bias](http://127.0.0.1:5864/#exposure-bias), enumerate all 28 ways to invite two of eight guests. In the Python example four guests would play. The estimate ranges from 50% to 100%, with the correct 75% mean across assignments. Then remove guest exposure entirely. No reweighting can identify a response for a group with no chance of being shown the trailer. The exercise builds on [Schnabel et al.](https://proceedings.mlr.press/v48/schnabel16.html) and [Swaminathan and Joachims](https://proceedings.mlr.press/v37/swaminathan15.html).

## Module 12 · Equipment monitoring

The existing exercises handle correlated measurements, grouped incidents and capacity. A pointwise score can miss a sequence of weak deviations. The new [CUSUM lesson](http://127.0.0.1:5864/#change-detection) compares one spike with sustained warmth. With a reference allowance of 0.5 and a threshold of 3, the spike peaks at 2 and the sustained shift crosses at minute six.

These traces illustrate when a rule fires. To compare detectors, match their false-alarm behavior on independent healthy runs and report delays alongside missed changes. Preserve temporal correlation and record the restart rule. The method comes from [Page’s sequential monitoring work](https://doi.org/10.1093/biomet/41.1-2.100). The [NIST control chart handbook](https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc323.htm) discusses its operating characteristics.

## What remains

The four compact examples isolate mechanisms. A next assessment could require each learner to submit their own preregistered comparison, an untouched evaluation split, uncertainty across independent units and a failure analysis. The illustrative results alone cannot establish how a deployed chess engine, segmentation model, recommender or detector will perform.
