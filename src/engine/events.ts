import { EVENTS } from '../content'
import { pick, roll } from './rng'
import type { GameEvent, RunState } from './types'

/** True when it would only make sense with people to lead. */
const needsTeam = (e: GameEvent) => e.choices.some((c) => c.effect.teamMorale)

/** Picks an event for the evening. Ones from this run never repeat in Act 1, and ones from recent runs wait their turn. */
export function pickEvent(s: RunState, act: 1 | 2) {
  const mine = act === 1 ? s.seenEvents : s.seenEvents.slice(-24)
  const pool = EVENTS.filter((e) => e.act === act && (!e.ai || s.ai) && (!needsTeam(e) || !!s.career?.members.length) && !mine.includes(e.id))
  const fresh = pool.filter((e) => !s.avoid.includes(e.id))
  const timely = s.ai && roll(s, 0.5) ? fresh.filter((e) => e.ai) : []
  const from = timely.length ? timely : fresh.length ? fresh : pool
  if (!from.length) return
  s.event = pick(s, from).id
  s.seenEvents.push(s.event)
}
