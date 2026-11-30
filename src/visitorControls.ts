export type VisitorCommand =
  | 'enter' | 'exit' | 'left' | 'right' | 'closer' | 'farther'
  | 'front' | 'side' | 'rear' | 'wheel' | 'lamp' | 'reset'

export type VisitorControls = ReturnType<typeof createVisitorControls>
export const photoWidth = 1200
export const photoCreditHeight = 58
export const photoRatios = { '3:2': 3 / 2, '1:1': 1, '16:9': 16 / 9 } as const
export type PhotoRatio = keyof typeof photoRatios
type Capture = (ratio: PhotoRatio, signal: AbortSignal) => Promise<Blob>

// The renderer grants camera ownership. React observes ownership changes only.
export function createVisitorControls() {
  const commands = new Set<(command: VisitorCommand) => void>()
  const subscribers = new Set<(active: boolean) => void>()
  const photoSubscribers = new Set<() => void>()
  let active = false
  let photo = false
  let captureFrame: Capture | undefined
  const setPhoto = (value: boolean) => {
    if (photo === value || (value && (!active || !captureFrame))) return
    photo = value
    for (const listener of photoSubscribers) listener()
  }
  return {
    setPhoto,
    isPhoto: () => photo,
    onPhoto(listener: () => void) {
      photoSubscribers.add(listener)
      return () => { photoSubscribers.delete(listener) }
    },
    bindCapture(handler: Capture) {
      captureFrame = handler
      return () => { captureFrame = undefined }
    },
    async capture(ratio: PhotoRatio, signal: AbortSignal) {
      signal.throwIfAborted()
      if (!photo || !captureFrame) throw new Error('Photography requires a live vehicle.')
      return captureFrame(ratio, signal)
    },
    send(command: VisitorCommand) {
      for (const listener of commands) listener(command)
    },
    subscribe(listener: (command: VisitorCommand) => void) {
      commands.add(listener)
      return () => { commands.delete(listener) }
    },
    isActive: () => active,
    setActive(value: boolean) {
      if (value === active) return
      active = value
      if (!value) setPhoto(false)
      for (const listener of subscribers) listener(value)
    },
    onActive(listener: (value: boolean) => void) {
      subscribers.add(listener)
      return () => { subscribers.delete(listener) }
    },
  }
}
