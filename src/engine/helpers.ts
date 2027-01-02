import { BOND, BREAK, DEVOTED, FAME, FRIEND, GEAR_BY_ID, HOBBY, HOBBY_LEVELS, HOSTS, INTERESTS, LESSONS, PARTNER, MILESTONES, ROUTINES, SHIFT } from '../content'
import { MASTER, type Needs, SKILL_PERKS } from '../content/mastery'
import { PATHS, pathSkills } from '../content/skills'
import { ITEM } from '../economy/catalog'
import { DRAFT } from './ai'
import { DEPOSITS } from './difficulty'
import type { Effect, Job, Meta, ModKey, Mods, Multis, RunState, SkillId } from './types'

export const SAVE_VERSION = 7
export const ACT1_DAYS = 60
export const DAY_SLOTS = 4
export const NIGHT_SLOTS = 4
export const WORK_SLOTS = 1 // day slots a job takes in Act 1
export const MAX_SKILL = 10
export const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n))

export function sumMods(list: Mods[]): Mods {
  const out: Mods = {}
  for (const m of list) for (const k in m) out[k as ModKey] = (out[k as ModKey] ?? 0) + m[k as ModKey]!
  return out
}
export const lessonMods = (meta: Meta): Mods =>
  sumMods(LESSONS.flatMap((l) => Array.from({ length: meta.lessons[l.id] ?? 0 }, () => l.mods)))

/** After this many days or weeks a routine is second nature, and does half as much again. */
export const MASTERY = 6
export const mastered = (s: RunState, id: string) => (s.routineDays[id] ?? 0) >= MASTERY
export const routinePower = (s: RunState, id: string) => (mastered(s, id) ? 1.5 : 1)
/** Counts something done by hand. */
export const tally = (s: RunState, k: string) => { s.done[k] = (s.done[k] ?? 0) + 1 }

export const hobbyLevel = (s: RunState, id: string) => HOBBY_LEVELS.filter((n) => (s.hobbies[id] ?? 0) >= n).length
/** Index into FAME. */
export const fameOf = (s: RunState) => FAME.findLastIndex((f) => s.online.followers >= f.at)
/** How far along a couple is: 1 to 3. */
export const stageOf = (bond: number) => BOND.filter((b) => bond >= b.at).length
/** Things from the store that work in this part of the game. */
const gear = (s: RunState) => s.gear.map((id) => GEAR_BY_ID[id]).filter((g) => g && (!g.act || g.act === s.act))
export const hostMods = (s: RunState): Mods => (s.host ? (HOSTS[INTERESTS[s.host.interest]?.kind] ?? HOSTS.living).mods : FRIEND[s.friend]?.mods ?? {})

/** Whether your skills open this, and whether this career could ever open it. */
export const opened = (s: RunState, x: { needs?: Needs }) => !x.needs || s.skills[x.needs[0]] >= x.needs[1]
export const inReach = (s: RunState, x: { needs?: Needs }) => !x.needs || pathSkills(s.path).includes(x.needs[0])
const masteries = (s: RunState) => pathSkills(s.path).filter((k) => s.skills[k] >= MASTER).map((k) => SKILL_PERKS[k].ten)
const fromSkills = (s: RunState, k: keyof Multis) => pathSkills(s.path).reduce((t, x) => t + (SKILL_PERKS[x].multi[k] ?? 0) * s.skills[x], 0) + masteries(s).reduce((t, m) => t + (m.multi?.[k] ?? 0), 0)

/** Mods from the store, hobbies, followers, and a partner. */
function lifeMod(s: RunState, k: ModKey) {
  let t = FAME[fameOf(s)].mods?.[k] ?? 0
  for (const g of gear(s)) t += g.mods?.[k] ?? 0
  for (const m of masteries(s)) t += m.mods?.[k] ?? 0
  for (const id in s.hobbies) {
    const level = hobbyLevel(s, id)
    if (level >= 3) t += HOBBY[id].three.mods[k] ?? 0
    if (level >= 5) t += HOBBY[id].five.mods[k] ?? 0
  }
  const stage = s.partner ? stageOf(s.partner.bond) : 0
  if (stage >= 2) t += PARTNER[s.partner!.kind].power.mods[k] ?? 0
  if (stage >= 3) t += DEVOTED.mods[k] ?? 0
  return t
}

/** A multiplier. What one source gives adds up, and the sources multiply each other. */
export const multi = Object.assign((s: RunState, k: keyof Multis) => multi.sources(s).reduce((t, x) => t * (1 + x.of(k)), 1), {
  sources: (s: RunState): { label: string; of: (k: keyof Multis) => number }[] => [
    { label: 'Skills', of: (k) => fromSkills(s, k) },
    { label: 'Store', of: (k) => gear(s).reduce((t, g) => t + (g.multi?.[k] ?? 0), 0) },
    { label: 'Hobbies', of: (k) => Object.keys(s.hobbies).reduce((t, id) => t + (HOBBY[id].multi[k] ?? 0) * hobbyLevel(s, id), 0) },
    { label: 'Followers', of: (k) => FAME[fameOf(s)].multi[k] ?? 0 },
    { label: s.partner?.name ?? 'Partner', of: (k) => (s.partner ? (PARTNER[s.partner.kind].multi[k] ?? 0) * stageOf(s.partner.bond) : 0) },
  ],
})

/** Total of one modifier across lessons, whoever's couch it is, upgrades, routines, the room, and the rest of your life. */
export const mod = (s: RunState, k: ModKey) =>
  (s.mods[k] ?? 0) + (hostMods(s)[k] ?? 0) + s.breaks.reduce((t, b) => t + (BREAK[b]?.mods[k] ?? 0), 0)
  + s.routines.active.reduce((t, id) => t + (ROUTINES[id]?.act === s.act ? (ROUTINES[id].mods?.[k] ?? 0) * routinePower(s, id) : 0), 0)
  + ((s.room && ITEM[s.room]?.mods?.[k]) || 0)
  + lifeMod(s, k)

/** The deposit on a place that costs `share` of a typical one. */
export const depositFor = (s: RunState, share = 1) => DEPOSITS[s.difficulty] * share * (1 - mod(s, 'depositOff')) * (1 + s.heat * 0.1)
export const maxEnergy = (s: RunState) => 100 + mod(s, 'energyMax')
export const routineSlots = (s: RunState) => 2 + mod(s, 'routineSlots')
export const hasRoutine = (s: RunState, id: RunState['routines']['active'][number]) => s.routines.active.includes(id)
export const applyBatch = (s: RunState) => 2 + mod(s, 'applyBatch') + (s.drafting ? DRAFT.batch : 0)
export const gigPay = (s: RunState) => 32 + mod(s, 'gigPay')
/** What chores pay: couch change, and a thank you. Only the first ones each evening. */
export const chorePay = (s: RunState) => (s.done.choreDay === s.day ? 0 : Math.round(18 * multi(s, 'pay')))
export const gigEnergy = (s: RunState) => 23 + mod(s, 'gigEnergy')
/** What one odd job pays and costs today. */
export function shiftTerms(s: RunState, id: string) {
  const t = SHIFT[id]
  const tip = t.tips && t.tips.weather === weatherOn(s) ? t.tips.cash : 0
  return { pay: Math.round(gigPay(s) * t.pay * multi(s, 'pay')) + tip, tip, energy: Math.max(4, gigEnergy(s) + t.energy) }
}
/** What a day at the job pays. */
/** What every job after the first costs: energy overnight on the couch, and stress each week of the climb. */
export const JUGGLE = { energy: 8, stress: 6 }
/** Every job you hold, the first one first. */
export const jobsOf = (s: RunState): Job[] => (s.job ? [s.job, ...s.sideJobs] : [])
export const workingJobs = (s: RunState) => jobsOf(s).filter((j) => s.day >= j.startDay)
/** A job fits while it leaves one day slot for everything else. */
export const maxJobs = (s: RunState) => Math.floor((DAY_SLOTS + mod(s, 'daySlots') - 1) / WORK_SLOTS)
export const roomForJob = (s: RunState) => s.act === 1 && jobsOf(s).length < maxJobs(s)
export const totalPay = (s: RunState) => jobsOf(s).reduce((t, j) => t + dayPay(s, j.listing), 0)
/** What side jobs bring in each week of the climb. */
export const sidePay = (s: RunState) => s.sideJobs.reduce((t, j) => t + dayPay(s, j.listing) * 5, 0)
export const dayPay = (s: RunState, listing = s.job?.listing) => Math.round((listing?.pay ?? 0) * multi(s, 'pay'))
/** What a night on a couch takes out of you. The better you feel, the more there is to lose. Composure holds on to some of it, and an empty tank or a job costs more. */
export const WEAR = { base: 7, from: 50, share: 0.3, tired: 4, job: 2 }
export const moraleWear = (s: RunState) => Math.max(3, Math.round(
  WEAR.base + Math.max(0, s.morale - WEAR.from) * WEAR.share + (s.energy < 25 ? WEAR.tired : 0) + workingJobs(s).length * WEAR.job - Math.floor(s.skills.grit / 3)))
/** What another day of you takes out of whoever owns the couch. It always takes something. */
export const PATIENCE = { day: 4, least: 1.5, long: 1 }
export const patienceWear = (s: RunState) => Math.max(PATIENCE.least, PATIENCE.day + mod(s, 'patienceDrain') + (s.day > 30 ? PATIENCE.long : 0))
/** What an evening off gives back: energy on the couch, stress on the climb. */
export const restGain = (s: RunState) => Math.round((s.act === 1 ? 24 : 17) * multi(s, 'rest'))
export const foodCost = (s: RunState) => Math.max(0, Math.round(12 + mod(s, 'food')))
export const mainSkill = (s: RunState): SkillId => PATHS[s.path].skills[0]

/** Adds a line to the message history. */
export function remember(s: RunState, text: string) {
  s.log = [...s.log, { at: s.career ? s.career.week : s.day, text }].slice(-24)
}
export function toast(s: RunState, text: string, tone: 'good' | 'bad' | 'plain' = 'plain') {
  s.toast = { n: (s.toast?.n ?? 0) + 1, text, tone }
  remember(s, text)
}
export function milestone(s: RunState, id: keyof typeof MILESTONES & string) {
  if (s.milestones.includes(id)) return
  s.milestones.push(id)
  s.when[id] = s.day
}

/** Study points needed to go from `level` to the next one. */
export const studyNeed = (level: number) => 1 + Math.floor(level * 0.8)
/** Adds study points and returns the number of levels gained. */
export function addStudy(s: RunState, skill: SkillId, points: number): number {
  let gained = 0
  let have = (s.study[skill] ?? 0) + points
  while (s.skills[skill] < MAX_SKILL && have >= studyNeed(s.skills[skill]) - 1e-6) {
    have -= studyNeed(s.skills[skill])
    s.skills[skill]++
    gained++
  }
  s.study[skill] = s.skills[skill] >= MAX_SKILL ? 0 : Math.max(0, have)
  return gained
}

/** Today's weather. Some odd jobs tip better in it. */
export const weatherOn = (s: RunState) => (['clear', 'cloud', 'clear', 'rain', 'clear', 'clear', 'cloud', 'rain', 'clear', 'cloud', 'clear'] as const)[(s.career ? s.career.week * 3 : s.day) % 11]

/** News for the morning report. Routine news alone doesn't stop the day from starting. */
export function news(s: RunState, text: string, routine = false) {
  s.report.push(text)
  if (routine) s.quiet++
  else remember(s, text)
}

export function applyEffect(s: RunState, e: Effect) {
  if (e.cash) s.cash = Math.max(0, s.cash + e.cash)
  if (e.energy) s.energy = clamp(s.energy + e.energy, 0, maxEnergy(s))
  if (e.morale) s.morale = clamp(s.morale + e.morale)
  if (e.patience) s.patience = clamp(s.patience + e.patience)
  if (e.study) addStudy(s, e.study[0] === 'main' ? mainSkill(s) : e.study[0], e.study[1])
  const c = s.career
  if (c) {
    if (e.stress) c.stress = clamp(c.stress + e.stress)
    if (e.standing) c.standing = clamp(c.standing + e.standing)
    if (e.perf) c.perf = clamp(c.perf + e.perf)
    if (e.teamMorale) c.teamMorale = clamp(c.teamMorale + e.teamMorale)
  }
}
export const changeRep = (s: RunState, company: string, by: number) => {
  s.rep[company] = clamp((s.rep[company] ?? 0) + by, -50, 50)
}
