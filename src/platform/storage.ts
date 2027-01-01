import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'

/** Save slots are separate so that starting a new run can never touch progress or tickets. */
export type Slot = 'run' | 'meta' | 'wallet' | 'settings'
export interface SaveStore {
  load(slot: Slot): Promise<unknown>
  save(slot: Slot, value: unknown): Promise<void>
  clear(slot: Slot): Promise<void>
}
const key = (slot: Slot) => `thehunt.${slot}`
const parse = (text: string | null) => {
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}

const web: SaveStore = {
  load: async (slot) => parse(localStorage.getItem(key(slot))),
  save: async (slot, value) => localStorage.setItem(key(slot), JSON.stringify(value)),
  clear: async (slot) => localStorage.removeItem(key(slot)),
}
/** iOS can evict web storage when space is low, so the apps use native preferences. */
const native: SaveStore = {
  load: async (slot) => parse((await Preferences.get({ key: key(slot) })).value),
  save: (slot, value) => Preferences.set({ key: key(slot), value: JSON.stringify(value) }),
  clear: (slot) => Preferences.remove({ key: key(slot) }),
}
export const storage: SaveStore = Capacitor.isNativePlatform() ? native : web
