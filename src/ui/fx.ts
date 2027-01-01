import { useSyncExternalStore } from 'react'
import { ACHIEVEMENT, COMPANY } from '../content'
import * as E from '../engine'
import type { Action, RunState } from '../engine'
import { play, type Sound } from '../platform/audio'
import { buzz, type Buzz } from '../platform/haptics'
import type { Item } from './scenes/Person'

/** What the player sees and hears after an action. It compares the state before and after, so the engine never knows about it. */
export interface Float { id: number; text: string; tone: 'good' | 'bad'; x: number; y: number }
export interface Moment { id: number; kind: 'offer' | 'hired' | 'home' | 'promotion'; title: string; text: string }
export interface Pose { id: number; item: Item; place?: 'street' | 'studio'; standing?: boolean }
interface Fx { floats: Float[]; moment: Moment | null; pose: Pose | null; badges: string[]; turn: { id: number; to: 'night' | 'morning'; label: string } | null }
let fx: Fx = { floats: [], moment: null, pose: null, badges: [], turn: null }
const listeners = new Set<() => void>()
const set = (patch: Partial<Fx>) => { fx = { ...fx, ...patch }; listeners.forEach((l) => l()) }
export const useFx = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => fx)

let n = 1
let at = { x: 0, y: 0 }
/** Remembers where the last press was, so gains can rise from it. */
export const trackPointer = () => window.addEventListener('click', (e) => {
  const r = (e.target as Element | null)?.closest?.('button')?.getBoundingClientRect()
  at = r ? { x: r.left + r.width / 2, y: r.top + 12 } : { x: e.clientX, y: e.clientY }
}, true)

function float(parts: { text: string; tone: 'good' | 'bad' }[]) {
  const made = parts.slice(0, 4).map((p, i) => ({ ...p, id: n++, x: Math.max(70, Math.min(innerWidth - 70, at.x)), y: Math.max(90, at.y - i * 27) }))
  if (!made.length) return
  set({ floats: [...fx.floats, ...made] })
  setTimeout(() => set({ floats: fx.floats.filter((f) => !made.some((m) => m.id === f.id)) }), 1500)
}
export const endMoment = () => set({ moment: null })
function moment(m: Omit<Moment, 'id'>) { set({ moment: { ...m, id: n++ } }) }
function pose(p: Omit<Pose, 'id'>) {
  const id = n++
  set({ pose: { ...p, id } })
  setTimeout(() => fx.pose?.id === id && set({ pose: null }), 2000)
}
function turn(to: 'night' | 'morning', label: string) {
  const id = n++
  set({ turn: { id, to, label } })
  setTimeout(() => fx.turn?.id === id && set({ turn: null }), 1500)
}
export function badges(ids: string[]) {
  if (!ids.length) return
  set({ badges: [...fx.badges, ...ids.map((i) => ACHIEVEMENT[i]?.name).filter(Boolean)] })
  play('ticket')
  buzz('good')
}
export const nextBadge = () => set({ badges: fx.badges.slice(1) })
export const clearFx = () => set({ floats: [], moment: null, pose: null, turn: null })

const POSES: Partial<Record<Action['type'], Omit<Pose, 'id'>>> = {
  gig: { item: 'box', place: 'street' }, viewApartments: { item: 'keys', place: 'street' }, browse: { item: 'laptop' }, apply: { item: 'laptop' }, study: { item: 'book' }, chores: { item: 'broom', standing: true },
  rest: { item: 'popcorn' }, message: { item: 'phone' }, recruiterCall: { item: 'phone' }, saveResume: { item: 'laptop' }, installRoutine: { item: 'laptop' }, work: { item: 'laptop' }, politics: { item: 'mug' }, mentor: { item: 'mug' }, rival: { item: 'folder' },
}
const SOUNDS: Partial<Record<Action['type'], Sound>> = { study: 'study', work: 'work', browse: 'page', apply: 'page', saveResume: 'page', rest: 'tap', chores: 'work', negotiate: 'tap', toggleRoutine: 'tap', pickBreak: 'good', chooseGoal: 'tap', politics: 'good' }

export function react(a: Action, prev: RunState, s: RunState) {
  const level = (r: RunState) => Object.values(r.skills).reduce((x, y) => x + y, 0)
  const used = prev.slots !== s.slots || (a.type === 'apply' && s.apps.length !== prev.apps.length)
  const c = s.career
  const pc = prev.career
  let sound: Sound | undefined = used || !POSES[a.type] ? SOUNDS[a.type] : undefined
  let shake: Buzz = 'tap'

  if (a.type === 'sleep' && s.phase !== 'ended') { turn('morning', c ? `Week ${c.week}` : `Day ${s.day}`); sound = 'morning' }
  else if (a.type === 'goHome') { turn('night', c ? 'Evening' : `Night ${s.day}`); sound = 'sleep' }
  else {
    const list: { text: string; tone: 'good' | 'bad' }[] = []
    const diff = (x: number, y: number, name: string, up = true) => { const d = Math.round(y - x); if (d) list.push({ text: `${name === '$' ? `${d > 0 ? '+' : '-'}$${Math.abs(d)}` : `${d > 0 ? '+' : ''}${d} ${name}`}`, tone: (d > 0) === up ? 'good' : 'bad' }) }
    if (s.phase !== 'ended' && a.type !== 'enterAct2') {
      diff(prev.cash, s.cash, '$')
      if (c && pc) { diff(pc.perf, c.perf, 'performance'); diff(pc.standing, c.standing, 'standing'); diff(pc.stress, c.stress, 'stress', false) }
      else { diff(prev.energy, s.energy, 'energy'); diff(prev.morale, s.morale, 'morale'); diff(prev.patience, s.patience, 'patience') }
    }
    float(list)
    if (s.cash > prev.cash) sound = 'cash'
    else if (s.cash < prev.cash) sound = 'spend'
  }
  if (level(s) > level(prev)) { sound = 'level'; shake = 'good' }
  if (s.toast && s.toast.n !== prev.toast?.n && s.toast.tone === 'bad') { sound = 'bad'; shake = 'bad' }
  const p = POSES[a.type]
  if (p && used) pose(c && p.place ? { item: p.item } : p)

  const offer = s.apps.find((x) => x.status === 'offer' && prev.apps.find((y) => y.listing.id === x.listing.id)?.status !== 'offer')
  if (offer) { moment({ kind: 'offer', title: 'They want you', text: `${offer.listing.title} at ${COMPANY[offer.listing.company].name}, $${offer.listing.pay} a day.` }); sound = 'offer'; shake = 'big' }
  if (!prev.job && s.job) { moment({ kind: 'hired', title: 'You are hired', text: `${s.job.listing.title}. There will be a lanyard.` }); sound = 'offer'; shake = 'big' }
  if (prev.phase !== 'movein' && s.phase === 'movein') { sound = 'home'; shake = 'big' }
  if (c && pc && c.level > pc.level) { moment({ kind: 'promotion', title: E.jobTitle(s), text: c.level >= 4 ? 'The door has your name on it.' : 'New title. New chair. Same coffee.' }); sound = 'promotion'; shake = 'big' }
  if (s.phase === 'ended' && prev.phase !== 'ended') sound = s.end?.reason === 'executive' ? 'promotion' : 'sleep'
  if (sound) play(sound)
  buzz(shake)
}
