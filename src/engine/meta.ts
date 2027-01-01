import { BREAK, FRIENDS, LESSON, MILESTONES } from '../content'
import { pick } from './rng'
import type { Meta, RunState, SkillId } from './types'

export const META_VERSION = 1
export const newMeta = (): Meta => ({
  v: META_VERSION, runs: 0, wins: 0, xp: 0, totalXp: 0, lessons: {}, bestSkills: {}, friendsSeen: [], recordedRuns: [],
  bestDay: 0, bestLevel: -1, firstMoveInRun: null,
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
    bestDay: Math.max(meta.bestDay, run.act === 1 ? run.day : 30),
    bestLevel: Math.max(meta.bestLevel, run.career?.level ?? -1),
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

/** Sam always comes first. After that, a friend you have not stayed with recently. */
export function nextFriend(meta: Meta, seed: number): string {
  if (!meta.runs) return 'sam'
  const fresh = FRIENDS.filter((f) => !meta.friendsSeen.includes(f.id))
  return pick({ rng: seed }, fresh.length ? fresh : FRIENDS).id
}

/** Golden Tickets a run has earned so far, each with a stable id so it can only be paid once. */
export function ticketGrants(run: RunState): { id: string; amount: number; reason: string }[] {
  return [
    ...run.milestones.map((m) => ({ id: `first:${m}`, amount: MILESTONES[m].tickets, reason: MILESTONES[m].name })),
    ...Array.from({ length: run.challengesDone }, (_, i) => ({ id: `challenge:${run.id}:${i}`, amount: 1, reason: 'Recruiter challenge' })),
  ]
}

/** Brings an older save up to date, or returns null when it cannot be read. */
export function migrateRun(raw: unknown): RunState | null {
  const r = raw as RunState | null
  if (!r || typeof r !== 'object' || r.v !== 1 || !r.skills || !r.phase) return null
  r.breaks = r.breaks.filter((b) => BREAK[b])
  return r
}
export function migrateMeta(raw: unknown): Meta {
  const m = raw as Partial<Meta> | null
  if (!m || typeof m !== 'object' || typeof m.v !== 'number') return newMeta()
  return { ...newMeta(), ...m, v: META_VERSION }
}
