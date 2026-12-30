export const derivations: Record<string, [string, string]> = {
  framing: [
    'P(buy) = P(start) × P(buy | start)',
    'Divide buyers by starters, then multiply by starters divided by visitors. The starters cancel. With 3,200 starts and 1,920 purchases, 0.32 × 0.60 = 0.192. This identity requires every counted purchase to pass through checkout.',
  ],
  python: [
    'Coverage = count(known) / count(unique)',
    'One retry adds $35 if counted twice. A raw 2,400 cents contributes 2,400 ÷ 100 = $24. After conversion and deduplication, the average among priced orders is $94 ÷ 3 ≈ $31.33. Dividing by four instead would assign a zero price to the unknown order.',
  ],
  sql: [
    'Sum after join = Σ multiplicityᵢ × totalᵢ',
    'An inner join emits one pair per matching item. Three items for A and one for B give 3 × $40 + 1 × $20 = $140. The true total is $60. A distinct sum also fails if separate orders happen to share the same price.',
  ],
  exploration: [
    'Change in mean = change in one value / n',
    'Replace a 60-minute job with a 180-minute job. The sum increases by 120, raising the mean by 120 ÷ 15 = 8 minutes. Only the last rank changes in value, so the eighth and fourteenth observations still determine the same median and p90.',
  ],
  vectors: [
    'w · x = ‖w‖ ‖x‖ cos θ',
    'The weight vector has length √(2² + 1²) = √5. For x = [1, −2] the two products cancel, so the vectors are perpendicular. For a batch X, the derivative of Xw with respect to one weight is the corresponding column of X.',
  ],
  calculus: [
    'R = p(100 − 2p) = 100p − 2p²',
    'Differentiate each term to get 100 − 4p. At p = 30, a small increase of $0.10 predicts a $2 drop. The actual drop is $2.02. For a squared error L = (R − target)², the chain rule gives dL/dp = 2(R − target)(100 − 4p).',
  ],
  pca: [
    '‖x‖² = (x · u)² + ‖x − (x · u)u‖²',
    'For a unit axis u the reconstruction and residual are perpendicular. Pythagoras splits the fixed total squared length into retained and lost parts. Maximizing the first minimizes the second. For x = [3, 4] on a horizontal axis the split is 25 = 9 + 16.',
  ],
  bayes: [
    'P(D | F) = P(F | D) P(D) / P(F)',
    'Write D for defect and F for flag. At 1% defects and 5% false alarms, P(F) = 0.95 × 0.01 + 0.05 × 0.99 = 0.059. The joint probability of a defect and a flag is 0.0095. Their ratio is about 16.1%.',
  ],
  sampling: [
    'Var(mean) = n × p(1 − p) / n²',
    'Independent yes/no responses have variance p(1 − p). Variances add across n responses and dividing the sum by n divides its variance by n². At n = 100, the standard error is √0.0024 ≈ 4.9 points. Wilson intervals invert the score test using each proposed probability in the variance.',
  ],
  hypotheses: [
    'Power = Φ(−1.96 − δ) + 1 − Φ(1.96 − δ)',
    'Φ is the standard normal cumulative probability. With planned shift δ, subtract δ from each rejection boundary to center the alternative distribution at zero. Add the left and right tail areas. A shift of 2.8 gives about 79.95% power.',
  ],
  experiments: [
    'SE² = p₁(1 − p₁)/n₁ + p₀(1 − p₀)/n₀',
    'For independent groups the variance of a difference adds the variances of both estimates. At 2,000 visitors per arm, SE = √(0.1956 ÷ 2,000) ≈ 0.00989. The interval is 0.02 ± 1.96 × 0.00989, or about 0.06 to 3.94 percentage points.',
  ],
  causality: [
    'Crude lift = effect + 40 × (2q − 1) pp',
    'Here q is the fraction of recipients who are loyal. Controls have loyal fraction 1 − q. Loyal users buy 40 percentage points more often. At q = 0.7 the mix alone adds 16 points. A true effect of −2 points then looks like a 14-point gain.',
  ],
  trees: [
    'Gini = 1 − p² − (1 − p)² = 2p(1 − p)',
    'At six days the left child has 5 cancellations in 6 accounts and the right has 1 in 10. The weighted impurity is (6 × 0.278 + 10 × 0.18) ÷ 16 ≈ 0.217. Subtract this from the parent impurity of 0.469 for a gain near 0.252.',
  ],
  evaluation: [
    'Flag when 5(1 − p) < 30p',
    'For a perfectly calibrated probability and only the two listed error costs, expected flag cost is $5 times the chance of no issue. Expected pass cost is $30 times the chance of an issue. They agree at p = 5/35 ≈ 14.3%. A finite sample or imperfect scores can give a different empirical optimum.',
  ],
  retrieval: [
    'Precision@k = hits / k · Recall@k = hits / 2',
    'At k = 2, one of two passages is relevant. Precision and recall are both 50%. At k = 3, both needed passages appear. Precision rises to 2/3 and recall reaches 1. Adding a fourth irrelevant passage reduces precision to 1/2.',
  ],
  clustering: [
    'Σ‖x − c‖² = Σ‖x − μ‖² + n‖c − μ‖²',
    'For fixed assignments, μ is the group mean. Expand around μ. The cross term disappears because deviations from the mean sum to zero. The first term is fixed, so choosing c = μ minimizes the cost. This proves the update cannot increase error.',
  ],
  forecast: [
    'MAE = Σ |actual − forecast| / cutoffs',
    'If actual sales are 140 loaves, forecasts of 104 and 137 have absolute errors 36 and 3. Repeat at every cutoff before averaging. Keeping signed errors as well reveals persistent underordering that can be invisible in MAE alone.',
  ],
  pipelines: [
    'TV = ½ × Σ |pᵢ − qᵢ|',
    'Moving 20 points of probability from desktop and other to mobile creates a 20-point gain and a combined 20-point loss elsewhere. Halving the absolute changes avoids counting the moved mass twice. The resulting total variation is 0.20.',
  ],
  decisions: [
    'Break-even lift = cost / retained value',
    'Set incremental contribution to zero and divide out the number contacted. Each retained account contributes $80. Outreach costs $2 per person, so 2 ÷ 80 = 0.025. Every extra point of retention across 10,000 people adds 100 accounts and $8,000.',
  ],
}
