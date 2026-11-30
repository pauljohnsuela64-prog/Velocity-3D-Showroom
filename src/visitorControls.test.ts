import { expect, it, vi } from 'vitest'
import { createVisitorControls } from './visitorControls'

it('requires live inspection ownership and revokes photography on release', async () => {
  const controls = createVisitorControls()
  const changed = vi.fn()
  const stop = controls.onPhoto(changed)
  const signal = new AbortController().signal
  controls.setPhoto(true)
  expect(controls.isPhoto()).toBe(false)
  controls.setActive(true)
  const capture = vi.fn(async () => new Blob())
  const unbind = controls.bindCapture(capture)
  controls.setPhoto(true)
  await controls.capture('1:1', signal)
  expect(capture).toHaveBeenCalledWith('1:1', signal)
  controls.setActive(false)
  expect(controls.isPhoto()).toBe(false)
  expect(changed).toHaveBeenCalledTimes(2)
  await expect(controls.capture('3:2', signal)).rejects.toThrow('live vehicle')
  stop()
  unbind()
  controls.setActive(true)
  controls.setPhoto(true)
  expect(controls.isPhoto()).toBe(false)
})
