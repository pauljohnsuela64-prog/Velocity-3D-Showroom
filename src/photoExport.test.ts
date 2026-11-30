import { describe, expect, it } from 'vitest'
import { exportPhoto, photoCrop } from './photoExport'

describe('photo framing', () => {
  it('centers a square in a landscape buffer', () => {
    expect(photoCrop(800, 600, '1:1')).toEqual({ x: 100, y: 0, width: 600, height: 600 })
  })
  it('centers a widescreen crop in a portrait buffer', () => {
    expect(photoCrop(320, 480, '16:9')).toEqual({ x: 0, y: 150, width: 320, height: 180 })
  })
  it('keeps an exactly matching frame', () => {
    expect(photoCrop(600, 400, '3:2')).toEqual({ x: 0, y: 0, width: 600, height: 400 })
  })
  it('rejects a canceled capture before attempting to read its canvas', async () => {
    const signal = AbortSignal.abort()
    await expect(exportPhoto(document.createElement('canvas'), '1:1', signal)).rejects.toBe(signal.reason)
  })
})
