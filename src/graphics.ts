import { createStore } from 'zustand/vanilla'

export const profiles = {
  economy: { scale: .65, cap: 1, shadow: 256 },
  balanced: { scale: .85, cap: 1.25, shadow: 512 },
  high: { scale: 1, cap: 1.5, shadow: 1024 },
} as const
export type Level = keyof typeof profiles
type Mode = Level | 'auto'
const levels: Level[] = ['economy', 'balanced', 'high']

export function createGraphics() {
  const store = createStore<{ mode: Mode; level: Level }>(() => ({ mode: 'auto', level: 'high' }))
  let slow = 0
  let fast = 0
  let nextChange = 0
  const clear = () => { slow = 0; fast = 0 }
  return {
    store, clear,
    select(mode: string) {
      if (mode !== 'auto' && mode !== 'high' && mode !== 'balanced' && mode !== 'economy') return
      clear()
      nextChange = 0
      store.setState({ mode, level: mode === 'auto' ? store.getState().level : mode })
    },
    sample(ms: number, now: number) {
      const { mode, level } = store.getState()
      if (mode !== 'auto' || now < nextChange) return
      slow = ms > 42 ? slow + 1 : 0
      fast = ms < 21 ? fast + 1 : 0
      const step = slow >= 4 ? -1 : fast >= 18 ? 1 : 0
      const next = levels[levels.indexOf(level) + step]
      if (step && next && next !== level) {
        clear()
        nextChange = now + 3000
        store.setState({ level: next })
      }
    },
  }
}
export type Graphics = ReturnType<typeof createGraphics>
