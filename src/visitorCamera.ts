import { MathUtils, Vector3 } from 'three'
import type { VisitorCommand } from './visitorControls'

const overviewAngle = Math.atan2(0.7, 1)
const overviewElevation = Math.atan2(0.32, Math.hypot(0.7, 1))
const turn = Math.PI / 12

export class VisitorCamera {
  angle = overviewAngle
  magnification = 1
  subject: 'vehicle' | 'wheel' | 'lamp' = 'vehicle'

  direction() {
    return new Vector3(Math.sin(this.angle), Math.tan(overviewElevation), Math.cos(this.angle))
  }

  rotate(radians: number) {
    this.subject = 'vehicle'
    this.angle = (this.angle + radians) % (2 * Math.PI)
  }

  apply(command: Exclude<VisitorCommand, 'enter' | 'exit'>) {
    switch (command) {
      case 'left':
      case 'right':
        this.rotate(command === 'left' ? -turn : turn)
        break
      case 'closer':
      case 'farther': {
        const step = command === 'closer' ? 1.15 : 1 / 1.15
        const next = MathUtils.clamp(this.magnification * step, 0.8, 1.8)
        if (next === this.magnification) return false
        this.magnification = next
        break
      }
      default:
        this.magnification = 1
        this.subject = command === 'wheel' || command === 'lamp' ? command : 'vehicle'
        this.angle = { front: Math.PI / 2, side: 0, rear: -Math.PI / 2,
          reset: overviewAngle, wheel: Math.atan2(0.22, 1), lamp: Math.atan2(1, 0.75) }[command]
    }
    return true
  }
}

// Vertical touch gestures stay with the page. Only an intentional horizontal drag orbits.
export function bindOrbit(canvas: HTMLCanvasElement, signal: AbortSignal, active: () => boolean,
  rotate: (radians: number) => void) {
  let drag: { id: number; x: number; y: number; horizontal: boolean } | undefined
  const clear = () => {
    const id = drag?.id
    drag = undefined
    if (id !== undefined && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id)
  }
  const options = { signal }
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary) { clear(); return }
    if (active() && event.button === 0) {
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false }
    }
  }, options)
  canvas.addEventListener('pointermove', event => {
    if (!active() || event.pointerId !== drag?.id || !drag) return
    if (event.buttons === 0) { clear(); return }
    const dx = event.clientX - drag.x
    if (!drag.horizontal) {
      const dy = event.clientY - drag.y
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return
      if (Math.abs(dx) <= Math.abs(dy)) { clear(); return }
      drag.horizontal = true
      canvas.setPointerCapture(event.pointerId)
    }
    drag.x = event.clientX
    if (dx) rotate(-2 * Math.PI * dx / Math.max(1, canvas.clientWidth))
  }, options)
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, clear, options)
  }
  signal.addEventListener('abort', clear, { once: true })
  return clear
}
