import { BOND, COMPANIES, COMPANY, DATES, DEVOTED, FAME, FRIEND, GEAR_BY_ID, HOBBY, HOBBY_LEVELS, HOBBY_ROOM, HOSTS, INTERESTS, NAMES, NETWORK, PARTNER, PARTNERS, POSTS } from '../content'
import { ACT1_DAYS, clamp, fameOf, hobbyLevel, inReach, maxEnergy, milestone, mod, multi, news, opened, roomForJob, stageOf, tally, toast } from './helpers'
import { makeListing } from './hiring'
import { postOdds } from './social'
import { int, pick, roll, sample } from './rng'
import { finish, spend } from './act1'
import type { Action, Contact, Multis, RunState } from './types'

/** A count that keeps going up from the couch to the climb. */
export const turnNo = (s: RunState) => (s.career ? ACT1_DAYS + s.career.week : s.day)

/** The couch comes in two months. At the end of the first one, somebody has to say yes to the second. */
export const STAGE_DAY = 30
export const STAY_PATIENCE = 85
export const FRIEND_TALKS = 3
export const isFriend = (c: Contact) => c.talks >= FRIEND_TALKS
export const hostKind = (c: Pick<Contact, 'interest'>) => HOSTS[INTERESTS[c.interest]?.kind] ?? HOSTS.living
export const hostName = (s: RunState) => s.host?.name ?? FRIEND[s.friend].name
/** Who would have you for the second month. */
export const couches = (s: RunState) => ({ stay: s.patience >= STAY_PATIENCE, friends: s.contacts.filter(isFriend) })

/** One line of what goes into a multiplier, for showing. Parts of one source add up, and sources multiply each other. */
export function multiParts(s: RunState, k: keyof Multis): { label: string; value: number }[] {
  return multi.sources(s).map((x) => ({ label: x.label, value: x.of(k) })).filter((x) => x.value)
}
export const COSTS = { hobby: 4, post: 4, look: 4, ask: 5, askCash: 20 }

export const dateCost = (s: RunState, i: number) => DATES[i].cost[s.act - 1]
/** Turns without a date before they start to drift away. */
export const missing = (s: RunState) => (s.act === 1 ? 6 : 3)

/** What the rest of your life does overnight, or over a weekend. */
export function lifeTurn(s: RunState) {
  const c = s.career
  const now = turnNo(s)
  const p = s.partner
  if (p && now - p.last >= missing(s)) {
    p.bond--
    if (p.bond <= 0) {
      s.partner = null
      if (c) c.stress = clamp(c.stress + 10)
      else s.morale = clamp(s.morale - 12)
      news(s, `${p.name} left a kind note and a spare key. You were never around.`)
    } else if (now - p.last === missing(s)) news(s, `${p.name} says they miss you. Your bond fades until you spend an evening together.`)
  }
  const sponsor = Math.round(mod(s, 'sponsor') * (c ? 5 : 1))
  if (sponsor) {
    s.cash += sponsor
    news(s, `Your sponsor paid $${sponsor}. You said "obsessed" about a mop.`, true)
  }
  const inbound = mod(s, 'inbound')
  if (inbound && now % (inbound > 1 ? 3 : 5) === 0) {
    if (c) {
      const open = COMPANIES.filter((x) => x.id !== c.company)
      if (!c.hopOffer && c.level < 4) {
        c.hopOffer = pick(s, open).id
        news(s, `${COMPANY[c.hopOffer].name} wrote to you first. They want to talk about a bigger job.`)
      }
    } else if (!s.job || roomForJob(s)) {
      const l = makeListing(s, undefined, true)
      s.listings.push(l)
      news(s, `${COMPANY[l.company].name} wrote to you first. There is a listing with a referral on your board.`, true)
    }
  }
}

/** After day 30: stay where you are, or move to a friend's couch. Returns false when that couch is not on offer. */
export function moveCouch(s: RunState, contact: number | null): boolean {
  const open = couches(s)
  if (contact === null) {
    if (!open.stay) return false
    s.patience = clamp(s.patience + 10)
    toast(s, `${hostName(s)} moved your boxes out of the hall. You live here for another month.`, 'good')
  } else {
    const who = open.friends.find((c) => c.id === contact)
    if (!who) return false
    s.host = { name: who.name, look: who.look, interest: who.interest }
    s.patience = 75
    s.energy = Math.min(s.energy, maxEnergy(s))
    toast(s, `You carried everything to ${who.name}'s place in two trips. The couch is different. You are not.`, 'good')
  }
  milestone(s, 'secondMonth')
  s.phase = s.breakChoices.length ? 'break' : 'morning'
  return true
}
export const hostPerk = (s: RunState) => (s.host ? { name: s.host.name, text: hostKind(s.host).perk } : { name: FRIEND[s.friend].name, text: `${FRIEND[s.friend].perk}. ${FRIEND[s.friend].quirk}` })

/** Hobbies, posting, dating, and shopping. Returns null when the action isn't one of them. */
export function reduceLife(prev: RunState, s: RunState, a: Action): RunState | null {
  const night = s.phase === 'night'
  const c = s.career
  const calm = (morale: number) => {
    if (c) c.stress = clamp(c.stress - morale)
    else s.morale = clamp(s.morale + morale)
  }
  switch (a.type) {
    case 'moveCouch':
      return s.phase === 'stage' && moveCouch(s, a.contact) ? s : prev
    case 'buyGear': {
      const g = GEAR_BY_ID[a.id]
      if (!g || !(night || s.phase === 'day') || s.gear.includes(g.id) || (g.act && g.act !== s.act) || !opened(s, g)) return prev
      if (s.cash < g.cost) return toast(s, `That costs $${g.cost}. You have $${s.cash}.`, 'bad'), s
      s.cash -= g.cost
      s.gear.push(g.id)
      // A longer day starts right away, when that day is now.
      if (s.phase === 'day') s.slots += g.mods?.daySlots ?? 0
      if (night) s.slots += g.mods?.nightSlots ?? 0
      milestone(s, 'firstGear')
      toast(s, `Yours: ${g.name[0].toLowerCase() + g.name.slice(1)}.`, 'good')
      return s
    }
    case 'hobby': {
      const h = HOBBY[a.id]
      const had = s.hobbies[a.id] ?? 0
      if (!h || !night || !opened(s, h) || (!had && Object.keys(s.hobbies).length >= HOBBY_ROOM) || !spend(s, COSTS.hobby)) return finish(prev, s)
      s.hobbies[a.id] = had + 1
      calm(4)
      tally(s, 'hobby')
      const level = hobbyLevel(s, a.id)
      const up = HOBBY_LEVELS.includes(had + 1)
      const special = up && level === 3 ? h.three : up && level === 5 ? h.five : null
      toast(s, special ? `${h.name} is level ${level}. ${special.text}.` : up ? `${h.name} is level ${level}. ${h.per}.` : pick(s, h.done), up ? 'good' : 'plain')
      return s
    }
    case 'post': {
      const p = POSTS[a.style]
      if (!p || !night || !opened(s, p) || s.online.posted === turnNo(s) || !spend(s, COSTS.post)) return finish(prev, s)
      s.online.posted = turnNo(s)
      const before = fameOf(s)
      const won = roll(s, postOdds(s, a.style).total)
      const [base, share] = won ? p.win : p.lose
      const gain = Math.round((base + s.online.followers * share) * (won ? (1 + s.skills.talk * 0.02) * (c ? 2 : 1) : 1))
      s.online.followers = Math.max(0, s.online.followers + gain)
      if (gain < 0) calm(-4)
      tally(s, 'post')
      const now = fameOf(s)
      toast(s, now > before ? `+${gain} followers. New on ${NETWORK}: ${FAME[now].name}.` : `${gain < 0 ? `${-gain} people left.` : `+${gain} followers.`} ${pick(s, won ? p.good : p.bad)}`, gain < 0 ? 'bad' : 'good')
      return s
    }
    case 'findDates': {
      if (!night || s.partner || !spend(s, COSTS.look)) return finish(prev, s)
      const known = new Set(s.contacts.map((x) => x.name))
      const names = sample(s, NAMES.filter((n) => !known.has(n) && n !== hostName(s)), 3)
      // Someone drawn to what you are good at always turns up, once there is anyone like that.
      const fans = PARTNERS.filter((k) => k.needs && inReach(s, k) && opened(s, k))
      const fan = sample(s, fans, 1)
      s.matches = [...fan, ...sample(s, PARTNERS.filter((k) => !k.needs), 3 - fan.length)].map((k, i) => ({ name: names[i], look: int(s, 0, 999), kind: k.id }))
      toast(s, 'Three people liked "currently between couches".', 'good')
      return s
    }
    case 'askOut': {
      const m = s.matches[a.match]
      if (!night || s.partner || !m || !spend(s, COSTS.ask, COSTS.askCash)) return finish(prev, s)
      s.partner = { ...m, bond: 1, last: turnNo(s) }
      s.matches = []
      calm(10)
      milestone(s, 'firstDate')
      toast(s, `${m.name} ${PARTNER[m.kind].hello}.`, 'good')
      return s
    }
    case 'date': {
      const p = s.partner
      const d = DATES[a.idea]
      if (!night || !p || !d || p.last === turnNo(s) || !spend(s, d.energy, dateCost(s, a.idea))) return finish(prev, s)
      const before = stageOf(p.bond)
      p.bond += d.bond
      p.last = turnNo(s)
      calm(d.morale)
      const now = stageOf(p.bond)
      const power = now === 2 ? PARTNER[p.kind].power : DEVOTED
      // An extra slot counts from tonight.
      if (now > before && now === 3) s.slots += DEVOTED.mods.nightSlots ?? 0
      toast(s, now > before ? `${p.name} and you: ${BOND[now - 1].name.toLowerCase()}. ${power.text}.` : pick(s, d.done), 'good')
      return s
    }
    case 'breakUp':
      if (!s.partner || !(night || s.phase === 'day')) return prev
      toast(s, `You and ${s.partner.name} said goodbye like adults. Then you ate a whole cake.`, 'plain')
      s.partner = null
      calm(-10)
      return s
  }
  return null
}
