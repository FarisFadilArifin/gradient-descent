# Foundations through model evaluation

## Scope

I reviewed the four introductory lessons and the first five modules, including the worked examples, research questions, challenge labs and project instructions. The audit asks whether a learner can move from a calculation to a decision, name the assumptions behind that decision and design a check that could overturn it. This is a review of materials. There are no learner performance data.

## Findings

| Area | Existing strengths | Where a learner may still get stuck |
| --- | --- | --- |
| Fundamentals and data foundations | The café timeline introduces leakage and honest splits. The orders project checks duplicated and missing rows. | Learners could count missing records without knowing what the absence means. The new [missing data](http://127.0.0.1:5864/#missing-data) lesson tests three mechanisms and calculates a sensitivity threshold. |
| Mathematics for ML | The two-score example already exposes sensitivity to nearly identical measurements. PCA includes an example of a lost fault signal. | The new [correlated features](http://127.0.0.1:5864/#correlated-features) lesson connects measurement error to an unstable coefficient. A next step would measure the smallest singular value as the two features approach equality. |
| Probability and statistics | The course contrasts rows with independent people, calculates sampling error and explores confounding and selection. | The study guide recommends a bootstrap comparison but gave little guidance on actually forming a resample. The new [paired bootstrap](http://127.0.0.1:5864/#paired-bootstrap) lesson fills that step. |
| Predictive modeling | Existing challenges cover influential points, separability, greedy tree failures and boosting. | A perfect fit can leave individual coefficients undetermined. Learners can now move along an entire valley of exact fits, add a ridge penalty and test a new scanner failure. |
| Model evaluation | The existing overfitting chapter already derives bias squared, variance and noise. Validation, calibration, search and review costs also have examples. | A confidence interval for a mean can be mistaken for an interval for the next customer. The new [conformal prediction](http://127.0.0.1:5864/#conformal-prediction) lesson separates future-case coverage from subgroup performance. |

## What the new experiments establish

**Missing data.** The six known waits total 46 minutes. With two further waits between 0 and 20 minutes, the mean of all eight can be anywhere from 5.75 to 10.75 minutes. The channel estimate of 8.5 requires assumptions about why the two times disappeared. The three scenarios draw on [Rubin’s work on missing data](https://doi.org/10.1093/biomet/63.3.581).

**Correlated features.** On two identical scanner columns, only the sum of coefficients is identifiable. All three candidate rules score zero training error, yet they predict 8, 4 and 0 minutes on the same new order. The regularization exercise derives the balanced solution under a sum-of-squares loss and illustrates the difference between a unique solution and a well-determined estimate. See [Hoerl and Kennard’s ridge regression paper](https://www.tandfonline.com/doi/abs/10.1080/00401706.1970.10488634).

**Paired bootstrap.** Both models see the same four orders. Keep each pair together and enumerate all 256 ordered resamples with replacement. The observed advantage is one minute. Forty-nine resamples show a tie or loss. The empirical percentile endpoints are −1 and 2.5 minutes. These numbers describe the resampling distribution of the four observed pairs. They do not establish a population win. The follow-up asks the learner to choose an independent resampling unit. The method builds on [Efron’s bootstrap paper](https://doi.org/10.1214/aos/1176344552) and [Koehn’s paired model comparison](https://aclanthology.org/W04-3250/).

**Split conformal prediction.** A frozen model makes nine calibration predictions. The eighth ordered absolute error gives a six-minute radius for an 80% target. A 95% target has no finite standard split-conformal cutoff at this sample size. In the constructed audit, eight of ten intervals cover the outcome while both rural orders miss. This illustrates why marginal coverage does not imply a guarantee for each group. The research exercise asks the learner to test predeclared groups, interval widths and a shift in conditions. See [Lei and colleagues on regression intervals](https://arxiv.org/abs/1604.04173) and [Barber and colleagues on conditional coverage](https://arxiv.org/abs/1903.04684).

## Independent assessment

Give a learner held-out delivery records grouped into courier shifts. Ask them to compare two frozen models on the same orders, justify how to resample the shifts, then separately calibrate prediction windows on untouched orders. Ask which records they used for each step, what population each conclusion covers and why changing dispatch policies could break the assumptions. A credible report should distinguish uncertainty in a model comparison from uncertainty about a single delivery.
