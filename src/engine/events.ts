import { EVENTS } from '../content'
import { pick } from './rng'
import type { RunState } from './types'

/** Picks an event for the morning. Ones from this run never repeat in Act 1, and ones from recent runs wait their turn. */
export function pickEvent(s: RunState, act: 1 | 2) {
  const mine = act === 1 ? s.seenEvents : s.seenEvents.slice(-14)
  const pool = EVENTS.filter((e) => e.act === act && !mine.includes(e.id))
  const fresh = pool.filter((e) => !s.avoid.includes(e.id))
  const from = fresh.length ? fresh : pool
  if (!from.length) return
  s.event = pick(s, from).id
  s.seenEvents.push(s.event)
}
