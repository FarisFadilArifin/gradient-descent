import test from 'node:test'
import assert from 'node:assert/strict'
import { Chess } from 'chess.js'
import { analyze, breakdown, positions, restore, MATE } from '../src/engine.ts'
import { checkpoint, infer, lowIndex, measure, decoderExample } from '../src/vision.ts'
import { hidden, ratings, recommend, monitor, users, rho } from '../src/applied.ts'
import reference from './vision-reference.json' with { type: 'json' }

const run = (index, depth, prune = true) =>
  analyze({ fen: positions[index].fen, history: [], depth, prune, weight: 4 })
test('initial movement, pins, underpromotion and undo retain a legal game', () => {
  const start = new Chess()
  assert.equal(start.perft(3), 8902)
  const before = start.fen()
  start.move('e4')
  start.undo()
  assert.equal(start.fen(), before)
  assert.equal(breakdown(start, 4).total, 0)
  assert.ok(!new Chess(positions[3].fen).moves().includes('Rd2'))
  assert.equal(new Chess(positions[4].fen).moves({ square: 'a7' }).length, 4)
})
test('negamax sees the queen loss after searching a reply and prioritizes mate', () => {
  assert.equal(run(0, 1).line[0], 'Qxd5')
  const deeper = run(0, 2)
  assert.notEqual(deeper.line[0], 'Qxd5')
  const trap = deeper.candidates.find((m) => m.line[0] === 'Qxd5')
  assert.deepEqual(trap.line, ['Qxd5', 'exd5'])
  assert.equal(trap.score, -124)
  const mate = run(2, 2)
  assert.equal(mate.score, MATE - 1)
  assert.equal(restore(positions[2].fen, mate.line).isCheckmate(), true)
})
test('pruning preserves root scores and displays sound upper bounds', () => {
  positions.forEach((position, i) => {
    const full = run(i, 2, false),
      fast = run(i, 2, true)
    assert.equal(fast.score, full.score)
    assert.ok(fast.nodes <= full.nodes)
    for (const b of fast.candidates) {
      const exact = full.candidates.find((f) => f.line[0] === b.line[0]).score
      assert.ok(b.bound ? b.score >= exact : b.score === exact)
      assert.doesNotThrow(() => restore(position.fen, b.line))
    }
  })
  assert.equal(run(1, 2, false).nodes, 421)
  assert.ok(run(1, 2).cuts > 0)
})
test('browser U-Net reproduces PyTorch gates and probabilities', () => {
  const input = checkpoint.scenes[0].image
  const result = infer(input)
  function close(arr, target) {
    assert.equal(arr.length, target.length)
    assert.ok(arr.every((v, i) => Math.abs(v - target[i]) < 0.00001))
  }
  close(result.channels, reference.channel)
  close(result.gates, reference.spatial)
  close(result.prob, reference.prob)
  close(infer(input, 'plain').prob, reference.plain)
  const bypass = infer(input, 'bypass')
  assert.ok(bypass.channels.every((v) => v === 1) && bypass.gates.every((v) => v === 1))
  assert.notDeepEqual(bypass.prob, result.prob)
})
test('changing the U-Net skip copy only affects the decoder and prediction', () => {
  const { image } = checkpoint.scenes[0]
  const trained = infer(image)
  assert.deepEqual(infer(image, 'cbam', 1), trained)
  for (const scale of [0, 0.5]) {
    const changed = infer(image, 'cbam', scale)
    assert.deepEqual(changed.skip, trained.skip)
    assert.deepEqual(changed.gated, trained.gated)
    const peak = (result) => Math.max(...result.decoded[decoderExample])
    assert.ok(peak(changed) > 0 && peak(changed) < peak(trained))
    assert.notDeepEqual(changed.decoded, trained.decoded)
    assert.notDeepEqual(changed.prob, trained.prob)
    assert.ok(changed.prob.every((x) => x >= 0 && x <= 1))
  }
})
test('broadcasting, spatial correspondence and mask metrics agree', () => {
  assert.deepEqual([0, 1, 32, 33, 34, 1023].map(lowIndex), [0, 0, 0, 0, 1, 255])
  for (const scene of checkpoint.scenes) {
    const m = infer(scene.image)
    assert.equal(m.channels.length, 8)
    assert.equal(m.gates.length, 256)
    assert.equal(m.prob.length, 1024)
    assert.equal(m.gated[2][38], m.low[2][38] * m.channels[2] * m.gates[38])
    const a = measure(m.prob, scene.mask, 0.35),
      b = measure(m.prob, scene.mask, 0.75)
    assert.ok(a.fp >= b.fp && a.fn <= b.fn)
  }
  const ex = measure([0.5, 0.8, 0.1, 0.3], [1, 0, 1, 0], 0.5)
  assert.equal(ex.dice, 0.5)
  assert.equal(ex.iou, 1 / 3)
})
test('ranking matches the notebook with profiles held out and no seen items', () => {
  assert.deepEqual(
    users.map((_, i) => recommend(i, 3).rank),
    [1, 1, 1, 2, 2, 1],
  )
  users.forEach((_, i) => {
    const { items } = recommend(i, 3)
    assert.ok(items.every((m) => !ratings[i][m.j]))
    assert.equal(items.filter((m) => m.j === hidden[i]).length, 1)
  })
})
test('covariance detector catches joint outliers and separates validation alerts', () => {
  assert.ok(rho > 0 && rho < 1)
  const joint = monitor(true, 2),
    plain = monitor(false, 2)
  assert.ok(joint.rows.some((r, i) => r.fault && r.flag && !plain.rows[i].flag))
  const options = Array.from({ length: 41 }, (_, i) => monitor(true, 1 + i / 10))
  assert.equal(Math.min(...options.map((v) => v.cost)), 0)
  assert.ok(options.every((v) => v.cost === v.fn * 8 + v.fp))
})
