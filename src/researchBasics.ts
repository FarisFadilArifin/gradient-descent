import type { ResearchLesson } from './researchSpec'
import type { World, Vec } from './world'

const blue = '#215ff7',
  green = '#009c90',
  orange = '#ec7926',
  ice = '#cbdfff',
  navy = '#24417a',
  white = '#eef6ff'
const pulse = (g: World, offset = 0) => (1 - Math.cos(2 * Math.PI * (g.phase - offset))) / 2
const view: [number, number] = [0.11, 0.36]
const old = [2, 5, 8, 11],
  revised = [1, 3, 5, 13]
const gap = (i: number) => old[i] - revised[i]
const letter = (i: number) => 'ABCD'[i]
const signed = (d: number) => (d > 0 ? '+' : '') + d
const slots = (i: number) => (i - 1.5) * 194
function slip(g: World, x: number, y: number, z: number, i: number) {
  g.box([x, y, z], [126, 10, 80], navy)
  g.box([x, y + 7, z], [118, 6, 74], white)
  for (const side of [-1, 1]) {
    g.box([x + side * 29, y + 12, z], [50, 4, 60], side < 0 ? blue : green)
    for (let j = 0; j <= i; j++) g.box([x + side * 29 - 16 + j * 10, y + 15, z], [5, 3, 27], white)
  }
}
function paired(g: World, i: number) {
  for (let j = 0; j < 4; j++) {
    const x = slots(j),
      y = j === i - 1 ? 30 + 25 * pulse(g) : -26
    slip(g, x, y, 0, j)
    g.label([x, 142, 0], letter(j) + ' · ' + old[j] + ' − ' + revised[j], g.ink, 25, 162)
    g.label([x, -125, 0], signed(gap(j)) + ' min', g.ink, 25, 152)
  }
  g.heading('Old error − new error', g.ink, 23, false)
  g.heading('Mean saving   +1 minute', g.ink, 24, true)
}
// Base-four digits enumerate ordered resamples, including repeats.
function drawIndices(id: number) {
  return [64, 16, 4, 1].map((k) => Math.floor((id - 1) / k) % 4)
}
function redraw(g: World, id: number) {
  const r = drawIndices(id)
  for (let j = 0; j < 4; j++) {
    const x = slots(j),
      i = r[j]
    slip(g, x, 58, -55, j)
    g.label([x, 130, -50], letter(j), g.ink, 24, 96)
    const t = g.phase
    const a: Vec = [slots(i), 50, -40],
      b: Vec = [x, -60, 55]
    g.line(a, b, blue, 2, 0.45)
    g.ball([a[0] * (1 - t) + x * t, 50 - 110 * t, -40 + 95 * t], 8, blue)
    slip(g, x, -65, 55, i)
    g.label([x, -140, 55], letter(i) + '  ' + signed(gap(i)), g.ink, 23, 135)
  }
  g.heading('Four original orders', g.ink, 23, false)
  g.heading('Draw again with replacement', g.ink, 23, true)
}
function distribution(last: number) {
  const saves = [1, 2, 3, 11 - last]
  const all = Array.from(
    { length: 256 },
    (_, i) => drawIndices(i + 1).reduce((s, j) => s + saves[j], 0) / 4,
  ).sort((a, b) => a - b)
  const counts = new Map<number, number>()
  for (const value of all) counts.set(value, (counts.get(value) ?? 0) + 1)
  return { counts, low: all[6], high: all[249], nonpositive: all.filter((v) => v <= 0).length }
}
const samples = Array.from({ length: 7 }, (_, i) => distribution(i + 10))
function heap(g: World, last: number) {
  const { counts, low, high } = samples[last - 10]
  const x = (n: number) => n * 98 + 74
  g.box([-24, -79, 0], [818, 12, 106], ice)
  // One chip per ordered resample. Rows of three let a learner rotate to
  // inspect pile depth. Fixed bin widths keep distances comparable.
  for (const [v, n] of counts) {
    for (let j = 0; j < n; j++) {
      const h = -68 + Math.floor(j / 3) * 10
      g.box([x(v), h, ((j % 3) - 1) * 27], [21, 9, 24], v <= 0 ? orange : blue)
    }
  }
  for (const j of [-4, -2, 0, 2, 3]) g.label([x(j), -119, 33], signed(j), g.ink, 22, 73)
  g.line([x(0), -75, 49], [x(0), 107, 49], navy, 3)
  const top = 125 + 8 * pulse(g)
  g.line([x(low), top, 0], [x(high), top, 0], green, 7)
  for (const edge of [low, high]) g.line([x(edge), top - 9, 0], [x(edge), top + 9, 0], green, 6)
  g.heading('Middle 95% by rank  ·  ' + low + ' to ' + high + ' min', g.ink, 24, false)
  g.heading('No saving  ←    Minutes saved    →  Better', g.ink, 22, true)
}

const pairedBootstrap: ResearchLesson = {
  id: 'paired-bootstrap',
  after: 'sampling',
  title: 'Paired bootstrap',
  subtitle: 'The new delivery model saves a minute. Could a different test sample erase the win?',
  terms: ['paired bootstrap', 'resampling', 'sampling uncertainty', 'percentile interval', 'clusters'],
  guide: {
    intro:
      'Two apps predict when the same four parcels will arrive. The new app misses by one minute less on average. How much does that win depend on which orders we tested?',
    steps: [
      {
        tab: 'Situation',
        title: 'Compare both apps on the same parcel',
        view,
        control: ['Order number', 1, 4, 1, 4],
        note: (i) =>
          'The numbers are minutes away from the real arrival. On ' +
          letter(i - 1) +
          ', the new app misses by ' +
          revised[i - 1] +
          ' minutes instead of ' +
          old[i - 1] +
          '. ' +
          (i === 4 ? 'That loss of two minutes matters.' : 'This is an improvement. Check order D too.'),
        draw: paired,
      },
      {
        tab: 'Resample',
        title: 'Copy four whole tickets into another test set',
        view,
        control: ['Resample', 1, 256, 1, 24],
        note: (id) => {
          const picks = drawIndices(id)
          const mean = picks.reduce((n, i) => n + gap(i), 0) / 4
          return (
            picks.map(letter).join(' · ') +
            ' gives ' +
            signed(mean) +
            ' minutes saved per order. Each draw can pick any original ticket again. Keep its blue and green halves together. Try draw 256.'
          )
        },
        draw: redraw,
      },
      {
        tab: 'Spread',
        title: 'Count all the ways to draw four tickets',
        view,
        note: 'Four choices on each draw give 4 × 4 × 4 × 4 = 256 equally likely lists. Each chip represents one list. The 49 orange chips are ties or losses. This spread shows sensitivity to sampling.',
        draw: (g) => heap(g, 13),
      },
      {
        tab: 'Stress test',
        title: 'How much can one difficult parcel change?',
        view,
        control: ['New error on D (min)', 10, 16, 1, 13],
        note: (n) =>
          'Change only D. Mean saving is ' +
          (17 - n) / 4 +
          ' min. ' +
          samples[n - 10].nonpositive +
          ' of 256 lists show no gain or a loss. ' +
          (n >= 12
            ? 'The middle range includes zero.'
            : 'The range clears zero, but four orders are far too few for a launch decision.'),
        draw: heap,
      },
    ],
    recall: [
      [
        'What should move together when resampling?',
        'Both errors for one parcel',
        'All errors from one app',
        'Both apps faced the same difficulty. Splitting the pair breaks that shared context.',
      ],
      [
        'Could all four draws pick D?',
        'Yes',
        'No',
        'Each draw starts from the full original set. DDDD is one of 256 ordered possibilities.',
      ],
    ],
  },
  review: ['Situation', 'Resample'],
  math: {
    title: 'Why does the pairing change our uncertainty?',
    explanation:
      'Let A and B be the old and new errors on one parcel. For difficult trips both errors often grow together. That shared movement is positive covariance. Subtracting the two errors cancels part of it.',
    formula: 'Var(A − B) = Var(A) + Var(B) − 2 Cov(A, B)',
    takeaway:
      'Using the four original orders as an equally weighted population gives 11.25 + 20.75 − 2 × 14.25 = 3.5. Four independent draws give a standard deviation of √(3.5/4) ≈ 0.94 minutes for their mean. Resampling the apps independently would give √(32/4) ≈ 2.83.',
  },
  experiment:
    'Run all 256 lists. In sorted order we take the first values reaching 2.5% and 97.5%, at positions 7 and 250. Change the last new error to 11 and compare with the stress test.',
  python: `from itertools import product

old = [2, 5, 8, 11]
new = [1, 3, 5, 13]
savings = [a-b for a, b in zip(old, new)]
means = sorted(sum(s)/4 for s in product(savings, repeat=4))
print("Mean saving", sum(savings)/4)
print("Range", means[6], means[249])
print("No improvement", sum(m <= 0 for m in means))`,
  output: 'Mean saving 1.0\nRange -1.0 2.5\nNo improvement 49',
  check: [
    'One courier delivers 30 parcels on the same delayed route. If routes are independent, what should you resample to preserve that shared delay?',
    'Entire routes, keeping both predictions for each parcel',
    'Individual app errors',
    'Sample independent routes with replacement. For a per-parcel average, total the savings over the selected routes and divide by their total parcel count.',
  ],
  research: {
    question: 'Does the improvement survive a realistic change of test sample?',
    method:
      'Freeze both models. Predict on the same held-out trips. Compare the spread of 5,000 paired resamples of trips with 5,000 resamples of whole courier shifts. Keep the per-trip metric fixed. Report the number of independent shifts and repeat with another seed.',
    limitation:
      'The bootstrap treats the observed units as representative. Four parcels cannot support a reliable 95% coverage claim. The fraction of orange chips is neither a p-value nor the probability the model is worse. With frozen models this exercise also omits uncertainty from fitting.',
    papers: [
      ['Efron · Bootstrap methods (1979)', 'https://doi.org/10.1214/aos/1176344552'],
      ['Koehn · Paired bootstrap for model comparison (2004)', 'https://aclanthology.org/W04-3250/'],
    ],
  },
}

// A horizontal street uses 32 scene units per elapsed minute. The truck
// stays at the measured arrival even with motion reduced.
const scale = (t: number) => 32 * (t - 30)
function van(g: World, x: number, y: number) {
  g.box([x - 13, y + 28, 0], [80, 52, 69], blue)
  g.box([x - 13, y + 56, 0], [80, 6, 69], white)
  g.box([x + 46, y + 19, 0], [38, 35, 65], green)
  g.box([x + 46, y + 46, 0], [33, 23, 63], ice)
  g.box([x + 46, y + 60, 0], [39, 6, 65], green)
  for (const z of [-37, 37])
    for (const a of [-34, 44]) {
      g.ball([x + a, y + 3, z], 14, navy)
      g.ball([x + a, y + 3, z * 1.25], 6, white)
    }
}
function road(g: World, actual: number, window?: number) {
  const y = -33
  g.box([0, y - 15, 0], [830, 20, 140], navy)
  for (let i = -6; i <= 6; i++) g.box([60 * i, y - 4, 50], [36, 3, 7], white)
  if (window !== undefined) {
    const r = window === 0 ? 412 : window * 32
    g.box([0, y - 3, 0], [2 * r, 6, 126], green)
    if (window === 0) {
      g.arrow([-343, 15, 30], [-410, 15, 30], green, 5)
      g.arrow([343, 15, 30], [410, 15, 30], green, 5)
      g.label([0, -122, 0], 'No finite endpoints', g.ink, 23, 340)
    } else
      for (const side of [-1, 1]) {
        g.box([side * r, y + 42, 0], [7, 94, 148], green, 0.42)
        g.label([side * r, -122, 0], String(30 + side * window) + ' min', g.ink, 23, 145)
      }
  } else {
    g.label([0, -122, 0], '30 min', g.ink, 24, 180)
    g.line([0, y - 7, 70], [0, 63, 70], blue, 5)
    g.line([scale(actual), y - 7, 70], [scale(actual), 63, 70], orange, 5)
    if (actual !== 30) g.arrow([0, 85, 0], [scale(actual), 85, 0], orange, 4)
  }
  const dest = scale(actual)
  van(g, dest, y + 12)
  const arrival =
    window === undefined || (window !== 0 && Math.abs(actual - 30) > window) ? orange : green
  g.line([dest, y - 6, 68], [dest, y - 12, 115], arrival, 6)
  g.arrow([dest, 112 + 10 * pulse(g), 0], [dest, 69, 0], arrival, 4)
  g.label([dest, 137, 0], 'Arrival ' + actual, g.ink, 24, 195)
  g.heading(
    window === undefined
      ? 'Error  ·  ' + Math.abs(actual - 30) + ' min'
      : window === 0 || Math.abs(actual - 30) <= window
        ? 'Inside the window'
        : 'Outside the window',
    g.ink,
    24,
    true,
  )
}
const sorted = [1, 2, 2, 3, 3, 4, 4, 6, 9]
const outOfSample = [1, 2, 3, 4, 4, 5, 6, 6, 8, 9]
const rank = (target: number) => Math.ceil(target / 10)
function parcel(g: World, p: Vec, c: string) {
  const [x, y, z] = p
  g.box(p, [60, 59, 70], c)
  g.box([x, y + 31, z], [14, 4, 70], white)
  g.box([x, y, z + 36], [14, 60, 3], white)
}
function choose(g: World, percent: number) {
  const k = rank(percent)
  for (let j = 0; j < 10; j++) {
    const x = (j - 4.5) * 82,
      y = j === k - 1 ? 40 + 18 * pulse(g) : -14
    if (j === 9) {
      g.box([x, y, 0], [59, 59, 69], ice, 0.34)
      g.label([x, y, 43], '?', g.ink, 24, 45)
    } else parcel(g, [x, y, 0], j === k - 1 ? green : blue)
    g.label([x, -107, 0], String(sorted[j] ?? '—'), g.ink, 24, 59)
  }
  g.arrow([(k - 5.5) * 82, 145, 0], [(k - 5.5) * 82, 106, 0], green, 5)
  g.heading(
    'Rank ' + k + (k === 10 ? ' · no finite cutoff' : ' · allow ±' + sorted[k - 1] + ' min'),
    g.ink,
    24,
    false,
  )
  g.heading('Nine sorted errors and one unknown', g.ink, 22, true)
}
function groups(g: World, q: number) {
  const count = outOfSample.filter((v) => v <= q).length
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 77 + (i < 8 ? -18 : 18),
      hit = outOfSample[i] <= q
    const y = (hit ? 20 : -35) + 8 * pulse(g, i / 10)
    parcel(g, [x, y, 0], hit ? green : orange)
    g.label([x, -118, 0], String(outOfSample[i]), g.ink, 23, 60)
  }
  g.label([-95, 125, 0], 'Local   ' + Math.min(8, count) + '/8', g.ink, 25, 290)
  g.label([303, 125, 0], 'Rural   ' + Math.max(0, count - 8) + '/2', g.ink, 25, 192)
  g.heading('Covered  ·  ' + count + ' of 10', g.ink, 24, true)
}
const conformal: ResearchLesson = {
  id: 'conformal-prediction',
  after: 'evaluation',
  title: 'Conformal prediction',
  subtitle: 'Turn a delivery estimate into a range and check who gets left out.',
  terms: [
    'split conformal prediction',
    'prediction interval',
    'calibration',
    'exchangeability',
    'marginal coverage',
  ],
  guide: {
    intro:
      'A courier app predicts 30 minutes. A customer needs a window so they can step out. How wide should it be to cover at least 80% of deliveries over repeated use?',
    steps: [
      {
        tab: 'Situation',
        title: 'Measure how far a forecast missed',
        view,
        control: ['Actual arrival (min)', 21, 39, 1, 36],
        note: (t) =>
          'A ' +
          t +
          ' minute arrival missed the forecast by ' +
          Math.abs(t - 30) +
          ' minutes. Try 24 and 36. We use absolute error so arriving early and late count equally.',
        draw: (g, t) => road(g, t),
      },
      {
        tab: 'Rank',
        title: 'Use fresh deliveries to choose a margin',
        view,
        control: ['Coverage target (%)', 60, 95, 5, 80],
        note: (p) =>
          'Freeze the model. Sort nine errors from separate calibration orders. A new error could rank anywhere from 1 to 10. For ' +
          p +
          '%, round ' +
          p / 10 +
          ' up to rank ' +
          rank(p) +
          '. ' +
          (rank(p) === 10
            ? 'Nine examples cannot give a finite cutoff at this level.'
            : 'The highlighted error sets the margin.'),
        draw: choose,
      },
      {
        tab: 'Window',
        title: 'Try a new delivery against the chosen margin',
        view,
        control: ['New arrival (min)', 19, 41, 1, 37],
        note: (t, v) => {
          const q = sorted[rank(v[1]) - 1]
          return q === undefined
            ? 'No finite cutoff at this target. Every arrival is covered, which tells the customer very little. Try 80% under Rank.'
            : 'The green window runs from ' +
                (30 - q) +
                ' to ' +
                (30 + q) +
                ' minutes. ' +
                (Math.abs(t - 30) <= q
                  ? 'This arrival counts as covered, even exactly at an edge.'
                  : 'This delivery misses. A coverage target allows some misses.')
        },
        draw: (g, t, v) => {
          const q = sorted[rank(v[1]) - 1]
          if (q === undefined) g.heading('Window continues both ways', g.ink, 23, false)
          road(g, t, q ?? 0)
        },
      },
      {
        tab: 'Groups',
        title: 'Who misses the delivery window?',
        view,
        control: ['Margin (min)', 4, 9, 1, 6],
        note: (q) =>
          'These ten new errors are in minutes. Green means covered. ' +
          (q === 6
            ? 'Eight out of ten looks good, but both rural orders miss.'
            : 'Try six minutes, then widen the window. Compare the two groups separately.') +
          ' This small audit illustrates a risk. It cannot establish a long-run rate.',
        draw: groups,
      },
    ],
    recall: [
      [
        'With nine calibration errors, which rank gives an 85% target?',
        'Ninth',
        'Eighth',
        'The future error makes ten possible ranks. Round 8.5 up to 9.',
      ],
      [
        'Does 80% overall coverage ensure 80% coverage on rural trips?',
        'No',
        'Yes',
        'The misses may concentrate on a small group. Count the misses within each group too.',
      ],
    ],
  },
  review: ['Rank', 'Groups'],
  math: {
    title: 'Why count the future case?',
    explanation:
      'After fitting, suppose shuffling the calibration and future examples leaves their joint distribution unchanged. This is exchangeability. With distinct errors each position of the future error is equally likely. It falls below the eighth calibration error whenever it ranks among the first eight of all ten.',
    formula:
      'k = round up((n + 1) × target fraction)\nWindow = prediction ± calibration error at rank k',
    takeaway:
      'Use inclusive endpoints. Ties can increase coverage. If k exceeds n, use an unbounded window. This guarantee averages over new calibration sets and new cases. It gives no exact probability for a particular address or for one fixed calibration set.',
  },
  experiment:
    'At 80% the cutoff is six minutes. Change the target to 85 and then 95. Watch the rank, width and number of rural trips covered.',
  python: `from math import ceil, inf

errors = sorted([3, 2, 9, 4, 2, 6, 3, 1, 4])
test = [1, 2, 3, 4, 4, 5, 6, 6, 8, 9]
target = 80
k = ceil((len(errors) + 1) * target / 100)
q = (errors + [inf])[k - 1]
print("Rank", k, "margin", q)
print("Window", 30-q, 30+q)
print("Covered", sum(e <= q for e in test), "of 10")
print("Rural", sum(e <= q for e in test[-2:]), "of 2")`,
  output: 'Rank 8 margin 6\nWindow 24 36\nCovered 8 of 10\nRural 0 of 2',
  check: [
    'You selected the best of ten models using the nine calibration orders. Can you reuse those same errors for the usual split-conformal guarantee?',
    'Reserve fresh calibration orders',
    'Reuse them because the score is absolute error',
    'Selection favored small errors on those orders. The chosen model has already seen them. Freeze it before collecting a fresh, exchangeable calibration sample.',
  ],
  research: {
    question: 'Can separate margins improve rural coverage without widening every window?',
    method:
      'Define route groups before inspecting test errors. Compare one pooled margin with a separate cutoff per group, using the same frozen predictor. Repeat independent calibration and test splits. Report coverage, mean width and sample count per group, including unbounded intervals.',
    limitation:
      'Group calibration needs exchangeability within each group and enough examples for a useful cutoff. A change in dispatch policy or weather may break the assumption. Stress-test later weeks separately and avoid claiming guaranteed coverage under drift.',
    papers: [
      [
        'Lei et al. · Distribution-free predictive inference for regression',
        'https://arxiv.org/abs/1604.04173',
      ],
      ['Barber et al. · Limits of conditional predictive inference', 'https://arxiv.org/abs/1903.04684'],
    ],
  },
}
export const researchBasics: ResearchLesson[] = [pairedBootstrap, conformal]
