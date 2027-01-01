import { useSyncExternalStore } from 'react'
import { CATALOG, DEFAULT_THEME, ITEM } from '../economy/catalog'
import { buy, credit, migrateWallet, newWallet, type Wallet } from '../economy/wallet'
import * as E from '../engine'
import type { Action, Meta, PathId, RunState } from '../engine'
import { storage, type Slot } from '../platform/storage'

export interface Settings { untimed: boolean; theme: string }
export interface Game {
  ready: boolean
  run: RunState | null
  meta: Meta
  wallet: Wallet
  settings: Settings
  /** Set when the device refuses to save, so the player can be told. */
  saveFailed: boolean
}
const defaults: Settings = { untimed: false, theme: DEFAULT_THEME }
let state: Game = { ready: false, run: null, meta: E.newMeta(), wallet: newWallet(), settings: defaults, saveFailed: false }
const listeners = new Set<() => void>()

function set(patch: Partial<Game>) {
  const before = state
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
  for (const slot of ['run', 'meta', 'wallet', 'settings'] as Slot[]) {
    if (before.ready && state[slot] !== before[slot])
      storage.save(slot, state[slot]).catch(() => {
        if (!state.saveFailed) set({ saveFailed: true })
      })
  }
}
export const useGame = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => state)

export async function loadGame() {
  const [run, meta, wallet, settings] = await Promise.all((['run', 'meta', 'wallet', 'settings'] as Slot[]).map((s) => storage.load(s).catch(() => null)))
  set({ run: E.migrateRun(run), meta: E.migrateMeta(meta), wallet: migrateWallet(wallet), settings: { ...defaults, ...(settings as Partial<Settings> | null) } })
  set({ ready: true })
}

export function dispatch(action: Action) {
  if (!state.run) return
  const run = E.reduce(state.run, action)
  if (run === state.run) return
  // Ticket ids are stable, so crediting the full list after every action is safe.
  const wallet = E.ticketGrants(run).reduce((w, g) => credit(w, 'earned', g.id, g.amount, g.reason), state.wallet)
  set({ run, wallet, meta: E.recordRun(state.meta, run) })
}
export function startRun(path: PathId, friend: string) {
  set({ run: E.newRun(state.meta, path, friend, (Math.random() * 2 ** 31) | 0) })
}
export const clearRun = () => set({ run: null })
export const buyLesson = (id: string) => set({ meta: E.buyLesson(state.meta, id) })
export const changeSettings = (patch: Partial<Settings>) => set({ settings: { ...state.settings, ...patch } })
export function buyItem(id: string) {
  const wallet = buy(state.wallet, ITEM[id])
  if (wallet !== state.wallet) set({ wallet, settings: ITEM[id].kind === 'theme' ? { ...state.settings, theme: id } : state.settings })
}
export const resetAll = () => set({ run: null, meta: E.newMeta(), wallet: newWallet(), settings: defaults })

/** Current room colors, falling back if a saved theme no longer exists or isn't owned. */
export function themeColors(g: Game) {
  const id = g.settings.theme
  const ok = ITEM[id]?.theme && (ITEM[id].price === 0 || g.wallet.owned.includes(id))
  return (ok ? ITEM[id] : CATALOG[0]).theme!
}
