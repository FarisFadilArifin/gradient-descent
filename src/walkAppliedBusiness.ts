import type { Guide } from './guideSpec'
import {
  type World,
  type Vec,
  blue,
  teal,
  orange,
  gold,
  ice,
  navy,
  white,
  arc,
  move,
  deck,
  ring,
  cylinder,
  track,
  n,
  tau,
} from './modelSceneKit'

function shirt(g: World, p: Vec) {
  const t = move(p, 0, 7 * Math.sin(g.phase * tau))
  deck(g, move(p, 0, -98), 182, 105)
  g.box(t, [108, 134, 34], blue)
  for (const side of [-1, 1]) g.box(move(t, side * 68, 34), [34, 64, 42], blue)
  g.box(move(t, 0, 65), [44, 12, 36], ice)
  g.box(move(t, 23, 24, 21), [32, 30, 7], white)
  g.line(move(t, 26, 52, 25), move(t, 53, 4, 29), navy)
  g.box(move(t, 54, -14, 31), [42, 51, 8], orange)
  g.label(move(t, 53, -14, 37), '%', navy, 22)
}
function policy(g: World, x: number, index: number, active = true) {
  const c: Vec = [x, active ? 4 : -34, 0]
  const color = active ? [teal, orange, blue][index] : ice
  deck(g, move(c, 0, -95), 147, 105)
  g.box(c, [132, 170, 16], white)
  g.box(move(c, 0, 65, 9), [131, 29, 6], color)
  for (let i = 0; i < 5; i++)
    g.box(move(c, i % 2 ? -14 : 0, 31 - 20 * i, 9), [i % 2 ? 71 : 99, 6, 7], i === 3 ? color : ice)
  if (active)
    g.line(move(c, -57, 43 - g.phase * 99, 14), move(c, 57, 43 - g.phase * 99, 14), blue, 4, 1, 20)
  g.label(move(c, 0, -162, 0), ['Return rules', 'Sale ad', 'Exception'][index], g.ink, 24, 187)
}
const evidence = (k: number) => (k === 3 ? 2 : 1)
function ranked(g: World, k: number, measure: boolean) {
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 239
    policy(g, x, i, i < k)
    g.label(
      [x, 141, 0],
      i >= k ? 'Outside cut' : measure ? (i === 1 ? 'Distractor' : 'Evidence') : 'Rank ' + (i + 1),
      g.ink,
      22,
      190,
    )
  }
  const right = -239 + 239 * (k - 1) + 96
  track(
    g,
    [
      [-335, 106, 0],
      [right, 106, 0],
      [right, -76, 0],
    ],
    blue,
    4,
  )
}
function bread(g: World, p: Vec) {
  g.box(p, [49, 25, 31], orange)
  for (let i = -1; i <= 1; i++) g.box(move(p, i * 16, 14), [14, 9, 30], gold)
  g.box(move(p, 0, -6, 16), [47, 3, 2], gold)
}
function tray(g: World, x: number, count: number, label: string, color: string, actual?: number) {
  deck(g, [x, -48, 0], 200, 177)
  for (let i = 0; i < 9; i++) {
    const p: Vec = [x + ((i % 3) - 1) * 61, -29, (Math.floor(i / 3) - 1) * 52]
    if (i < count / 10) bread(g, p)
    else g.box(move(p, 0, -16), [47, 2, 32], ice)
  }
  const h = actual ?? count
  const y = 93
  const start: Vec = [x - 96, y, 0]
  track(g, [start, move(start, h * 1.92)], color, 7)
  if (actual !== undefined)
    g.line(move(start, count * 1.92, -19), move(start, count * 1.92, 19), navy, 5)
  g.label(
    [x, 155, 0],
    actual === undefined ? count + ' loaves' : 'Missed by ' + Math.abs(actual - count),
    g.ink,
    23,
    204,
  )
  g.label([x, -132, 19], label, g.ink, 23, 210)
}
function screen(g: World, x: number, phone: boolean) {
  const base: Vec = [x, -65, 0]
  deck(g, base, 199, 132)
  if (!phone) {
    g.box(move(base, 0, 21), [20, 39, 17], navy)
    g.box(move(base, 0, 6), [102, 11, 44], blue)
  }
  const c = move(base, 0, 84)
  const w = phone ? 86 : 179,
    h = phone ? 162 : 103
  g.box(c, [w, h, 15], navy)
  g.box(move(c, 0, 0, 9), [w - 10, h - 15, 4], white)
  const y = (g.phase - 0.5) * (h - 35)
  g.box(move(c, 0, y, 13), [w - 20, 8, 4], phone ? teal : blue)
  for (let i = -1; i <= 1; i++) g.box(move(c, 0, i * 19, 12), [w * 0.63, 5, 2], ice)
}
function visitors(g: World, x: number, share: number, label: string) {
  const p: Vec = [x, -36, 0]
  deck(g, p, 277, 217)
  for (let i = 0; i < 20; i++) {
    const c = move(p, ((i % 5) - 2) * 50, 0, (Math.floor(i / 5) - 1.5) * 51)
    const mobile = i < share / 5
    const w = mobile ? 19 : 40,
      h = mobile ? 38 : 26
    g.box(move(c, 0, 22), [w, h, 10], navy)
    g.box(move(c, 0, 22, 6), [w - 5, h - 5, 4], mobile ? teal : blue)
    if (i === Math.floor(20 * g.phase)) g.ball(move(c, 0, 54), 7, orange)
  }
  g.label(move(p, 0, 155), share + '% phones', g.ink, 25)
  g.label(move(p, 0, -105, 20), label, g.ink, 23)
}
const mixError = (share: number) => n(5 + 0.15 * share)
function cohort(g: World, x: number, count: number, control: boolean) {
  const base: Vec = [x, -29, 0]
  deck(g, base, 268, 243)
  for (let i = 0; i < 100; i++) {
    const c = move(base, ((i % 10) - 4.5) * 25, 0, (Math.floor(i / 10) - 4.5) * 23)
    const color = i >= count ? ice : i >= 70 ? teal : blue
    const h = i >= count ? 4 : i >= 70 ? 51 : 24
    g.box(move(c, 0, h / 2), [18, h, 18], color)
  }
  const v = move(base, -124, 68, (g.phase - 0.5) * 235)
  g.line(v, move(v, 248), blue, 3)
  g.label(move(base, 0, 172), count + ' renew', g.ink, 25)
  g.label(move(base, 0, -103, 21), control ? 'No call' : 'Called', g.ink, 23)
}
function money(g: World, x: number, count: number, name: string, col: string) {
  deck(g, [x, -84, 0], 186, 124)
  for (let i = 0; i < count; i++) {
    const p: Vec = [x - 41 + 82 * (i % 2), -83 + 17 * Math.floor(i / 2), 0]
    cylinder(g, p, 35, 14, col)
    ring(g, move(p, 0, 14), 27, white, 1.8)
  }
  const y = -73 + Math.ceil(count / 2) * 17
  ring(g, [x, y + 10 * Math.sin(tau * g.phase), 0], 78, col, 3, 0.8)
  g.label([x, 148, 0], '$' + 50 * count, g.ink, 25)
  g.label([x, -164, 0], name, g.ink, 22)
}
export const businessWalks: Record<string, Guide> = {
  retrieval: {
    intro:
      'You bought a shirt on clearance. The store’s chatbot says shirts can be returned. Did it check the exception for final sales?',
    steps: [
      {
        tab: 'Situation',
        title: 'Can you return this shirt?',
        note: 'This store has a general clothing rule and a separate final-sale exception. To answer safely, the assistant needs both passages.',
        draw(g) {
          shirt(g, [-258, 0, 0])
          policy(g, 22, 0)
          policy(g, 271, 2)
          arc(g, [-154, 31, 0], [-58, 31, 0], 46)
          g.label([-258, -160, 0], 'Final sale', g.ink, 23)
        },
      },
      {
        tab: 'Search',
        title: 'Choose how much text to send',
        control: ['Passages sent', 1, 3, 1, 1],
        note: (k) =>
          'Search ranks the rules first, an ad second and the exception third. ' +
          (k === 3
            ? 'The writer can finally see the exception.'
            : 'The exception stays outside the writer’s view.'),
        draw(g, k) {
          ranked(g, k, false)
        },
      },
      {
        tab: 'Coverage',
        title: 'How much of the answer got through?',
        note: (_, v) =>
          'Recall counts the evidence found. You have ' +
          evidence(v[1]) +
          ' of 2 passages. Precision counts the useful results. You have ' +
          evidence(v[1]) +
          ' of ' +
          v[1] +
          '.',
        draw(g, _, v) {
          ranked(g, v[1], true)
        },
      },
      {
        tab: 'Result',
        title: 'Make the answer depend on the evidence',
        note: (_, v) =>
          v[1] === 3
            ? 'The assistant can cite both rules and explain why the final-sale shirt is excluded. Check that its wording follows those rules.'
            : 'The shirt is marked final sale. Without the exception the assistant should ask for more evidence. Set Search to three passages and try again.',
        draw(g, _, v) {
          const ok = v[1] === 3
          policy(g, -288, 0)
          policy(g, -62, 2, ok)
          shirt(g, [252, 0, 0])
          arc(g, [-288, 92, 0], [182, 44, 0], 77, 0, teal)
          if (ok) arc(g, [-62, 63, 0], [182, 44, 0], 41, 0, blue)
          g.label([252, -160, 0], ok ? 'Return excluded' : 'Check final sale', g.ink, 23)
        },
      },
    ],
    recall: [
      [
        'Which passage settles the final-sale question?',
        'The exception',
        'The sale ad',
        'The ad matches the wording. Only the exception states who qualifies.',
      ],
      [
        'Can perfect precision still miss a rule?',
        'Yes',
        'No',
        'One relevant result out of one is perfect precision, even if another needed passage is missing.',
      ],
    ],
  },
  forecast: {
    intro:
      'It’s Sunday evening. You have one chance to mix enough dough for Monday. Do today’s customers or last Monday’s commuters give you the better clue?',
    steps: [
      {
        tab: 'Situation',
        title: 'Two days suggest different orders',
        note: 'Sunday customers bought 50 loaves. A week ago Monday’s commuters bought 80. Each whole loaf in the trays represents ten sales.',
        draw(g) {
          tray(g, -212, 50, 'Sunday', blue)
          tray(g, 212, 80, 'Last Monday', teal)
        },
      },
      {
        tab: 'Predict',
        title: 'Write down both guesses before opening',
        note: 'The recent-day rule predicts 50. The weekly rule predicts 80. Both use only information available before Monday morning.',
        draw(g) {
          tray(g, -255, 50, 'Recent day', blue)
          tray(g, 255, 80, 'Same weekday', teal)
          deck(g, [0, -49, 0], 140, 140)
          g.label([0, 0, 0], '?', g.ink, 54)
          g.label([0, -130, 0], 'Monday', g.ink, 23)
          arc(g, [-149, 47, 0], [-41, 5, 0])
          arc(g, [149, 47, 0], [41, 5, 0], 41, 0, teal)
        },
      },
      {
        tab: 'Compare',
        title: 'How far did each guess miss?',
        control: ['Monday sales', 40, 100, 1, 76],
        note: (x) =>
          'At closing time you count ' +
          x +
          ' sales. The moving lines end at actual sales. Each dark mark is a forecast. Count the gap in either direction.',
        draw(g, x) {
          tray(g, -205, 50, 'Predicted 50', blue, x)
          tray(g, 205, 80, 'Predicted 80', teal, x)
        },
      },
      {
        tab: 'Result',
        title: 'One good Monday is a start',
        note: (_, v) => {
          const d = Math.abs(v[2] - 50) - Math.abs(v[2] - 80)
          return (
            (d === 0
              ? 'Both rules miss by 15.'
              : (d > 0 ? 'The weekly' : 'The recent-day') +
                ' rule is closer by ' +
                Math.abs(d) +
                ' loaves.') +
            ' Repeat on earlier Mondays. For each one, hide everything after the preceding Sunday.'
          )
        },
        draw(g, _, v) {
          for (let i = 0; i < 3; i++) {
            const x = (i - 1) * 249
            deck(g, [x, -49, 0], 201, 153)
            for (let j = 0; j < 7; j++)
              g.box([x + (j - 3) * 26, 0, 0], [21, 94, 27], j === 0 ? teal : j === 6 ? blue : ice)
            g.label([x, -119, 0], i === 2 ? 'Sales · ' + v[2] : 'Week ' + (i + 1), g.ink, 22)
          }
          track(
            g,
            [
              [-327, 88, 0],
              [327, 88, 0],
            ],
            blue,
            5,
          )
          g.label([0, 141, 0], 'Move the deadline forward', g.ink, 24, 365)
        },
      },
    ],
    recall: [
      [
        'When should Monday’s two guesses be fixed?',
        'Sunday night',
        'After Monday closes',
        'Future sales cannot help a forecast made before opening.',
      ],
      [
        'Why compare with last Monday?',
        'Weekly demand can repeat',
        'Older data always wins',
        'Matching the weekday can capture a routine that yesterday misses.',
      ],
    ],
  },
  pipelines: {
    intro:
      'Your checkout model suddenly misses more purchases after a phone advertising campaign. Nobody changed the code. What else changed?',
    steps: [
      {
        tab: 'Situation',
        title: 'Who is visiting the store?',
        note: 'One in five training visits came from a phone. A pipeline turns each visit into a record, including the device type.',
        draw(g) {
          screen(g, -211, true)
          screen(g, 211, false)
          g.label([-211, -121, 0], 'Phone · 20%', g.ink, 24)
          g.label([211, -121, 0], 'Desktop · 80%', g.ink, 24)
        },
      },
      {
        tab: 'Traffic',
        title: 'Change the mix of visits',
        control: ['Phone share (%)', 0, 100, 5, 45],
        note: (x) =>
          'Each tray holds 20 visits. Teal means phone. The new sample has ' +
          x / 5 +
          ' phone visits, compared with four during training.',
        draw(g, x) {
          visitors(g, -205, 20, 'Training')
          visitors(g, 205, x, 'After launch')
        },
      },
      {
        tab: 'Errors',
        title: 'Can the average get worse on its own?',
        note: (_, v) =>
          'Keep each device’s error rate fixed. Multiply its rate by its traffic share. Together the two groups now make errors on ' +
          mixError(v[1]) +
          '% of visits, compared with 8% before.',
        draw(g, _, v) {
          const f = v[1] / 100
          screen(g, -257, true)
          screen(g, 257, false)
          g.label([-257, -129, 0], '20% error', g.ink, 23)
          g.label([257, -129, 0], '5% error', g.ink, 23)
          arc(g, [-195, 52, 0], [-45, 0, 0], 48, 0, teal, 2 + 14 * f)
          arc(g, [157, 52, 0], [45, 0, 0], 48, 0, blue, 2 + 14 * (1 - f))
          g.label([0, -22, 0], mixError(v[1]) + '%', g.ink, 30)
          g.label([0, -109, 0], 'Overall', g.ink, 22)
        },
      },
      {
        tab: 'Result',
        title: 'Check the pipeline before retraining',
        note: 'Compare raw visits with the recorded device types. If they agree, wait for purchases and check errors within each device group. A traffic shift alone cannot establish a model failure.',
        draw(g, _, v) {
          screen(g, -275, true)
          visitors(g, 0, v[1], 'Device records')
          screen(g, 278, false)
          arc(g, [-216, 14, 0], [-151, 14, 0])
          arc(g, [151, 14, 0], [200, 14, 0])
          g.label([-275, -130, 0], 'Raw visits', g.ink, 22)
          g.label([278, -130, 0], 'Error report', g.ink, 22)
        },
      },
    ],
    recall: [
      [
        'Can total errors rise with unchanged device error rates?',
        'Yes, if the traffic mix shifts',
        'No, the code must change',
        'More traffic from a harder group gives its errors more weight.',
      ],
      [
        'What helps distinguish a real shift from a logging bug?',
        'Check visits against records',
        'Retrain immediately',
        'First verify how the pipeline produced the device field.',
      ],
    ],
  },
  decisions: {
    intro:
      'Your team can call 100 subscribers before renewal day. Each call costs $3. How many people must change their minds for the calls to pay off?',
    steps: [
      {
        tab: 'Situation',
        title: 'Who would renew without a call?',
        note: 'Randomly assign two groups of 100 subscribers. Seventy renew without a call. Eighty renew with a call. Each raised block counts one renewal.',
        draw(g) {
          cohort(g, -202, 70, true)
          cohort(g, 202, 80, false)
        },
      },
      {
        tab: 'Extra renewals',
        title: 'Credit the difference between groups',
        control: ['Renewals after calls', 70, 90, 1, 80],
        note: (x) =>
          'Subtract the 70 renewals in the comparison group. Teal marks the estimated gain of ' +
          (x - 70) +
          '. We cannot identify which individual people the calls persuaded.',
        draw(g, x) {
          cohort(g, -202, 70, true)
          cohort(g, 202, x, false)
        },
      },
      {
        tab: 'Cost',
        title: 'Every call goes on the bill',
        note: (_, v) =>
          'Each extra renewal contributes $50. Your estimate adds $' +
          50 * (v[1] - 70) +
          '. Calling 100 people costs $300, even if nobody changes their mind. Each coin is $50.',
        draw(g, _, v) {
          money(g, -202, v[1] - 70, 'Extra value', teal)
          money(g, 202, 6, 'Call costs', orange)
        },
      },
      {
        tab: 'Result',
        title: 'Six extra renewals cover the calls',
        note: (_, v) => {
          const d = v[1] - 76
          return (
            (d === 0
              ? 'You break even.'
              : d > 0
                ? 'Estimated profit is $' + 50 * d + '.'
                : 'Estimated loss is $' + -50 * d + '.') +
            ' A small experiment can be lucky. Try four extra renewals and see whether you would expand the campaign.'
          )
        },
        draw(g, _, v) {
          const d = v[1] - 76
          money(
            g,
            0,
            Math.abs(d),
            d === 0 ? 'Break even' : d > 0 ? 'Profit' : 'Loss',
            d >= 0 ? teal : orange,
          )
          g.label([-249, 3, 0], '$' + 50 * (v[1] - 70) + ' value', g.ink, 23)
          g.label([249, 3, 0], '$300 bill', g.ink, 23)
          arc(g, [-228, -30, 0], [-106, -30, 0], 30, 0, teal)
          arc(g, [228, -30, 0], [106, -30, 0], 30, 0, orange)
        },
      },
    ],
    recall: [
      [
        'Which renewals count toward the gain?',
        'The difference between groups',
        'All renewals after a call',
        'A comparable group estimates who would have stayed anyway.',
      ],
      [
        'What happens at six extra renewals?',
        'The calls break even',
        'The profit is $300',
        'Six times $50 covers exactly 100 calls at $3 each.',
      ],
    ],
  },
}
