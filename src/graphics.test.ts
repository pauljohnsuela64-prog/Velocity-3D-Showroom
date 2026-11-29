import { expect, it } from 'vitest'
import { createGraphics } from './graphics'

it('requires sustained slow frames, holds through cooldown and recovers one level at a time', () => {
  const quality = createGraphics()
  const feed = (ms: number, count: number, now: number) => {
    for (let i = 0; i < count; i++) quality.sample(ms, now + i * ms)
    return quality.store.getState().level
  }
  expect(feed(50, 3, 0)).toBe('high')
  quality.sample(30, 150)
  expect(feed(50, 4, 200)).toBe('balanced')
  expect(feed(50, 20, 400)).toBe('balanced')
  expect(feed(50, 4, 4000)).toBe('economy')
  expect(feed(50, 4, 8000)).toBe('economy')
  expect(feed(16, 17, 9000)).toBe('economy')
  expect(feed(16, 1, 9400)).toBe('balanced')
})

it('respects manual selections and discards incomplete windows after a visibility change', () => {
  const quality = createGraphics()
  quality.select('balanced')
  for (let i = 0; i < 40; i++) quality.sample(60, i * 60)
  quality.select('invalid')
  expect(quality.store.getState()).toEqual({ mode: 'balanced', level: 'balanced' })
  quality.select('auto')
  for (let i = 0; i < 3; i++) quality.sample(60, i * 60)
  quality.clear()
  quality.sample(60, 5000)
  expect(quality.store.getState().level).toBe('balanced')
})
