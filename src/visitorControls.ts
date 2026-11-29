export type VisitorCommand =
  | 'enter' | 'exit' | 'left' | 'right' | 'closer' | 'farther'
  | 'front' | 'side' | 'rear' | 'wheel' | 'lamp' | 'reset'

export type VisitorControls = ReturnType<typeof createVisitorControls>

// The renderer grants camera ownership. React observes ownership changes only.
export function createVisitorControls() {
  const commands = new Set<(command: VisitorCommand) => void>()
  const subscribers = new Set<(active: boolean) => void>()
  let active = false
  return {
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
      for (const listener of subscribers) listener(value)
    },
    onActive(listener: (value: boolean) => void) {
      subscribers.add(listener)
      return () => { subscribers.delete(listener) }
    },
  }
}
