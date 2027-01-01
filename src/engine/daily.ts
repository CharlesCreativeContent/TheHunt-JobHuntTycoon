import { FRIENDS, PATHS } from '../content'
import { pick, rand } from './rng'
import { TWISTS } from './twists'
import type { DailyResult, Meta, PathId, RunState } from './types'

/** The daily couch. A date gives the same starting run to everyone, with no server and no Life Lessons. */
export const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function dailySetup(date: string) {
  let seed = 2166136261
  for (const c of `couch ${date}`) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619)
  const r = { rng: seed | 0 }
  return {
    date, seed: seed | 0,
    path: pick(r, Object.keys(PATHS) as PathId[]),
    friend: pick(r, FRIENDS).id,
    twist: rand(r) < 0.5 ? pick(r, TWISTS).id : null,
  }
}

/** What a finished daily run is worth remembering. A replay only counts when it beats the last one. */
export function withDaily(meta: Meta, run: RunState): Meta['daily'] {
  if (!run.daily || !run.end) return meta.daily
  const old = meta.daily[run.daily]
  if (old && old.score >= run.end.xp) return meta.daily
  const next: DailyResult = { score: run.end.xp, reason: run.end.reason, level: run.career?.level ?? -1, when: run.when }
  const all = { ...meta.daily, [run.daily]: next }
  return Object.fromEntries(Object.entries(all).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, 90))
}

const STEPS = [['firstInterview', 'First interview'], ['hired', 'Hired'], ['movedIn', 'Home']] as const
/** A result to paste to a friend. It gives away no answers. */
export function shareText(date: string, r: DailyResult): string {
  const { path, friend } = dailySetup(date)
  const steps = STEPS.filter(([k]) => r.when[k]).map(([k, name]) => `${name} on day ${r.when[k]}`)
  return [
    `The Hunt, daily couch ${date}`,
    `${PATHS[path].name} on ${FRIENDS.find((f) => f.id === friend)!.name}'s couch`,
    steps.length ? steps.join(', ') : 'No interviews. It happens.',
    ...(r.level >= 0 ? [`Reached ${PATHS[path].ladder[r.level]}`] : []),
    `Score ${r.score}`,
  ].join('\n')
}
