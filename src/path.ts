import { tracks } from './tracks.ts'
import { deep } from './deep.ts'
import { positionTable } from './chessCode.ts'
import { sceneTable } from './visionCode.ts'
import { movieCsv, sensorCsv } from './applied.ts'
export const modules = [
  {
    title: 'Data foundations',
    color: '#55e6c1',
    intro: 'How much did the shop actually sell this week?',
    ids: ['framing', 'python', 'sql', 'exploration'],
    project: 'Audit a store’s revenue',
    brief:
      'The store may have counted some orders twice. Use order_id to spot repeats. Check for missing prices and convert cents to dollars before you add.',
    tasks: [
      'Load the CSV in pandas. Report the row count, unique IDs, missing amounts and duplicate conflicts.',
      'Write SQL to produce one row per order, normalize units and summarize known revenue by channel.',
      'Reconcile both tools. Explain whether the total is complete and what to request from finance.',
    ],
    check:
      'There are 53 rows and 50 distinct orders. Three are exact retries. After deduplication, 48 orders have known amounts. Known revenue is $1,626, with $820 from direct and $806 from search. Orders 23 and 46 have unknown amounts. Summing distinct amounts would incorrectly combine different orders.',
  },
  {
    title: 'Mathematics for ML',
    color: '#ba99ff',
    intro: 'Can we describe two changing sensor readings with one number?',
    ids: ['vectors', 'calculus', 'pca', 'gradient-descent'],
    project: 'Compress sensor readings',
    brief:
      'The device can send only one number at a time. Can you use it to rebuild both sensor readings? Measure how much you lose.',
    tasks: [
      'Use the first 60 readings to estimate column means. Center both sets using those means.',
      'Compute the covariance matrix and leading unit eigenvector. Project each row onto it and reconstruct both channels.',
      'Compare held-out mean squared reconstruction error with always predicting training means. Plot residuals over time.',
    ],
    check:
      'The two channels move together, so the leading axis should point in the same direction on both coordinates, up to an overall sign flip. Reconstruct with (x · u)u plus the training mean. A sign flip should leave the result unchanged.',
  },
  {
    title: 'Probability & statistics',
    color: '#ffb660',
    intro: 'How much should you trust a result that could have happened by chance?',
    ids: ['bayes', 'sampling', 'hypotheses', 'experiments', 'causality'],
    project: 'Evaluate a checkout test',
    brief:
      'The shop needs one extra sale per 100 visitors to pay for a new checkout. Each row counts a separate group that tried one version. Is the change worth it?',
    tasks: [
      'Pool successes and visitors by assignment. Compute absolute and relative conversion lift.',
      'Build an approximate independent two-proportion 95% interval. Compare its lower end with zero and the one-point launch hurdle.',
      'Check mobile and desktop separately, then write a recommendation with one guardrail.',
    ],
    check:
      'Each arm has 2,000 visitors. The rates are 10% and 12%. A two-point estimate has a large-sample interval of about 0.06 to 3.94 percentage points. The lower end falls short of the one-point business hurdle.',
  },
  {
    title: 'Predictive modeling',
    color: '#70b3ff',
    intro: 'Can we predict a rent amount or the chance that someone cancels?',
    ids: ['linear-regression', 'logistic-regression', 'trees', 'gradient-boosting'],
    project: 'Predict subscription churn',
    brief:
      'Who might cancel next month? Use only what was known on the day of the prediction. Compare models and explain who you would contact first.',
    tasks: [
      'Hold out the last 60 customer IDs. On earlier rows, compare a constant probability, logistic regression and a shallow decision tree using cross-validation.',
      'Report validation log loss and plot cancellation rate by activity. Explain one learned split or coefficient.',
      'Freeze the model, evaluate once on held-out rows and list two risks before deployment.',
    ],
    check:
      'Use only prior activity and ticket counts as features. The ID defines the split. Cancellation is more common among low-activity accounts in this simulation. Trial outreach separately because risk alone does not measure who will benefit.',
  },
  {
    title: 'Model evaluation',
    color: '#ff907a',
    intro: 'Will yesterday’s best model still work tomorrow?',
    ids: ['overfitting', 'regularization', 'hyperparameter-search', 'evaluation'],
    project: 'Design a review queue',
    brief:
      'Reviewers can check only one in four cases in each group. A false alarm costs $5 and a missed problem costs $30. Use each case’s score and outcome to choose a rule.',
    tasks: [
      'Use only validation rows to tabulate confusion matrices over thresholds in steps of 0.05.',
      'Choose the least expensive feasible threshold. Record a tie rule and compare with never flagging anything.',
      'Apply the frozen threshold on test data. Report cost, recall and whether queue capacity still holds.',
    ],
    check:
      'Check capacity using (TP + FP) divided by all rows. Compute cost as 5 × FP + 30 × FN. Test volume can exceed the validation budget. Propose a top-score queue with a hard limit when capacity is strict.',
  },
  {
    title: 'Deep learning',
    color: '#ed91cb',
    intro: 'How does a network turn a signal into a prediction and learn from a mistake?',
    ids: [
      'neural-networks',
      'activations',
      'backpropagation',
      'optimizers',
      'convolution',
      ...deep.map((d) => d.id),
    ],
    project: 'Learn a nonlinear boundary',
    brief:
      'An alarm goes off inside a circle. You have pairs of noisy sensor readings and a record of when the alarm rang. Can a network find the circle?',
    tasks: [
      'Plot x and y by label, split by the provided partition and fit a linear logistic baseline.',
      'Train a small network with two hidden ReLU layers, a single logit and binary cross-entropy. Plot training and validation loss.',
      'Compare with logistic regression using x² + y². Plot a probability grid and explain which approach you would maintain.',
    ],
    check:
      'The alarm depends mostly on radius. A straight boundary struggles. A network can approximate a circle with many linear regions. The engineered radius feature gives a simple strong alternative. Compare across seeds before drawing conclusions.',
  },
  {
    title: 'Language models',
    color: '#91a3ff',
    intro: 'How can one earlier word change what a model says next?',
    ids: ['attention', 'attention-in-context', 'transformers', 'retrieval'],
    project: 'Audit a support assistant',
    brief:
      'Can the assistant find the right passage? Each row shows a question, a search result, its rank and a person’s judgment of its usefulness. Find out whether reading more results would help.',
    tasks: [
      'For each question, compute precision and recall at k = 1, 2 and 3. Count relevant passages within the supplied pool.',
      'Average each metric equally across questions. Choose a context budget and identify the hardest query.',
      'Draft an answer with a passage ID for each claim, then write an unanswerable question and a refusal rule.',
    ],
    check:
      'One shipping passage is relevant to shipping and a second is a distractor with a similar keyword. The warranty query needs two complementary facts. At k = 3 all annotated evidence is available. Check that generated claims use it correctly.',
  },
  {
    title: 'Data science in practice',
    color: '#6bd8e5',
    intro: 'What decision should we make when the data changes?',
    ids: ['clustering', 'forecast', 'pipelines', 'decisions'],
    project: 'Plan bakery production',
    brief:
      'The bakery has to order by closing time. Each missing loaf costs $3 and each leftover costs $1. Save the last two weeks to check your ordering rule.',
    tasks: [
      'Chart demand by weekday. Compare one-day-ahead seven-day means and weekly seasonal forecasts using rolling cutoffs before day 71.',
      'Choose a production buffer using historical errors and the asymmetric cost. Freeze the rule and report cost on days 71–84.',
      'Write a one-page memo with a forecast, uncertainty, a monitoring rule and an owner for responding to missed targets.',
    ],
    check:
      'With a $3 shortage penalty and a $1 surplus penalty, an optimal order targets the conditional 75th percentile under these costs. Estimate a buffer from past residuals. Inspect the level shift in week nine before assuming an older error distribution still applies.',
  },
  ...tracks,
]

export function dataset(index: number) {
  const n = (length: number, f: (i: number) => string) => Array.from({ length }, (_, i) => f(i + 1))
  let seed = 415
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  switch (index) {
    case 8:
      return positionTable
    case 9:
      return sceneTable
    case 10:
      return movieCsv
    case 11:
      return sensorCsv
    case 0: {
      const rows = n(50, (i) =>
        [
          i,
          i % 2 ? 'search' : 'direct',
          i % 23 === 0 ? '' : (14 + ((7 * i) % 39)) * (i % 3 ? 1 : 100),
          i % 3 ? 'usd' : 'cents',
        ].join(','),
      )
      return ['order_id,channel,amount,unit', ...rows, ...rows.slice(0, 3)].join('\n')
    }
    case 1:
      return [
        'reading,a,b',
        ...n(80, (i) => {
          const x = 15 + 8 * Math.sin(i * 0.24) + rand()
          return [i, x.toFixed(2), (x * 0.78 + rand() * 3).toFixed(2)].join(',')
        }),
      ].join('\n')
    case 2:
      return 'variant,device,visitors,buyers\ncontrol,mobile,1200,96\ncontrol,desktop,800,104\ntreatment,mobile,1200,120\ntreatment,desktop,800,120'
    case 3:
      return [
        'customer_id,active_days,tickets,cancelled',
        ...n(300, (i) => {
          const days = Math.floor(rand() * 30),
            tickets = Math.floor(rand() * 6)
          return [
            i,
            days,
            tickets,
            +(rand() < 1 / (1 + Math.exp(0.18 * days - 0.44 * tickets - 0.3))),
          ].join(',')
        }),
      ].join('\n')
    case 4:
      return [
        'split,score,issue',
        ...n(400, (i) => {
          const p = Number((rand() ** 3).toFixed(2))
          return [i <= 200 ? 'validation' : 'test', p, +(rand() < p)].join(',')
        }),
      ].join('\n')
    case 5:
      return [
        'split,x,y,alarm',
        ...n(600, (i) => {
          const x = rand() * 2 - 1,
            y = rand() * 2 - 1
          return [
            i <= 450 ? 'train' : 'validation',
            x.toFixed(3),
            y.toFixed(3),
            +(x * x + y * y + rand() * 0.14 < 0.56),
          ].join(',')
        }),
      ].join('\n')
    case 6:
      return [
        'question,rank,id,passage,relevant',
        'When does shipping start?,1,S1,Orders ship within two business days,1',
        'When does shipping start?,2,S2,Shipping costs five dollars,0',
        'When does shipping start?,3,R1,Returns accepted for 30 days,0',
        'How long is the warranty and what does it cover?,1,R1,Returns accepted for 30 days,0',
        'How long is the warranty and what does it cover?,2,W1,Warranty lasts one year,1',
        'How long is the warranty and what does it cover?,3,W2,Warranty covers manufacturing defects,1',
        'How long can I return my order?,1,R1,Returns accepted for 30 days,1',
        'How long can I return my order?,2,W1,Warranty lasts one year,0',
        'How long can I return my order?,3,S1,Orders ship within two business days,0',
      ].join('\n')
    default:
      return [
        'day,weekday,loaves',
        ...n(84, (i) =>
          [
            i,
            ((i - 1) % 7) + 1,
            Math.round(110 + (i > 56 ? 24 : 0) + ((i - 1) % 7 > 4 ? 50 : 0) + rand() * 14),
          ].join(','),
        ),
      ].join('\n')
  }
}
