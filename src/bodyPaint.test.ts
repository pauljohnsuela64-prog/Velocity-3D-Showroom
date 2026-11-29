import { Group, Mesh, MeshPhysicalMaterial } from 'three'
import { afterEach, expect, it, vi } from 'vitest'
import { bindBodyPaint } from './bodyPaint'
import { useConfiguration } from './configuration'

afterEach(() => useConfiguration.getState().reset())

it('ignores unknown, inherited and duplicate IDs without notifying the renderer', () => {
  const listener = vi.fn()
  const stop = useConfiguration.subscribe(listener)
  const state = useConfiguration.getState()
  state.selectPaint('unknown')
  state.selectFinish('constructor')
  state.selectPaint(state.paint)
  expect(listener).not.toHaveBeenCalled()
  stop()
})

it('isolates primary body paint, reuses its clone and restores the original on disposal', () => {
  const original = new MeshPhysicalMaterial({ color: '#998877', roughness: .24 })
  original.name = 'Paint 1 Carmine'
  const body = new Mesh(undefined, original)
  body.name = 'BodyHood'
  const wheel = new Mesh(undefined, original)
  wheel.name = 'WheelFrontR'
  const model = new Group().add(body, wheel)
  const state = useConfiguration.getState()
  state.selectPaint('atlantic')
  const draw = vi.fn()
  const stop = bindBodyPaint(model, draw)
  const clone = body.material
  expect(clone).not.toBe(original)
  expect(wheel.material).toBe(original)
  expect(original.color.getHexString()).toBe('998877')
  state.selectFinish('satin')
  expect(body.material).toBe(clone)
  expect(clone.roughness).toBe(.55)
  state.reset()
  expect(body.material).toBe(original)
  state.selectFinish('satin')
  const dispose = vi.spyOn(clone, 'dispose')
  stop()
  expect(body.material).toBe(original)
  expect(dispose).toHaveBeenCalledTimes(1)
  draw.mockClear()
  state.reset()
  expect(draw).not.toHaveBeenCalled()
})
