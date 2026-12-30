import type { ResearchLesson } from './researchSpec'
import type { Vec, World } from './world'

const blue = '#1859ec',
  ice = '#b4d0f6',
  navy = '#17487c',
  gold = '#f5993e',
  sea = '#00a88a',
  white = '#f5fbff'
const tau = 2 * Math.PI
const wave = (g: World, offset = 0) => 0.5 + 0.5 * Math.sin(tau * (g.phase - offset))
const sign = (x: number) => (x > 0 ? '+' + x : String(x))

// A physical seat is one eligible viewer. Only a raised ticket is a logged
// impression. The weighted displays use a separate set of paper coupons.
function seat(g: World, x: number, y: number, z: number, tone: string, ticket: boolean, i: number) {
  g.box([x, y - 11, z], [58, 16, 50], navy)
  g.box([x, y + 6, z], [65, 16, 57], tone)
  g.box([x, y + 28, z - 26], [60, 51, 12], tone)
  for (const dx of [-31, 31]) g.box([x + dx, y + 14, z + 1], [9, 25, 49], navy)
  if (!ticket) return
  const h = y + 39 + 9 * wave(g, 0.07 * i)
  g.box([x, h, z + 4], [42, 29, 4], white)
  if (tone === blue)
    g.face(
      [
        [x - 6, h + 10, z + 7],
        [x + 10, h, z + 7],
        [x - 6, h - 10, z + 7],
      ],
      blue,
    )
  else for (const dx of [-5, 5]) g.box([x + dx, h, z + 8], [6, 16, 2], gold)
}
function theatre(g: World, shows: number, plays: number, unknown = false) {
  for (const fans of [true, false]) {
    const cx = fans ? -208 : 208
    for (let row = 0; row < 2; row++) {
      const z = row === 0 ? -66 : 67,
        y = row === 0 ? 12 : -48
      g.box([cx, y - 30, z], [338, 16, 114], row === 0 ? navy : ice)
      for (let col = 0; col < 4; col++) {
        const i = row * 4 + col,
          seen = fans || i < shows
        const color = fans || i < plays ? blue : seen || unknown ? gold : ice
        const x = cx + 80 * (col - 1.5)
        seat(g, x, y, z, color, seen, i)
        if (unknown && !fans && i < plays) {
          g.face(
            [
              [x - 8, y + 48, z - 17],
              [x + 11, y + 38, z - 17],
              [x - 8, y + 28, z - 17],
            ],
            white,
          )
        }
      }
    }
    g.label(
      [cx, 140, 0],
      fans ? 'Fans · 8 shown' : unknown ? 'Guests · 0 shown' : 'Guests · ' + shows + ' shown',
      g.ink,
      24,
      362,
    )
  }
  if (unknown) {
    // No ticket on the right. These colours represent potential outcomes.
    const offset = 9 * wave(g)
    g.line([46, 91 + offset, 82], [364, 91 + offset, 82], gold, 4)
  }
  g.heading(
    unknown
      ? 'If everyone saw it · ' + (8 + plays) + ' of 16 play'
      : 'Blue plays   ·   Orange skips   ·   Pale unseen',
    g.ink,
    22,
    true,
  )
}
function coupon(g: World, x: number, y: number, z: number, yes: boolean) {
  const color = yes ? blue : gold
  g.box([x, y, z], [68, 7, 66], color)
  for (const dx of [-26, 26])
    for (const dz of [-21, 0, 21]) g.box([x + dx, y + 4, z + dz], [6, 2, 7], white)
  if (yes)
    g.face(
      [
        [x - 11, y + 5, z - 15],
        [x + 16, y + 5, z],
        [x - 11, y + 5, z + 15],
      ],
      white,
    )
  else for (const dx of [-7, 7]) g.box([x + dx, y + 5, z], [7, 2, 28], white)
}
function weightedTickets(g: World, plays: number) {
  for (let i = 0; i < 8; i++) {
    const x = ((i % 4) - 1.5) * 83
    const z = i < 4 ? -56 : 56
    coupon(g, x - 210, 4 * wave(g, 0.07 * i), z, true)
    // Each observed guest accounts for four entries in the estimate.
    const batch = Math.floor(i / 4)
    const fan = wave(g)
    coupon(g, x * 0.94 + 210, 9 + fan * 4 + batch * 6, z * (0.82 + 0.22 * fan), batch < plays)
  }
  g.label([-210, 129, 0], '8 plays × 1', g.ink, 25, 315)
  g.label([210, 129, 0], plays + ' ' + (plays === 1 ? 'play' : 'plays') + ' × 4', g.ink, 25, 315)
  g.label([-210, -137, 0], 'Fans · 8 votes', g.ink, 22, 340)
  g.label([210, -137, 0], 'Guests · 8 votes', g.ink, 22, 340)
  g.heading('If shown to all · estimated ' + (50 + 25 * plays) + '% play', g.ink, 24, true)
}

const exposure: ResearchLesson = {
  id: 'exposure-bias',
  after: 'ranking',
  title: 'Exposure bias in recommendations',
  subtitle: 'Who never had the chance to press play?',
  terms: [
    'Exposure bias',
    'Inverse propensity weighting',
    'Off-policy evaluation',
    'Overlap',
    'Selection bias',
  ],
  guide: {
    intro:
      'Eight fans and eight guests open a movie app. A trailer gets eight plays from ten previews. Should you expect 80% of all viewers to press play if everyone sees it?',
    steps: [
      {
        tab: 'Situation',
        title: 'Find the six viewers missing from the log',
        view: [0.09, 0.48],
        note: 'Each seat is one viewer. A ticket means the app showed the trailer. All eight fans played it. Two guests saw it and skipped. We have no response from the six pale seats.',
        draw: (g) => theatre(g, 2, 0),
      },
      {
        tab: 'Exposure',
        title: 'Change who gets a preview',
        view: [0.09, 0.48],
        control: ['Guests shown the trailer', 1, 8, 1, 2],
        note: (n) =>
          'Imagine every fan would play and every guest would skip. The app picks ' +
          n +
          ' of the eight guests at random. The logged rate is 8 ÷ ' +
          (8 + n) +
          ' = ' +
          Number((800 / (8 + n)).toFixed(1)) +
          '%. The audience is unchanged. Only the invitation rule moved.',
        draw: (g, n) => theatre(g, n, 0),
      },
      {
        tab: 'Reweight',
        title: 'How much should one guest count?',
        view: [0.06, 0.82],
        control: ['Plays among two invited guests', 0, 2, 1, 0],
        note: (n) =>
          'Back to two random guests. Each has a 2 in 8 chance of an invitation. Give each response four votes. A fan always gets invited, so gets one vote. ' +
          (8 + 4 * n) +
          ' of 16 votes are plays. One guest changing their mind moves the estimate by 25 points.',
        draw: weightedTickets,
      },
      {
        tab: 'Blind spot',
        title: 'What if the app never invites guests?',
        view: [0.09, 0.48],
        control: ['Guests who would play', 0, 8, 1, 4],
        note: (n) =>
          'The left side is the entire log. On the right you choose a possible world. ' +
          n +
          ' guests would play, but none ever get invited. Every slider setting gives the same eight recorded plays. No weight can reveal the missing group.',
        draw: (g, n) => theatre(g, 0, n, true),
      },
    ],
    recall: [
      [
        'A viewer never saw the trailer. What can we record about their response to it?',
        'Unknown',
        'A skip',
        'A skip requires an opportunity to watch. An unshown title leaves that response missing.',
      ],
      [
        'A guest has a one in four chance of seeing the trailer. How much does an observed play contribute to the estimated total?',
        'Four plays',
        'One quarter of a play',
        'Over repeated invitations, a quarter of four is one. This corrects for unequal sampling on average.',
      ],
      [
        'Can more days of the same fans-only rule identify the guest response?',
        'No',
        'Yes, with enough days',
        'Guests still have zero chance of being observed. We need new exposure or extra assumptions.',
      ],
    ],
  },
  review: ['Situation', 'Reweight', 'Blind spot'],
  math: {
    title: 'Why divide by the invitation probability?',
    explanation:
      'For each viewer, let p be their known chance of seeing the trailer. A play contributes 1/p when observed. With probability 1 − p the viewer is absent and adds zero to the sum. A person who would play therefore contributes p × (1/p) = 1 on average. This is inverse propensity weighting.',
    formula: 'Estimated play rate = (sum of 1/p over recorded plays) ÷ eligible viewers',
    takeaway:
      'Use everyone eligible in the denominator. The argument needs a positive chance of exposure and random selection within the recorded groups. It also assumes a viewer’s response stays the same when the invitation policy changes. Extremely small chances make the estimate noisy.',
  },
  experiment:
    'Keep four of the eight guests willing to play. Run every possible pair of invitations. Compare a single estimate with the mean over all pairs. Then invite four guests. Does the range narrow?',
  python: `from itertools import combinations
guests = [1, 1, 1, 1, 0, 0, 0, 0]
invited = 2
p = invited / len(guests)
rates = []
for pair in combinations(guests, invited):
    rates.append((8 + sum(pair) / p) / 16)
print("Possible invitations", len(rates))
print("Range", min(rates), max(rates))
print("Mean estimate", sum(rates) / len(rates))
print("If shown to all", (8 + sum(guests)) / 16)`,
  output: 'Possible invitations 28\nRange 0.5 1.0\nMean estimate 0.75\nIf shown to all 0.75',
  check: [
    'A site chooses only guests who watched a similar movie yesterday. Can you use the overall fraction invited as every guest’s probability?',
    'No, yesterday’s viewing affects selection',
    'Yes, the total invited is known',
    'The fraction across guests hides the rule within the group. Some guests may have no chance at all. Check which choices the original system could make before judging a replacement.',
  ],
  research: {
    question: 'Does a less biased estimate reliably choose the better recommender?',
    method:
      'Simulate two trailers with fixed potential responses for every viewer. Save each assignment probability. Repeat the random assignment many times. Compare the raw rate, inverse weighting and weights capped at 3 against the known full-audience rates. Report mean error, spread and how often each method selects the wrong winner.',
    limitation:
      'Capping rare votes can lower variance while adding bias. Real rankings change position, competing choices and future tastes. These single-preview records cannot establish the effect of a new multi-film layout.',
    papers: [
      [
        'Schnabel et al. · Recommendations as Treatments (2016)',
        'https://proceedings.mlr.press/v48/schnabel16.html',
      ],
      [
        'Swaminathan & Joachims · Counterfactual Risk Minimization (2015)',
        'https://proceedings.mlr.press/v37/swaminathan15.html',
      ],
    ],
  },
}

const burst = [2.5, 0, 0, 0, 0, 0, 0, 0]
const drift = Array<number>(8).fill(1)
function scores(series: number[]) {
  let score = 0
  return series.map((v) => (score = Math.max(0, score + v - 0.5)))
}
function first(series: number[], limit: number) {
  const i = scores(series).findIndex((v) => v >= limit)
  return i === -1 ? 'no alert' : 'minute ' + (i + 1)
}
function rotor(g: World, cx: number, y: number, warm: boolean) {
  const paint = warm ? gold : blue
  g.box([cx, y - 74, 0], [155, 16, 125], navy)
  const edge = (a: number, r: number, z: number): Vec => [cx + Math.sin(a) * r, y + Math.cos(a) * r, z]
  // Cast housing with a separate rotating shaft and six fan blades.
  for (let j = 0; j < 20; j++) {
    const a = (j * tau) / 20,
      b = ((j + 1) * tau) / 20
    g.face(
      [edge(a, 68, -60), edge(a, 68, 54), edge(b, 68, 54), edge(b, 68, -60)],
      j % 2 ? paint : navy,
      1,
      navy,
      1,
    )
    g.face([edge(a, 68, 54), edge(b, 68, 54), edge(b, 52, 54), edge(a, 52, 54)], paint)
    g.face([edge(a, 52, 53), edge(b, 52, 53), [cx, y, 53]], navy)
  }
  for (let j = 0; j < 6; j++) {
    const a = (j / 6 + g.phase) * tau
    g.face(
      [edge(a, 13, 64), edge(a + 0.1, 48, 61), edge(a + 0.47, 50, 65), edge(a + 0.35, 12, 65)],
      ice,
      1,
      white,
      1,
    )
  }
  g.ball([cx, y, 69], 15, white)
}
function minuteTape(g: World, cx: number, seq: number[], minute: number, yy: number) {
  for (let i = 0; i < 8; i++) {
    const x = cx + 42 * (i - 3.5)
    const p = i + 1 === minute
    const color = seq[i] === 0 ? ice : seq[i] === 1 ? blue : gold
    const y = yy + (p ? 9 + 6 * wave(g) : 0)
    g.box([x, y, 15], [37, 8, 49], color)
    if (p) g.box([x, y + 2, 15], [40, 2, 51], white, 0.36)
    g.label([x, yy - 34, 17], seq[i] === 0 ? '0' : sign(seq[i]), g.ink, 18, 40)
  }
}
function compare(g: World) {
  for (const isBurst of [true, false]) {
    const cx = isBurst ? -208 : 208
    const minute = Math.floor(8 * g.phase) + 1
    const seq = isBurst ? burst : drift
    rotor(g, cx, 25, seq[minute - 1] > 0)
    minuteTape(g, cx, seq, minute, -98)
    g.label([cx, 152, 0], isBurst ? 'A · one spike' : 'B · a shift', g.ink, 25, 343)
  }
  g.heading('Eight minutes · deviations from normal', g.ink, 22, true)
}
function tank(g: World, cx: number, value: number, limit: number, hit: boolean) {
  const base = -103
  const level = (amount: number) => base + amount * 42
  g.box([cx, base - 9, 0], [112, 18, 95], navy)
  if (value > 0) g.box([cx, base + value * 21, 0], [96, 42 * value, 78], hit ? gold : blue, 0.88)
  for (const dx of [-53, 53])
    for (const z of [-43, 43]) g.line([cx + dx, base, z], [cx + dx, level(5), z], ice, 4)
  for (let i = 1; i <= 5; i++) g.line([cx - 53, level(i), 45], [cx - 35, level(i), 45], navy, 3)
  const bound = level(limit)
  for (const z of [-47, 47]) g.line([cx - 70, bound, z], [cx + 70, bound, z], hit ? gold : sea, 5)
  g.ball([cx - 69 + 138 * wave(g), bound, 47], 7, hit ? gold : sea)
}
function meter(g: World, seq: number[], minute: number, limit: number) {
  const history = scores(seq),
    v = history[minute - 1]
  const isBurst = seq === burst
  const hit = history.slice(0, minute).some((s) => s >= limit)
  rotor(g, -253, 16, seq[minute - 1] > 0)
  tank(g, 137, v, limit, hit)
  g.label([-253, 142, 0], (isBurst ? 'A' : 'B') + ' · minute ' + minute, g.ink, 24, 258)
  g.label([-253, -127, 0], 'Reading ' + sign(seq[minute - 1]), g.ink, 23, 236)
  g.label([137, 151, 0], 'Score ' + v, g.ink, 26, 235)
  g.label([309, -103 + 42 * limit, 0], 'Limit ' + limit, g.ink, 22, 176)
  const delta = seq[minute - 1] - 0.5
  const start: Vec = [-139, 0, 0],
    end: Vec = [39, 0, 0]
  const color = delta > 0 ? blue : gold
  if (delta > 0) g.arrow(start, end, color, 4)
  else g.arrow(end, start, color, 4)
  if (delta > 0 || history[minute - 2] > 0)
    g.ball([-139 + 178 * (delta > 0 ? g.phase : 1 - g.phase), 0, 0], 10, color)
  g.label([-49, 48, 0], sign(delta), g.ink, 24, 148)
  minuteTape(g, 20, seq, minute, -166)
}
function threshold(g: World, limit: number) {
  for (const isBurst of [true, false]) {
    const seq = isBurst ? burst : drift,
      cx = isBurst ? -190 : 190
    const peak = Math.max(...scores(seq))
    tank(g, cx, peak, limit, peak >= limit)
    g.label([cx, 155, 0], (isBurst ? 'A' : 'B') + ' · peak ' + peak, g.ink, 24, 305)
    g.label([cx, -169, 0], first(seq, limit), g.ink, 25, 290)
  }
  g.heading('First crossing at a limit of ' + limit, g.ink, 23, true)
}
const shift: ResearchLesson = {
  id: 'change-detection',
  after: 'mahalanobis',
  title: 'Detecting a persistent shift with CUSUM',
  subtitle: 'Can a run of ordinary readings tell you more than one big spike?',
  terms: ['Change point detection', 'CUSUM', 'Process monitoring', 'Drift', 'Detection delay'],
  guide: {
    intro:
      'Two motors run under the same load. Motor A briefly gets hot. Motor B runs a little warm every minute. Your alarm only checks one reading at a time. Which pattern could it miss?',
    steps: [
      {
        tab: 'Situation',
        title: 'A one-minute alarm catches only A',
        view: [-0.14, 0.34],
        height: 462,
        note: 'Each tile is one minute. Measure heat above the usual mean in units of normal variation, called standard deviations. A limit of +2 catches the orange spike at +2.5. Every blue reading on B is just +1.',
        draw: compare,
      },
      {
        tab: 'Reset',
        title: 'Let an isolated spike fade',
        view: [-0.18, 0.26],
        height: 486,
        control: ['Minute on motor A', 1, 8, 1, 2],
        note: (n) =>
          'Start with an empty tank. Add the reading and subtract 0.5 each minute. ' +
          (n === 1
            ? 'The first spike adds 2.5 − 0.5 = 2.'
            : n <= 5
              ? 'The reading returned to zero, so the score drains to ' + scores(burst)[n - 1] + '.'
              : 'The tank stays at zero. A quiet stretch cannot build up a negative balance that hides the next change.'),
        draw: (g, n) => meter(g, burst, n, 3),
      },
      {
        tab: 'Build',
        title: 'Watch small changes add up',
        view: [-0.18, 0.26],
        height: 486,
        control: ['Minute on motor B', 1, 8, 1, 6],
        note: (n) =>
          'This running score is a cumulative sum, or CUSUM. Each minute adds 1 − 0.5 = 0.5. ' +
          (n === 6
            ? 'It reaches 3 for the first time at minute six.'
            : n < 6
              ? 'At minute ' + n + ' the score is ' + n * 0.5 + '. When will it reach 3?'
              : 'The alert came at minute six. This replay keeps counting so you can inspect the whole run.'),
        draw: (g, n) => meter(g, drift, n, 3),
      },
      {
        tab: 'Trade-off',
        title: 'Compare the highest score on each motor',
        view: [-0.12, 0.26],
        height: 482,
        control: ['Alert limit', 1, 5, 0.5, 3],
        note: (h) =>
          'The lines mark the same limit on both tanks. ' +
          (h <= 2
            ? 'Both motors trigger. A lower limit catches B sooner but also reacts to the short spike.'
            : h <= 4
              ? 'Only B triggers, at ' + first(drift, h) + '. Move the limit up one step.'
              : 'Neither crosses within eight minutes. A high threshold can delay a useful alert beyond the observation window.'),
        draw: threshold,
      },
    ],
    recall: [
      [
        'The score is zero. A reading comes in at −1. What score carries forward?',
        'Zero',
        '−1.5',
        'The lower bound erases old negative evidence so a later upward shift can start accumulating immediately.',
      ],
      [
        'Each minute adds half a unit to an empty tank. When does the score first reach 3?',
        'Minute six',
        'Minute three',
        'Six consecutive increments of 0.5 make 3. This rule alerts on equality.',
      ],
      [
        'Motor B has not triggered by minute eight at a limit of 5. Is it healthy?',
        'We cannot tell',
        'Yes',
        'A missed crossing only tells us the score stayed below this limit in the observed window.',
      ],
    ],
  },
  review: ['Reset', 'Build', 'Trade-off'],
  math: {
    title: 'Why subtract half a unit?',
    explanation:
      'Write z for each reading after subtracting a fixed baseline mean and dividing by its standard deviation. For independent normal readings with unit variance, compare a mean of 0 with a mean of +1. The log likelihood ratio for one observation is z²/2 − (z − 1)²/2 = z − 0.5.',
    formula: 'S₀ = 0     Sₜ = max(0, Sₜ₋₁ + zₜ − 0.5)     Alert when Sₜ ≥ h',
    takeaway:
      'Adding the log evidence combines readings. Resetting at zero keeps the strongest positive sum ending now, as if we tried every possible start of the change. For an upward shift of δ standard deviations, the same argument gives δ × (z − δ/2). If you divide by δ, rescale the alert limit too.',
  },
  experiment:
    'Change the limit to 2, then 5. Compare the first alert with the two tanks. Next replace every other +1 on B with zero. Predict whether its score can still build up.',
  python: `def first_alert(readings, limit):
    score = 0
    for minute, z in enumerate(readings, 1):
        score = max(0, score + z - 0.5)
        if score >= limit:
            return minute
    return "none"

limit = 3
print("Motor A", first_alert([2.5] + [0]*7, limit))
print("Motor B", first_alert([1]*8, limit))`,
  output: 'Motor A none\nMotor B 6',
  check: [
    'A factory changes to a heavier load every evening. The detector often fires at that hour. What should you test first?',
    'Whether normal heat depends on the load',
    'Raise the limit until the alerts disappear',
    'A predictable operating change can look like a fault under a fixed baseline. Fit the expected heat by load on healthy history, then test the residuals on later runs.',
  ],
  research: {
    question: 'Does accumulation detect small shifts sooner at the same false-alarm rate?',
    method:
      'Split whole runs in time. Fit the baseline on healthy runs. On separate healthy runs tune each detector to the same average time to a false alarm. Compare first crossings on untouched paired runs with and without an injected shift. Report early false alarms, missed shifts, delays and the fraction still waiting at the end.',
    limitation:
      'These two traces are illustrations. They give no false-alarm guarantee. Correlated readings can imitate sustained drift. Repeat with complete historical sequences, include runs with no crossing and set a restart rule before measuring repeated alerts.',
    papers: [
      ['Page · Continuous Inspection Schemes (1954)', 'https://doi.org/10.1093/biomet/41.1-2.100'],
      [
        'NIST · CUSUM Control Charts',
        'https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc323.htm',
      ],
    ],
  },
}

export const researchPractice: ResearchLesson[] = [exposure, shift]
