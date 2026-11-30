import { photoRatios, photoCreditHeight, photoWidth, type PhotoRatio } from './visitorControls'

export function photoCrop(width: number, height: number, ratio: PhotoRatio) {
  const aspect = photoRatios[ratio]
  const cropWidth = Math.min(width, height * aspect)
  const cropHeight = Math.min(height, width / aspect)
  return { x: (width - cropWidth) / 2, y: (height - cropHeight) / 2, width: cropWidth, height: cropHeight }
}

function creditChunk(credits: string) {
  // iTXt fields: keyword, compression flag/method, language, translated keyword, UTF-8 text.
  const payload = new TextEncoder().encode('iTXtDescription\0\0\0\0\0' + credits)
  const chunk = new Uint8Array(4 + payload.length + 4)
  const fields = new DataView(chunk.buffer)
  fields.setUint32(0, payload.length - 4)
  chunk.set(payload, 4)
  let crc = 0xffffffff
  for (const byte of payload) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
    }
  }
  fields.setUint32(chunk.length - 4, crc ^ 0xffffffff)
  return chunk
}

export async function exportPhoto(canvas: HTMLCanvasElement, ratio: PhotoRatio, signal: AbortSignal): Promise<Blob> {
  signal.throwIfAborted()
  if (!canvas.width || !canvas.height) throw new Error('The studio frame is empty.')
  const output = document.createElement('canvas')
  output.width = photoWidth
  output.height = output.width / photoRatios[ratio]
  const context = output.getContext('2d')
  if (!context) throw new Error('The photo canvas is unavailable.')

  // Copy the live WebGL buffer in the render callback, before the browser discards it.
  context.drawImage(canvas, 0, 0)
  context.fillStyle = 'rgba(0, 0, 0, 0.82)'
  context.fillRect(0, output.height - photoCreditHeight, output.width, photoCreditHeight)
  context.fillStyle = '#fff'
  context.font = '17px sans-serif'
  context.fillText('Car Concept by Eric Chadwick · © 2024 Darmstadt Graphics Group GmbH · Based on a concept by Unity Fan', 18, output.height - 34)
  context.fillText('VELOCITY modified geometry, textures and materials · CC BY 4.0 · creativecommons.org/licenses/by/4.0/', 18, output.height - 12)

  const [png, credits] = await Promise.all([
    new Promise<Blob>((resolve, reject) => {
      output.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed.')), 'image/png')
    }),
    fetch(import.meta.env.BASE_URL + 'models/CREDITS.txt', { signal }).then(response => {
      if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('The model credit could not be loaded.')
      return response.text()
    }),
  ])
  signal.throwIfAborted()
  if (!credits.trim()) throw new Error('The model credit is empty.')
  // Canvas emits a standard PNG, ending with a 12-byte, zero-length IEND chunk.
  return new Blob([png.slice(0, -12), creditChunk(credits), png.slice(-12)], { type: 'image/png' })
}
