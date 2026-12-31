import { useState, useEffect, useRef } from 'react'

export type Digits = { pixels: Uint8Array; labels: Uint8Array }
let archive: Promise<ArrayBuffer> | undefined
export function digitArchive() {
  return (archive ??= fetch('/digits/mnist-small.bin')
    .then((r) => {
      if (!r.ok) throw Error('Digit data unavailable')
      return r.arrayBuffer()
    })
    .catch((error) => {
      archive = undefined
      throw error
    }))
}
let collection: Promise<Digits> | undefined
function loadDigits() {
  return (collection ??= digitArchive()
    .then(async (data) => {
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
      const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
      if (bytes.length !== 6000 * 785) throw Error('Incomplete digit data')
      return { labels: bytes.subarray(0, 6000), pixels: bytes.subarray(6000) }
    })
    .catch((error) => {
      collection = undefined
      throw error
    }))
}
export function useDigits() {
  const [digits, setDigits] = useState<Digits | null>(null)
  useEffect(() => {
    let active = true
    loadDigits()
      .then((data) => {
        if (active) setDigits(data)
      })
      .catch(() => {
        if (active) window.dispatchEvent(new Event('digit-load-error'))
      })
    return () => {
      active = false
    }
  }, [])
  return digits
}
export function paintDigit(canvas: HTMLCanvasElement, pixels: ArrayLike<number>) {
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(28, 28)
  for (let i = 0; i < 784; i++) {
    img.data[4 * i] = img.data[4 * i + 1] = img.data[4 * i + 2] = pixels[i]
    img.data[4 * i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
}
export function DigitImage({
  pixels,
  size = 112,
  label = 'Grayscale handwritten digit',
  className,
}: {
  pixels: ArrayLike<number>
  size?: number
  label?: string
  className?: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (canvas.current) paintDigit(canvas.current, pixels)
  }, [pixels])
  return (
    <canvas
      className={className}
      ref={canvas}
      aria-label={label}
      role="img"
      width={28}
      height={28}
      style={{ width: size, height: size, imageRendering: 'pixelated' }}
    />
  )
}
