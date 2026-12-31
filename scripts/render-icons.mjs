// Run with node scripts/render-icons.mjs after editing the shared SVG.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const root = new URL('../public/', import.meta.url)
const svg = readFileSync(new URL('gradient-descent.svg', root), 'utf8')
const browser = await chromium.launch({
  channel: existsSync(chromium.executablePath()) ? 'chromium' : 'chrome',
})
try {
  const page = await browser.newPage()
  const rasters = await page.evaluate(async (source) => {
    const image = new Image()
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source)
    await image.decode()
    return [180, 32, 16].map((size) => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      canvas.getContext('2d').drawImage(image, 0, 0, size, size)
      return canvas.toDataURL('image/png').split(',')[1]
    })
  }, svg)
  const [apple, ...icons] = rasters.map((value) => Buffer.from(value, 'base64'))
  writeFileSync(new URL('apple-touch-icon.png', root), apple)
  // Each ICO directory entry points to a complete PNG.
  const header = Buffer.alloc(6 + 16 * icons.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(icons.length, 4)
  let offset = header.length
  icons.forEach((png, i) => {
    const entry = 6 + i * 16
    header[entry] = png.readUInt32BE(16)
    header[entry + 1] = png.readUInt32BE(20)
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(png.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += png.length
  })
  writeFileSync(new URL('favicon.ico', root), Buffer.concat([header, ...icons]))
} finally {
  await browser.close()
}
