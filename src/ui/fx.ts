import { useSyncExternalStore } from 'react'
import { ACHIEVEMENT, COMPANY } from '../content'
import * as E from '../engine'
import type { Action, RunState } from '../engine'
import { play, type Sound } from '../platform/audio'
import { buzz, type Buzz } from '../platform/haptics'
import { pace } from './comfort'
import type { Item } from './scenes/Person'

/** What the player sees and hears after an action. It compares the state before and after, so the engine never knows about it. */
/** One short line in the message area. Results of an action replace each other. Achievements wait their turn. */
export interface Message { id: number; text: string; tone: 'good' | 'bad' | 'plain' }
export interface Moment { id: number; kind: 'offer' | 'hired' | 'home' | 'promotion'; title: string; text: string }
export interface Pose { id: number; item: Item; place?: 'street' | 'studio'; standing?: boolean }
interface Fx { message: Message | null; moment: Moment | null; pose: Pose | null; badges: string[]; turn: { id: number; to: 'night' | 'morning'; label: string } | null; feeling: { id: number; kind: 'cheer' | 'slump' } | null }
let fx: Fx = { message: null, moment: null, pose: null, badges: [], turn: null, feeling: null }
const listeners = new Set<() => void>()
const set = (patch: Partial<Fx>) => { fx = { ...fx, ...patch }; listeners.forEach((l) => l()) }
export const useFx = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => fx)

let n = 1
export const endMessage = (id: number) => fx.message?.id === id && set({ message: null })
export const endTurn = () => set({ turn: null })
export const endMoment = () => set({ moment: null })
function moment(m: Omit<Moment, 'id'>) { set({ moment: { ...m, id: n++ } }) }
function pose(p: Omit<Pose, 'id'>) {
  const id = n++
  set({ pose: { ...p, id } })
  setTimeout(() => fx.pose?.id === id && set({ pose: null }), pace(2000))
}
/** People in the room react to news. */
function feel(kind: 'cheer' | 'slump') {
  const id = n++
  set({ feeling: { id, kind } })
  setTimeout(() => fx.feeling?.id === id && set({ feeling: null }), pace(2200))
}
function turn(to: 'night' | 'morning', label: string) {
  const id = n++
  set({ turn: { id, to, label } })
  setTimeout(() => fx.turn?.id === id && set({ turn: null }), pace(1500))
}
export function badges(ids: string[]) {
  if (!ids.length) return
  set({ badges: [...fx.badges, ...ids.map((i) => ACHIEVEMENT[i]?.name).filter(Boolean)] })
  play('ticket')
  buzz('good')
}
export const nextBadge = () => set({ badges: fx.badges.slice(1) })
export const clearFx = () => set({ message: null, moment: null, pose: null, turn: null, feeling: null })

const POSES: Partial<Record<Action['type'], Omit<Pose, 'id'>>> = {
  gig: { item: 'box', place: 'street' }, viewApartments: { item: 'keys', place: 'street' }, browse: { item: 'laptop' }, apply: { item: 'laptop' }, applyBest: { item: 'laptop' }, prep: { item: 'laptop' }, finishDrill: { item: 'book' }, study: { item: 'book' }, chores: { item: 'broom', standing: true },
  rest: { item: 'popcorn' }, message: { item: 'phone' }, recruiterCall: { item: 'phone' }, saveResume: { item: 'laptop' }, installRoutine: { item: 'laptop' }, post: { item: 'phone' }, findDates: { item: 'phone' }, askOut: { item: 'phone' }, date: { item: 'popcorn' }, hobby: { item: 'book' }, work: { item: 'laptop' }, politics: { item: 'mug' }, mentor: { item: 'mug' }, rival: { item: 'folder' },
}
const GIG_ITEM: Record<string, Item> = { boxes: 'box', courier: 'box', cafe: 'mug', tutor: 'book', temp: 'folder', catering: 'popcorn', costume: 'phone' }
const SOUNDS: Partial<Record<Action['type'], Sound>> = { study: 'study', work: 'work', browse: 'page', apply: 'page', applyBest: 'page', prep: 'page', finishDrill: 'study', saveResume: 'page', rest: 'tap', chores: 'work', negotiate: 'tap', toggleRoutine: 'tap', pickBreak: 'good', chooseGoal: 'tap', politics: 'good', buyGear: 'good', hobby: 'study', post: 'page', date: 'good', askOut: 'good', moveCouch: 'home' }

export function react(a: Action, prev: RunState, s: RunState) {
  const level = (r: RunState) => Object.values(r.skills).reduce((x, y) => x + y, 0)
  const used = prev.slots !== s.slots || a.type === 'finishDrill' || (a.type === 'apply' && s.apps.length !== prev.apps.length)
  const c = s.career
  const pc = prev.career
  let sound: Sound | undefined = used || !POSES[a.type] ? SOUNDS[a.type] : undefined
  let shake: Buzz = 'tap'

  if (a.type === 'sleep' && s.phase !== 'ended') { turn('morning', c ? `Week ${c.week}` : `Day ${s.day}`); sound = 'morning' }
  else if (a.type === 'goHome') { turn('night', c ? 'Evening' : `Night ${s.day}`); sound = 'sleep' }
  else {
    if (s.cash > prev.cash) sound = 'cash'
    else if (s.cash < prev.cash) sound = 'spend'
  }
  if (level(s) > level(prev)) { sound = 'level'; shake = 'good' }
  if (s.toast && s.toast.n !== prev.toast?.n && s.toast.tone === 'bad') { sound = 'bad'; shake = 'bad' }
  const p = a.type === 'gig' ? { ...POSES.gig!, item: GIG_ITEM[a.shift ?? ''] ?? null } : a.type === 'study' && s.phase === 'drill' ? undefined : POSES[a.type]
  if (p && used) pose(c && p.place ? { item: p.item } : p)

  const offer = s.apps.find((x) => x.status === 'offer' && prev.apps.find((y) => y.listing.id === x.listing.id)?.status !== 'offer')
  if (offer) { moment({ kind: 'offer', title: 'They want you', text: `${offer.listing.title} at ${COMPANY[offer.listing.company].name}, $${offer.listing.pay} a day.` }); sound = 'offer'; shake = 'big' }
  if (!prev.job && s.job) { moment({ kind: 'hired', title: 'You are hired', text: `${s.job.listing.title}. There will be a lanyard.` }); sound = 'offer'; shake = 'big' }
  const extra = s.act === 1 && s.sideJobs.length > prev.sideJobs.length && s.sideJobs.at(-1)
  if (extra) { moment({ kind: 'hired', title: `${E.jobsOf(s).length} jobs at once`, text: `${extra.listing.title}. Another lanyard for the collection.` }); sound = 'offer'; shake = 'big' }
  if (prev.phase !== 'movein' && s.phase === 'movein') { sound = 'home'; shake = 'big' }
  if (c && pc && c.level > pc.level) { moment({ kind: 'promotion', title: E.jobTitle(s), text: c.level >= 4 ? 'The door has your name on it.' : 'New title. New chair. Same coffee.' }); sound = 'promotion'; shake = 'big' }
  if (s.phase === 'ended' && prev.phase !== 'ended') sound = s.end?.reason === 'executive' ? 'promotion' : 'sleep'
  // A message from the last screen is old news on the next one.
  if (s.toast && s.toast.n !== prev.toast?.n) set({ message: { id: n++, text: s.toast.text, tone: s.toast.tone } })
  else if (s.phase !== prev.phase) set({ message: null })
  const news = s.toast && s.toast.n !== prev.toast?.n ? s.toast.tone : null
  const turnedDown = s.counts.rejected > prev.counts.rejected
  if (level(s) > level(prev) || offer || (!prev.job && s.job) || extra || s.challengesDone > prev.challengesDone || (c && pc && c.level > pc.level)) feel('cheer')
  else if (turnedDown || s.streak < prev.streak - 1 || (news === 'bad' && used)) feel('slump')
  if (sound) play(sound)
  buzz(shake)
}
