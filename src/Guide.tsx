import { PracticeLinks } from './PracticeLinks'
import { ArrowRight } from 'lucide-react'
import { modules } from './path'
import { useState, type CSSProperties } from 'react'

const goals = [
  [
    'Turn a vague request into a reliable dataset',
    'Practice Python functions, lists, dictionaries, NumPy array shapes and pandas indexing. In SQL, learn grouping, common table expressions, joins, null handling and windows. Draw the table relationships before coding. Use Git to record each change.',
    'Reconcile the same metric in SQL and Python. Explain one missing value and one duplicated record to a teammate.',
    'Build a daily customer cohort table. Write tests for duplicate IDs, unexpected units and future dates.',
  ],
  [
    'Understand what an algorithm computes',
    'Work through vectors, matrix products, projections, partial derivatives and gradients on paper. Learn eigenvectors, singular value decomposition, numerical precision and how scaling affects optimization.',
    'Derive the gradient of average squared error for a linear model. Implement one update in NumPy and compare with a finite-difference slope.',
    'Fit the same problem by gradient descent and least squares. Investigate what changes when two features become almost identical.',
  ],
  [
    'Tell a signal from a coincidence',
    'Study conditional probability, expectation, covariance, common distributions and sampling. Compare confidence intervals, bootstrap intervals and hypothesis tests. Learn randomization, power, confounding and when an observational comparison supports a causal claim.',
    'Write an experiment plan before opening the data. Include the population, randomization unit, effect worth detecting, horizon and stopping rule.',
    'Simulate 1,000 A/A tests with identical groups. Estimate how often repeated peeking produces a false alarm. Compare with one planned analysis.',
  ],
  [
    'Build a defensible prediction',
    'Learn simple baselines, linear and logistic regression, feature transformations, nearest neighbors, trees, random forests and boosting. Choose the loss before tuning and document when every feature becomes available.',
    'Compare a constant baseline and two fitted models on identical splits. Explain one wrong prediction and one situation where the baseline wins.',
    'Train on one time period and evaluate on a later one with a different customer mix. Distinguish model failure from measurement change.',
  ],
  [
    'Decide whether a model is worth using',
    'Study train and test separation, group-aware validation, regularization, imbalanced classes, ranking metrics, calibration and uncertainty in model comparisons. Convert errors into costs and check outcomes across groups.',
    'Hand over a threshold, expected review volume, estimated cost and an explanation of which errors the policy tolerates.',
    'Bootstrap the difference in cost between two frozen models on paired observations. When users repeat, resample users as clusters.',
  ],
  [
    'Trace a network from inputs to updates',
    'Start with activations, gradients and optimization. Then trace recurrent memory, temporal filters and embeddings. Compare autoencoders and diffusion, pass messages on a graph and update a robot policy. Pick one worked example to reproduce in a training framework.',
    'Overfit a tiny batch as a debugging check. Then train with held-out validation and explain a full learning curve, including a failed run.',
    'Remove one component at a time. Repeat across seeds and report the variability and compute cost of the improvement.',
  ],
  [
    'Evaluate a language system',
    'Learn tokenization, embeddings, attention, positional information, residual paths and decoding. Separate retrieval quality from answer quality. Compare retrieval, prompting and fine-tuning against a fixed set of questions.',
    'Give a grounded answer with citations, identify a retrieval miss and demonstrate a justified refusal when evidence is absent.',
    'Create a held-out evaluation set with conflicting versions, unanswerable questions and common paraphrases. Measure cost, latency and unsupported claims.',
  ],
  [
    'Own the decision after launch',
    'Learn clustering, time-aware features, backtesting, data contracts, scheduled pipelines, versioned artifacts, continuous testing, monitoring and rollback. Learn how domain constraints, privacy and unequal errors affect your recommendation.',
    'Deliver a reproducible forecast, a one-page decision memo and a response plan for missing data or degraded performance.',
    'Have another person rerun your work from a clean environment. Ask them to change the cost assumptions and see whether your recommendation survives.',
  ],
]
const fields = [
  {
    name: 'Artificial intelligence',
    color: '#73c8ff',
    question: 'Can a computer choose a move?',
    explanation:
      'AI is the broad field of building systems that reason, plan or make predictions. Some use rules we write by hand.',
    example:
      'A chess engine can search legal moves and favor the one that wins material. Its scoring rule can stay fixed.',
    action: 'Explore game search',
    href: 'minimax',
  },
  {
    name: 'Machine learning',
    color: '#b89dff',
    question: 'What if we let examples shape the rule?',
    explanation:
      'Machine learning is a part of AI. We give the model an objective and use data to adjust how it makes predictions.',
    example:
      'Give a classifier measurements and labels for two groups. Each training step shifts the dividing line to make its predictions less costly.',
    action: 'Train a classifier',
    href: 'first-lab',
  },
  {
    name: 'Deep learning',
    color: '#ff9dca',
    question: 'Can the model learn what to look for?',
    explanation:
      'Deep learning is machine learning with many layers of computation. Each layer can learn useful combinations of what the last one found.',
    example:
      'A vision model can start with pixels, detect edges, combine them into shapes and use those shapes to identify an object.',
    action: 'Trace an image filter',
    href: 'convolution',
  },
]
const signals = [
  [
    'Supervised',
    'Known answers',
    'Rent is $1,500. A model guesses $1,300. The $200 gap gives it a direction to improve.',
    'Fit apartment rents',
    'linear-regression',
  ],
  [
    'Unsupervised',
    'Structure in data',
    'No customer types are supplied. Group customers by similar buying habits. Check whether the groups survive a change of units.',
    'Group customers',
    'clustering',
  ],
  [
    'Self-supervised',
    'Targets from the example',
    'Hide the next word in “the tea is hot.” The original text supplies “hot” as the target. A different sentence could have ended in “cold.”',
    'Predict a word',
    'transformers',
  ],
  [
    'Reinforcement',
    'Rewards for actions',
    'A robot chooses a route. Reward fast arrivals and penalize collisions. If waiting forever avoids every penalty, revisit the reward.',
    'Update a robot’s policy',
    'policy-gradient',
  ],
]
function ConceptGuide() {
  const [index, choose] = useState(0)
  const [selected, change] = useState(0)
  const item = fields[index]
  const [, source, example, action, href] = signals[selected]
  return (
    <>
      <div className="conceptMap">
        <div
          className="conceptRings"
          role="group"
          aria-label="Select a field. Deep learning is part of machine learning, which is part of artificial intelligence."
        >
          {fields.map(({ name, color }, i) => (
            <button
              key={name}
              aria-pressed={i === index}
              onClick={() => choose(i)}
              style={{ '--diameter': 100 - i * 29 + '%', '--tone': color } as CSSProperties}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="conceptRead" aria-live="polite">
          <div className="micro">{item.name}</div>
          <h2>{item.question}</h2>
          <p>{item.explanation}</p>
          <p>{item.example}</p>
          <a className="link" href={'#' + item.href}>
            {item.action} <ArrowRight />
          </a>
        </div>
      </div>
      <section className="learningTypes">
        <h2>Where does the feedback come from?</h2>
        <div className="typeChoices" role="group" aria-label="Compare learning methods">
          {signals.map(([label], i) => (
            <button key={label} onClick={() => change(i)} aria-pressed={i === selected}>
              {label}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <p>
            <b>{source}.</b> {example}
          </p>
          <a className="link" href={'#' + href}>
            {action}
            <ArrowRight />
          </a>
        </div>
      </section>
    </>
  )
}
export function Guide() {
  return (
    <>
      <div className="guideTitle">
        <div className="kicker">Study guide</div>
        <h1>How AI, ML and deep learning fit together</h1>
        <p>
          Choose a circle to see an example. Deep learning is one way to do machine learning, which is
          part of AI.
        </p>
      </div>
      <ConceptGuide />
      <PracticeLinks />
      <h2 className="milestones">Practice by module</h2>
      <div className="guide">
        {goals.map(([title, study, checkpoint, stretch], i) => (
          <details key={title} style={{ '--tint': modules[i].color } as CSSProperties}>
            <summary>
              <span className="kicker">
                0{i + 1} · {modules[i].title}
              </span>
              {title}
            </summary>
            <p>{modules[i].intro}</p>
            <a className="link" href={'#' + modules[i].ids[0]}>
              Start with the first example <ArrowRight />
            </a>
            <details>
              <summary>Topics to explore as you go</summary>
              <p>{study}</p>
            </details>
            <h3>Ready to move on?</h3>
            <p>{checkpoint}</p>
            <h3>Optional challenge</h3>
            <p>{stretch}</p>
            <div className="row">
              <a href={'#module-' + (i + 1)} className="link">
                View lessons <ArrowRight />
              </a>
              <a href={'#project-' + (i + 1)} className="link">
                Try the project <ArrowRight />
              </a>
            </div>
          </details>
        ))}
        <section className="paper notebook">
          <h2>Build a working system</h2>
          {modules.slice(8).map((m) => (
            <div key={m.title}>
              <a className="link" href={'#' + m.ids[0]}>
                {m.title} <ArrowRight />
              </a>
              <p>{m.brief}</p>
            </div>
          ))}
          <h2>Independent practice</h2>
          <p>
            Pick a question you care about and data you have permission to use. When do you need to make
            the decision? Start with a simple rule and save some examples for the final test. Describe
            each column, show how to repeat your work and explain one mistake. End with your
            recommendation and what could change your mind.
          </p>
          <h3>Choose a specialty</h3>
          <p>
            <b>Product and experimentation.</b> Study causal diagrams, power under clustering, sequential
            testing and methods such as difference-in-differences. Practice defending each identifying
            assumption.
          </p>
          <p>
            <b>Applied machine learning.</b> Study feature pipelines, ranking and recommendation,
            distributed processing, experiment tracking and reliable serving. Measure latency and cost
            under realistic traffic.
          </p>
          <p>
            <b>Modeling and research.</b> Study likelihood, Bayesian inference, numerical linear algebra,
            probabilistic forecasting and uncertainty. Reproduce a paper and report where your results
            differ.
          </p>
        </section>
      </div>
    </>
  )
}
