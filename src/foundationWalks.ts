import type { Guide, Stage } from './guideSpec'
import { foundationTopics } from './foundationTopics'
import {
  type World,
  type Vec,
  move,
  deck,
  ring,
  arc,
  cylinder,
  track,
  tau,
  blue,
  teal,
  navy,
  ice,
  orange,
  gold,
  white,
} from './modelSceneKit'

const coffee = '#733d26',
  latte = '#cc823e'
const pulse = (g: World, offset = 0) => (1 - Math.cos((g.phase + offset) * tau)) / 2

// Ceramic mugs, saucers and a moving ribbon of steam. Each mug is one
// drink in the queue. A blue paper ticket belongs to the new customer.
function mug(g: World, p: Vec, r: number, color: string, hot = true) {
  cylinder(g, p, r * 1.21, 5, white)
  ring(g, move(p, 0, 5), r * 1.15, ice, 3)
  cylinder(g, move(p, 0, 5), r, r * 1.42, color)
  const top = move(p, 0, 5 + r * 1.42)
  ring(g, top, r, white, 4)
  cylinder(g, top, r * 0.9, 1, coffee)
  ring(g, move(top, 0, 2), r * 0.71, latte, 3)
  let prev = move(p, 0.87 * r, r * 1.23)
  for (let i = 1; i <= 16; i++) {
    const a = (Math.PI * i) / 16
    const next = move(p, r * (0.87 + 0.6 * Math.sin(a)), r * (0.85 + 0.38 * Math.cos(a)))
    g.line(prev, next, color, Math.max(4, r * 0.2))
    prev = next
  }
  if (!hot) return
  for (const side of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const f = (j: number) =>
        move(
          top,
          r * (0.23 * side + 0.12 * Math.sin(j * 0.55 + g.phase * tau + side)),
          r * (0.2 + 0.1 * j),
        )
      g.line(f(i), f(i + 1), g.dark ? ice : '#739cda', 3.5, 0.6 - i * 0.04)
    }
}
function ticket(g: World, p: Vec, c: string) {
  g.box(p, [96, 9, 130], c)
  g.box(move(p, 0, 6), [87, 4, 120], white)
  g.box(move(p, 0, 10, -34), [66, 4, 17], c)
  for (const [i, n] of [47, 62, 29].entries())
    g.box(move(p, (n - 65) / 2, 9, i * 15 - 9), [n, 3, 5], navy)
  for (let i = 0; i < 11; i++) g.box(move(p, -30 + i * 6, 10, 41), [i % 3 ? 2 : 4, 3, 13], navy)
}
function queue(g: World, x: number, counting = false) {
  deck(g, [x, -49, 0], 353, 152)
  for (let i = 0; i < 3; i++) {
    const lift = 12 * Math.max(0, 1 - Math.abs(g.phase * 3 - i - 0.5) * 2)
    const p: Vec = [x - 114 + 109 * i, -48 + lift, 0]
    mug(g, p, 33, counting ? blue : teal)
    if (counting) g.label(move(p, 0, 96, 0), String(i + 1), g.ink, 24)
  }
}
// A 60-minute dial in the vertical plane, with the length of the wait
// encoded by rotation. The model dial never reads the actual pickup time.
function dial(g: World, x: number, minutes: number, c: string, moving = false) {
  const center: Vec = [x, 0, 0]
  function hand(m: number, r: number, d = 0): Vec {
    return move(center, Math.sin((tau * m) / 60) * r, Math.cos((tau * m) / 60) * r, d)
  }
  const sweep = minutes * (moving ? Math.min(1, g.phase * 1.6) : 1)
  for (let j = 0; j < 60; j++) {
    const a = hand(j, 91),
      b = hand(j + 1, 91)
    g.face([a, b, move(b, 0, 0, -20), move(a, 0, 0, -20)], navy, 1, navy, 1)
    g.face([center, a, b], white, 1, white, 1)
    g.line(a, b, c, 7)
    g.line(hand(j, 84, 2), hand(j, j % 5 ? 80 : 72, 2), navy, j % 5 ? 1 : 3, 0.85, 100)
    if (j < sweep)
      g.face(
        [move(center, 0, 0, 3), hand(j, 68, 3), hand(Math.min(j + 1, sweep), 68, 3)],
        c,
        0.32,
        c,
        1,
        80,
      )
  }
  g.line(move(center, 0, 0, 6), hand(sweep, 67, 6), c, 7, 1, 140)
  g.ball(hand(sweep, 68, 6), 6, c, 1, 144)
  g.ball(move(center, 0, 0, 6), 9, navy, 1, 145)
}
function order(g: World, s: number, elapsed: number) {
  if (s < 2) {
    queue(g, -208, s === 1)
    const t: Vec = [226, -21 + 8 * pulse(g), 0]
    deck(g, [226, -52, 0], 202, 184)
    ticket(g, t, blue)
    arc(g, [-12, 10, 0], [136, 8, 0], 40, 0, blue)
    g.label([-208, 126, 0], s ? 'Feature · x' : '09:00  ·  Order placed', g.ink, 25, 350)
    g.label([-208, -132, 0], '3 drinks ahead', g.ink, 24, 330)
    g.label([226, 126, 0], 'Your ticket · C', g.ink, 25, 310)
    g.label([226, -132, 0], s ? 'Input   x = 3' : 'Wait unknown', g.ink, 24, 300)
  } else {
    const ready = s === 2 || elapsed === 12
    dial(g, -260, 0, blue)
    dial(g, 260, s === 2 ? 12 : elapsed, ready ? teal : orange, s === 2)
    track(
      g,
      [
        [-154, 0, 0],
        [0, 0, 0],
        [154, 0, 0],
      ],
      ready ? teal : blue,
      5,
    )
    g.label([0, 55, 0], ready ? '12 minutes' : elapsed + ' min so far', g.ink, 24, 220)
    g.label([-260, 136, 0], '09:00', g.ink, 26)
    g.label([260, 136, 0], '09:' + String(s === 2 ? 12 : elapsed).padStart(2, '0'), g.ink, 26)
    g.label([-260, -130, 0], 'Known · x = 3', g.ink, 24, 265)
    g.label([260, -130, 0], ready ? 'Label · y = 12' : 'Pickup hidden', g.ink, 24, 265)
    if (s === 3 && ready) {
      arc(g, [180, -62, 0], [-179, -62, 0], -65, 0, orange, 5)
      g.label([0, -164, 0], 'Leaked answer', g.dark ? gold : coffee, 23, 265)
    }
  }
}
function cost(g: World, s: number, rate: number) {
  if (s === 0) {
    queue(g, -214)
    g.label([-214, -137, 0], '3 drinks', g.ink, 25)
    arc(g, [-20, 0, 0], [105, 0, 0], 19, 0, blue)
    g.label([36, 66, 0], '× 2 min', g.ink, 24, 164)
    dial(g, 238, 6, blue, true)
    g.label([238, -137, 0], 'Guess · 6 min', g.ink, 25, 285)
  } else if (s === 1) {
    dial(g, -254, 6, blue, true)
    dial(g, 254, 12, teal)
    g.label([-254, -136, 0], 'Guess · 6 min', g.ink, 24, 260)
    g.label([254, -136, 0], 'Actual · 12 min', g.ink, 24, 260)
    g.arrow([140, 0, 0], [-140, 0, 0], orange, 5)
    g.label([0, 49, 0], '−6 minutes', g.ink, 27, 260)
  } else {
    const prediction = 3 * rate,
      miss = prediction - 12,
      side = Math.abs(miss)
    const pitch = 25
    deck(g, [170, -31, 0], 265, 265)
    for (let a = 0; a < 9; a++)
      for (let b = 0; b < 9; b++) {
        const fill = a < side && b < side
        const h = fill ? 18 + 7 * pulse(g, -(a + b) / 18) : 3
        g.box(
          [170 + (a - 4) * pitch, h / 2 - 30, (b - 4) * pitch],
          [22, h, 22],
          fill ? (miss < 0 ? blue : orange) : '#cee3fc',
        )
      }
    if (!side) g.ball([170, -9 + 13 * pulse(g), 0], 16, teal)
    g.label([170, 150, 0], side ? side + ' × ' + side + ' = ' + side ** 2 : 'Zero loss', g.ink, 26, 330)
    g.label([170, -168, 0], 'Squared error', g.ink, 24, 320)
    const color = miss === 0 ? teal : miss > 0 ? orange : blue
    dial(g, -252, prediction, color)
    g.label([-252, 150, 0], prediction + ' min predicted', g.ink, 24, 290)
    g.label([-252, -168, 0], prediction + ' − 12 = ' + (miss < 0 ? '−' + side : miss), g.ink, 25, 265)
  }
}
const tickets = [
  [1, 3],
  [2, 6],
  [3, 12],
  [2, 8],
  [4, 14],
  [2, 9],
]
function sealedTicket(g: World, [x, y, z]: Vec) {
  g.box([x, y, z], [93, 9, 126], navy)
  g.box([x, y + 7, z], [15, 5, 125], gold)
  g.box([x, y + 8, z], [95, 6, 14], gold)
}
function splits(g: World, s: number, x: number) {
  const color = (i: number) => (i < 3 ? blue : i === 3 ? orange : teal)
  const visible = [3, 3, 4, 6][s]
  if (s === 0) {
    for (let i = 0; i < 6; i++) {
      const cx = (i - 2.5) * 136
      const p: Vec = [cx, -20 + 16 * pulse(g, -i / 6), 0]
      if (i < visible) ticket(g, p, color(i))
      else sealedTicket(g, p)
      g.label([cx, 102, 0], String.fromCharCode(i + 65), g.ink, 24, 113)
      g.label([cx, -107, 0], tickets[i][0] + ' → ' + (i < visible ? tickets[i][1] : '?'), g.ink, 21, 112)
    }
    g.label([0, 165, 0], 'Earlier orders  →  Later orders', g.ink, 23, 550)
    g.label([0, -165, 0], 'Drinks ahead  →  Wait in minutes', g.ink, 22, 545)
    return
  }
  for (let i = 0; i < 6; i++) {
    const active = s === 1 ? i < 3 : s === 2 ? i === 3 : i >= 4
    const cx = (i - 2.5) * 133
    const y = active ? 75 + 9 * pulse(g, -i / 6) : 62
    if (i < visible) ticket(g, [cx, y, -50], active ? color(i) : ice)
    else sealedTicket(g, [cx, y, -50])
    g.label([cx, 172, -50], String.fromCharCode(65 + i), g.ink, 23, 85)
  }
  if (s === 1) {
    for (const [i, dx] of [
      [0, -235],
      [1, -235],
      [2, 165],
    ])
      arc(g, [(i - 2.5) * 133, 30, 0], [dx, -58, 60], 5, 0, blue)
    g.label([-235, -90, 60], 'A + B  ·  9 ÷ 3 = 3', g.ink, 23, 335)
    g.label([165, -90, 60], 'C  ·  12 ÷ 3 = 4', g.ink, 23, 300)
    g.label([0, -166, 40], 'Two possible rates, in minutes per drink', g.ink, 22, 630)
  } else if (s === 2) {
    const hit = x === 4
    arc(g, [67, 36, 0], [hit ? 160 : -160, -61, 30], 12, 0, hit ? teal : orange, 5)
    for (const sign of [-1, 1]) {
      const chosen = sign === (hit ? 1 : -1)
      const c = chosen ? (hit ? teal : orange) : ice
      g.box([sign * 160, -71, 30], [238, 12, 58], c)
      g.label([sign * 160, -112, 30], sign === 1 ? '2 × 4 = 8 min' : '2 × 3 = 6 min', g.ink, 23, 273)
    }
    g.label(
      [0, -179, 0],
      hit ? 'D waited 8 min · exact' : 'D waited 8 min · missed by 2',
      g.ink,
      24,
      520,
    )
  } else {
    for (const sign of [-1, 1]) {
      const i = sign === 1 ? 5 : 4
      arc(g, [(i - 2.5) * 133, 38, 0], [sign * 200, -45, 0], 4, 0, teal)
      g.label([sign * 200, -80, 0], i === 4 ? 'E  ·  16 vs 14 min' : 'F  ·  8 vs 9 min', g.ink, 24, 305)
    }
    g.label([0, -162, 0], 'Average miss   (2 + 1) ÷ 2 = 1.5 min', g.ink, 25, 650)
  }
}
const scenes: Record<string, (g: World, s: number, x: number) => void> = {
  'features-labels': order,
  'learning-from-error': cost,
  'honest-splits': splits,
}
function rateFeedback(rate: number) {
  const miss = 3 * rate - 12
  if (miss === 0)
    return 'All the tiles disappeared. This rate fits ticket C exactly. Try 3 and 5 next. Why do they make the same size square?'
  const size = Math.abs(miss)
  const direction = miss < 0 ? 'too short' : 'too long'
  const change = miss < 0 ? 'Increase' : 'Decrease'
  return `The guess is ${size} minutes ${direction}. The square has ${size * size} tiles. ${change} the rate by one. Does the square shrink?`
}
function makeGuide(id: string): Guide {
  const topic = foundationTopics[id]
  return {
    intro: topic.intro,
    recall: topic.recall,
    steps: topic.steps.map((step, i): Stage => {
      const control: Stage['control'] =
        id === 'features-labels' && i === 3
          ? ['Minutes since ordering', 0, 12, 1, 0]
          : id === 'learning-from-error' && i === 3
            ? ['Minutes per drink', 1, 7, 1, 2]
            : id === 'honest-splits' && i === 2
              ? ['Rate to check', 3, 4, 1, 3]
              : undefined
      return {
        ...step,
        tab: i === 0 ? 'Situation' : step.tab,
        control,
        view: id === 'honest-splits' ? [0.06, 0.51] : i === 0 ? [0.13, 0.4] : [0.08, 0.34],
        height: 423,
        note:
          id === 'features-labels' && i === 3
            ? (x) =>
                x < 12
                  ? 'The queue length was known at 09:00. Move to minute 12 to reveal the pickup time. Could you use that time to make the original guess?'
                  : 'Pickup reveals the answer. Feeding it back into the original prediction is target leakage. Move back to minute 0 to hide it.'
            : id === 'learning-from-error' && i === 3
              ? rateFeedback
              : id === 'honest-splits' && i === 2
                ? (rate) =>
                    rate === 3
                      ? 'D waited 8 minutes. At 3 minutes per drink the guess is 2 minutes short. Try the other rate. Which would you keep?'
                      : 'At 4 minutes per drink the guess matches D exactly. D helped us choose a rule, so it’s a validation ticket. Now try that rule on two unseen orders.'
                : step.note,
        draw: (g, x) => scenes[id](g, i, control ? x : 2),
      }
    }),
  }
}
export const foundationWalks = Object.fromEntries(Object.keys(scenes).map((id) => [id, makeGuide(id)]))
