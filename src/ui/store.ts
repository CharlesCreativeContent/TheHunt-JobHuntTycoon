import { useSyncExternalStore } from 'react'
import { ACHIEVEMENT } from '../content'
import { DEFAULT_THEME, ITEM } from '../economy/catalog'
import { buy, credit, migrateWallet, newWallet, type Wallet } from '../economy/wallet'
import * as E from '../engine'
import type { Action, Meta, PathId, RunState } from '../engine'
import { play, setVolume } from '../platform/audio'
import { setHaptics } from '../platform/haptics'
import { claimTab, keepSaves, storage, type Slot } from '../platform/storage'
import { applyComfort, type Comfort } from './comfort'
import { badges, clearFx, react } from './fx'
import { DEFAULT_LOOK, type Look } from './scenes/Person'

export interface Settings extends Comfort { difficulty: E.Difficulty; untimed: boolean; theme: string; look: Look; music: number; effects: number; vibration: boolean; /** The guided first days. */ guide: boolean }
export interface Game {
  ready: boolean
  run: RunState | null
  /** The run waiting while another is played, so a daily couch never costs you one. */
  parked: RunState | null
  meta: Meta
  wallet: Wallet
  settings: Settings
  /** Set when the device refuses to save, so the player can be told. */
  saveFailed: boolean
  /** What happened to a damaged save, until the player has read it. */
  recovered: 'restored' | 'lost' | null
  /** Another tab has taken over. This one must not save any more. */
  elsewhere: boolean
}
const SLOTS: Slot[] = ['run', 'parked', 'meta', 'wallet', 'settings']
const defaults: Settings = { untimed: false, theme: DEFAULT_THEME, look: DEFAULT_LOOK, music: 0.6, effects: 0.8, vibration: true, guide: true, difficulty: 'standard', text: 1, contrast: false, calm: false, fast: false }
let state: Game = { ready: false, run: null, parked: null, meta: E.newMeta(), wallet: newWallet(), settings: defaults, saveFailed: false, recovered: null, elsewhere: false }
const listeners = new Set<() => void>()

function set(patch: Partial<Game>) {
  const before = state
  state = { ...state, ...patch }
  if (state.settings !== before.settings || !before.ready) {
    setVolume(state.settings.music, state.settings.effects)
    setHaptics(state.settings.vibration)
    applyComfort(state.settings)
  }
  listeners.forEach((l) => l())
  for (const slot of SLOTS) {
    if (before.ready && !state.elsewhere && state[slot] !== before[slot])
      storage.save(slot, state[slot]).catch(() => {
        if (!state.saveFailed) set({ saveFailed: true })
      })
  }
}
export const useGame = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => state)

function readSettings(raw: unknown): Settings {
  const s = { ...defaults, ...(raw as Partial<Settings> | null) }
  const look = { ...DEFAULT_LOOK, ...s.look }
  for (const k of Object.keys(DEFAULT_LOOK) as (keyof Look)[]) if (!Number.isInteger(look[k]) || look[k] < 0) look[k] = DEFAULT_LOOK[k]
  if (!E.DIFFICULTY[s.difficulty]) s.difficulty = 'standard'
  return { ...s, look }
}
export async function loadGame() {
  claimTab(() => set({ elsewhere: true }))
  const usable: Record<Slot, (raw: unknown) => boolean> = {
    run: (r) => !!E.migrateRun(r), parked: (r) => !!E.migrateRun(r), settings: (r) => typeof r === 'object',
    meta: (r) => typeof (r as Meta).v === 'number', wallet: (r) => Array.isArray((r as Wallet).entries) && Array.isArray((r as Wallet).owned),
  }
  const found = await Promise.all(SLOTS.map((s) => storage.load(s, usable[s]).catch(() => ({ value: null, state: 'ok' as const }))))
  const [run, parked, meta, wallet, settings] = found.map((f) => f.value)
  const states = found.map((f) => f.state)
  set({ recovered: states.includes('lost') ? 'lost' : states.includes('restored') ? 'restored' : null, run: E.migrateRun(run), parked: E.migrateRun(parked), meta: E.migrateMeta(meta), wallet: migrateWallet(wallet), settings: readSettings(settings) })
  set({ ready: true })
}

export function dispatch(action: Action) {
  const prev = state.run
  if (!prev || state.elsewhere) return
  // The room you sleep in is the one whose bonus counts tomorrow.
  const run = E.reduce(prev, action.type === 'sleep' ? { ...action, room: roomInUse(state) } : action)
  if (run === prev) return
  let meta = E.recordRun(state.meta, run)
  const won = E.newAchievements(meta, run)
  if (won.length) meta = { ...meta, achievements: [...meta.achievements, ...won] }
  // Ticket ids are stable, so crediting the full list after every action is safe.
  const grants = [...E.ticketGrants(run), ...meta.achievements.filter((id) => ACHIEVEMENT[id]).map((id) => ({ id: `ach:${id}`, amount: ACHIEVEMENT[id].tickets, reason: ACHIEVEMENT[id].name }))]
  const wallet = grants.reduce((w, g) => credit(w, 'earned', g.id, g.amount, g.reason), state.wallet)
  set({ run, wallet, meta })
  react(action, prev, run)
  badges(won)
}
export function startRun(path: PathId, friend: string, twist: string | null = null, ai = false) {
  clearFx()
  if (state.meta.runs) keepSaves()
  const daily = [state.run, state.parked].find((r) => r?.daily && !r.end) ?? null
  set({ parked: daily, run: E.newRun(state.meta, path, friend, (Math.random() * 2 ** 31) | 0, { difficulty: state.settings.difficulty, twist, ai, room: roomInUse(state) }) })
}
/** Starts a daily couch. Your own run waits until it is over. */
export function startDaily(date: string) {
  clearFx()
  const d = E.dailySetup(date)
  const own = [state.run, state.parked].find((r) => r && !r.daily && !r.end) ?? null
  set({ parked: own, run: E.newRun(state.meta, d.path, d.friend, d.seed, { daily: date, twist: d.twist }) })
}
export const swapRuns = () => { clearFx(); set({ run: state.parked, parked: state.run }) }
/** Puts a finished run away. Your own run comes back by itself. A waiting daily couch stays waiting. */
export function clearRun() {
  clearFx()
  const own = state.parked?.daily ? null : state.parked
  set({ run: own, parked: own ? null : state.parked })
}
export function buyLesson(id: string) {
  const meta = E.buyLesson(state.meta, id)
  if (meta !== state.meta) { play('level'); set({ meta }) }
}
export const readRecovery = () => set({ recovered: null })
export const changeSettings = (patch: Partial<Settings>) => set({ settings: { ...state.settings, ...patch } })
export function buyItem(id: string) {
  const wallet = buy(state.wallet, ITEM[id])
  if (wallet === state.wallet) return
  play('ticket')
  set({ wallet, settings: ITEM[id].kind === 'theme' ? { ...state.settings, theme: id } : state.settings })
}
export function resetAll() {
  clearFx()
  set({ run: null, parked: null, meta: E.newMeta(), wallet: newWallet(), settings: defaults })
  for (const slot of SLOTS) void storage.eraseCopies(slot)
}

/** The whole save as one piece of text, for moving to another device. */
export function exportSave() {
  const bytes = new TextEncoder().encode(JSON.stringify({ game: 'thehunt', v: 1, run: state.run, parked: state.parked, meta: state.meta, wallet: state.wallet, settings: state.settings }))
  let text = ''
  for (const b of bytes) text += String.fromCharCode(b)
  return btoa(text)
}
/** Replaces everything with an exported save. Returns false, changing nothing, if the text isn't one. */
export function importSave(text: string): boolean {
  try {
    const raw = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(text.replace(/\s/g, '')), (c) => c.charCodeAt(0))))
    if (raw?.game !== 'thehunt' || typeof raw.meta?.v !== 'number') return false
    clearFx()
    set({ run: E.migrateRun(raw.run), parked: E.migrateRun(raw.parked), meta: E.migrateMeta(raw.meta), wallet: migrateWallet(raw.wallet), settings: readSettings(raw.settings) })
    return true
  } catch {
    return false
  }
}

/** The room in use, falling back if a saved theme no longer exists or isn't owned. */
export function roomInUse(g: Game) {
  const id = g.settings.theme
  const ok = ITEM[id]?.theme && (ITEM[id].price === 0 || g.wallet.owned.includes(id))
  return ok ? id : DEFAULT_THEME
}
export const themeColors = (g: Game) => ITEM[roomInUse(g)].theme!
