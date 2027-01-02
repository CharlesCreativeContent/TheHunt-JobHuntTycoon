import { ACHIEVEMENTS, APARTMENTS, BREAK, EVENT, FRIEND, FRIENDS, GEAR_BY_ID, HOBBY, LESSON, MILESTONES, PARTNER, PATHS, ROUTINES, SHIFT, STORY_PARTS } from '../content'
import { withDaily } from './daily'
import { TWIST } from './twists'
import { DIFFICULTY } from './difficulty'
import { ACT1_DAYS, depositFor, SAVE_VERSION } from './helpers'
import { makeMembers, makeRival } from './rivals'
import { pick } from './rng'
import { makeShifts } from './run'
import type { Career, Meta, RunState, SkillId } from './types'

export const META_VERSION = 2
export const newMeta = (): Meta => ({
  v: META_VERSION, runs: 0, wins: 0, xp: 0, totalXp: 0, lessons: {}, bestSkills: {}, friendsSeen: [], recordedRuns: [],
  bestDay: 0, bestLevel: -1, firstMoveInRun: null,
  stories: {}, achievements: [], history: [], recentEvents: [], daily: {},
})

/** Banks a finished run. Safe to call twice for the same run. */
export function recordRun(meta: Meta, run: RunState): Meta {
  if (!run.end || meta.recordedRuns.includes(run.id)) return meta
  const best = { ...meta.bestSkills }
  for (const k in run.skills) best[k as SkillId] = Math.max(best[k as SkillId] ?? 0, run.skills[k as SkillId])
  return {
    ...meta,
    runs: meta.runs + 1,
    wins: meta.wins + (run.end.reason === 'executive' ? 1 : 0),
    xp: meta.xp + run.end.xp,
    totalXp: meta.totalXp + run.end.xp,
    bestSkills: best,
    friendsSeen: [...new Set([...meta.friendsSeen, run.friend])],
    recordedRuns: [...meta.recordedRuns, run.id].slice(-20),
    bestDay: Math.max(meta.bestDay, run.act === 1 ? run.day : ACT1_DAYS),
    bestLevel: Math.max(meta.bestLevel, run.career?.level ?? -1),
    stories: { ...meta.stories, [run.friend]: Math.max(meta.stories[run.friend] ?? 0, run.story.base + run.story.seen) },
    history: [...meta.history, { run: run.runNo, path: run.path, friend: run.friend, reason: run.end.reason, day: run.day, level: run.career?.level ?? -1, week: run.career?.week ?? 0, xp: run.end.xp, ...(run.daily && { daily: run.daily }), ...(run.twist && { twist: run.twist }), ...(run.ai && { ai: true }) }].slice(-50),
    daily: withDaily(meta, run),
    recentEvents: [...meta.recentEvents, ...run.seenEvents].slice(-60),
    firstMoveInRun: meta.firstMoveInRun ?? (run.milestones.includes('movedIn') ? run.runNo : null),
  }
}

export function lessonStatus(meta: Meta, id: string) {
  const l = LESSON[id]
  const rank = meta.lessons[id] ?? 0
  const cost = l.costs[rank]
  const locked = !!l.needs && !meta.lessons[l.needs]
  return { rank, cost, locked, maxed: cost === undefined, canBuy: !locked && cost !== undefined && meta.xp >= cost }
}
export function buyLesson(meta: Meta, id: string): Meta {
  const st = lessonStatus(meta, id)
  if (!st.canBuy) return meta
  return { ...meta, xp: meta.xp - st.cost, lessons: { ...meta.lessons, [id]: st.rank + 1 } }
}

/** Sam always comes first. After that, someone new, then someone whose story isn't finished. */
export function nextFriend(meta: Meta, seed: number): string {
  if (!meta.runs) return 'sam'
  const last = meta.history.at(-1)?.friend
  const others = FRIENDS.filter((f) => f.id !== last)
  const fresh = others.filter((f) => !meta.friendsSeen.includes(f.id))
  const unfinished = others.filter((f) => (meta.stories[f.id] ?? 0) < STORY_PARTS)
  return pick({ rng: seed }, fresh.length ? fresh : unfinished.length ? unfinished : others).id
}

/** Golden Tickets a run has earned so far, each with a stable id so it can only be paid once. */
export function ticketGrants(run: RunState): { id: string; amount: number; reason: string }[] {
  return [
    ...run.milestones.map((m) => ({ id: `first:${m}`, amount: MILESTONES[m].tickets, reason: MILESTONES[m].name })),
    ...Array.from({ length: run.challengesDone }, (_, i) => ({ id: `challenge:${run.id}:${i}`, amount: 1, reason: 'Recruiter challenge' })),
  ]
}

/** Achievements this state has just earned. */
export const newAchievements = (meta: Meta, run: RunState | null) => ACHIEVEMENTS.filter((a) => !meta.achievements.includes(a.id) && a.test(run, meta)).map((a) => a.id)

/** Brings an older save up to date, or returns null when it cannot be read. */
export function migrateRun(raw: unknown): RunState | null {
  const r = raw as RunState | null
  if (!r || typeof r !== 'object' || !(r.v >= 1 && r.v <= SAVE_VERSION) || !r.skills || !r.phase || !Array.isArray(r.breaks) || !FRIEND[r.friend]) return null
  const lists = [r.listings, r.apps, r.contacts, r.bullets, r.apartments, r.report, r.milestones, r.seenEvents, r.breakChoices, r.routines?.owned, r.routines?.active]
  const numbers = [r.rng, r.day, r.slots, r.cash, r.energy, r.morale, r.patience, ...Object.values(r.skills)]
  if (!lists.every(Array.isArray) || !numbers.every(Number.isFinite) || !r.counts || !r.rep || !r.study || !PATHS[r.path] || (r.act === 2 && !r.career)) return null
  const s = structuredClone(r)
  s.breaks = s.breaks.filter((b) => BREAK[b])
  if (s.v === 1) {
    // Version 2 added streaks, friend stories, negotiation, rivals, reviews, and named teams.
    Object.assign(s, { v: 2, streak: 0, fullDay: false, story: { base: 0, seen: 0 }, negotiation: null, avoid: [] })
    const c = s.career as (Career & { team?: number }) | null
    if (c) {
      Object.assign(c, { members: [], rival: null, lostTo: 0, goal: null, goalChoices: [], goalsMet: 0, reviewDue: false, cuts: c.week + 10 })
      c.members = makeMembers(s, [0, 0, 3, 5, 6][c.level])
      c.rival = c.level < 4 ? makeRival(s, c.level) : null
      delete c.team
    }
  }
  if (s.v === 2) Object.assign(s, { v: 3, log: [], shifts: makeShifts(s), drill: null, asked: [], quiet: 0, practice: 0 })
  if (s.v === 3) {
    // Version 4 moved events from the morning to the evening, and added more to routines.
    if (s.phase === 'event') s.phase = 'day'
    Object.assign(s, { v: 4, event: null, routineDays: {}, done: {}, room: null })
  }
  if (s.v === 4) {
    // Version 5 made the couch 60 days, and added the store, hobbies, followers, dating, and a second host.
    Object.assign(s, { v: 5, host: null, gear: [], hobbies: {}, online: { followers: 0, posted: 0 }, matches: [], partner: null })
    s.contacts = s.contacts.map((c) => ({ ...c, talks: Math.max(0, c.warmth - 1) }))
  }
  // Version 6 allows several jobs at once.
  if (s.v === 5) Object.assign(s, { v: 6, sideJobs: [] })
  s.gear = s.gear.filter((id) => GEAR_BY_ID[id])
  s.hobbies = Object.fromEntries(Object.entries(s.hobbies).filter(([id]) => HOBBY[id]))
  s.matches = s.matches.filter((m) => PARTNER[m.kind])
  if (s.partner && !PARTNER[s.partner.kind]) s.partner = null
  s.routines.owned = s.routines.owned.filter((id) => ROUTINES[id])
  s.routines.active = s.routines.active.filter((id) => ROUTINES[id]?.act === s.act)
  s.twist = s.twist && TWIST[s.twist] ? s.twist : null
  s.daily ??= null
  s.ai ??= false
  s.drafting ??= false
  s.when ??= {}
  if (!DIFFICULTY[s.difficulty]) s.difficulty = 'standard'
  if (s.v === 6) {
    // Version 7 gave each difficulty its own deposit, in place of a discount, and made them all much lower.
    s.v = SAVE_VERSION
    s.mods.depositOff = (s.mods.depositOff ?? 0) + { gentle: -0.35, standard: 0, tough: 0.2 }[s.difficulty]
    if (s.act === 1) for (const a of s.apartments) a.deposit = Math.min(a.deposit, Math.round(depositFor(s, APARTMENTS.find((x) => x.name === a.name)?.cost ?? 1) / 10) * 10)
  }
  s.shifts = s.shifts.filter((x) => SHIFT[x])
  if (s.event && !EVENT[s.event]) {
    s.event = null
    if (s.phase === 'event') s.phase = 'night'
  }
  return s
}
export function migrateMeta(raw: unknown): Meta {
  const m = raw as Partial<Meta> | null
  if (!m || typeof m !== 'object' || typeof m.v !== 'number') return newMeta()
  return { ...newMeta(), ...m, v: META_VERSION }
}
