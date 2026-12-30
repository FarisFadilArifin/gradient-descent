import { monarch } from './monarch'
import { W, H, scan } from './wing'
import { edgeFilter, edgeImage } from './pixelScan'
import { prepareScan } from './edgeTerrain'
import type { View } from './SpatialStage'

// Keep the same camera, kernel and output surface as the convolution chapter.
function edgeView() {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const pixels = ctx.createImageData(W, H)
  monarch.forEach((hex, i) => {
    const rgb = parseInt(hex, 16)
    pixels.data.set([rgb >> 16, (rgb >> 8) & 255, rgb & 255, 255], 4 * i)
  })
  ctx.putImageData(pixels, 0, 0)
  const filter = edgeFilter('vertical')
  return prepareScan(canvas, edgeImage(scan(pixels.data).gray, filter), filter)
}

const scans = new WeakMap<HTMLCanvasElement, ReturnType<typeof edgeView>>()
export function monarchEdges(view: View) {
  const canvas = view.ctx.canvas
  let scene = scans.get(canvas)
  if (!scene) {
    scene = edgeView()
    scans.set(canvas, scene)
  }
  const pixel = 53 + Math.floor(view.time * 8)
  scene.draw(view, 1 + (pixel % (W - 2)), 1 + ((16 + Math.floor(pixel / (W - 2))) % (H - 2)))
}
