import test from 'node:test'
import assert from 'node:assert/strict'
import { lessons } from '../src/course.ts'
import { visuals, dilationFootprint, normalization, separable, excitation } from '../src/visuals.ts'

test('seven visual lessons connect four steps to a lab, a paper and a worked check', () => {
  assert.equal(visuals.length, 7)
  assert.equal(new Set(visuals.map((v) => v.id)).size, 7)
  const papers = {
    dilation: '1511.07122',
    depthwise: '1704.04861',
    normalization: '1607.06450',
    maps: '1311.2901',
    squeeze: '1709.01507',
    'unet-path': '1505.04597',
    'attention-maps': '1807.06521',
  }
  for (const v of visuals) {
    assert.ok(
      lessons.some((l) => l.id === v.link),
      v.link,
    )
    assert.equal(v.paper, papers[v.id])
    assert.equal(v.frames.length, 4)
    for (const frame of v.frames) {
      assert.equal(frame.length, 3)
      assert.ok(frame.every((part) => part.trim().length > 0))
    }
    assert.ok(v.example && v.test && v.answer)
    assert.ok(v.min <= v.initial && v.initial <= v.max)
    assert.equal((v.initial - v.min) % (v.step ?? 1), 0)
  }
})
test('dilation lights only reachable cells, including repeated-rate gaps', () => {
  for (const r of [1, 2, 3, 4]) {
    for (const depth of [1, 3]) {
      const grid = dilationFootprint(r, depth)
      let offsets = new Set([0])
      for (let i = 0; i < depth; i++) offsets = new Set([...offsets].flatMap((x) => [x - r, x, x + r]))
      assert.equal(grid.width, Math.max(...offsets) - Math.min(...offsets) + 1)
      assert.equal(grid.samples, offsets.size ** 2)
      for (let x = -13; x <= 13; x++)
        for (let y = -13; y <= 13; y++)
          assert.equal(grid.includes(x, y), offsets.has(x) && offsets.has(y))
    }
  }
})
test('changing a different token affects the batch statistic and leaves the target row unchanged', () => {
  const values = (n) => [normalization([n, 5, 3, 9]).z[3], normalization([9, 1, 15, 7]).z[0]]
  const [batch, layer] = values(7)
  assert.notEqual(batch, values(21)[0])
  assert.equal(layer, values(21)[1])
  const row = normalization([9, 1, 15, 7])
  assert.equal(row.mean, 8)
  assert.ok(Math.abs(row.sd - 5) < 0.00001)
  assert.ok(Math.abs(layer - 0.2) < 1e-6)
  assert.deepEqual(normalization([4, 4, 4, 4]).z, [0, 0, 0, 0])
})
test('separable filter counts exclude bias and handle one output', () => {
  const { normal, split, ratio } = separable(64)
  assert.equal(normal, 18432)
  assert.equal(split, 2336)
  assert.equal(ratio.toFixed(2), '7.89')
  assert.ok(separable(1).normal < separable(1).split)
})
test('squeeze averages spatial cells, while excitation couples channels', () => {
  const dark = excitation(0),
    bright = excitation(100)
  assert.equal(dark.means[0], 0)
  assert.equal(bright.means[0], 0.25)
  assert.deepEqual(dark.maps.slice(1), bright.maps.slice(1))
  assert.ok(bright.gates.every((x) => x > 0 && x < 1))
  assert.ok(bright.gates[0] > dark.gates[0])
  assert.notEqual(dark.gates[1], bright.gates[1])
  assert.equal(bright.gates[0], 1 / (1 + Math.exp(-(3 * bright.a - bright.b - 1))))
})
