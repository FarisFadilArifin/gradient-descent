import { SizedText } from './SizedText'
import type { CSSProperties } from 'react'
import type { Question } from './guideSpec'
import { worldScene, type Vec, type World } from './world'
import { SpatialStage } from './SpatialStage'
import {
  blue,
  teal,
  orange,
  navy,
  ice,
  white,
  violet,
  deck,
  cylinder,
  ring,
  mix,
  move,
  n,
} from './modelSceneKit'
import { gruStep, type Intervention } from './gruMath'

const sign = (x: number) => (x > 0 ? '+' + n(x) : n(x))
const pct = (v: number) => Math.round(100 * v) + '%'

function lounge(g: World, x: number, score: number, name: string, color: string) {
  const base: Vec = [x, -55, 0]
  deck(g, base, 314, 180)
  const count = Math.round((score + 1) * 5)
  // Separate seats, rails and passengers let the viewer count both rows.
  for (let row = 0; row < 2; row++) {
    const z = row * 85 - 37
    g.box([x, -31, z], [278, 8, 9], navy)
    for (const offset of [-105, 105]) g.box([x + offset, -44, z], [8, 21, 14], navy)
    for (let i = 0; i < 5; i++) {
      const cx = x + (i - 2) * 55,
        j = 5 * row + i
      const p: Vec = [cx, -20, z]
      g.box(p, [45, 9, 44], ice)
      g.box(move(p, 0, 16, -21), [45, 37, 6], navy)
      g.box(move(p, 0, 17, -17), [39, 30, 4], ice)
      if (j >= count) continue
      const bob = 1.7 * Math.sin(6.28 * g.phase + j)
      for (const dx of [-7, 7]) {
        g.box(move(p, dx, 8, 14), [10, 10, 22], navy)
        g.box(move(p, dx, -4, 26), [10, 25, 10], navy)
        g.box(move(p, dx, -17, 29), [11, 6, 17], white)
      }
      cylinder(g, move(p, 0, 9, 0), 14, 24 + bob, color)
      g.ball(move(p, 0, 31 + bob, 0), 14, color)
      g.ball(move(p, 0, 53 + bob, 1), 12, '#ffc694')
      g.ball(move(p, 0, 58 + bob, -2), 11, navy)
      for (const side of [-1, 1]) {
        g.line(move(p, side * 14, 31 + bob, 0), move(p, side * 16, 13, 13), color, 8)
        g.ball(move(p, side * 16, 13, 13), 4, '#ffbe8d')
      }
    }
  }
  g.label([x, 103, -50], name, g.ink, 30, 316)
  g.label([x, -106, 98], count + ' seats taken', g.ink, 25, 302)
}
export function drawGruStep(g: World, page: number, h: number, x: number, mode: Intervention) {
  const { r, z, candidate, state } = gruStep(x, h, mode)
  if (page === 0) {
    lounge(g, -219, h, 'Before', blue)
    lounge(g, 219, x, 'Now', orange)
    g.arrow([-38, 40, 0], [38, 40, 0], g.ink, 5)
    return
  }
  if (page === 1) {
    // The reset gate narrows only the memory branch. The input never crosses it.
    const old: Vec = [-316, 73, -32],
      now: Vec = [-316, -93, 28],
      joint: Vec = [83, -53, 16]
    const gate: Vec = [-110, 73, -32],
      out: Vec = [317, -53, 16]
    const label = (p: Vec, s: string, y: number) => g.label(move(p, 0, y, 0), s, g.ink, 25, 240)
    const pipe = (a: Vec, b: Vec, c: string, w: number, off = 0) => {
      g.line(a, b, c, Math.max(2, w), w ? 0.9 : 0.22)
      if (w) g.ball(mix(a, b, (g.phase * 2 + off) % 1), Math.min(10, w), white, 1, 4)
    }
    g.box(old, [66, 48, 60], blue)
    g.box(now, [66, 48, 60], orange)
    label(old, 'Past ' + sign(h), 68)
    label(now, 'Now ' + sign(x), -65)
    const input = move(gate, -30)
    pipe(move(old, 33), input, blue, 13)
    const turn: Vec = [83, 73, -32]
    pipe(move(gate, 30), turn, blue, 13 * r)
    pipe(turn, joint, blue, 13 * r)
    pipe(move(now, 33), joint, orange, 12)
    for (const direction of [-1, 1]) {
      g.box(move(gate, 0, direction * (20 + 24 * r), 0), [60, 39, 60], violet)
      g.box(move(gate, 0, direction * (4 + 24 * r), 0), [67, 6, 67], ice)
    }
    label(gate, r ? 'Reset · ' + pct(r) : 'Reset closed', 85)
    label(turn, sign(r * h) + ' passes', 45)
    cylinder(g, move(joint, 0, -23), 47, 49, navy)
    ring(g, move(joint, 0, 26), 46, ice, 5)
    pipe(move(joint, 45), move(out, -36), teal, 12)
    g.box(out, [66, 54, 60], teal)
    label(joint, 'Combine + tanh', -71)
    label(out, 'Proposal', 69)
    label(out, sign(candidate), -66)
    return
  }
  // A convex combination is a position on the line connecting the endpoints.
  const at = (v: number): Vec => [335 * v, -16, 0]
  deck(g, [0, -42, 0], 729, 88)
  for (let i = -10; i <= 10; i++) g.box([33.5 * i, -38, 22], [i % 5 ? 2 : 5, 6, i % 5 ? 16 : 32], navy)
  const a = at(candidate),
    b = at(h),
    c = at(state)
  // Short segments sort at local depth so the rail cannot hide its endpoints.
  for (const [start, end, color] of [
    [at(-1), a, ice],
    [a, c, blue],
    [c, b, orange],
    [b, at(1), ice],
  ] as const) {
    const count = Math.ceil(Math.abs(start[0] - end[0]) / 12)
    for (let j = 0; j < count; j++)
      g.line(mix(start, end, j / count), mix(start, end, (j + 1) / count), color, 10)
  }
  for (const [p, color] of [
    [a, orange],
    [b, blue],
  ] as const) {
    g.ball(p, 15, color)
    g.ball(mix(p, c, Math.min(1, g.phase * 1.6)), 7, white)
  }
  g.line(c, move(c, 0, 103), teal, 6)
  g.ball(move(c, 0, 105), 22, teal)
  g.label(move(c, 0, 162), 'New memory ' + sign(state), g.ink, 29, 340)
  g.label(move(a, 0, -84, 22), 'Proposal ' + sign(candidate), g.ink, 24, 214)
  g.label(move(b, 0, -84, 22), 'Past ' + sign(h), g.ink, 24, 208)
  g.label([-338, -162, 20], 'Quiet', g.ink, 23)
  g.label([338, -162, 20], 'Busy', g.ink, 23)
}

export const chapters = ['Situation', 'Reset', 'Update', 'Full cell']
export function GruGuide({
  step,
  x,
  h,
  input,
  mode,
  override,
  active,
}: {
  step: number
  x: number
  h: number
  input: (v: number) => void
  mode: Intervention
  override: (m: Intervention) => void
  active: boolean
}) {
  const { r, z, candidate, state, carried, written } = gruStep(x, h, mode)
  const resetOff = mode === 'reset' || mode === 'both',
    carryOff = mode === 'carry' || mode === 'both'
  const heading = [
    x < 0
      ? 'Should one quiet moment change the forecast?'
      : 'How much should the new observation count?',
    'Reset decides what the proposal can use.',
    'Update decides how much of the past to keep.',
  ][step]
  const notes = [
    'Blue shows the old memory. Orange shows what you see now. The GRU uses both to make a first guess, called a proposal.',
    'The proposal uses only today’s input and a fixed bias. The old memory still exists.',
    'The model lets ' +
      pct(r) +
      ' of the old signal into its proposal. Close reset and watch the blue path.',
    'Both paths are closed. Only the current input and the fixed bias determine the new memory.',
    'The proposal becomes the entire new memory. It may still contain history from the reset path.',
    'The new memory sits between the two. It keeps ' +
      pct(z) +
      ' of the old value and takes ' +
      pct(1 - z) +
      ' of the proposal.',
  ]
  const activeNote = step === 0 ? 0 : step === 1 ? (resetOff ? 1 : 2) : carryOff ? (resetOff ? 3 : 4) : 5
  const note = notes[activeNote]
  return (
    <>
      <div className="guideQuestion">{heading}</div>
      <SpatialStage
        key={step}
        height={step === 0 ? 373 : 420}
        compactScene="walkthrough"
        active={active}
        label={
          heading +
          ' ' +
          note +
          ' ' +
          (step === 0
            ? Math.round(5 * (1 + h)) + ' before, ' + Math.round(5 * (1 + x)) + ' now.'
            : step === 1
              ? 'Proposal ' + n(candidate)
              : 'New state ' + n(state))
        }
        draw={(v) =>
          worldScene(
            v,
            (g) => drawGruStep(g, step, h, x, mode),
            step === 0 ? -0.23 : -0.08,
            step === 0 ? 0.52 : 0.25,
          )
        }
      >
        GRU worked example
      </SpatialStage>
      <div className="guideDetail">
        <p role="status">
          <SizedText options={notes} active={activeNote} />
        </p>
        {step === 0 ? (
          <label>
            Seats taken now <b>{Math.round((1 + x) * 5)} of 10</b>
            <input
              type="range"
              min="0"
              max="10"
              step="1"
              value={Math.round(5 * (x + 1))}
              aria-label="Seats taken now"
              style={{ '--pos': 50 * (1 + x) + '%' } as CSSProperties}
              onChange={(e) => input((e.target.valueAsNumber - 5) / 5)}
            />
          </label>
        ) : (
          <div
            className="gruButtons"
            role="group"
            aria-label={step === 1 ? 'Reset gate' : 'Update gate'}
          >
            <button
              aria-pressed={step === 1 ? !resetOff : !carryOff}
              onClick={() =>
                override(step === 1 ? (carryOff ? 'carry' : 'learned') : resetOff ? 'reset' : 'learned')
              }
            >
              Use the model’s value
            </button>
            <button
              aria-pressed={step === 1 ? resetOff : carryOff}
              onClick={() =>
                override(step === 1 ? (carryOff ? 'both' : 'reset') : resetOff ? 'both' : 'carry')
              }
            >
              {step === 1 ? 'Close reset' : 'Keep none directly'}
            </button>
          </div>
        )}
        <details>
          <summary>{step === 0 ? 'How do seats become numbers?' : 'Show the numbers'}</summary>
          <p>
            {step === 0
              ? 'For this illustration, five occupied seats means zero. Each extra seat adds 0.2. The old memory is ' +
                sign(h) +
                ' and the current input is ' +
                sign(x) +
                '. A real GRU learns what its hidden values mean.'
              : step === 1
                ? 'The candidate is a proposed memory. The past contributes ' +
                  n(r) +
                  ' × ' +
                  sign(h) +
                  ' ≈ ' +
                  sign(r * h) +
                  '. Add the input ' +
                  sign(x) +
                  ' and a fixed bias of −0.424. The tanh function keeps the result between −1 and 1.'
                : 'Old memory × ' +
                  n(z) +
                  ' ≈ ' +
                  sign(carried) +
                  '. Proposal × ' +
                  n(1 - z) +
                  ' ≈ ' +
                  sign(written) +
                  '. Together they give ' +
                  sign(state) +
                  '.'}
          </p>
        </details>
      </div>
    </>
  )
}

export const gruRecall: Question[] = [
  [
    'What decides how much history enters the proposal?',
    'Reset',
    'Update',
    'Reset controls the proposal. Update controls the final blend.',
  ],
  [
    'Which gate lets the old state go straight to the answer?',
    'Update',
    'Reset',
    'The update gate gives the old memory a direct path, even when reset is closed.',
  ],
  [
    'If update keeps none of the past directly, can the result still depend on the past?',
    'Yes',
    'No',
    'An open reset gate can pass history into the proposal. Closing both gates blocks both paths.',
  ],
]
