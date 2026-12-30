import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

import { trace } from './traceCanvas.mjs'

test('practice geometry responds to controls and orbit across core exercises and all visual variants', async (t) => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-practice-tests',
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { paintPractice } = await server.ssrLoadModule('/src/practiceScenes.ts')
  const { plan } = await server.ssrLoadModule('/src/lessonPlan.ts')
  const { comparisonScene, trial } = await server.ssrLoadModule('/src/visionPractice.tsx')
  const { visuals } = await server.ssrLoadModule('/src/visuals.ts')
  function check(id, draw, min, max) {
    const h = id === 'gradient-descent' ? 384 : 262
    const low = trace(draw(min), false, h)
    assert.ok(low.commands > 20, id + ' drew no geometry')
    assert.notDeepEqual(low, trace(draw(max), false, h), id + ' ignored the control')
    assert.notDeepEqual(low, trace(draw(min), true, h), id + ' ignored the camera')
  }
  for (const [id, lesson] of Object.entries(plan)) {
    check(
      id,
      (x) => (v) => paintPractice(v, id, x, ...lesson.values(x), lesson),
      lesson.range[0],
      lesson.range[1],
    )
  }
  for (const [i, { id, min, max }] of visuals.entries()) {
    check(id, (x) => comparisonScene(id, x, trial(i, x).pictures), min, max)
  }
})

test('the three monarch openings animate and respond to camera and filter changes', async (t) => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-wing-tests',
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { dilation, depthwise } = await server.ssrLoadModule('/src/wingScenes.ts')
  const { Studio } = await server.ssrLoadModule('/src/sceneKit.ts')
  const { prepareScan } = await server.ssrLoadModule('/src/edgeTerrain.ts')
  const { edgeFilter, edgeImage } = await server.ssrLoadModule('/src/pixelScan.ts')
  const { W, H, scan } = await server.ssrLoadModule('/src/wing.ts')
  const { visuals } = await server.ssrLoadModule('/src/visuals.ts')
  assert.deepEqual([W, H], [60, 40])
  const data = Uint8ClampedArray.from({ length: W * H * 4 }, (_, i) => (i * 7) % 251)
  const { gray } = scan(data)
  // Route the offscreen terrain caches through the same geometry recorder.
  let ctx
  t.after(() => {
    delete globalThis.document
  })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  const photo = { source: document.createElement('canvas'), pixels: { data }, gray }
  function check(id, render, min, max, height = 458) {
    const frame = (value, turn, time) =>
      trace(
        (v) => {
          ctx = v.ctx
          render(v, value)
        },
        turn,
        height,
        time,
      )
    const first = frame(min, false, 0.27)
    assert.ok(first.commands > 100, id)
    assert.notDeepEqual(first, frame(min, false, 1.82), id + ' stopped moving')
    assert.notDeepEqual(first, frame(min, true, 0.27), id + ' ignored orbit')
    assert.notDeepEqual(first, frame(max, false, 0.27), id + ' ignored the control')
  }
  check(
    'convolution',
    (view, axis) => {
      const filter = edgeFilter(axis)
      prepareScan(photo.source, edgeImage(gray, filter), filter).draw(view, 23, 17)
    },
    'vertical',
    'horizontal',
    402,
  )
  for (const [i, create] of [dilation, depthwise].entries()) {
    const { id, min, max } = visuals[i]
    for (let step = 0; step < 4; step++) {
      // The separate channel maps are computed once for every output count.
      const render = (v, n) => create(photo)(new Studio(v, step, n, [], v.time))
      if (i === 1 && step === 1) {
        const frame = (time) =>
          trace(
            (v) => {
              ctx = v.ctx
              render(v, min)
            },
            false,
            458,
            time,
          )
        assert.notDeepEqual(frame(0.27), frame(1.82))
      } else check(id + ' / ' + step, render, min, max)
    }
  }
})
