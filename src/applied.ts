export const users = ['Maya', 'Noah', 'Lina', 'Eli', 'Ari', 'Jules']
export const films = ['Orbit', 'Drift', 'Sprout', 'Ember', 'Bloom', 'Echo', 'Tide', 'Moon']
export const ratings = [
  [5, 4, 1, 2, 0, 0, 0, 0],
  [5, 4, 0, 1, 5, 0, 0, 0],
  [4, 5, 1, 0, 0, 4, 0, 0],
  [1, 2, 5, 0, 0, 0, 5, 0],
  [2, 0, 4, 5, 0, 0, 0, 4],
  [0, 4, 2, 0, 5, 0, 3, 0],
]
export const hidden = [4, 5, 4, 3, 6, 0]
export const movieCsv = [
  'viewer,movie,rating,split',
  ...ratings.flatMap((row, i) =>
    row.flatMap((r, j) =>
      r || hidden[i] === j ? [[users[i], films[j], r || 5, r ? 'train' : 'test'].join(',')] : [],
    ),
  ),
].join('\n')
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length
export function recommend(user: number, k: number) {
  const means = ratings.map((r) => mean(r.filter(Boolean)))
  const dev = ratings.map((r, i) => r.map((v) => (v ? v - means[i] : 0)))
  const sim = dev.map((r, i) =>
    i === user
      ? 0
      : r.reduce((s, v, j) => s + v * dev[user][j], 0) /
        (Math.hypot(...r) * Math.hypot(...dev[user]) || 1),
  )
  const choices = films.flatMap((film, j) => {
    if (ratings[user][j]) return []
    const avg = mean(ratings.map((r) => r[j]).filter(Boolean))
    const neighbors = sim
      .map((s, i) => ({ s, i, delta: dev[i][j] }))
      .filter(({ s, i }) => s > 0 && ratings[i][j])
      .sort((a, b) => b.s - a.s)
      .slice(0, k)
    const total = neighbors.reduce((s, r) => s + r.s, 0),
      sum = neighbors.reduce((s, r) => s + r.s * r.delta, 0)
    const score = total ? Math.max(1, Math.min(5, means[user] + sum / total)) : avg
    return [{ film, j, avg, neighbors, score, total, sum }]
  })
  const order = (key: 'avg' | 'score') =>
    choices.slice().sort((a, b) => b[key] - a[key] || a.film.localeCompare(b.film))
  const rank = (key: 'avg' | 'score') => order(key).findIndex((r) => r.j === hidden[user]) + 1
  return { means, dev, sim, rank: rank('score'), popular: rank('avg'), items: order('score') }
}
export const readings = Array.from({ length: 144 }, (_, i) => {
  const fault = i >= 72 && (i % 9 === 3 || i % 17 === 6),
    load = Math.sin(i * 3.34) + Math.sin(i * 0.78) * 0.47
  const temp = Number((65 + load * 7 + Math.sin(i * 3.1) * 1.4).toFixed(2))
  const vib = Number(
    (4 + load * 0.9 + Math.sin(i * 4.3) * 0.26 + (fault ? (i % 2 ? -0.94 : 1.15) : 0)).toFixed(2),
  )
  return { temp, vib, fault, time: i, split: i < 72 ? 'reference' : i < 108 ? 'validation' : 'test' }
})
export const sensorCsv = [
  'time,temperature,vibration,fault,split',
  ...readings.map((r) => [r.time, r.temp, r.vib, +r.fault, r.split].join(',')),
].join('\n')
const ref = readings.slice(0, 72)
const mx = mean(ref.map((r) => r.temp)),
  my = mean(ref.map((r) => r.vib))
const sx = Math.sqrt(ref.reduce((s, r) => s + (r.temp - mx) ** 2, 0) / 71),
  sy = Math.sqrt(ref.reduce((s, r) => s + (r.vib - my) ** 2, 0) / 71)
export const rho = ref.reduce((s, r) => s + (r.temp - mx) * (r.vib - my), 0) / (71 * sx * sy)
export function monitor(joint: boolean, cut: number) {
  const r = joint ? rho : 0,
    d = 1.01
  const rows = readings.slice(72, 108).map((row) => {
    const x = (row.temp - mx) / sx,
      y = (row.vib - my) / sy
    const distance = Math.sqrt((d * (x * x + y * y) - 2 * r * x * y) / (d * d - r * r))
    return { ...row, x, y, distance, flag: distance >= cut }
  })
  const fp = rows.filter((v) => !v.fault && v.flag).length,
    fn = rows.filter((v) => v.fault && !v.flag).length
  return { rows, fp, fn, cost: fp + 8 * fn, alerts: rows.filter((v) => v.flag).length }
}

export const moviePractice = {
  extension:
    'Use a timestamped dataset and split at a cutoff. Compare popularity, neighbors and a matrix factorization model on the identical candidate sets. Report coverage and cold-start failures alongside ranking metrics.',
  steps: [
    `train = df[df.split == "train"]
test = df[df.split == "test"]
R = train.pivot(index="viewer", columns="movie", values="rating")
mu = R.mean(axis=1)
D = R.sub(mu, axis=0).fillna(0)
norm = np.linalg.norm(D, axis=1)
U = D.div(np.where(norm > 0, norm, 1), axis=0)
S = U @ U.T
for viewer in S.index:
    S.loc[viewer, viewer] = 0
print(R)
print(S.round(2))`,
    `def predict(user, movie, k=3):
    weights = S.loc[user].drop(user)
    eligible = weights[(weights > 0) & R[movie].reindex(weights.index).notna()]
    top = eligible.nlargest(k)
    if top.empty:
        return R[movie].mean() if R[movie].count() else train.rating.mean()
    return np.clip(mu[user] + top @ D.loc[top.index, movie] / top.sum(), 1, 5)

def ranked(user, personal):
    candidates = R.columns[R.loc[user].isna()]
    scores = {m: predict(user, m) if personal else R[m].mean() for m in candidates}
    return sorted(candidates, key=lambda m: (-scores[m], m))

print("Maya", ranked("Maya", True))`,
    `for personal in (False, True):
    ranks = np.array([1 + ranked(r.viewer, personal).index(r.movie) for r in test.itertuples()])
    print("Personalized", personal, "Hit@2", np.mean(ranks<=2), "MRR", np.mean(1/ranks))
    print("Ranks", ranks)`,
  ],
}
export const sensorPractice = {
  extension:
    'Simulate a sensor recalibration and a new operating regime. Compare a single covariance model with mode-specific references. Aggregate consecutive alarms into incidents and measure time to detection.',
  steps: [
    `features = ["temperature", "vibration"]
normal = df[df.split=="reference"][features]
mu, scale = normal.mean(), normal.std()
Z = (normal-mu)/scale
cov = Z.cov().to_numpy() + .01*np.eye(2)
valid = df[df.split=="validation"]
plt.scatter(valid.temperature, valid.vibration, c=valid.fault)
plt.xlabel("Temperature")
plt.ylabel("Vibration")
plt.show()
print(cov)`,
    `def scores(frame, joint=True):
    x = ((frame[features]-mu)/scale).to_numpy()
    C = cov if joint else np.diag(np.diag(cov))
    solved = np.linalg.solve(C, x.T).T
    return np.sqrt((x*solved).sum(axis=1))
print(pd.DataFrame({"joint":scores(valid),"separate":scores(valid,False),"fault":valid.fault}))`,
    `def costs(frame, threshold):
    alerts = scores(frame) >= threshold
    fp = (alerts & (frame.fault==0)).sum()
    fn = (~alerts & (frame.fault==1)).sum()
    return int(fp+8*fn), int(fp), int(fn)
grid = [i/10 for i in range(10,51)]
threshold = min(grid, key=lambda t: costs(valid,t)[0])
print("Frozen cutoff", threshold)
print("Test cost, false alarms, misses", costs(df[df.split=="test"], threshold))`,
  ],
}
