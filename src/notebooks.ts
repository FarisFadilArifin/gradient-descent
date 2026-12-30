import { modules, dataset } from './path.ts'
import { chessPractice } from './chessCode.ts'
import { visionPractice, realDataset } from './visionCode.ts'
import { moviePractice, sensorPractice } from './applied.ts'

export const practice = [
  {
    extension:
      'Automate the audit. Add a conflicting retry, make your pipeline stop on it, and document the rule you would need from Finance to resolve the conflict.',
    steps: [
      `print(df.dtypes, df.isna().sum(), sep="\\n")
print(df[df.duplicated("order_id", keep=False)])
orders = df.drop_duplicates().copy()
assert orders.order_id.is_unique, "Resolve conflicting order IDs"
assert orders.unit.isin(["usd", "cents"]).all()
orders["net_cents"] = orders.amount * orders.unit.map({"usd": 100, "cents": 1})
known = orders.groupby("channel").net_cents.sum(min_count=1) / 100
print(known, "Coverage", orders.amount.notna().mean())`,
      `import sqlite3
db = sqlite3.connect(":memory:")
df.to_sql("raw", db, index=False)
query = """
WITH orders AS (
  SELECT DISTINCT order_id, channel, amount, unit FROM raw
)
SELECT channel, COUNT(*) AS orders, COUNT(amount) AS priced,
       SUM(CASE WHEN unit = 'cents' THEN amount ELSE 100 * amount END) / 100.0 AS usd
FROM orders GROUP BY channel
"""
result = pd.read_sql_query(query, db).set_index("channel")
db.close()
print(result)`,
      `np.testing.assert_allclose(result.usd.sort_index(), known.sort_index())
print("Known total in USD", known.sum())
print("Missing order IDs", orders[orders.amount.isna()].order_id.tolist())
# Which channel would move most if the missing values were unusually large?`,
    ],
  },
  {
    extension:
      'Change the scale of sensor B by a factor of 100. Compare raw and standardized PCA using reconstruction errors reported in each sensor’s original units.',
    steps: [
      `X = df[["a", "b"]].to_numpy()
train, test = X[:60], X[60:]
mu = train.mean(axis=0)
centered = train - mu
print("Training mean", mu)
plt.scatter(*centered.T)
plt.xlabel("A centered")
plt.ylabel("B centered")
plt.show()`,
      `cov = centered.T @ centered / (len(train) - 1)
values, vectors = np.linalg.eigh(cov)
u = vectors[:, -1]
print("Axis", u, "Explained fraction", values[-1] / values.sum())
scores = (test - mu) @ u
recovered = mu + np.outer(scores, u)
np.testing.assert_allclose(np.linalg.norm(u), 1)`,
      `print("Constant MSE", np.mean((test-mu)**2))
print("Rank-one MSE", np.mean((test-recovered)**2))
plt.plot(df.reading.iloc[60:], test-recovered)
plt.legend(["A residual", "B residual"])
plt.axhline(0, color="grey")
plt.show()`,
    ],
  },
  {
    extension:
      'Propose a future trial powered to distinguish a two-point lift from the one-point hurdle. Explain how repeated users or a mid-test product change could affect the analysis.',
    steps: [
      `totals = df.groupby("variant")[["visitors", "buyers"]].sum()
rates = totals.buyers / totals.visitors
lift = rates.treatment - rates.control
print(totals, rates, sep="\\n")
print("Absolute lift in points", 100 * lift)
print("Relative lift", lift / rates.control)`,
      `se = np.sqrt((rates * (1-rates) / totals.visitors).sum())
lo, hi = lift + np.array([-1, 1]) * 1.96 * se
print("Approximate interval in points", lo*100, hi*100)
print("Excludes zero on the positive side", lo > 0)
print("Clears cost threshold", lo > .01)`,
      `table = df.assign(rate=df.buyers/df.visitors).pivot(
    index="device", columns="variant", values="rate")
print(table.assign(lift=table.treatment-table.control))
# Treat subgroup findings as exploratory. What would make you stop the test?`,
    ],
  },
  {
    extension:
      'Run the entire pipeline on a later cohort with different issue rates. Check calibration drift and describe which additional experiment would identify the effect of offering help.',
    steps: [
      `from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.metrics import log_loss
X = df[["active_days", "tickets"]]
y = df.cancelled
models = {"constant": DummyClassifier(strategy="prior"),
          "logistic": LogisticRegression(),
          "tree": DecisionTreeClassifier(max_depth=3, min_samples_leaf=10, random_state=8)}
cv = StratifiedKFold(5, shuffle=True, random_state=42)
losses = {name: -cross_val_score(model, X.iloc[:-60], y.iloc[:-60],
          cv=cv, scoring="neg_log_loss").mean() for name, model in models.items()}
print(losses)`,
      `train = df.iloc[:-60]
by_activity = train.groupby(train.active_days // 5).cancelled.agg(["mean", "size"])
print(by_activity)
by_activity["mean"].plot.bar(xlabel="Activity band (5 days each)", ylabel="Churn fraction")
plt.show()
model = models["logistic"].fit(X.iloc[:-60], y.iloc[:-60])
print("Log-odds coefficients", dict(zip(X.columns, model.coef_[0])))`,
      `best = min(losses, key=losses.get)
chosen = models[best].fit(X.iloc[:-60], y.iloc[:-60])
prob = chosen.predict_proba(X.iloc[-60:])[:,1]
print("Selected model", best, "Test log loss", log_loss(y.iloc[-60:], prob))
# Would a high-risk account necessarily respond to an offer?`,
    ],
  },
  {
    extension:
      'Stress-test a change in the cost per missed issue. Compare a fixed threshold with an exact daily capacity limit and specify how you resolve ties.',
    steps: [
      `def report(data, cutoff):
    flag = data.score >= cutoff
    issue = data.issue == 1
    tp = (flag & issue).sum()
    fp = (flag & ~issue).sum()
    fn = (~flag & issue).sum()
    tn = (~flag & ~issue).sum()
    return dict(cutoff=cutoff, tp=tp, fp=fp, fn=fn, tn=tn, load=flag.mean(),
                cost=5*fp + 30*fn, recall=tp/max(1, tp+fn))
valid = df[df.split == "validation"]
options = pd.DataFrame([report(valid, k/20) for k in range(21)])
print(options)`,
      `# Prefer fewer reviews when costs tie, then the higher threshold.
feasible = options[options.load <= .25]
winner = feasible.sort_values(["cost", "load", "cutoff"], ascending=[True, True, False]).iloc[0]
print(winner)
print("No reviews", report(valid, 1.01)["cost"])`,
      `result = report(df[df.split == "test"], winner.cutoff)
print(result)
print("Within capacity", result["load"] <= .25)
# If the queue exceeds capacity, design a fallback before shipping.`,
    ],
  },
  {
    extension:
      'Repeat across five seeds. Increase label noise, plot reliability by probability bin and compare the stability of the learned decision boundary with the engineered baseline.',
    steps: [
      `from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import log_loss
train = df.split == "train"
X, y = df[["x", "y"]].to_numpy(), df.alarm.to_numpy()
xtr, xva, ytr, yva = X[train], X[~train], y[train], y[~train]
linear = LogisticRegression().fit(xtr, ytr)
plt.scatter(*xtr.T, c=ytr, s=12)
plt.axis("equal")
plt.show()
print("Linear validation loss", log_loss(yva, linear.predict_proba(xva)))`,
      `net = MLPClassifier(hidden_layer_sizes=(16, 8), activation="relu",
                    learning_rate_init=.01, batch_size=64, random_state=8)
history = []
for epoch in range(80):
    net.partial_fit(xtr, ytr, classes=[0, 1])
    history.append([log_loss(ytr, net.predict_proba(xtr)),
                    log_loss(yva, net.predict_proba(xva))])
plt.plot(history)
plt.legend(["Training", "Validation"])
plt.xlabel("Epoch")
plt.ylabel("Log loss")
plt.show()`,
      `def radius(X): return (X**2).sum(axis=1, keepdims=True)
radial = LogisticRegression().fit(radius(xtr), ytr)
print("Radius loss", log_loss(yva, radial.predict_proba(radius(xva))))
print("Network loss", history[-1][1])
gx, gy = np.meshgrid(*[np.linspace(-1, 1, 90)]*2)
grid = np.column_stack([gx.ravel(), gy.ravel()])
plt.contourf(gx, gy, net.predict_proba(grid)[:,1].reshape(gx.shape))
plt.colorbar(label="Predicted alarm probability")
plt.axis("equal")
plt.show()`,
    ],
  },
  {
    extension:
      'Build a larger evaluation set with conflicting policy versions and unanswerable questions. Measure wrong answers, appropriate refusals and cost per query separately.',
    steps: [
      `def evaluate(group, k):
    selected = group.sort_values("rank").head(k)
    hits = selected.relevant.sum()
    total = group.relevant.sum()
    return dict(k=k, precision=hits/len(selected),
                recall=hits/total if total else np.nan)
scores = pd.DataFrame([dict(question=q, **evaluate(rows, k))
    for q, rows in df.groupby("question") for k in (1,2,3)])
print(scores.to_string(index=False))`,
      `print(scores.groupby("k")[["precision", "recall"]].mean())
print("Least covered at k=2")
print(scores[scores.k == 2].sort_values("recall").iloc[0])`,
      `for question, rows in df.groupby("question"):
    print(question)
    for row in rows[rows.relevant == 1].itertuples():
        print(row.id, row.passage)
# Draft a reply using only these facts. Could you answer a question about a refund fee?`,
    ],
  },
  {
    extension:
      'Include a holiday spike and simulated stockouts. Separate demand from observed sales, measure weekday bias and propose a daily alert and retraining policy.',
    steps: [
      `y = df.loaves
df.boxplot(column="loaves", by="weekday")
plt.show()
model = pd.DataFrame({"actual": y, "mean": y.shift(1).rolling(7).mean(),
                      "weekly": y.shift(7)}, index=df.index).dropna()
before = model.loc[df.day <= 70]
mae = before[["mean", "weekly"]].sub(before.actual, axis=0).abs().mean()
print(mae)`,
      `chosen = mae.idxmin()
errors = before.actual - before[chosen]
buffer = np.quantile(errors, .75, method="higher")
print("Baseline", chosen, "Extra loaves", buffer)
def cost(actual, order):
    return 3 * (actual-order).clip(lower=0) + (order-actual).clip(lower=0)`,
      `after = model.loc[df.day > 70]
order = (after[chosen] + buffer).round()
print("Cost with buffer", cost(after.actual, order).sum())
print("Cost without buffer", cost(after.actual, after[chosen].round()).sum())
print("Average signed error", (after.actual - order).mean())
# Check whether the historical buffer still helped after the shift.`,
    ],
  },
  chessPractice,
  visionPractice,
  moviePractice,
  sensorPractice,
]

export function notebook(index: number) {
  const m = modules[index],
    solution = practice[index]
  function md(source: string) {
    return { cell_type: 'markdown', metadata: {}, source }
  }
  function py(source: string) {
    return { cell_type: 'code', metadata: {}, execution_count: null, outputs: [], source }
  }
  const libs =
    'pandas, NumPy and matplotlib' +
    ([3, 5].includes(index)
      ? ' plus scikit-learn'
      : index === 8
        ? ' plus chess'
        : index === 9
          ? ' plus torch and Pillow'
          : '')
  const load =
    'from io import StringIO\nimport pandas as pd\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nraw = """' +
    dataset(index) +
    '"""\ndf = pd.read_csv(StringIO(raw))\nprint(df.shape)\nprint(df.head())'
  return JSON.stringify(
    {
      nbformat: 4,
      nbformat_minor: 4,
      metadata: { kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' } },
      cells: [
        md(
          '# ' +
            m.project +
            '\n\n' +
            m.brief +
            '\n\nUse Python 3 with ' +
            libs +
            '. Run the setup cell first. The synthetic data is embedded. Try each exercise before reading the reference analysis below.',
        ),
        py(load),
        ...m.tasks.flatMap((s, i) => [md('## ' + (i + 1) + '. ' + s), py('# Your work here')]),
        md(
          '## Decision memo\n\nWrite a short recommendation. Include one number, one assumption and a reason to reconsider.',
        ),
        md('## Reference analysis\n\n' + m.check),
        ...solution.steps.flatMap((s, i) => [md('### ' + (i + 1) + '. ' + m.tasks[i]), py(s)]),
        ...(index === 9
          ? [
              md(
                '## Use your own data\n\nMake parts/train/images and parts/train/masks with matching PNG names. Repeat for validation and test. Split by recording session before cropping. This loader expects binary masks and loads small datasets into memory. For large collections use a lazy Dataset and DataLoader. Inspect paired overlays and compare with a plain network before drawing conclusions.',
              ),
              py(realDataset),
            ]
          : []),
        md('## Independent extension\n\n' + solution.extension),
        py('# Design and document your extension'),
      ],
    },
    null,
    2,
  )
}
