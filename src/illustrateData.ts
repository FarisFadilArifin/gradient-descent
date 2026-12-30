import { blue, teal, slate, gold, mix, fit, num, oval, type Scenes, type Studio } from './sceneKit'
import { opening, platform, person, disc, arc } from './openingKit'

// A receipt can be copied without a second payment ever being made.
function receipt(g: Studio, x: number, y: number, id: string, price: string, color: string) {
  g.track(x, y + 49, 183, 46)
  for (let k = 2; k > 0; k--) g.rect(x - 92 + k * 5, y - 52 - k * 5, 184, 104, g.panel, slate, 8)
  g.rect(x - 92, y - 52, 184, 104, g.panel, color, 9)
  g.rect(x - 92, y - 52, 184, 31, color, '', 7)
  g.text(x, y - 36, id, 17, 'white', 168)
  for (const i of [-1, 1]) oval(g.c, [x + i * 92, y + 6], 7, 7, g.paper)
  g.text(x, y + 8, price, 23, g.ink, 153)
  for (let k = 0; k < 21; k++)
    g.line([x - 57 + 5.6 * k, y + 29], [x - 57 + 5.6 * k, y + 41], g.sub, k % 3 ? 1 : 3)
}
function orders(g: Studio, sql: boolean) {
  const { s } = g
  if (sql) {
    g.title(
      [
        'Order 1 has two items',
        'Item A gets a copy of the total',
        'Item B gets the same total',
        'Keep one payment per order',
      ][s],
      [
        'One payment covers both items',
        'One matching row so far',
        'Two joined rows overcount revenue',
        'Group by the order ID before summing',
      ][s],
    )
    const x = 142
    receipt(g, x, 225, 'ORDER 1', '$30', blue)
    for (const j of [0, 1]) {
      const y = 146 + 158 * j,
        p =
          s === 0
            ? 0
            : s === 3
              ? 1 - g.during(0.14, 0.78)
              : s < j + 1
                ? 0
                : s === j + 1
                  ? g.during(0.06, 0.76)
                  : 1
      const link = s === 0 ? g.during() : 1
      g.link(
        [240, 225],
        [mix(240, 355, link), mix(225, y, link)],
        g.phase,
        j ? teal : blue,
        j ? -28 : 28,
      )
      g.track(461, y + 48, 190, 48)
      g.rect(362, y - 51, 195, 102, g.faint)
      g.text(460, y, 'Item ' + (j ? 'B' : 'A'), 23)
      if (p > 0)
        receipt(
          g,
          mix(x, 460, p),
          mix(225, y, p),
          '#1 · Item ' + (j ? 'B' : 'A'),
          '$30',
          j ? gold : blue,
        )
    }
    g.cylinder(736, 279, 94, 24, s === 2 ? gold : teal)
    if (s === 2) g.cylinder(736, 300, 94, 20, gold)
    g.text(736, 125, s === 3 ? 'Per order' : 'Joined sum', 21, g.sub, 254)
    g.text(736, 181, ['—', '$30', '$60', '$30'][s], 52, s === 2 ? g.amber : g.accent, 234)
    g.text(736, 345, ['', '1 × $30', '2 × $30', '1 × $30'][s], 22)
  } else {
    g.title(
      ['Did A pay twice?', 'Match the order IDs', 'Change cents to dollars', 'Sum only known prices'][s],
      [
        'Four messages arrived',
        'Three orders remain',
        'Divide the 800 cents by 100',
        'One missing price is still unknown',
      ][s],
    )
    const fold = s === 0 ? 0 : s === 1 ? g.during(0.06, 0.85) : 1
    const k = s === 2 ? g.during(0.06, 0.87) : s === 3 ? 1 : 0
    for (const i of [0, 2, 3, 1]) {
      const id = ['A', 'A', 'B', 'C'][i],
        x = mix(129 + 214 * i, [208, 208, 450, 692][i], fold)
      if (i === 1 && fold === 1) continue
      const y = 198 + (i === 1 ? Math.sin(fold * Math.PI) * 104 : 0)
      const price = i === 3 ? '?' : i === 2 ? 800 : 12
      const value = price === '?' ? '?' : i !== 2 ? '$12' : k > 0.5 ? '$' + price / 100 : price + '¢'
      receipt(g, x, y, 'ORDER ' + id, value, i === 1 || i === 3 ? gold : blue)
      if (s === 2 && i === 2) {
        g.text(x, 290, k > 0.5 ? 'Dollars' : '÷ 100', 21, g.green)
        g.line([x - 70, 318], [x - 70 + k * 140, 318], teal, 4)
      }
      if (s === 3 && i !== 3)
        g.line([x, 254], [mix(x, 331, g.during()), mix(254, 318, g.during())], teal, 4)
    }
    if (!s) {
      g.link([129, 130], [343, 130], g.phase, blue, 55)
      g.text(236, 330, 'Same order ID', 23, g.accent)
      g.line([144, 285], [144 + 184 * g.during(), 285], blue, 4)
    }
    if (s === 3) {
      g.text(331, 351, '$12 + $8 = $20', 29, g.green)
      g.text(692, 310, 'Missing', 22, g.amber)
    }
  }
}
function coupons(g: Studio) {
  const { s } = g
  const t = s < 2 ? 0 : s === 2 ? g.during() : 1
  opening(
    g,
    s < 2 ? 'Who received the coupon?' : 'Give both groups the same customer mix',
    s === 3
      ? 'Both groups now buy at 20%. The apparent lift disappears.'
      : 'Blue shoppers buy 30% of the time. Teal shoppers buy 10%.',
    (w) => {
      for (const i of [0, 1]) {
        const loyal = Math.round(mix(i ? 2 : 8, 5, t))
        const y = i ? -84 : 48,
          z = i ? 50 : -50
        w.label([-315, y + 19, z], i ? 'No offer' : 'Coupon', w.ink, 23, 138)
        platform(w, -20, y, z, 436, 84)
        for (let j = 0; j < 10; j++) {
          const hot = j < loyal
          const selected = s === i && j === Math.min(9, Math.floor(g.progress * 10))
          const x = -205 + j * 41
          if (selected) disc(w, [x, y + 1, z], 19, 7, gold)
          person(w, [x, y + (selected ? 11 : 1), z], hot ? blue : teal, 14)
        }
        w.label(
          [-18, y - 34, z + 50],
          loyal * 10 + '% loyal  +  ' + (10 - loyal) * 10 + '% new',
          w.ink,
          20,
          345,
        )
        w.label([310, y + 24, z], 10 + loyal * 2 + '% buy', g.accent, 25, 174)
      }
      if (s === 3) arc(w, [310, 41, -50], [310, -27, 50], g.during(), teal, 0)
    },
    -0.07,
    0.31,
  )
}

function visits(g: Studio) {
  const { s } = g
  const rate = s === 3 ? 32 + 8 * g.during() : 32
  const count = s === 0 ? 0 : s === 1 ? rate * g.during() : rate
  const sales = s < 2 ? 0 : s === 2 ? count * 0.6 * g.during() : count * 0.6
  opening(
    g,
    [
      '10,000 visits',
      '32% reach checkout',
      '60% of checkouts become sales',
      'Raise the checkout rate to 40%',
    ][s],
    s < 2
      ? 'Each tile stands for 100 visits. Follow the same visitors.'
      : num(rate, 1) + '% × 60% = ' + num(0.6 * rate, 1) + '% of all visits',
    (w) => {
      const groups = [s === 0 ? 100 * g.during() : 100, count, sales]
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 291
        platform(w, x, -19, 0, 215, 244)
        for (let j = 0; j < 100; j++) {
          const h = fit(groups[i] - j)
          const px = x + ((j % 10) - 4.5) * 21,
            pz = (Math.floor(j / 10) - 4.5) * 24
          w.box([px, -16, pz], [20, 5, 23], w.dark ? '#3966a0' : '#cddbea')
          if (h) w.box([px - 10 * (1 - h), -3, pz], [20 * h, 20, 22], [slate, blue, teal][i])
        }
        w.label([x, 63, -113], ['Visits', 'Checkout', 'Sales'][i], w.ink, 23)
        w.label(
          [x, -56, 114],
          i > s ? '—' : Math.round(groups[i] * 100).toLocaleString('en-US'),
          i === 0 ? w.ink : i === 1 ? g.accent : g.green,
          27,
        )
        if (i && s >= i) arc(w, [x - 198, 25, 0], [x - 92, 25, 0], g.progress, i === 1 ? blue : teal, 35)
      }
    },
    0.12,
    0.66,
  )
}

function trips(g: Studio) {
  const { s } = g
  const values = s === 0 ? [10, 12, 14] : [10, 12, 14, 84]
  const u = g.during(0.04, 0.92)
  const x = (n: number) => 115 + 8 * n
  g.title(
    [
      'Three short trips',
      'A single 84-minute delay',
      'Share the same 120 minutes equally',
      'Keep only the middle two times',
    ][s],
    [
      'Each tick is 10 minutes',
      'Most trips still took under 15 minutes',
      'Mean = 120 ÷ 4 = 30 minutes',
      'Median = (12 + 14) ÷ 2 = 13 minutes',
    ][s],
  )
  for (let k = 0; k <= 8; k++) g.text(x(10 * k), 365, 10 * k, 18, g.sub)
  values.forEach((n, i) => {
    const y = 116 + i * 60
    const shown = s === 2 ? mix(n, 30, u) : n * (s === 0 || (s === 1 && i === 3) ? u : 1)
    const col = s === 3 ? (i === 1 || i === 2 ? teal : slate) : i === 3 ? gold : blue
    g.text(57, y, String.fromCharCode(65 + i), 20)
    g.track(462, y + 2, 708, 43)
    for (let tick = 0; tick <= 80; tick += 10) g.line([x(tick), y - 7], [x(tick), y + 7], slate, 2)
    g.line([x(0), y], [x(shown), y], col, 13)
    const pos = x(shown)
    g.box(pos, y + 6, 42, 26, 17, col)
    g.box(pos, y - 11, 23, 24, 11, '#57adf4')
    for (const j of [-1, 1]) oval(g.c, [pos + 10 * j, y + 8], 5, 5, g.ink)
    g.text(pos + 44, y, num(shown, 0), 20, g.ink, 53)
  })
  if (s === 2 || s === 3) {
    const v = s === 2 ? 30 : 13
    g.line([x(v), 76], [x(v), 331], g.accent, 2, true)
    g.text(x(v) + 74, 82, (s === 2 ? 'Mean ' : 'Median ') + v, 18, g.accent)
    if (s === 3)
      for (const i of [-1, 1])
        g.line([x(13 + i), 206 + i * 30], [x(13 + i * (1 - u)), 206 + i * 30 * (1 - u)], g.green, 4)
  }
}
function bakery(g: Studio) {
  const { s } = g,
    t = g.during()
  opening(
    g,
    [
      'What sold last Monday?',
      'Try the most recent day',
      'Reveal this Monday’s sales',
      'Which guess was closer?',
    ][s],
    [
      'Use last Monday as a forecast',
      'Sunday gives another guess',
      '76 loaves sold',
      '26 − 4 = 22 fewer loaves of error',
    ][s],
    (w) => {
      for (const i of [0, 1]) {
        const y = i ? -116 : 47,
          z = i ? 53 : -53,
          guess = i ? 50 : 80
        const n = !s && i ? 0 : s === i ? Math.floor(guess * t) : guess
        w.label([-313, y + 20, z], i ? 'Sunday' : 'Last Mon', w.ink, 23, 143)
        w.label([-313, y - 22, z], !s && i ? '?' : guess + ' loaves', w.ink, 20, 146)
        platform(w, 0, y, z, 458, 132)
        for (let j = 0; j < 80; j++) {
          const x = ((j % 20) - 9.5) * 22,
            d = z + (Math.floor(j / 20) - 1.5) * 32
          w.box([x, y + 2, d], [21, 4, 31], w.dark ? '#29497a' : '#dbe6f5')
          const diff = s > 1 && j >= Math.min(76, guess) && j < Math.max(76, guess)
          const cut = diff && (s === 2 ? t > (j - Math.min(76, guess)) / Math.abs(76 - guess) : true)
          if (j >= n && !cut) continue
          const h = cut && s === 3 ? 18 + 21 * t : 15
          const color = cut ? (i ? teal : gold) : '#b47638'
          w.box([x, y + h / 2 + 4, d], [18, h, 28], color)
          w.line([x - 4, y + h + 5, d + 7], [x + 4, y + h + 5, d - 7], '#ffebbd', 2, 1, 6)
          if (cut && !i)
            w.line([x - 8, y + h + 6, d - 11], [x + 8, y + h + 6, d + 11], '#68240a', 3, 1, 9)
        }
        if (s >= 2) w.label([309, y + 7, z], i ? '26 short' : '4 extra', i ? g.green : g.amber, 24, 150)
      }
    },
    0.06,
    0.47,
  )
}

function drift(g: Studio) {
  const { s } = g,
    values = [20, 22, 30, 45]
  const count = Math.round(mix(values[Math.max(0, s - 1)], values[s], g.during()))
  opening(
    g,
    ['Training traffic', 'First release', 'One week later', 'Two weeks later'][s],
    s === 0
      ? 'One device per visit · 100 visits'
      : 'Phone share rose by ' + (values[s] - 20) + ' percentage points from training',
    (w) => {
      for (let i = 0; i < 5; i++) {
        // Put new phone visits on their own raised row, starting at visit 21.
        const z = (i - 2) * 64,
          y = 33 - i * 25
        platform(w, 0, y, z, 747, 49)
        for (let j = 0; j < 20; j++) {
          const x = (j - 9.5) * 37,
            k = 20 * i + j
          if (k < count) {
            const color = k >= 20 ? teal : blue,
              base = !s && g.progress * 20 > j ? y + 9 : y + 2
            w.box([x, base + 18, z], [20, 36, 6], color)
            w.box([x, base + 20, z + 3.5], [16, 26, 1], k >= 20 ? '#82ead6' : '#97cdff')
            w.ball([x, base + 4, z + 4], 1.5, '#ffffff')
          } else {
            w.box([x, y + 14, z], [28, 22, 4], slate)
            w.box([x, y + 14, z + 2], [24, 18, 1], '#c7d7e7')
            w.box([x, y + 2, z + 6], [30, 3, 18], slate)
          }
        }
      }
      w.label([0, -121, 138], count + ' phones  +  ' + (100 - count) + ' other devices', w.ink, 24, 536)
    },
    0.07,
    0.31,
  )
}

function campaign(g: Studio) {
  const { s } = g,
    kept = s === 3 ? 4 : 10,
    revenue = kept * 50
  opening(
    g,
    [
      'Who stayed because we called?',
      'Every call costs $3',
      'Do the extra sales pay for the calls?',
      'What if only four customers stay?',
    ][s],
    [
      '10 extra customers × $50 = $500',
      '100 calls × $3 = $300',
      '$500 − $300 = $200 profit',
      '$200 − $300 = $100 loss',
    ][s],
    (w) => {
      platform(w, -202, -26, 0, 294, 323)
      for (let i = 0; i < 100; i++) {
        const x = -202 + ((i % 10) - 4.5) * 28,
          z = (Math.floor(i / 10) - 4.5) * 31
        const hot = i < kept,
          called = s === 1 && i < 100 * g.progress
        person(w, [x, hot ? 3 : -23, z], hot ? teal : called ? gold : slate, 8)
        if (hot) disc(w, [x, -23, z], 11, 26, teal)
      }
      w.label([-202, -52, 177], kept + ' extra customers', g.green, 21, 292)
      for (const i of [0, 1]) {
        if (i && !s) continue
        const y = i ? -62 : 55,
          z = i ? 43 : -65,
          items = i ? 6 : kept
        w.label(
          [179, y + 56, z],
          i ? 'Calls  −$300' : 'Sales  +$' + revenue,
          i ? g.amber : g.green,
          23,
          301,
        )
        for (let j = 0; j < items; j++) {
          const show = s === i || (!i && s === 3) ? g.during(j / items, (j + 1) / items) : 1
          const px = 31 + j * 32
          disc(w, [px, y, z], 15, 4 + 24 * show, i ? gold : teal)
          if (s >= 2 && j < Math.min(6, kept))
            w.line([px, y + 30, z], [px, y + 30, z + (i ? -1 : 1) * 56 * g.during()], slate, 2)
        }
      }
      if (s >= 2)
        w.label(
          [179, -114, 112],
          (revenue < 300 ? 'Loss $' : 'Profit $') + Math.abs(revenue - 300),
          w.ink,
          27,
          276,
        )
      else w.label([179, -114, 112], 'One coin = $50', w.ink, 21, 276)
    },
    0.14,
    0.55,
  )
}

export const illustratedData: Scenes = {
  framing: visits,
  python: (g) => orders(g, false),
  sql: (g) => orders(g, true),
  exploration: trips,
  forecast: bakery,
  pipelines: drift,
  decisions: campaign,
  causality: coupons,
}
