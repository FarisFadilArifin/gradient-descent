import { useLabState } from './Lab'
import { useContext, type ReactNode } from 'react'
import { Course, Lab, Formula, Slider, Stats, num, percent, usePlay } from './Lab'
import { lessons } from './course'
import {
  cluster,
  customers,
  demand,
  evaluate,
  flags,
  forecast,
  funnel,
  hypothesis,
  margin,
  split,
  surveys,
} from './caseMath'
import { CodeXml } from 'lucide-react'
import { derivations } from './derivations'

type Range = [name: string, min: number, max: number, step: number, start: number, unit?: string]
const controls: Record<string, [string, Range, Range?]> = {
  framing: [
    'From visit to purchase',
    ['Reach checkout', 5, 80, 1, 32, '%'],
    ['Complete checkout', 10, 100, 1, 60, '%'],
  ],
  python: ['Order audit', ['Cleaning step', 0, 3, 1, 0]],
  sql: ['How joins multiply rows', ['Items in order A', 1, 6, 1, 3]],
  exploration: ['Delivery times', ['Slowest delivery', 60, 180, 5, 75, ' min']],
  vectors: [
    'Feature and weight vectors',
    ['Size', -3, 3, 0.25, -1],
    ['Transit access', -3, 3, 0.25, 1.5],
  ],
  calculus: ['Price and revenue', ['Price', 0, 50, 1, 10, ' USD']],
  pca: ['Projection onto one axis', ['Axis angle', -90, 90, 2, -30, '°']],
  bayes: [
    'Where the flags come from',
    ['Defect rate', 1, 25, 1, 1, '%'],
    ['False alarm rate', 1, 20, 1, 5, '%'],
  ],
  sampling: ['28 repeated surveys', ['Responses per survey', 20, 1000, 20, 60]],
  hypotheses: [
    'Two-sided z-test',
    ['Observed z', -3.5, 3.5, 0.1, 1.5],
    ['Planned effect in SE', 0, 4, 0.1, 2],
  ],
  experiments: ['Estimated conversion lift', ['Visitors per group', 200, 12000, 200, 1000]],
  causality: [
    'Observed vs adjusted lift',
    ['Loyal share of recipients', 10, 90, 5, 70, '%'],
    ['True effect', -10, 10, 1, 2, ' pp'],
  ],
  trees: ['Predicting cancellations', ['Split at active days', 1, 15, 1, 3]],
  evaluation: ['Issue review queue', ['Flag at or above', 10, 90, 5, 60, '%']],
  retrieval: ['Which evidence is included?', ['Passages retrieved', 1, 5, 1, 1]],
  clustering: ['Customer segments', ['Update rounds', 0, 5, 1, 0]],
  forecast: ['Tomorrow’s demand', ['Last observed day', 7, 41, 1, 11]],
  pipelines: ['Customer mix by channel', ['Live mobile share', 10, 80, 2, 30, '%']],
  decisions: [
    'Net contribution scenarios',
    ['Estimated lift', 0, 8, 0.25, 2, ' pp'],
    ['Range on either side', 0.5, 3, 0.25, 1.5, ' pp'],
  ],
}
const A = 'var(--accent)',
  B = 'var(--blue)',
  C = '#e88b4a',
  M = 'var(--muted)',
  I = 'var(--ink)',
  G = 'var(--border)'
const times = (n: number, f: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{f(i)}</g>)
const line = (x: number, y: number, u: number, v: number, color = G, w = 1, dash = '') => (
  <line
    x1={x}
    y1={y}
    x2={u}
    y2={v}
    stroke={color}
    strokeWidth={w}
    strokeDasharray={dash}
    strokeLinecap="round"
  />
)
const label = (
  x: number,
  y: number,
  t: ReactNode,
  c = M,
  size = 15,
  weight = 500,
  anchor: 'start' | 'end' | 'middle' = 'middle',
) => (
  <text x={x} y={y} fill={c} fontSize={size} fontWeight={weight} textAnchor={anchor}>
    {t}
  </text>
)
const dot = (x: number, y: number, c = A, r = 5) => (
  <circle cx={x} cy={y} r={r} fill={c} stroke="var(--paper)" strokeWidth="1.3" />
)
const rect = (x: number, y: number, w: number, h: number, c = A, opacity = 0.16, r = 7) => (
  <rect x={x} y={y} rx={r} width={w} height={h} fill={c} opacity={opacity} />
)
const curve = (n: number, xy: (i: number) => number[], color = A) => (
  <polyline
    points={Array.from({ length: n }, (_, i) => xy(i).join(',')).join(' ')}
    fill="none"
    stroke={color}
    strokeLinejoin="round"
    strokeWidth="3"
  />
)
const dollars = (v: number) => (v < 0 ? '−' : '') + '$' + num(Math.abs(v))
const pp = (v: number) => num(v, 1) + ' pp'
const block = (x: number, y: number, name: string, val: string, c: string, w = 157) => (
  <>
    {rect(x - w / 2, y - 36, w, 76, c, 0.11, 12)}
    {label(x, y - 8, name, c, 14, 600)}
    {label(x, y + 21, val, I, 21, 650)}
  </>
)
function space() {
  return (
    <>
      {times(15, (i) => line(48 + i * 36, 24, 48 + i * 36, 276, 'var(--grid)'))}
      {times(8, (i) => line(48, 24 + i * 36, 552, 24 + i * 36, 'var(--grid)'))}
      {line(48, 150, 552, 150, M)}
      {line(300, 22, 300, 278, M)}
    </>
  )
}
type Case = {
  chart: ReactNode
  stats: [string, string | number][]
  formula: string
  insight: string
  goal: string
  solved: boolean
  code: string
  practice: string
}
function experiment(id: string, a: number, b: number): Case {
  switch (id) {
    case 'framing': {
      const { buyers, starts, earnings } = funnel(a, b)
      const stations = [
        ['Visitors', 10000],
        ['Checkout', starts],
        ['Buyers', buyers],
      ] as const
      const height = [160, 1.6 * a, 0.016 * buyers]
      return {
        chart: (
          <>
            {times(2, (i) => {
              const x = 64 + i * 233,
                y = height[i] / 2,
                z = height[i + 1] / 2,
                col = i === 0 ? B : A
              const ribbon =
                'M' +
                x +
                ' ' +
                (166 - y) +
                ' c105 0 116 ' +
                (y - z) +
                ' 220 ' +
                (y - z) +
                ' v' +
                2 * z +
                ' c-104 0 -115 ' +
                (y - z) +
                ' -220 ' +
                (y - z) +
                'Z'
              return (
                <>
                  <path d={ribbon} fill={col} opacity=".13" />
                  {times(17, (j) => {
                    const t = j / 8 - 1
                    return (
                      <path
                        d={
                          'M' +
                          x +
                          ' ' +
                          (166 + t * y) +
                          ' c105 0 116 ' +
                          t * (z - y) +
                          ' 220 ' +
                          t * (z - y)
                        }
                        stroke={col}
                        strokeWidth="1.2"
                        fill="none"
                        opacity={j === 0 || j === 16 ? 0.95 : 0.36}
                      />
                    )
                  })}
                  {rect(x + 77, 149, 66, 34, 'var(--paper)', 0.96, 16)}
                  {label(x + 110, 172, (i === 0 ? a : b) + '%', col, 17, 670)}
                  {label(x + 110, 271, num(stations[i][1] - stations[i + 1][1]) + ' exit', M, 14)}
                </>
              )
            })}
            {times(3, (i) => {
              const x = 58 + i * 233
              return (
                <>
                  {label(x, 29, stations[i][0])}
                  {label(x, 61, num(stations[i][1]), I, 24, 650)}
                  {rect(x - 6, 166 - height[i] / 2, 12, Math.max(2, height[i]), i === 0 ? B : A, 1, 5)}
                  {line(x, 76, x, 160 - height[i] / 2, G, 1.5, '3 5')}
                </>
              )
            })}
          </>
        ),
        stats: [
          ['Buyers', num(buyers)],
          ['Conversion', num(buyers / 100, 2) + '%'],
          ['Contribution', dollars(earnings)],
        ],
        formula: 'Buyers = 10,000 × ' + a + '% × ' + b + '% = ' + num(buyers),
        insight:
          'A one-point rise in checkout completion would add ' +
          a +
          ' buyers and ' +
          dollars(a * 18) +
          ' at the current checkout volume, if there is room to improve. Contribution is $18 per purchase.',
        goal: 'Reach exactly 2,400 buyers without changing visitor count. Then try another combination.',
        solved: buyers === 2400,
        practice:
          'At the starting rates, improving checkout completion by five percentage points adds 160 sales. Buying 1,000 extra visits at unchanged rates adds 192. Compare the two gains after subtracting the cost of each option. These are forecasts to test.',
        code: 'def contribution(visitors, reach, finish):\n    return visitors * reach * finish * 18\n\nbase = contribution(10000, 0.32, 0.60)\ncheckout_gain = contribution(10000, 0.32, 0.65) - base\ntraffic_gain = contribution(11000, 0.32, 0.60) - base',
      }
    }
    case 'python': {
      const rows = [
        ['A01', '35', 'USD', 'Keep'],
        ['A01', '35', 'USD', 'Retry'],
        ['A02', a >= 2 ? '24' : '2400', a >= 2 ? 'USD' : 'Cents', a >= 2 ? 'Converted' : 'Mixed units'],
        ['A03', '—', 'USD', a === 3 ? 'Flagged' : 'Unknown'],
        ['A04', '35', 'USD', 'Keep'],
      ]
      return {
        chart: (
          <>
            {label(
              300,
              30,
              ['Raw extract', 'Remove exact retries', 'Convert cents to dollars', 'Report coverage'][a],
              I,
              19,
              640,
            )}
            {times(4, (i) => label(87 + i * 138, 72, ['Order', 'Amount', 'Unit', 'Audit'][i]))}
            {rows.map((row, i) => (
              <g key={i} opacity={i === 1 && a >= 1 ? 0.38 : 1}>
                {rect(22, 83 + 40 * i, 556, 36, i === 1 || i === 3 || (i === 2 && a < 2) ? C : A, 0.1)}
                {row.map((t, j) => (
                  <g key={j}>
                    {label(
                      87 + j * 138,
                      107 + i * 40,
                      t,
                      j === 3 ? (i === 3 || i === 1 ? C : A) : I,
                      16,
                    )}
                  </g>
                ))}
                {i === 1 && a >= 1 && line(46, 141, 550, 141, C, 2)}
              </g>
            ))}
          </>
        ),
        stats: [
          ['Unique orders', 4],
          ['Rows kept', a === 0 ? 5 : 4],
          ['Known total', a >= 2 ? '$94' : 'Mixed units'],
        ],
        formula: 'Known sum = $35 + $24 + $35 = $94',
        insight:
          'Three of four unique orders have a recorded amount. The remaining 25% is unknown. A missing price is different from a free order.',
        goal: 'Step through all three cleaning rules. Check why two identical prices remain in the final total.',
        solved: a === 3,
        practice:
          'Start with the raw table shown above, using order_id, amount and unit. Remove only identical rows and fail if any conflicting IDs remain. Track coverage alongside the sum. Rerunning this workflow on the raw extract should give the same answer.',
        code: 'clean = orders.drop_duplicates().copy()\nassert clean.order_id.is_unique\nassert clean.unit.isin(["USD", "Cents"]).all()\nscale = clean.unit.map({"USD": 100, "Cents": 1})\nclean["cents"] = clean.amount * scale\nprint(clean.cents.sum(min_count=1) / 100, clean.cents.notna().mean())',
      }
    }
    case 'sql': {
      return {
        chart: (
          <>
            {label(104, 30, 'Orders', I, 17, 610)}
            {label(303, 30, 'Joined items', I, 17, 610)}
            {label(500, 30, 'Safe totals', I, 17, 610)}
            {times(a, (i) => (
              <>
                {line(171, 102, 243, 60 + i * 29, B, 1.5)}
                {rect(241, 48 + i * 29, 121, 25, B)}
                {label(301, 66 + i * 29, 'A' + (i + 1) + '   ·   $40', B)}
              </>
            ))}
            {line(171, 235, 244, 251, A, 2)}
            {rect(241, 238, 121, 26, A)}
            {label(301, 257, 'B1   ·   $20', A)}
            {block(100, 102, 'Ada · A', '$40', B, 140)}
            {block(100, 235, 'Ben · B', '$20', A, 140)}
            {times(3, (i) =>
              block(
                495,
                83 + i * 86,
                ['Ada', 'Ben', 'Cam'][i],
                ['$40', '$20', '$0'][i],
                i === 0 ? B : i === 1 ? A : M,
                137,
              ),
            )}
          </>
        ),
        stats: [
          ['Joined rows', a + 1],
          ['Naive sum', dollars(40 * a + 20)],
          ['Correct sum', '$60'],
        ],
        formula: 'Overstatement = (' + a + ' − 1) × $40 = ' + dollars(40 * (a - 1)),
        insight:
          'The order amount repeats for every matching item. Cam has no orders. A left join from customers to summarized orders preserves Cam with zero revenue.',
        goal: 'Find how many items in order A make the naive total exactly three times the true total.',
        solved: a === 4,
        practice:
          'Check the output has one row per customer. To add item counts, aggregate items by order_id first. Contrast this grouped query with the running-total window in step four of How it works.',
        code: 'WITH spend AS (\n  SELECT customer_id, SUM(amount) AS total\n  FROM orders GROUP BY customer_id\n)\nSELECT c.customer_id, COALESCE(s.total, 0) AS revenue\nFROM customers c LEFT JOIN spend s\n  ON c.customer_id = s.customer_id;',
      }
    }
    case 'exploration': {
      const data = [10, 15, 15, 20, 20, 20, 20, 25, 25, 30, 30, 35, 40, 45, a],
        mean = data.reduce((x, y) => x + y) / data.length
      const x = (v: number) => 36 + v * 2.9
      return {
        chart: (
          <>
            {line(36, 223, 559, 223, M)}
            {times(7, (i) => label(x(i * 30), 247, i * 30))}
            {label(300, 285, 'Minutes to deliver')}
            {times(data.length, (i) =>
              dot(x(data[i]), 211 - (i - data.indexOf(data[i])) * 16, i === 14 ? C : B, 7),
            )}
            {[25, mean, 45].map((v, i) => (
              <g key={i}>
                {line(x(v), 43 + i * 38, x(v), 222, [A, B, C][i], 1.8, '4 4')}
                {label(
                  x(v),
                  34 + i * 38,
                  ['Median', 'Mean', '90th percentile'][i] + '  ' + num(v, 1),
                  [A, B, C][i],
                  16,
                  600,
                  'start',
                )}
              </g>
            ))}
          </>
        ),
        stats: [
          ['Mean', num(mean, 1)],
          ['Median', 25],
          ['90th percentile', 45],
        ],
        formula: 'Mean = ' + num(mean * 15) + ' / 15 = ' + num(mean, 1) + ' min',
        insight:
          'The middle delivery is the eighth sorted value. Nearest-rank p90 takes the 14th. Only the mean moves as the final delivery changes.',
        goal: 'Make the mean exceed 32 minutes. Watch what happens to the median.',
        solved: mean > 32,
        practice:
          'Estimate staffing load from total minutes. Compare that with the time a typical customer experiences. A tail summary can still miss a severe individual failure, especially in a small sample.',
        code: 'from statistics import mean, median\nfrom math import ceil\nordered = sorted(minutes)\np90 = ordered[ceil(0.9 * len(ordered)) - 1]\nprint(mean(ordered), median(ordered), p90)',
      }
    }
    case 'vectors': {
      const score = 2 * a + b
      const tip = (x: number, y: number, c: string) => (
        <g
          transform={
            'translate(' +
            (300 + 36 * x) +
            ' ' +
            (150 - 36 * y) +
            ') rotate(' +
            (Math.atan2(-y, x) * 180) / Math.PI +
            ')'
          }
        >
          <path d="M0 0 -14 -6 -14 6Z" fill={c} />
        </g>
      )
      return {
        chart: (
          <>
            {space()}
            {line(300, 150, 372, 114, B, 3)}
            {tip(2, 1, B)}
            {line(300, 150, 300 + 36 * a, 150 - 36 * b, A, 3)}
            {a + b !== 0 || a !== 0 ? tip(a, b, A) : dot(300, 150)}
            {label(105, 40, 'x = [' + a + ', ' + b + ']', A, 17, 630)}
            {label(468, 40, 'w = [2, 1]', B, 17, 630)}
            {label(543, 173, 'Size')}
            {label(368, 26, 'Access')}
            {line(300 + a * 36, 150 - b * 36, 300 + score * 14.4, 150 - score * 7.2, C, 1.5, '4 4')}
            {dot(300 + score * 14.4, 150 - score * 7.2, C)}
          </>
        ),
        stats: [
          ['Size term', num(2 * a, 2)],
          ['Access term', num(b, 2)],
          ['Score', num(score, 2)],
        ],
        formula: 'w · x = 2(' + a + ') + 1(' + b + ') = ' + score,
        insight:
          'The orange point is the projection onto the weight direction. Its signed distance from the origin is the score divided by √5.',
        goal: 'Find a nonzero feature vector perpendicular to the weights. Its score will be zero.',
        solved: score === 0 && a !== 0,
        practice:
          'Batch scoring is the same calculation repeated for each row. Change a single entry of the weight vector and predict which rows change before running the multiplication.',
        code: 'import numpy as np\nX = np.array([[1, -2], [2, 1], [-1, 0]])\nw = np.array([2, 1])\nassert X.shape[1] == w.shape[0]\nprint(X @ w)  # [0, 5, -2]',
      }
    }
    case 'calculus': {
      const revenue = (p: number) => p * (100 - 2 * p),
        r = revenue(a),
        d = 100 - 4 * a,
        x = (p: number) => 58 + 9.8 * p,
        y = (v: number) => 247 - 0.16 * v
      const l = Math.max(a - 8, 0),
        h = Math.min(50, a + 8)
      return {
        chart: (
          <>
            {times(6, (i) => (
              <>
                {line(58, y(250 * i), 548, y(250 * i))}
                {label(31, y(250 * i) + 5, 250 * i, M, 13)}
                {label(x(i * 10), 270, i * 10)}
              </>
            ))}
            {label(102, 22, 'Revenue ($)')}
            {label(303, 294, 'Price ($)')}
            {curve(51, (i) => [x(i), y(revenue(i))], B)}
            {line(x(a), y(r), x(a), 247, A, 1.5, '4 5')}
            {line(x(l), y(r + d * (l - a)), x(h), y(r + d * (h - a)), A, 3)}
            {dot(x(a), y(r), A, 7)}
          </>
        ),
        stats: [
          ['Demand', 100 - 2 * a],
          ['Revenue', dollars(r)],
          ['Local slope', d],
        ],
        formula: 'R′(p) = (100 − 2p) − 2p = ' + d,
        insight:
          'The tangent estimates the change per dollar near this price. On this curve, an actual $1 increase changes revenue by the derivative minus $2 because the slope is changing.',
        goal: 'Find the price where the tangent becomes horizontal.',
        solved: d === 0,
        practice:
          'Check an analytic derivative numerically by comparing the function just to either side. Then apply the chain rule to a squared revenue error. The outer square multiplies the inner revenue slope by twice the signed error.',
        code: 'def revenue(p): return p * (100 - 2*p)\np, h = 30, 0.001\nslope = (revenue(p+h) - revenue(p-h)) / (2*h)\nloss_slope = 2 * (revenue(p) - 1100) * slope',
      }
    }
    case 'pca': {
      const u = Math.cos((a * Math.PI) / 180),
        v = Math.sin((a * Math.PI) / 180),
        pts = [
          [125, 75],
          [94, 70],
          [82, 20],
          [76, 56],
          [45, 47],
          [15, -12],
          [6, 30],
          [130, 52],
        ].flatMap(([x, y]) => [
          [x, y],
          [-x, -y],
        ])
      let total = 0,
        kept = 0
      const mapped = pts.map(([x, y], i) => {
        const s = x * u + y * v
        total += x * x + y * y
        kept += s * s
        return (
          <g key={i}>
            {line(300 + x, 150 - y, 300 + u * s, 150 - v * s, M, 1, '4 3')}
            {dot(300 + x, 150 - y, B, 5.5)}
            {dot(300 + u * s, 150 - v * s, A, 4)}
          </g>
        )
      })
      const len = 145 / Math.max(0.7, Math.abs(v))
      return {
        chart: (
          <>
            {space()}
            {line(300 - len * u, 150 + len * v, 300 + len * u, 150 - len * v, A, 2)}
            {mapped}
          </>
        ),
        stats: [
          ['Axis', a + '°'],
          ['Retained', percent(kept / total)],
          ['Lost', percent(1 - kept / total)],
        ],
        formula: 'Retained = Σ(x · u)² / Σ‖x‖² = ' + num(kept / total, 3),
        insight:
          'Blue points are centered observations. Green points are their reconstructions. The dashed distances account for the lost variance.',
        goal: 'Rotate the line until more than 95% of the variance is retained.',
        solved: kept / total > 0.95,
        practice:
          'The singular value decomposition gives the best axis directly. Fit this on training data and save the mean and direction for inference. Compare against the reconstruction from your chosen angle.',
        code: 'import numpy as np\ncentered = X - X.mean(axis=0)\n_, s, vt = np.linalg.svd(centered, full_matrices=False)\naxis = vt[0]\nreconstructed = np.outer(centered @ axis, axis) + X.mean(axis=0)\nprint(s[0]**2 / (s @ s))',
      }
    }
    case 'bayes': {
      const { trueFlags: t, falseFlags: f, precision: p } = flags(a, b)
      return {
        chart: (
          <>
            {[75, 211].map((y, i) => (
              <g key={i}>
                {line(94, 144, 257, y, i ? C : A, 2)}
                {line(269, y, 494, y, i ? C : A, 2)}
                {label(379, y - 9, i ? b + '%' : '95%', i ? C : A, 14, 650)}
                {block(
                  253,
                  y,
                  i ? 'Good parts' : 'Defects',
                  num(i ? 10000 - 100 * a : 100 * a),
                  i ? C : A,
                  144,
                )}
                {block(498, y, i ? 'False flags' : 'True flags', num(i ? f : t), i ? C : A, 135)}
              </g>
            ))}
            {block(88, 144, 'All parts', '10,000', B, 128)}
            {rect(44, 274, 512, 13, C, 0.9)}
            {rect(44, 274, 512 * p, 13, A, 1)}
          </>
        ),
        stats: [
          ['True flags', num(t)],
          ['False flags', num(f)],
          ['Precision', percent(p)],
        ],
        formula: 'P(defect | flag) = ' + t + ' / (' + t + ' + ' + f + ')',
        insight:
          'Sensitivity is fixed at 95%. Among flagged parts, ' +
          percent(p) +
          ' are defective. A lower false-alarm rate can reduce the number of good parts sent to manual inspection.',
        goal: 'Keep defects at 1%. Can you get precision above 45% by changing the false-alarm rate?',
        solved: a === 1 && p > 0.45,
        practice:
          'Write the joint probabilities for all four outcomes. They must add to one. For each flag, compare the cost of manual inspection with the expected cost of missing a defect.',
        code: 'def precision(prior, sensitivity, false_alarm):\n    hit = prior * sensitivity\n    false_flag = (1 - prior) * false_alarm\n    return hit / (hit + false_flag)\nprint(precision(0.01, 0.95, 0.05))',
      }
    }
    case 'sampling': {
      const trials = surveys(a),
        covered = trials.filter((t) => t.covered).length,
        x = (p: number) => 30 + p * 540
      return {
        chart: (
          <>
            {times(6, (i) => (
              <>
                {line(x(i / 5), 22, x(i / 5), 265, i === 3 ? A : G, 1.5, '3 4')}
                {label(x(i / 5), 286, i * 20 + '%')}
              </>
            ))}
            {trials.map(({ lo, hi, p, covered }, i) => (
              <g key={i}>
                {line(x(lo), 30 + 8.4 * i, x(hi), 30 + 8.4 * i, covered ? B : C, 2)}
                {dot(x(p), 30 + 8.4 * i, covered ? B : C, 3.7)}
              </g>
            ))}
            {label(x(0.6), 16, 'True support', A, 14, 600)}
          </>
        ),
        stats: [
          ['Surveys', 28],
          ['Cover 60%', covered],
          ['Std. error', pp(100 * Math.sqrt(0.24 / a))],
        ],
        formula: 'SE = √(0.6 × 0.4 / ' + a + ')',
        insight:
          'Each blue interval includes 60%. Orange intervals miss. A larger sample reduces expected width. The number covering the truth can fluctuate across batches.',
        goal: 'Increase the survey size until the standard error falls below two percentage points.',
        solved: a > 600,
        practice:
          'Wilson intervals stay within the valid probability range even when a sample has few successes. Recreate a single row by replacing yes and n with your survey counts. Sample repeatedly to estimate coverage.',
        code: 'def wilson(yes, n, z=1.96):\n    p = yes/n\n    d = 1 + z*z/n\n    mid = (p + z*z/(2*n))/d\n    half = z * ((p*(1-p) + z*z/(4*n))/n)**0.5/d\n    return mid - half, mid + half',
      }
    }
    case 'hypotheses': {
      const { p, power } = hypothesis(a, b)
      const x = (v: number) => 220 + 45 * v,
        y = (v: number, mu: number) => 239 - 145 * Math.exp(-0.5 * (v - mu) ** 2)
      return {
        chart: (
          <>
            {label(149, 26, 'Null model', B, 16, 620)}
            {label(431, 26, 'Planned alternative', A, 16, 620)}
            {times(221, (i) => {
              const v = i * 0.05 - 4
              return (
                <>
                  {Math.abs(v) >= Math.abs(a) && line(x(v), 239, x(v), y(v, 0), B, 1.35)}
                  {Math.abs(v) >= 1.96 && line(x(v), 239, x(v), y(v, b), A, 1.05)}
                </>
              )
            })}
            {curve(221, (i) => [x(i * 0.05 - 4), y(i * 0.05 - 4, 0)], B)}
            {curve(221, (i) => [x(i * 0.05 - 4), y(i * 0.05 - 4, b)], A)}
            {[-1.96, 1.96].map((v) => (
              <g key={v}>
                {line(x(v), 82, x(v), 239, M, 1.5, '4 5')}
                {label(x(v), 74, v)}
              </g>
            ))}
            {line(x(a), 89, x(a), 239, C, 2)}
            {dot(x(a), y(a, 0), C)}
            {line(40, 239, 535, 239, M)}
            {times(12, (i) => label(x(i - 4), 262, i - 4))}
            {label(300, 293, 'Standard errors from zero · orange marks observed z')}
          </>
        ),
        stats: [
          ['Observed z', num(a, 1)],
          ['P-value', num(p, 4)],
          ['Power', num(100 * power, 2) + '%'],
        ],
        formula: 'p = 2 × P(Z ≥ ' + num(Math.abs(a), 1) + ') ≈ ' + num(p, 4),
        insight:
          'Blue shading measures evidence under the null. Green shading is the chance to reject under the planned alternative. Changing the observed z alone leaves power unchanged.',
        goal: 'Make the test reject at 5% and set the planned effect high enough for at least 80% power.',
        solved: p < 0.05 && power >= 0.8,
        practice:
          'Imagine a standard error of two minutes. A true improvement of four minutes shifts the reference curve by two standard errors. Plan the effect size using a meaningful improvement, independently of your observed z. Report the effect in minutes and its interval alongside the test.',
        code: 'from statistics import NormalDist\nphi = NormalDist().cdf\nz, shift = 2, 2.8\np = 2 * phi(-abs(z))\npower = phi(-1.96-shift) + phi(shift-1.96)\nprint(p, power)',
      }
    }
    case 'experiments': {
      const e = margin(a),
        x = (v: number) => 300 + 26 * (v - 2)
      return {
        chart: (
          <>
            {rect(x(1), 78, x(11) - x(1), 140, A, 0.08)}
            {line(x(0), 60, x(0), 228, M, 1.5, '3 4')}
            {line(x(1), 78, x(1), 228, A, 1.5, '3 4')}
            {label(x(0) - 5, 44, 'No lift', M, 15, 550, 'end')}
            {label(x(1) + 6, 66, 'Worthwhile from +1 pp', A, 15, 550, 'start')}
            {line(x(2 - e), 150, x(2 + e), 150, B, 5)}
            {dot(x(2), 150, B, 9)}
            {times(2, (i) => {
              const v = 2 + (i ? e : -e)
              return (
                <>
                  {line(x(v), 136, x(v), 164, B, 2)}
                  {label(x(v), i ? 190 : 122, pp(v), I, 16)}
                </>
              )
            })}
            {line(40, 228, 560, 228)}
            {times(11, (i) => label(40 + i * 52, 249, i * 2 - 8))}
            {label(300, 282, 'Treatment − control (percentage points)')}
          </>
        ),
        stats: [
          ['Control', '10%'],
          ['Treatment', '12%'],
          ['95% margin', '±' + pp(e)],
        ],
        formula: '95% interval ≈ 2 pp ± ' + pp(e),
        insight:
          'Hold both rates fixed to isolate sample size. ' +
          (e < 1
            ? 'The interval clears the launch hurdle.'
            : e < 2
              ? 'The interval excludes zero but still includes small gains.'
              : 'The interval includes zero. Harm remains plausible.'),
        goal: 'Make the lower bound exceed one percentage point by increasing the planned group size.',
        solved: e < 1,
        practice:
          'In a real experiment, rates fluctuate. Plan sample size for a target power before collecting data. Do not keep adding people until a fixed-horizon interval clears the threshold. The calculation assumes independent groups and sufficiently large counts.',
        code: 'def lift_interval(n):\n    se = (0.10*0.90/n + 0.12*0.88/n)**0.5\n    return 0.02 - 1.96*se, 0.02 + 1.96*se',
      }
    }
    case 'causality': {
      const rates = [20 + 0.4 * a + b, 60 - 0.4 * a, 40 + b, 40],
        diff = rates[0] - rates[1]
      return {
        chart: (
          <>
            {label(165, 32, 'Observed mix', I, 18, 620)}
            {label(434, 32, 'Equal mix', I, 18, 620)}
            {times(4, (i) => {
              const x = 111 + (i % 2) * 107 + Math.floor(i / 2) * 268,
                y = 243 - rates[i] * 2.55
              return (
                <>
                  {rect(x - 32, y, 64, 243 - y, i % 2 ? B : A, 0.78)}
                  {label(x, y - 11, num(rates[i], 1) + '%', I, 16, 600)}
                  {label(x, 271, i % 2 ? 'Control' : 'Offer')}
                </>
              )
            })}
            {line(40, 243, 560, 243)}
          </>
        ),
        stats: [
          ['Observed lift', pp(diff)],
          ['Adjusted', pp(b)],
          ['Bias', pp(diff - b)],
        ],
        formula: 'Adjusted = ½ × (' + (60 + b) + ' − 60) + ½ × (' + (20 + b) + ' − 20)',
        insight:
          'Baseline purchase rates are 60% for loyal and 20% for occasional users. Loyal users are ' +
          a +
          '% of recipients and ' +
          (100 - a) +
          '% of controls. The adjusted comparison gives both groups the same mix.',
        goal: 'Make the offer harmful within each group while the observed comparison still looks positive.',
        solved: b < 0 && diff > 0,
        practice:
          'Calculate a weighted average of within-group differences. This works here because the simulator has only one confounder. In observational data, explain what unrecorded factors might still affect both assignment and outcome.',
        code: 'def standardized_lift(treated, control, weights):\n    return sum(w*(t-c) for t, c, w in zip(treated, control, weights))\nprint(standardized_lift([0.62, 0.22], [0.60, 0.20], [0.5, 0.5]))',
      }
    }
    case 'trees': {
      const { groups, gain } = split(a)
      return {
        chart: (
          <>
            {line(300, 76, 154, 163, B, 2)}
            {line(300, 76, 446, 163, A, 2)}
            {block(300, 57, 'Active days', '≤ ' + a + ' days?', B, 188)}
            {groups.map((group, i) => {
              const x = 154 + 292 * i,
                yes = group.filter(Boolean).length
              return (
                <g key={i}>
                  {label(x, 135, i ? 'No' : 'Yes', i ? A : B, 16, 630)}
                  {block(
                    x,
                    190,
                    group.length + ' accounts',
                    percent(yes / group.length) + ' cancel',
                    i ? A : B,
                    236,
                  )}
                  {times(group.length, (k) =>
                    dot(x + (k - (group.length - 1) / 2) * 15, 256, group[k] ? C : B, 6),
                  )}
                </g>
              )
            })}
            {label(300, 292, 'Orange = cancel   ·   Blue = stay')}
          </>
        ),
        stats: [
          ['Left size', a],
          ['Right size', 16 - a],
          ['Gini gain', num(gain, 3)],
        ],
        formula: 'Gain = G(parent) − (' + a + ' × G(left) + ' + (16 - a) + ' × G(right)) / 16',
        insight:
          'High gain means the split creates more homogeneous groups. A pure but tiny leaf may change the weighted impurity very little.',
        goal: 'Find the split that reduces Gini impurity by more than 0.25.',
        solved: gain > 0.25,
        practice:
          'Sort the labels by active days. Try every boundary between distinct values and compare the gains. In practice the chosen split is optimistic because you searched many thresholds on the same examples.',
        code: 'def gini(labels):\n    p = sum(labels) / len(labels)\n    return 2*p*(1-p)\n\ndef gain(y, k):\n    return gini(y) - (k*gini(y[:k]) + (len(y)-k)*gini(y[k:])) / len(y)',
      }
    }
    case 'evaluation': {
      const { tp, fp, fn, tn, cost } = evaluate(a)
      return {
        chart: (
          <>
            {label(248, 36, 'Actual issue', I, 16, 600)}
            {label(448, 36, 'No issue', I, 16, 600)}
            {label(80, 111, 'Flagged')}
            {label(80, 222, 'Passed')}
            {[tp, fp, fn, tn].map((v, i) => {
              const x = 248 + (i % 2) * 200,
                y = i < 2 ? 105 : 218,
                c = i === 0 || i === 3 ? A : C
              return (
                <g key={i}>
                  {rect(x - 95, y - 50, 190, 102, c, 0.1 + v * 0.025, 10)}
                  {label(x, y, v, I, 25, 680)}
                  {label(x, y + 28, ['Caught', 'False alarm', 'Missed', 'Cleared'][i], c, 15, 600)}
                </g>
              )
            })}
          </>
        ),
        stats: [
          ['Precision', percent(tp / (tp + fp))],
          ['Recall', percent(tp / (tp + fn))],
          ['Error cost', dollars(cost)],
        ],
        formula: fp + ' × $5 + ' + fn + ' × $30 = ' + dollars(cost),
        insight:
          'The lower the threshold, the more cases enter the queue. Here ' +
          (tp + fp) +
          ' of 20 require review. Misses cost six times a false alarm.',
        goal: 'Bring total error cost down to $40 on this validation sample.',
        solved: cost === 40,
        practice:
          'Treat these 20 rows as a validation exercise. Keep the final test set separate. List cost, capacity and recall at each threshold so a reviewer can see which tradeoff drove the decision.',
        code: 'def costs(rows, threshold):\n    fp = sum(score >= threshold and not y for score, y in rows)\n    fn = sum(score < threshold and y for score, y in rows)\n    return 5*fp + 30*fn',
      }
    }
    case 'retrieval': {
      const hits = 1 + Number(a >= 3)
      return {
        chart: (
          <>
            {label(300, 27, '“Can I return a sale item after 20 days?”', I, 18, 610)}
            {[
              'Returns accepted within 30 days',
              'Returns shipping address',
              'Sale items are final sale',
              'Tracking a shipment',
              'Payment methods',
            ].map((s, i) => {
              const y = 51 + i * 48,
                ok = i === 0 || i === 2,
                c = ok ? A : C
              return (
                <g key={s} opacity={i < a ? 1 : 0.51}>
                  {rect(25, y, 550, 40, i < a ? c : M, i < a ? 0.13 : 0.05)}
                  {label(48, y + 26, i + 1)}
                  {label(74, y + 26, s, I, 15, 520, 'start')}
                  {label(455, y + 26, [0.94, 0.89, 0.82, 0.69, 0.51][i], M, 14)}
                  {label(530, y + 26, ok ? 'Useful' : 'Noise', c, 14, 600)}
                </g>
              )
            })}
          </>
        ),
        stats: [
          ['Retrieved', a],
          ['Precision', percent(hits / a)],
          ['Recall', percent(hits / 2)],
        ],
        formula: 'Recall@' + a + ' = ' + hits + ' / 2',
        insight:
          'Cosine scores rank five snippets. Two are needed to explain the general deadline and the exception. ' +
          (a < 3
            ? 'Without the exception a confident answer could be wrong.'
            : 'The exception overrides the general deadline. Cite both passages.'),
        goal: 'Retrieve both necessary facts using the smallest possible number of passages.',
        solved: a === 3,
        practice:
          'A phrase match can rank a shipping address above the exception that changes the answer. Add human relevance labels for each query and evaluate both the retrieval and the final response. For conflicting or incomplete policy text, escalate.',
        code: 'def metrics(ranked_ids, relevant, k):\n    chosen = ranked_ids[:k]\n    hits = len(set(chosen) & relevant)\n    return hits / len(chosen), hits / len(relevant)\nprint(metrics([1, 2, 3, 4, 5], {1, 3}, 3))',
      }
    }
    case 'clustering': {
      const { ids, centers, error } = cluster(a),
        x = (v: number) => 168 + v * 72,
        y = (v: number) => 178 - v * 48
      return {
        chart: (
          <>
            {line(45, 20, 45, 265, M)}
            {line(45, 265, 563, 265, M)}
            {label(100, 21, 'Spending')}
            {label(305, 290, 'Visit frequency')}
            {customers.map(([u, v], i) => {
              const c = centers[ids[i]],
                col = ids[i] ? A : B
              return (
                <g key={i}>
                  <g opacity=".36">{line(x(u), y(v), x(c[0]), y(c[1]), col)}</g>
                  {dot(x(u), y(v), col, 5.4)}
                </g>
              )
            })}
            {centers.map(([u, v], i) => (
              <g key={i}>
                {dot(x(u), y(v), I, 10)}
                {dot(x(u), y(v), i ? A : B, 6)}
              </g>
            ))}
          </>
        ),
        stats: [
          ['Blue group', ids.filter((i) => !i).length],
          ['Green group', ids.filter(Boolean).length],
          ['Squared error', num(error, 1)],
        ],
        formula: 'Error = Σ ‖customer − assigned center‖²',
        insight:
          'The large outlined dots are centers. Each update moves them to the current group means and reassigns points. Unchanged error can indicate convergence.',
        goal: 'Advance the updates until assignments stabilize. Compare two consecutive rounds after round three.',
        solved: a >= 4,
        practice:
          'Run several initializations and compare the errors and cluster memberships. If a center receives no points, keep its old position or explicitly reinitialize it. Record your rule.',
        code: 'import numpy as np\nfor _ in range(5):\n    dist = ((X[:, None, :] - centers[None, :, :])**2).sum(axis=2)\n    group = dist.argmin(axis=1)\n    for j in range(len(centers)):\n        if (group == j).any():\n            centers[j] = X[group == j].mean(axis=0)',
      }
    }
    case 'forecast': {
      const { actual, mean, seasonal } = forecast(a)
      const x = (i: number) => 42 + 12.5 * i,
        y = (v: number) => 250 - 2.2 * (v - 70)
      return {
        chart: (
          <>
            {times(5, (i) => (
              <>
                {line(42, y(80 + i * 20), 555, y(80 + i * 20))}
                {label(22, y(80 + i * 20) + 5, 80 + i * 20)}
              </>
            ))}
            {rect(x(a - 7), 32, 82, 215, B, 0.07)}
            {curve(a, (i) => [x(i), y(demand[i])], B)}
            {line(x(a), 36, x(a), 250, M, 1.5, '3 4')}
            {dot(x(a), y(mean), C, 6)}
            {dot(x(a), y(seasonal), A, 6)}
            <circle cx={x(a)} cy={y(actual)} r="9" fill="none" stroke={I} strokeWidth="2" />
            {label(145, 22, '● Mean', C)}
            {label(290, 22, '● Last week', A)}
            {label(445, 22, '○ Actual', I)}
            {times(6, (i) => label(x(i * 7 + 6), 266, 7 * (i + 1)))}
            {label(300, 292, 'Day · loaves sold')}
          </>
        ),
        stats: [
          ['Next day', actual],
          ['Mean error', num(Math.abs(actual - mean), 1)],
          ['Weekly error', Math.abs(actual - seasonal)],
        ],
        formula: 'Prediction for day ' + (a + 1) + ' = ' + num(mean, 1) + ' or ' + seasonal,
        insight:
          'The shaded week supplies both forecasts. The white ring reveals the actual next observation for scoring only. The reported errors are absolute differences in loaves.',
        goal: 'Find a forecast day when the weekly baseline misses by fewer than 5 loaves and the mean misses by over 20.',
        solved: Math.abs(actual - seasonal) < 5 && Math.abs(actual - mean) > 20,
        practice:
          'Score every available forecast, including quiet days. Average the absolute errors and inspect residuals by weekday. A winning baseline should improve the measure that affects ordering decisions.',
        code: 'def backtest(y):\n    for t in range(7, len(y)):\n        mean = sum(y[t-7:t]) / 7\n        yield abs(y[t]-mean), abs(y[t]-y[t-7])\nerrors = list(backtest(demand))',
      }
    }
    case 'pipelines': {
      const live = [a, (100 - a) * 0.7, (100 - a) * 0.3],
        base = [30, 49, 21]
      return {
        chart: (
          <>
            {label(225, 27, 'Training', B, 16, 650)}
            {label(372, 27, 'Live', A, 16, 650)}
            {times(3, (i) => {
              const y = 58 + i * 80
              return (
                <>
                  {label(79, y + 23, ['Mobile', 'Desktop', 'Other'][i])}
                  {[base[i], live[i]].map((v, j) => (
                    <g key={j}>
                      {rect(143, y + 25 * j, 4.4 * v, 18, j ? A : B, 0.86, 4)}
                      {label(156 + 4.4 * v, y + 15 + j * 25, num(v, 1) + '%', I, 14, 550, 'start')}
                    </g>
                  ))}
                </>
              )
            })}
          </>
        ),
        stats: [
          ['Training mobile', '30%'],
          ['Live mobile', a + '%'],
          ['Variation', num(Math.abs(a - 30) / 100, 2)],
        ],
        formula: 'TV = ½ × Σ |live share − training share|',
        insight:
          'Desktop and other traffic split the remaining volume 70/30. ' +
          (Math.abs(a - 30) >= 20
            ? 'The illustrative 0.20 investigation threshold is reached. Check telemetry and wait for outcome evidence before retraining.'
            : 'This shift is below the example investigation threshold.'),
        goal: 'Trigger the investigation rule by changing the live traffic mix.',
        solved: Math.abs(a - 30) >= 20,
        practice:
          'Before reacting, check sample counts and instrumentation. Segment error and calibration by device after labels arrive. Document who owns alerts, how to reproduce a prediction and how to restore the previous version.',
        code: 'def variation(reference, live):\n    assert reference.keys() == live.keys()\n    return sum(abs(live[k]-reference[k]) for k in live) / 2\n# Both input dictionaries contain shares summing to 1.',
      }
    }
    default: {
      const cash = (v: number) => v * 8000 - 20000,
        x = (v: number) => 245 + v * 0.0038
      return {
        chart: (
          <>
            {line(x(0), 35, x(0), 268, M, 1.5, '4 4')}
            {label(x(0), 24, 'Break-even')}
            {times(3, (i) => {
              const val = cash(a + (i - 1) * b),
                y = 72 + i * 77
              return (
                <>
                  {label(59, y + 5, ['Low', 'Central', 'High'][i])}
                  {rect(
                    Math.min(x(0), x(val)),
                    y - 12,
                    Math.abs(val) * 0.0038,
                    24,
                    val < 0 ? C : A,
                    0.79,
                    4,
                  )}
                  {label(
                    x(val) + (val < 0 ? -8 : 8),
                    y + 5,
                    dollars(val),
                    I,
                    15,
                    620,
                    val < 0 ? 'end' : 'start',
                  )}
                </>
              )
            })}
            {label(300, 290, 'Incremental contribution after outreach cost')}
          </>
        ),
        stats: [
          ['Cost', '$20,000'],
          ['Break-even', '2.5 pp'],
          ['Net', dollars(cash(a))],
        ],
        formula: '10,000 × (' + num(a, 2) + '% × $80 − $2)',
        insight:
          'The stress range spans ' +
          pp(a - b) +
          ' to ' +
          pp(a + b) +
          '. ' +
          (a - b > 2.5
            ? 'Even the low scenario is profitable under these assumptions.'
            : 'The low scenario does not cover the outreach cost.'),
        goal: 'Find an estimate with a positive central return but a loss in the low scenario.',
        solved: a > 2.5 && a - b < 2.5,
        practice:
          'Write three sentences. State the action and central value, name the downside and explain how you would limit it. End with a decision rule for scaling a randomized pilot. Audit the impact on different groups before launch.',
        code: 'def net(lift, contacts=10_000, value=80, unit_cost=2):\n    return contacts * (lift * value - unit_cost)\nfor effect in (0.015, 0.03, 0.045):\n    print(effect, net(effect))',
      }
    }
  }
}

export function Foundation() {
  const data = lessons[useContext(Course).id]
  const [title, first, second] = controls[data.id]
  const [a, setA] = useLabState('a', first[4]),
    [b, setB] = useLabState('b', second?.[4] ?? 0)
  const result = experiment(data.id, a, b)
  const player = usePlay(
    () => setA((v) => Math.min(first[2], Number((v + first[3]).toFixed(5)))),
    a >= first[2],
    Math.max(100, Math.min(1200, (6500 * first[3]) / (first[2] - first[1]))),
  )
  function slider([label, min, max, step, , suffix]: Range, v: number, set: (x: number) => void) {
    return (
      <Slider
        label={label}
        min={min}
        max={max}
        step={step}
        value={v}
        display={v + (suffix ?? '')}
        onChange={set}
      />
    )
  }
  return (
    <Lab
      title={title}
      icon={data.icon}
      player={player}
      heading="Experiment settings"
      reset={() => {
        setA(first[4])
        setB(second?.[4] ?? 0)
      }}
      replay={() => setA(first[1])}
      controls={
        <>
          {slider(first, a, setA)}
          {second && slider(second, b, setB)}
          <p>{result.insight}</p>
        </>
      }
      stats={<Stats items={result.stats} />}
      math={
        <>
          <Formula>{derivations[data.id][0]}</Formula>
          <p>{derivations[data.id][1]}</p>
          <h3>Your calculation</h3>
          <Formula>{result.formula}</Formula>
        </>
      }
      challenge={result.goal}
      success={result.solved}
      detail={
        <section className="paper notebook">
          <h3 className="row">
            <CodeXml />
            In practice
          </h3>
          <p>{result.practice}</p>
          <details>
            <summary>{data.id === 'sql' ? 'SQL' : 'Python'} example</summary>
            <pre>
              <code>{result.code}</code>
            </pre>
          </details>
        </section>
      }
    >
      <svg
        className="caseChart"
        viewBox="0 0 600 304"
        role="img"
        aria-label={title + '. ' + result.stats.map((v) => v.join(' ')).join('. ')}
      >
        {result.chart}
      </svg>
    </Lab>
  )
}
