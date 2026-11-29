import { create } from 'zustand'

// The derivative's primary paint uses linear RGB [0.48, 0.39, 0.27].
export const paints = {
  champagne: { label: 'Champagne', swatch: '#b8a88e' },
  atlantic: { label: 'Atlantic blue', swatch: '#315a80' },
  garnet: { label: 'Garnet', swatch: '#833648' },
} as const

export const finishes = {
  gloss: { label: 'Factory gloss', roughness: 0.24, coatRoughness: 0.14 },
  satin: { label: 'Satin', roughness: 0.55, coatRoughness: 0.48 },
} as const

export type Paint = keyof typeof paints
export type Finish = keyof typeof finishes
export const factory = { paint: 'champagne', finish: 'gloss' } as const
type Configuration = {
  paint: Paint
  finish: Finish
  selectPaint: (id: string) => void
  selectFinish: (id: string) => void
  reset: () => void
}

function hasOption<T extends object>(options: T, id: string): id is Extract<keyof T, string> {
  return Object.prototype.hasOwnProperty.call(options, id)
}

export const useConfiguration = create<Configuration>((set, get) => ({
  ...factory,
  selectPaint(id) {
    if (hasOption(paints, id) && get().paint !== id) set({ paint: id })
  },
  selectFinish(id) {
    if (hasOption(finishes, id) && get().finish !== id) set({ finish: id })
  },
  reset() {
    if (get().paint !== factory.paint || get().finish !== factory.finish) set(factory)
  },
}))
