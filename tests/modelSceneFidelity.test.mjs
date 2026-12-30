import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { architectures } from '../src/architectures.ts'
import { modelSceneScope } from '../src/modelSceneScope.ts'

test('each architecture visual identifies the part it demonstrates', () => {
  assert.deepEqual(Object.keys(modelSceneScope).sort(), architectures.map((m) => m.id).sort())
  assert.equal(new Set(Object.values(modelSceneScope)).size, architectures.length)
})

test('model scenes show the same controlled quantities as the architecture examples', async (t) => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-architecture-scenes',
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { modelScenes } = await server.ssrLoadModule('/src/modelSceneLibrary.ts')
  const { World } = await server.ssrLoadModule('/src/world.ts')
  const { blue, teal, orange, violet } = await server.ssrLoadModule('/src/modelSceneKit.ts')
  // Record the physical tiles before projection. This tests the displays,
  // independently of their text, camera angle or canvas antialiasing.
  function scene(id, x) {
    const g = new World({ time: 1.75, ctx: {}, compact: false, dark: false, yaw: 0, pitch: 0 })
    const tiles = []
    g.box = (pos, size, color) => tiles.push({ pos, size, color })
    const m = architectures.find((m) => m.id === id)
    const [a, b] = m.values(x)
    modelScenes[id](g, x, a, b)
    return { tiles, labels: g.labels.map((l) => l.text), a, b }
  }
  for (let x = 1; x <= 8; x++) {
    const { a, b, tiles } = scene('gpt', x)
    const mask = tiles.filter((t) => t.pos[0] < 0)
    assert.equal(mask.filter((t) => t.color === orange || t.color === teal).length, a)
    assert.equal(mask.filter((t) => [orange, teal, blue].includes(t.color)).length, b)
    assert.equal(tiles.filter((t) => t.pos[0] > 0).length, a)
    const kv = scene('llama', x)
    assert.equal(kv.tiles.filter((t) => t.color === violet && t.pos[0] < 0).length, kv.a)
    assert.equal(kv.tiles.filter((t) => t.color === violet && t.pos[0] > 0).length, kv.b)
  }
  for (const x of [4, 8, 12, 16]) {
    const { tiles, a } = scene('vit', x)
    assert.equal(tiles.filter((t) => t.pos[0] > 150 && t.size[0] === 186).length, a)
    assert.equal(tiles.filter((t) => t.pos[0] > 150 && t.size[1] === 5).length, a)
  }
  for (const x of [0, 0.15, 0.5, 0.95, 1]) {
    const d = scene('diffusion', x)
    const estimates = d.tiles.filter((t) => t.color === orange && t.pos[0] === 259)
    assert.equal(estimates.length, 1)
    assert.ok(Math.abs(estimates[0].size[1] / 108 - d.b) < 1e-8)
    assert.equal(
      d.tiles.some((t) => t.color === violet),
      x > 0.55,
    )
    const u = scene('unet', x)
    const raised = u.tiles.filter((t) => t.color === orange && t.pos[0] > 100)
    assert.equal(raised.length > 0, x > 0)
    for (const tile of raised) assert.ok(Math.abs(tile.size[1] / 120 + u.b - u.a) < 1e-8)
  }
})
