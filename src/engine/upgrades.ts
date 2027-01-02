import { BREAK, BREAKS, UPGRADES } from '../content'
import { applyEffect, changeRep, clamp, maxEnergy, roomForJob } from './helpers'
import { makeListing } from './hiring'
import { pick, sample } from './rng'
import type { RunState } from './types'

/** Three to choose from. Big ones come once a run, and everyday ones can come back. */
export function offerBreaks(s: RunState, otherwise: 'morning' | 'day', big = true) {
  const useful = (b: (typeof BREAKS)[number]) => (!b.act || b.act === s.act) && (!b.now?.teamMorale || !!s.career?.members.length) && (!b.now?.rival || !!s.career?.rival && !s.career.rival.ally) && (!b.now?.referral || !s.job || roomForJob(s)) && (!b.now?.apply || !s.job || roomForJob(s)) && (!b.mods.teamCare || (s.career?.level ?? 0) >= 1)
  const large = BREAKS.filter((b) => useful(b) && !s.breaks.includes(b.id))
  // Never the same everyday one two mornings in a row.
  const small = UPGRADES.filter((b) => useful(b) && b.id !== s.breaks.at(-1))
  s.breakChoices = sample(s, big && large.length >= 3 ? large : small, 3).map((b) => b.id)
  s.phase = s.breakChoices.length ? 'break' : otherwise
}

export function takeBreak(s: RunState, id: string) {
  const b = BREAK[id]
  // Things that happen once and can come back leave nothing behind to list.
  if (!b.small || Object.keys(b.mods).length) s.breaks.push(id)
  s.breakChoices = []
  const c = s.career
  if (b.now) {
    applyEffect(s, b.now)
    s.applyCredit += b.now.apply ?? 0
    for (let i = 0; i < (b.now.referral ?? 0); i++) s.listings.push(makeListing(s, s.contacts.length ? pick(s, s.contacts).company : undefined, true))
    if (b.now.rep) for (const company of new Set(s.listings.map((l) => l.company))) changeRep(s, company, b.now.rep)
    if (b.now.rival && c?.rival) c.rival.perf = clamp(c.rival.perf + b.now.rival)
  }
  if (b.mods.energyMax) s.energy = clamp(s.energy + b.mods.energyMax, 0, maxEnergy(s))
  if (b.mods.applyBatch && s.applyCredit) s.applyCredit += b.mods.applyBatch
  if (c && b.mods.salary) c.pay = Math.round((c.pay * (1 + b.mods.salary)) / 10) * 10
}
