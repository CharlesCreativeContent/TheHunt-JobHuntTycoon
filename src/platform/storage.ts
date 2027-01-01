import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'

/** Save slots are separate so that starting a new run can never touch progress or tickets. */
export type Slot = 'run' | 'parked' | 'meta' | 'wallet' | 'settings'
export interface Disk { get(key: string): Promise<string | null>; set(key: string, text: string): Promise<void> }
/** `restored` means the newest save was damaged and the one before it was used. `lost` means both were. */
export interface Loaded { value: unknown; state: 'ok' | 'restored' | 'lost' }

const web: Disk = {
  get: async (k) => localStorage.getItem(k),
  set: async (k, text) => localStorage.setItem(k, text),
}
/** iOS can evict web storage when space is low, so the apps use native preferences. */
const native: Disk = {
  get: async (k) => (await Preferences.get({ key: k })).value,
  set: (k, text) => Preferences.set({ key: k, value: text }),
}

/** Keeps the previous good copy of every slot next to the newest one. */
export function makeStore(disk: Disk) {
  const good: Partial<Record<Slot, string>> = {}
  let queue: Promise<unknown> = Promise.resolve()
  const key = (slot: Slot, kind = '') => `thehunt.${slot}${kind}`
  return {
    /** `valid` decides whether a parsed save can really be used. */
    async load(slot: Slot, valid: (value: unknown) => boolean): Promise<Loaded> {
      const read = (text: string | null): { value: unknown } | null => {
        if (text === null) return null
        try {
          const value: unknown = JSON.parse(text)
          return value === null || valid(value) ? { value } : null
        } catch { return null }
      }
      const text = await disk.get(key(slot))
      const main = read(text)
      if (main) { good[slot] = text!; return { ...main, state: 'ok' } }
      const old = await disk.get(key(slot, '.bak'))
      const backup = read(old)
      // Keep the damaged text, so it can still be looked at or repaired.
      if (text !== null) await disk.set(key(slot, '.damaged'), text).catch(() => {})
      if (backup) { good[slot] = old!; return { ...backup, state: 'restored' } }
      return { value: null, state: text === null ? 'ok' : 'lost' }
    },
    save(slot: Slot, value: unknown): Promise<void> {
      const text = JSON.stringify(value)
      const job = queue.then(async () => {
        const before = good[slot]
        // The newest copy matters most, so it is written first. If only the backup fails, play goes on.
        await disk.set(key(slot), text)
        good[slot] = text
        if (before !== undefined && before !== text) await disk.set(key(slot, '.bak'), before).catch(() => {})
      })
      queue = job.catch(() => {})
      return job
    },
    /** Empties the spare copies, for a player who asked to erase everything. */
    eraseCopies(slot: Slot) {
      queue = queue.then(async () => { for (const kind of ['.bak', '.damaged']) if (await disk.get(key(slot, kind))) await disk.set(key(slot, kind), 'null') }).catch(() => {})
      return queue
    },
  }
}
export const storage = makeStore(Capacitor.isNativePlatform() ? native : web)

/** Asks the browser not to clear the save when space runs low. Call it once there is something to lose. */
export function keepSaves() {
  if (!Capacitor.isNativePlatform()) navigator.storage?.persist?.().catch(() => {})
}

/**
 * Only one tab may play at a time, or they would overwrite each other. The newest tab wins,
 * and `lost` runs in the older one. Every action is already saved, so nothing is missing.
 */
export function claimTab(lost: () => void) {
  if (Capacitor.isNativePlatform()) return
  try {
    addEventListener('storage', (e) => { if (e.key === 'thehunt.tab' && e.newValue) lost() })
    localStorage.setItem('thehunt.tab', `${Date.now()}-${Math.random()}`)
    // A page brought back by the Back button may hold an old game in memory.
    addEventListener('pageshow', (e) => { if (e.persisted) location.reload() })
  } catch { /* Storage is blocked. The save warning covers it. */ }
}
