import { POSTS, type PostStyle } from '../content'
import { clamp, fameOf, multi } from './helpers'
import { roll } from './rng'
import type { RunState } from './types'

/** What charm is worth beyond its multiplier. Each is for every ×1 above ×1. */
export const CHARM = { save: 0.5, saveMax: 0.4, post: 0.2 }
/** What each step up in followers adds to the odds of a post. */
export const FAME_ODDS = 0.04
/** People skill levels for one hint you can count on. */
export const HINT_LEVELS = 5

/** The chance that charm turns a wrong answer into a right one, in interviews and at events. */
export const saveChance = (s: RunState) => clamp((multi(s, 'charm') - 1) * CHARM.save, 0, CHARM.saveMax)

/** How many wrong answers you can rule out. Below level 5 there is a chance of one, and from there a growing chance of a second. */
export function hintOdds(s: RunState) {
  const level = Math.min(2 * HINT_LEVELS, s.skills.talk)
  const each = s.difficulty === 'tough' ? 1 : 2
  const sure = Math.floor(level / HINT_LEVELS)
  return { each, sure: sure * each, chance: (level % HINT_LEVELS) / HINT_LEVELS }
}
export function rollHints(s: RunState) {
  const { each, sure, chance } = hintOdds(s)
  return sure + (chance > 0 && roll(s, chance) ? each : 0)
}

/** The odds that a post does well, and what they are made of. */
export function postOdds(s: RunState, style: PostStyle) {
  const base = POSTS[style].chance
  if (base >= 1) return { base, fame: 0, charm: 0, total: 1 }
  const fame = fameOf(s) * FAME_ODDS
  const charm = Math.max(0, multi(s, 'charm') - 1) * CHARM.post
  return { base, fame, charm, total: Math.min(POSTS[style].best, base + fame + charm) }
}

/** The wrong answer a hint rules out: the worst one left. -1 when only the best is left. */
export function ruleOut(values: number[], out: number[]) {
  let worst = -1
  values.forEach((v, i) => { if (v < 1 && !out.includes(i) && (worst < 0 || v < values[worst])) worst = i })
  return worst
}

/** The chance that composure gives you one more try, once in each interview or event. */
export const RETRY = { each: 0.06 }
export const retryChance = (s: RunState) => Math.min(1, s.skills.grit * RETRY.each)
/** How much pushing the other side will take in salary talks. */
export const talkPatience = (s: RunState) => 3 + Math.floor(s.skills.talk / 3) + Math.floor(s.skills.grit / 3)
