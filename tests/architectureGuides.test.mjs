import { trace } from './traceCanvas.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { architectures } from '../src/architectures.ts'
import { lessons } from '../src/course.ts'
import { visuals } from '../src/visuals.ts'

test('every architecture beyond the custom GRU cell has an interactive walkthrough', async (t) => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-guide-check',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { guides } = await server.ssrLoadModule('/src/guideRegistry.ts')
  const { World } = await server.ssrLoadModule('/src/world.ts')
  assert.deepEqual(
    Object.keys(guides).sort(),
    architectures
      .map((m) => m.id)
      .filter((id) => id !== 'gru')
      .sort(),
  )
  checkScenes(guides, World, true)
})

test('all curriculum routes start with an animated situation and reach an interactive result', async (t) => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-chapter-walks',
    server: { middlewareMode: true, watch: null, hmr: false, ws: false },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { chapterWalks } = await server.ssrLoadModule('/src/chapterWalks.ts')
  const { World } = await server.ssrLoadModule('/src/world.ts')
  const { startIds } = await import('../src/startPath.ts')
  const routes = [
    ...startIds,
    'vanishing-gradients',
    'network-from-scratch',
    ...(await import('../src/researchLessons.ts')).researchLessons.map((l) => l.id),
    ...lessons.map((l) => l.id),
    ...visuals.map((v) => 'visual-' + v.id),
  ]
  assert.deepEqual(Object.keys(chapterWalks).sort(), routes.sort())
  assert.equal(new Set(Object.values(chapterWalks).map((w) => w.intro)).size, routes.length)
  checkScenes(chapterWalks, World, false)
})

function checkScenes(guides, World, architecture) {
  const still = [],
    frozen = []
  for (const [id, guide] of Object.entries(guides)) {
    const { intro, steps, recall } = guide
    assert.ok(intro.length > 30, id)
    assert.ok(recall.length >= 2, id)
    for (const [q, correct, other, reason] of recall) {
      assert.ok(q && correct && other && reason, id)
      assert.notEqual(correct, other, id)
    }
    // The photo scenes use their own raster and terrain renderers. Their
    // control and camera checks run in practiceGeometry.test.mjs.
    if (guide.renderer === 'monarch') {
      assert.ok(['convolution', 'visual-dilation', 'visual-depthwise'].includes(id), id)
      continue
    }
    assert.ok(steps.length >= 4, id)
    assert.equal(steps[0].tab, 'Situation', id)
    if (architecture) assert.equal(steps.at(-1).tab, 'Full model', id)
    else assert.notEqual(steps.at(-1).tab, 'Situation', id)
    assert.ok(
      steps.some((s) => s.control),
      id,
    )
    const defaults = steps.map((s) => s.control?.[4] ?? 0)
    for (const [i, s] of steps.entries()) {
      const key = id + ' / ' + s.tab
      assert.ok(s.title && s.tab, key)
      // Record projected geometry, excluding captions, so a changing number
      // over a completely static model is not counted as animation.
      function frame(time, x = defaults[i], values = defaults) {
        const inputs = [...values]
        inputs[i] = x
        const note = typeof s.note === 'string' ? s.note : s.note(x, inputs)
        assert.ok(note && !/NaN|undefined|Infinity/.test(note), key)
        if (s.render) {
          const snapshot = trace(
            (view) => {
              // Include the geometry that goes into cached, offscreen feature maps.
              const original = globalThis.document
              try {
                globalThis.document = { createElement: () => ({ getContext: () => view.ctx }) }
                s.render({ ...view, progress: Math.min(1, time / 1.85) }, x, inputs)
              } finally {
                if (original === undefined) delete globalThis.document
                else globalThis.document = original
              }
            },
            false,
            s.height ?? 458,
            time,
          )
          assert.ok(snapshot.commands > 12, key)
          return snapshot
        }
        const g = new World(
          { ctx: {}, time, height: 440, compact: false, dark: false },
          ...(s.view ?? [0.24, 0.38]),
        )
        const points = []
        const project = g.project.bind(g)
        g.project = (p) => {
          const v = project(p)
          if (!v.every(Number.isFinite)) assert.fail(key + ' has invalid geometry')
          points.push(...v)
          return v
        }
        g.label = () => {}
        s.draw(g, x, inputs)
        assert.ok(points.length > 12, key)
        return points
      }
      if (JSON.stringify(frame(0.27)) === JSON.stringify(frame(1.82))) still.push(key)
      // The final view should use the learner's earlier settings, even after
      // moving to another step. Compare the two endpoints at a fixed time.
      if (!architecture && i === steps.length - 1) {
        const linked = {
          'first-lab': [1],
          'gradient-descent': [2],
          'visual-attention-maps': [1, 2],
          'visual-unet-path': [2],
          'neural-networks': [1],
          recurrent: [2],
          autoencoders: [0],
          'segmentation-training': [1],
          unet: [1, 2],
          cbam: [1, 2],
          variational: [1, 2],
          lstm: [1, 2, 3],
        }
        for (const j of linked[id] ?? []) {
          const [name, min, max] = steps[j].control
          const result = (value) => JSON.stringify(frame(0.73, defaults[i], defaults.with(j, value)))
          assert.ok(result(min) !== result(max), key + ' forgot ' + name)
        }
      }
      if (s.control) {
        const [label, min, max, step, initial] = s.control
        assert.ok(label && min < max && step > 0 && min <= initial && initial <= max, key)
        if (JSON.stringify(frame(0.73, min)) === JSON.stringify(frame(0.73, max))) frozen.push(key)
      }
    }
  }
  assert.deepEqual({ still, frozen }, { still: [], frozen: [] })
}
