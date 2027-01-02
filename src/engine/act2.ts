import { AI_BAR } from './ai'
import { COMPANIES, COMPANY, PATHS, PROJECTS } from '../content'
import { lifeTurn, turnNo } from './life'
import { clamp, jobsOf, JUGGLE, milestone, mod, multi, news, sidePay, toast } from './helpers'
import { makeInterview } from './hiring'
import { guarded, weeklyRoutines } from './routines'
import { offerBreaks } from './upgrades'
import { countGoal, layoffs, makeMembers, makeRival, quarter, rivalWeek } from './rivals'
import { int, roll, sample, shuffle } from './rng'
import type { Part } from './hiring'
import type { Apartment, Career, EndReason, ProjectCard, RunState } from './types'

export const WEEK_SLOTS = 4
export const EVENING_SLOTS = 4
export const weekSlots = (s: RunState) => Math.max(1, WEEK_SLOTS + mod(s, 'daySlots') + guarded(s) - s.sideJobs.length)
export const eveningSlots = (s: RunState) => EVENING_SLOTS + mod(s, 'eveningSlots') + mod(s, 'nightSlots')
/** Weeks a company waits for your next promotion before standing starts to fall faster: up or out. */
export const PATIENT_WEEKS = 12
/** What each promotion asks for, indexed by your current level. */
export const PROMOTION = [
  { skill: 4, talk: 2, standing: 50, mark: 54 },
  { skill: 6, talk: 3, standing: 55, mark: 58 },
  { skill: 8, talk: 5, standing: 60, mark: 62 },
  { skill: 9, talk: 7, standing: 65, mark: 66 },
]
export const HOMES: { name: string; rent: number; calm: number; cost: number }[] = [
  { name: 'Your own studio', rent: 0, calm: 0, cost: 0 },
  { name: 'A real one-bedroom', rent: 90, calm: 3, cost: 1200 },
  { name: 'A loft with a view', rent: 260, calm: 6, cost: 4500 },
]

export const topSkill = (s: RunState) => Math.max(...PATHS[s.path].skills.map((k) => s.skills[k]))
export const jobTitle = (s: RunState, level = s.career!.level) => PATHS[s.path].ladder[level]
const weeklyPay = (s: RunState, c: Career, level = c.level) =>
  Math.round(((s.job?.listing.pay ?? 80) * 5 * [1, 1.5, 2.2, 3.3, 5][level] * (1 + mod(s, 'salary'))) / 10) * 10

/** What lands in your account each week. */
export const payNow = (s: RunState) => Math.round((s.career!.pay * multi(s, 'pay')) / 10) * 10

export function makeProjects(s: RunState): ProjectCard[] {
  const c = s.career!
  const skills = shuffle(s, PATHS[s.path].skills)
  return sample(s, PROJECTS[s.path], 3).map((name, i) => {
    const big = i // one small, one medium, one large
    return { name, skill: skills[i], size: 185 + c.level * 100 + big * 84, done: 0, due: 2 + big, perf: 27 + big * 12 }
  })
}

export function enterAct2(s: RunState, apt: Apartment) {
  const company = s.job!.listing.company
  for (const j of jobsOf(s)) { s.cash += j.owed; j.owed = 0 }
  s.act = 2
  s.career = {
    company, level: 0, week: 1, weekInLevel: 1, pay: 0, rent: apt.rent, calm: apt.calm, home: 1,
    perf: clamp(mod(s, 'startPerf')), standing: clamp(50 + mod(s, 'startStanding') + (s.rep[company] ?? 0) / 3), stress: clamp(45 - s.morale / 4),
    members: [], rival: null, lostTo: 0, goal: null, goalChoices: [], goalsMet: 0, reviewDue: false, cuts: int(s, 9, 12), teamMorale: 70, delegating: false, project: null, options: [], hopOffer: null,
  }
  s.career.pay = weeklyPay(s, s.career)
  s.career.options = makeProjects(s)
  s.career.rival = makeRival(s, 0)
  s.listings = []
  s.apps = []
  s.applyCredit = 0
  s.routines.active = []
  s.matches = []
  if (s.partner) s.partner.last = turnNo(s)
  s.challenge = null
  s.interview = null
  s.networking = null
  s.report = ['Your first Monday. Your name is spelled almost right on the door.']
  offerBreaks(s, 'morning')
}

export const workOutput = (s: RunState, skill = s.career?.project?.skill) =>
  skill ? Math.round((9 + s.skills[skill] * 4.2) * (1 + mod(s, 'workOutput')) * multi(s, 'work') * (s.career!.stress > 75 ? 0.75 : 1)) + (s.career?.rival?.ally ? 12 : 0) : 0
export const workStress = (s: RunState) => Math.max(4, Math.round(15 + s.career!.level * 2 + mod(s, 'stressWork') - Math.floor(s.skills.grit / 2)))
/** Weekly project progress from your team when you delegate. People do twice as much in their own field. */
export const teamOutput = (s: RunState, skill = s.career!.project?.skill) =>
  Math.round(s.career!.members.reduce((t, m) => t + (m.skill === skill ? 30 : 15), 0) * teamPace(s))
/** How fast a team works. Morale of 70 is normal speed. */
export const teamPace = (s: RunState) => (s.career!.teamMorale / 100 + 0.3) * (1 + mod(s, 'teamWork'))
/** What a week does to team morale. */
export const teamDrift = (s: RunState) => (s.career!.delegating && s.career!.project ? -9 : 3) + mod(s, 'teamCare')
/** Above or below these, a team changes your week. */
export const TEAM = { high: 75, low: 35, relief: 4, lift: 2, drag: 5, quit: 0.3 }

export function advanceProject(s: RunState, by: number) {
  const c = s.career!
  if (!c.project) return false
  c.project.done += by
  if (c.project.done < c.project.size) return false
  const p = c.project
  countGoal(c, 'projects')
  c.perf = clamp(c.perf + p.perf)
  c.standing = clamp(c.standing + 5)
  c.project = null
  c.options = makeProjects(s)
  toast(s, `Finished "${p.name}". Performance +${p.perf}.`, 'good')
  return true
}

export function promotionBlockers(s: RunState): string[] {
  const c = s.career!
  const p = PROMOTION[c.level]
  if (!p) return []
  const out: string[] = []
  if (c.perf < 100) out.push(`Performance ${Math.round(c.perf)}/100`)
  if (topSkill(s) < p.skill) out.push(`A career skill at ${p.skill}`)
  if (s.skills.talk < p.talk) out.push(`People skill at ${p.talk}`)
  if (c.standing < p.standing) out.push(`Standing at ${p.standing}`)
  return out
}
export function promotionEdge(s: RunState, hop = false) {
  const c = s.career!
  const p = PROMOTION[c.level]
  const parts: Part[] = [
    { label: 'Top career skill', value: Math.min(16, Math.round((topSkill(s) / p.skill) * 14)), tip: 'Study your strongest skill. Worth up to 16.' },
    { label: 'People skill', value: Math.min(8, s.skills.talk), tip: 'One point a level, up to 8.' },
    hop
      ? { label: 'Reputation there', value: clamp(Math.round((s.rep[c.hopOffer ?? ''] ?? 0) / 4), -12, 12) }
      : { label: 'Standing', value: Math.round(c.standing / 9), tip: 'Coffee with the right people. Worth up to 11.' },
    { label: 'Stress', value: -Math.round(c.stress / 14), tip: 'Rest before you ask.' },
    { label: 'Perks', value: Math.round(mod(s, 'interview') + mod(s, 'promo')) },
  ].filter((x) => x.value !== 0)
  return { parts, total: parts.reduce((t, x) => t + x.value, 0), need: p.mark + (hop ? 4 : 0) + s.heat * 3 + (s.ai ? AI_BAR.later : 0) }
}

export function beginPromotion(s: RunState, hop: boolean) {
  const c = s.career!
  const kind = (['star', 'group', 'room', 'group'] as const)[c.level]
  const title = jobTitle(s, c.level + 1)
  s.interview = hop
    ? makeInterview(s, { type: 'hop', company: c.hopOffer! }, c.hopOffer!, title, c.level >= 1 ? 'group' : 'room')
    : makeInterview(s, { type: 'promotion' }, c.company, title, kind)
  s.phase = 'interview'
}

/** Moves up one level. Returns true when that was the last one. */
export function promote(s: RunState, newCompany?: string): boolean {
  const c = s.career!
  c.level++
  c.weekInLevel = 1
  c.perf = 0
  c.hopOffer = null
  c.project = null
  if (newCompany) {
    c.company = newCompany
    c.standing = 50
    c.members = []
  }
  c.pay = weeklyPay(s, c)
  c.stress = clamp(c.stress - 12)
  if (c.level >= 2) c.members = makeMembers(s, [0, 0, 3, 5, 6][c.level], c.members)
  c.rival = c.level < 4 ? makeRival(s, c.level) : null
  c.teamMorale = 70
  c.options = makeProjects(s)
  milestone(s, `level${c.level}`)
  return c.level >= 4
}

/** A happy team carries you, and an unhappy one leaves. */
function teamWeek(s: RunState, c: Career) {
  if (!c.members.length) return
  if (c.teamMorale >= TEAM.high) {
    c.stress = clamp(c.stress - TEAM.relief)
    c.standing = clamp(c.standing + TEAM.lift)
    news(s, `Your team is in great spirits. Stress -${TEAM.relief}, standing +${TEAM.lift}.`, true)
  } else if (c.teamMorale <= TEAM.low) {
    c.standing = clamp(c.standing - TEAM.drag)
    if (c.members.length > 1 && roll(s, TEAM.quit)) {
      const [gone] = c.members.splice(int(s, 0, c.members.length - 1), 1)
      news(s, `${gone.name} quit. The exit interview was mostly about you. Support your team before someone else goes.`)
    } else news(s, `Team morale is ${Math.round(c.teamMorale)}%, and people have started to talk. Standing -${TEAM.drag}.`)
  }
}

/** Runs the weekend: pay, rent, stress, project deadline, team. Returns a reason if the run is over. */
export function nextWeek(s: RunState): EndReason | null {
  const c = s.career!
  s.report = []
  s.quiet = 0
  const side = sidePay(s)
  const pay = payNow(s) + side
  c.stress = clamp(c.stress + s.sideJobs.length * JUGGLE.stress)
  const net = pay - c.rent - 150
  s.cash = Math.max(0, s.cash + net)
  news(s, `Payday: $${pay}${side ? `, with $${side} from the side` : ''}. After rent and food you kept $${net}.`, true)
  c.stress = clamp(c.stress - 2 - c.calm - mod(s, 'weekRest'))
  const overdue = Math.max(0, c.weekInLevel - PATIENT_WEEKS)
  const fade = Math.max(0, 5 + c.level * 1.2 + s.heat * 0.5 + mod(s, 'standingDecay')) + overdue * 1.5
  c.standing = clamp(c.standing - fade)

  if (c.delegating && c.members.length && c.project) {
    const out = teamOutput(s)
    const name = c.project.name
    const drift = teamDrift(s)
    const finished = advanceProject(s, out)
    c.teamMorale = clamp(c.teamMorale + drift)
    news(s, finished ? `Your team finished "${name}" without you. Proud, and slightly worried.` : `Your team moved the project ahead by ${out}.`, !finished)
    if (c.teamMorale <= 15) {
      c.delegating = false
      c.standing = clamp(c.standing - 12)
      news(s, 'Your team is exhausted and told HR so. Standing -12. Delegating is paused.')
    }
  } else if (c.members.length) c.teamMorale = clamp(c.teamMorale + teamDrift(s))
  teamWeek(s, c)
  weeklyRoutines(s)
  lifeTurn(s)

  if (c.project) {
    c.project.due--
    if (c.project.due <= 0) {
      c.standing = clamp(c.standing - 14)
      c.stress = clamp(c.stress + 6)
      news(s, `"${c.project.name}" missed its deadline. Standing -14.`)
      c.project = null
      c.options = makeProjects(s)
    }
  }
  rivalWeek(s, c)
  c.week++
  c.weekInLevel++
  quarter(s, c)
  const cut = layoffs(s, c)
  if (c.weekInLevel === PATIENT_WEEKS) news(s, 'HR asks about your "growth trajectory". Standing will fade faster until you are promoted.')
  if (c.stress >= 100) return 'burnout'
  if (cut || c.standing <= 0) {
    if (!mod(s, 'parachute') || s.done.parachute) return 'laidoff'
    s.done.parachute = 1
    c.standing = Math.max(c.standing, 40)
    news(s, 'Your name was on the list. Somebody you once helped took it off. That will not work twice.')
  }
  if (c.stress > 75) news(s, 'You are close to burning out. Work is slower until you recover.')
  if (c.standing < 20) news(s, 'Someone has booked a meeting with you called "Chat". Standing is very low.')

  return null
}

export function recruiterCall(s: RunState) {
  const c = s.career!
  const warm = s.contacts.filter((x) => x.warmth >= 2).length
  if (roll(s, clamp(0.3 + s.skills.talk * 0.04 + warm * 0.05, 0, 0.85))) {
    const options = COMPANIES.filter((x) => x.id !== c.company && (s.rep[x.id] ?? 0) > -15)
    if (options.length) {
      c.hopOffer = options[int(s, 0, options.length - 1)].id
      toast(s, `${COMPANY[c.hopOffer].name} wants to meet you about a bigger job.`, 'good')
      return
    }
  }
  c.standing = clamp(c.standing - 2)
  toast(s, 'A long call about "the market". No offer, and your boss saw you pacing.', 'plain')
}
export const companyName = (id: string) => COMPANY[id].name
