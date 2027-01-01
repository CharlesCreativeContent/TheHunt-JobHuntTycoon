import { COMPANY, MILESTONES, SKILLS } from '../content'
import { AI_XP } from './ai'
import * as A2 from './act2'
import { ACT1_DAYS, addStudy, changeRep, clamp, mainSkill, milestone, mod, remember, toast } from './helpers'
import { offerBreaks } from './upgrades'
import { interviewEdge, PLAY_POINTS } from './hiring'
import { roll } from './rng'
import type { Application, ChallengeGoal, EndReason, RunState } from './types'

/** Missing the mark by this much or less is a near miss. */
export const NEAR_MISS = 5

export function progressChallenge(s: RunState, goal: ChallengeGoal) {
  const c = s.challenge
  if (!c || c.state !== 'active' || c.goal !== goal) return
  if (++c.progress < c.target) return
  s.cash += c.cash
  s.challengesDone++
  s.morale = clamp(s.morale + 6)
  toast(s, `${c.recruiter.split(',')[0]} pays up: $${c.cash}${c.tickets ? ` and ${c.tickets} Golden Tickets` : ''}.`, 'good')
  s.challenge = null
}

export function endRun(s: RunState, reason: EndReason) {
  const days = s.act === 1 ? s.day : ACT1_DAYS
  const weeks = s.career ? s.career.week : 0
  const base = Math.floor(days / 2.5) + weeks + s.challengesDone * 3 + s.milestones.reduce((t, m) => t + MILESTONES[m].xp, 0)
  s.end = { reason, xp: Math.round(base * 1.32 * (1 + mod(s, 'xp') + s.heat * 0.1 + (s.ai ? AI_XP : 0))) }
  s.phase = 'ended'
  s.event = null
  s.interview = null
  s.negotiation = null
}

export function reject(s: RunState, app: Application, note: string, soft = false) {
  app.status = 'rejected'
  app.note = note
  s.counts.rejected++
  s.morale = clamp(s.morale - Math.max(1, Math.round((7 + mod(s, 'rejectionMorale') - Math.floor(s.skills.grit / 2)) * (soft ? 0.4 : 1))))
  const lesson = mod(s, 'rejectionStudy')
  if (lesson) addStudy(s, mainSkill(s), lesson * 0.5)
}

export function toInterview(s: RunState, app: Application, inDays: number) {
  app.status = 'interview'
  app.day = s.day + inDays
  app.note = app.round === 1 ? 'First interview' : 'Final interview'
  milestone(s, app.round === 1 ? 'firstInterview' : 'secondRound')
}


/** An actor at home is worth one more try, when it was close. */
const TAKE_TWO = 12
function takeTwo(s: RunState, total: number, need: number) {
  if (total >= need || need - total > TAKE_TWO || !mod(s, 'secondTake') || s.done.takeTwo) return total
  s.done.takeTwo = 1
  remember(s, `You stopped, smiled, and said "Let me try that again." ${s.partner?.name ?? 'Somebody'} taught you that.`)
  return need
}
export function resolveInterview(s: RunState, play: number) {
  const iv = s.interview!
  s.interview = null
  s.phase = 'day'
  const played = Math.round(clamp(play, 0, 1) * PLAY_POINTS)

  if (iv.target.type !== 'job') {
    const hop = iv.target.type === 'hop'
    const edge = A2.promotionEdge(s, hop)
    const total = takeTwo(s, played + edge.total, edge.need)
    if (total >= edge.need) {
      changeRep(s, iv.company, 8)
      if (hop) changeRep(s, s.career!.company, -12)
      if (A2.promote(s, hop ? iv.company : undefined)) return endRun(s, 'executive')
      toast(s, `You are now ${A2.jobTitle(s)}${hop ? ` at ${COMPANY[iv.company].name}` : ''}.`, 'good')
      return offerBreaks(s, 'day')
    }
    s.career!.stress = clamp(s.career!.stress + 8)
    if (hop) s.career!.hopOffer = null
    else s.career!.perf = 75
    return toast(s, `Not this time: ${played + edge.total} of ${edge.need} needed. ${hop ? 'They went another way.' : 'Performance drops to 75.'}`, 'bad')
  }

  const id = iv.target.listing
  const app = s.apps.find((a) => a.listing.id === id)!
  const name = COMPANY[iv.company].name
  const edge = interviewEdge(s, app)
  let total = played + edge.total
  s.practice++
  const caughtChance = app.lies * 0.2 * (1 - clamp(mod(s, 'lieSafe'), 0, 1))
  const caught = roll(s, caughtChance)
  if (caught) {
    total -= 22
    changeRep(s, iv.company, -12)
  }
  else total = takeTwo(s, total, edge.need)
  if (total >= edge.need) {
    s.counts.interviewWin++
    changeRep(s, iv.company, 8)
    s.morale = clamp(s.morale + 8)
    if (app.round === 1) {
      app.round = 2
      app.prep = undefined
      app.lift = clamp(Math.round((total - edge.need) / 3), 0, 8)
      toInterview(s, app, 2)
      toast(s, `You passed, ${total} to ${edge.need}. Final interview at ${name} within two days${app.lift ? `, and your strong start is worth ${app.lift} points` : ''}.`, 'good')
    } else {
      app.status = 'offer'
      app.day = s.day + 3
      app.note = 'Offer on the table'
      milestone(s, 'firstOffer')
      toast(s, `${name} made you an offer: $${app.listing.pay} a day!`, 'good')
    }
    progressChallenge(s, 'interviewWin')
  } else {
    const near = !caught && edge.need - total <= NEAR_MISS
    if (near) {
      // A near miss still teaches something, and leaves the door open.
      const weak = [...app.listing.reqs].sort((a, b) => s.skills[a.skill] / a.level - s.skills[b.skill] / b.level)[0].skill
      addStudy(s, weak, 1)
      changeRep(s, iv.company, 5)
      reject(s, app, `So close: ${total} of ${edge.need}. They kept your name.`, true)
      return toast(s, `So close! ${total} of ${edge.need}. They told you what to work on: ${SKILLS[weak].name}.`, 'plain')
    }
    reject(s, app, caught ? 'They asked about a stretched claim on your resume.' : `Scored ${total}, needed ${edge.need}.`)
    toast(s, caught ? `They checked a stretched claim. ${total} of ${edge.need}. It was a long walk out.` : `${name} passed on you: ${total} of ${edge.need} needed.`, 'bad')
  }
}

