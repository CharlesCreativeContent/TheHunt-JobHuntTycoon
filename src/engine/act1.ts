import { APARTMENTS, CHALLENGES, COMPANIES, COMPANY, INTERESTS, NAMES, NETWORKING_TITLES, RECRUITERS, ROUTINES, SHIFT, SKILLS } from '../content'
import { sendable } from './ai'
import { enterAct2, offerBreaks, WEEK_SLOTS } from './act2'
import { pickEvent } from './events'
import {
  ACT1_DAYS, addStudy, applyBatch, changeRep, clamp, foodCost, hasRoutine, mainSkill, maxEnergy, milestone, mod, news, routineSlots, shiftTerms, toast,
} from './helpers'
import { interviewOpen, makeGame, makeInterview, makeListing, pickKind, replyChance, resumeMatch, sendApplication } from './hiring'
import { negotiate, openNegotiation } from './negotiate'
import { endRun, progressChallenge, reject, resolveInterview, toInterview } from './outcome'
import { int, pick, roll, sample, shuffle } from './rng'
import { addContact, daySlots, makeShifts, routineUnlocked } from './run'
import type { Action, Interest, RunState } from './types'

/** A typical deposit. The biggest dial for how hard the couch is. */
export const DEPOSIT = 4250
const BREAK_DAYS = [1, 8, 16, 23]
/** Full days in a row that earn a bonus. */
export const STREAK = 3

/** Opens the day, or the morning report first when there is news worth stopping for. */
export function beginDay(s: RunState, force = false) {
  if (!force && s.report.length > s.quiet) { s.phase = 'morning'; return }
  if (!force && s.report.length) toast(s, s.report.join(' '))
  s.slots = s.act === 1 ? daySlots(s) : WEEK_SLOTS
  s.report = []
  s.quiet = 0
  s.phase = s.career?.reviewDue ? 'review' : s.event ? 'event' : 'day'
}

export function nextDay(s: RunState) {
  s.report = []
  s.quiet = 0
  if (s.job && s.day >= s.job.startDay) {
    s.job.owed += s.job.listing.pay
    if ((s.day - s.job.startDay + 1) % 4 === 0) {
      s.cash += s.job.owed
      news(s, `Payday! $${s.job.owed} from ${COMPANY[s.job.listing.company].name}.`, true)
      s.job.owed = 0
    }
  }
  const food = foodCost(s)
  const hungry = s.cash < food
  s.cash = Math.max(0, s.cash - food)
  s.energy = clamp(s.energy + 42 + mod(s, 'sleep') - (hungry ? 15 : 0) - (s.morale < 25 ? 8 : 0), 0, maxEnergy(s))
  if (hungry) {
    s.morale = clamp(s.morale - 6)
    news(s, 'You were short on food money and slept badly. A gig would help.')
  }
  s.patience = clamp(s.patience - Math.max(0.5, 2 + mod(s, 'patienceDrain')))
  if (s.patience <= 0) return endRun(s, 'patience')
  if (s.day >= ACT1_DAYS) return endRun(s, 'time')
  s.day++

  // Replies, missed interviews, and expiring offers.
  for (const app of s.apps) {
    const name = COMPANY[app.listing.company].name
    if (app.status === 'sent' && app.day <= s.day) {
      if (app.willReply) {
        toInterview(s, app, 1)
        news(s, `${name} wants to interview you. You have until tomorrow evening.`)
      } else if (app.listing.ghost) {
        app.status = 'ghosted'
        app.note = 'The job was never real.'
      } else if (roll(s, 0.5)) {
        reject(s, app, 'We went with someone who already works here.')
        news(s, `${name} said no, in four paragraphs.`, true)
      } else {
        app.status = 'ghosted'
        app.note = 'No reply. The portal says "In review" forever.'
      }
    } else if (app.status === 'interview' && app.day < s.day) {
      app.status = 'ghosted'
      app.note = 'You missed the interview.'
      changeRep(s, app.listing.company, -20)
      news(s, `You missed the ${name} interview. They will remember.`)
    } else if (app.status === 'offer' && app.day < s.day) {
      app.status = 'declined'
      app.note = 'The offer expired.'
      changeRep(s, app.listing.company, -6)
      news(s, `The offer from ${name} expired.`)
    }
  }
  s.listings = s.listings.filter((l) => l.expires >= s.day)

  // Routines.
  if (hasRoutine(s, 'alerts')) for (let i = 0; i < 2; i++) s.listings.push(makeListing(s))
  if (hasRoutine(s, 'sidegig') && s.energy >= 9) {
    s.cash += 30
    s.energy -= 9
    news(s, 'Your standing gig paid $30.', true)
  }
  if (hasRoutine(s, 'autoapply')) {
    const sent = s.listings.slice(0, 2)
    for (const l of sent) sendApplication(s, l, true)
    if (sent.length) news(s, `Your script sent ${sent.length} application${sent.length > 1 ? 's' : ''} overnight.`, true)
  }
  const warm = s.contacts.filter((c) => c.warmth >= 2)
  if (hasRoutine(s, 'referrals') && warm.length && s.day % 4 === 0) {
    const c = pick(s, warm)
    const l = makeListing(s, c.company, true)
    const app = sendApplication(s, l)
    app.willReply = true
    toInterview(s, app, 1)
    news(s, `${c.name} walked your resume to ${COMPANY[c.company].name}. Interview by tomorrow evening.`)
  }
  s.listings = s.listings.slice(-12)

  // Recruiter challenges.
  if (s.challenge && s.day > s.challenge.due) {
    if (s.challenge.state === 'active') {
      s.morale = clamp(s.morale - 4)
      news(s, `${s.challenge.recruiter.split(',')[0]} is "circling back" to someone else. Challenge failed.`)
    }
    s.challenge = null
  }
  if (!s.challenge && s.day >= 3 && s.day <= 25 && roll(s, 0.3)) {
    const t = pick(s, CHALLENGES)
    s.challenge = {
      recruiter: pick(s, RECRUITERS), goal: t.goal, target: t.target, progress: 0, due: s.day + t.days,
      text: t.text.replace('{n}', String(t.target)).replace('{d}', String(t.days)),
      cash: t.cash, tickets: 1, state: 'offered',
    }
  }
  if (s.day > s.networkingDay) s.networkingDay = s.day + int(s, 1, 3)
  if (s.cash >= 500) milestone(s, 'saved500')
  if (s.cash >= 1000) milestone(s, 'saved1000')
  if (!s.report.length && roll(s, 0.4)) news(s, pick(s, ['A quiet morning. The couch has started to remember your shape.', 'No news. The inbox is mostly shoes.', 'Coffee, toast, and a plan.']), true)

  if (roll(s, 0.34)) {
    pickEvent(s, 1)
  }
  s.applyCredit = 0
  // A day with every slot used builds a streak. Every third one in a row pays.
  s.streak = s.fullDay ? s.streak + 1 : 0
  s.fullDay = false
  if (s.streak && s.streak % STREAK === 0) {
    s.morale = clamp(s.morale + 8)
    s.energy = clamp(s.energy + 10, 0, maxEnergy(s))
    news(s, `${s.streak} full days in a row. You have momentum: morale +8, energy +10.`, true)
  }
  if (s.day === ACT1_DAYS - 5) news(s, 'Five days left after today. If the deposit is out of reach, learn what you can for the next couch.')
  if (s.day === ACT1_DAYS) news(s, 'This is the last day on the couch.')
  s.shifts = makeShifts(s)
  if (BREAK_DAYS.includes(s.day)) offerBreaks(s, 'morning')
  else beginDay(s)
}

export function spend(s: RunState, energy: number, cash = 0): boolean {
  if (s.slots <= 0) return toast(s, 'No time left for that today.', 'bad'), false
  if (s.act === 1 && s.energy < energy) return toast(s, 'You are too tired. Rest tonight.', 'bad'), false
  if (s.cash < cash) return toast(s, `That costs $${cash}.`, 'bad'), false
  s.slots--
  if (s.act === 1) s.energy -= energy
  s.cash -= cash
  return true
}

export const COST = { browse: 5, apply: 8, network: 12, view: 8, interview: 10, study: 9, resume: 4, message: 3, chores: 9, routine: 6, networkCash: 8, rest: 24, prep: 5, deep: 5 }
export const studyPoints = (s: RunState) => (1 + mod(s, 'study')) * (s.morale >= 70 ? 1.15 : s.morale < 30 ? 0.8 : 1) * (s.act === 2 ? 1.7 : 1)

/** A refused action only matters if it left a message for the player. */
export const finish = (prev: RunState, s: RunState) => (s.toast?.n !== prev.toast?.n ? s : prev)

/** Act 1 actions. Returns null when the action isn't one of them. */
export function reduceAct1(prev: RunState, s: RunState, a: Action): RunState | null {
  const day = s.phase === 'day'
  const night = s.phase === 'night'
  const act1 = s.act === 1
  switch (a.type) {
    case 'browse': {
      if (!day || !act1 || !spend(s, COST.browse)) return finish(prev, s)
      const n = 3 + mod(s, 'boardSize')
      for (let i = 0; i < n; i++) s.listings.push(makeListing(s))
      s.listings = s.listings.slice(-12)
      s.counts.browse++
      toast(s, `Found ${n} new listings.`, 'good')
      return s
    }
    case 'apply': {
      const l = s.listings.find((x) => x.id === a.listing)
      if (!day || !act1 || !l) return prev
      if (s.applyCredit <= 0) {
        if (!spend(s, COST.apply)) return s
        s.applyCredit = applyBatch(s)
      }
      s.applyCredit--
      sendApplication(s, l)
      toast(s, s.applyCredit ? `Sent to ${COMPANY[l.company].name}. You can send ${s.applyCredit} more this slot.` : `Sent to ${COMPANY[l.company].name}.`, 'good')
      progressChallenge(s, 'apply')
      return s
    }
    case 'gig': {
      const id = a.shift ?? s.shifts[0]
      if (!day || !act1 || !s.shifts.includes(id)) return prev
      const shift = SHIFT[id]
      const terms = shiftTerms(s, id)
      if (!spend(s, terms.energy)) return finish(prev, s)
      s.cash += terms.pay
      s.counts.gig++
      s.shifts = s.shifts.filter((x) => x !== id)
      if (shift.morale) s.morale = clamp(s.morale + shift.morale)
      const learned = mod(s, 'gigStudy')
      if (learned) addStudy(s, mainSkill(s), learned)
      let extra = ''
      if (shift.study) {
        const skill = shift.study.skill === 'main' ? mainSkill(s) : shift.study.skill
        extra = addStudy(s, skill, shift.study.points) ? ` ${SKILLS[skill].name} went up a level!` : ''
      }
      if (shift.meet && s.contacts.length < 16 && roll(s, shift.meet)) {
        addContact(s, 1 + mod(s, 'warmContacts'))
        const who = s.contacts.at(-1)!
        extra = ` You met ${who.name} from ${COMPANY[who.company].name}.`
      }
      if (shift.rep) {
        const open = s.listings.length ? pick(s, s.listings).company : pick(s, COMPANIES).id
        changeRep(s, open, shift.rep)
        extra = ` ${COMPANY[open].name} will remember you.`
      }
      toast(s, `${pick(s, shift.done)} +$${terms.pay}.${extra}`, 'good')
      progressChallenge(s, 'gig')
      return s
    }
    case 'applyBest': {
      const open = sendable(s)
      if (!day || !act1 || !open.length) return prev
      if (s.applyCredit <= 0) {
        if (!spend(s, COST.apply)) return s
        s.applyCredit = applyBatch(s)
      }
      const best = open.sort((x, y) => replyChance(s, y, resumeMatch(s, y).score) - replyChance(s, x, resumeMatch(s, x).score)).slice(0, s.applyCredit)
      for (const l of best) {
        sendApplication(s, l)
        s.applyCredit--
        progressChallenge(s, 'apply')
      }
      toast(s, `Sent ${best.length} application${best.length > 1 ? 's' : ''}: ${best.map((l) => COMPANY[l.company].name).join(', ')}.`, 'good')
      return s
    }
    case 'toggleDrafting':
      // Not in the middle of a batch, or you could send more than you wrote.
      if (!s.ai || !act1 || s.applyCredit > 0) return prev
      s.drafting = !s.drafting
      return s
    case 'prep': {
      const app = s.apps.find((x) => x.listing.id === a.listing && x.status === 'interview')
      if (!night || !act1 || !app || app.prep || !spend(s, COST.prep)) return finish(prev, s)
      app.prep = makeGame(s, pickKind(s, app), s.path)
      toast(s, `You read everything about ${COMPANY[app.listing.company].name}, including the sad reviews. You know what to expect.`, 'good')
      return s
    }
    case 'viewApartments': {
      if (!day || !act1 || !spend(s, COST.view)) return finish(prev, s)
      s.apartments = sample(s, APARTMENTS, 3).map((t) => ({
        id: s.nextId++, name: t.name, quirk: t.quirk, calm: t.calm,
        deposit: Math.round((DEPOSIT * t.cost * (1 - mod(s, 'depositOff')) * (1 + s.heat * 0.1) + int(s, -40, 40)) / 10) * 10,
        rent: Math.round((110 * t.cost) / 5) * 5,
      }))
      toast(s, 'You saw three places and one landlord who never blinked.', 'good')
      return s
    }
    case 'signLease': {
      const apt = s.apartments.find((x) => x.id === a.apartment)
      if (!apt || !act1 || !(day || night)) return prev
      if (!s.job) return toast(s, 'They need proof of a job first.', 'bad'), s
      if (s.cash < apt.deposit) return toast(s, `The deposit is $${apt.deposit}. You have $${s.cash}.`, 'bad'), s
      s.cash -= apt.deposit
      s.apartments = [apt]
      milestone(s, 'movedIn')
      s.phase = 'movein'
      return s
    }
    case 'enterAct2':
      if (s.phase !== 'movein') return prev
      s.slots = 0
      enterAct2(s, s.apartments[0])
      return s
    case 'startInterview': {
      const app = s.apps.find((x) => x.listing.id === a.listing && interviewOpen(s, x))
      if (!day || !act1 || !app || !spend(s, COST.interview)) return finish(prev, s)
      s.interview = makeInterview(s, { type: 'job', listing: app.listing.id }, app.listing.company, app.listing.title, app.prep?.kind ?? pickKind(s, app), app.prep)
      s.phase = 'interview'
      return s
    }
    case 'finishInterview':
      if (s.phase !== 'interview' || !s.interview) return prev
      resolveInterview(s, a.score)
      return s
    case 'acceptOffer': {
      const app = s.apps.find((x) => x.listing.id === a.listing && x.status === 'offer')
      if (!app || s.job || !(day || night)) return prev
      app.status = 'hired'
      app.note = 'You work here'
      s.job = { listing: app.listing, startDay: s.day + 1, owed: 0 }
      for (const other of s.apps) {
        if (other.status === 'offer' || other.status === 'interview') {
          other.status = 'declined'
          other.note = 'You told them you took another job.'
        }
      }
      s.morale = clamp(s.morale + 20)
      milestone(s, 'hired')
      toast(s, `You start tomorrow at ${COMPANY[app.listing.company].name}. Work fills 2 of your 3 day slots.`, 'good')
      return s
    }
    case 'declineOffer': {
      const app = s.apps.find((x) => x.listing.id === a.listing && x.status === 'offer')
      if (!app) return prev
      app.status = 'declined'
      app.note = 'You turned it down politely.'
      return s
    }
    case 'haggle': {
      const app = s.apps.find((x) => x.listing.id === a.listing && x.status === 'offer')
      if (!app || app.haggled || !(day || night)) return prev
      openNegotiation(s, app)
      return s
    }
    case 'negotiate':
      if (s.phase !== 'negotiate' || !s.negotiation) return prev
      return negotiate(s, a.move) ? s : prev
    case 'network': {
      if (!day || !act1 || s.day !== s.networkingDay || !spend(s, COST.network, COST.networkCash)) return finish(prev, s)
      const interests = Object.keys(INTERESTS) as Interest[]
      const taken = new Set(s.contacts.map((x) => x.name))
      const names = sample(s, NAMES.filter((n) => !taken.has(n)), 4)
      s.networking = {
        title: pick(s, NETWORKING_TITLES), social: 3 + mod(s, 'social'),
        guests: names.map((name) => {
          const interest = pick(s, interests)
          return {
            name, interest, company: pick(s, COMPANIES).id, clue: pick(s, INTERESTS[interest].clues), look: int(s, 0, 999), result: null,
            topics: shuffle(s, [interest, ...sample(s, interests.filter((x) => x !== interest), 2)]),
          }
        }),
      }
      s.networkingDay = s.day + int(s, 2, 4)
      s.phase = 'networking'
      return s
    }
    case 'chat': {
      const g = s.networking?.guests[a.guest]
      if (!g || g.result || s.networking!.social <= 0 || !g.topics.includes(a.topic)) return prev
      s.networking!.social--
      if (a.topic === g.interest) {
        g.result = 'hit'
        addContact(s, 1 + mod(s, 'warmContacts'), g)
        changeRep(s, g.company, 3)
        s.counts.chat++
        progressChallenge(s, 'chat')
      } else {
        g.result = 'miss'
        s.morale = clamp(s.morale - 2)
      }
      return s
    }
    case 'leaveNetworking': {
      if (s.phase !== 'networking') return prev
      const met = s.networking!.guests.filter((g) => g.result === 'hit').length
      s.networking = null
      s.phase = 'day'
      toast(s, met ? `You left with ${met} new contact${met > 1 ? 's' : ''} and a pocket of mints.` : 'No new contacts, but a great deal of cheese.', met ? 'good' : 'plain')
      return s
    }
    case 'saveResume': {
      if (!act1 || !(day || night)) return prev
      const bullets = a.bullets.slice(0, 4)
      // Rewriting takes an evening slot. During the day it is too late to change it.
      if (!night) return toast(s, 'Resume editing is a night job.', 'bad'), s
      if (!spend(s, COST.resume)) return s
      s.bullets = bullets
      s.tone = a.tone
      toast(s, 'Saved as resume_FINAL_final_2.', 'good')
      return s
    }
    case 'message': {
      const who = s.contacts.find((x) => x.id === a.contact)
      if (!night || !act1 || !who || who.usedDay === s.day || !spend(s, COST.message)) return finish(prev, s)
      who.usedDay = s.day
      if (who.warmth < 2) {
        who.warmth++
        toast(s, `You and ${who.name} talked about ${INTERESTS[who.interest].name.toLowerCase()} for an hour. They would refer you now.`, 'good')
      } else {
        who.warmth = Math.min(3, who.warmth + 1)
        s.listings.push(makeListing(s, who.company, true))
        toast(s, `${who.name} sent you a listing at ${COMPANY[who.company].name}, with a referral.`, 'good')
      }
      changeRep(s, who.company, 2)
      return s
    }
    case 'chores':
      if (!night || !act1 || !spend(s, COST.chores)) return finish(prev, s)
      s.patience = clamp(s.patience + 15)
      toast(s, 'You did the dishes, including one that was not yours. Patience +15.', 'good')
      return s
    case 'installRoutine': {
      if (!night || !act1 || s.routines.owned.includes(a.id) || !routineUnlocked(s, a.id) || !spend(s, COST.routine, ROUTINES[a.id].cost)) return finish(prev, s)
      s.routines.owned.push(a.id)
      if (s.routines.active.length < routineSlots(s)) s.routines.active.push(a.id)
      milestone(s, 'firstRoutine')
      toast(s, s.routines.active.includes(a.id) ? `${ROUTINES[a.id].name} is running.` : `${ROUTINES[a.id].name} is ready. Free up a routine slot to run it.`, 'good')
      return s
    }
    case 'toggleRoutine': {
      if (!s.routines.owned.includes(a.id)) return prev
      if (s.routines.active.includes(a.id)) s.routines.active = s.routines.active.filter((x) => x !== a.id)
      else if (s.routines.active.length < routineSlots(s)) s.routines.active.push(a.id)
      else toast(s, 'All routine slots are in use. Turn one off first.', 'bad')
      return s
    }
    case 'answerChallenge':
      if (s.challenge?.state !== 'offered') return prev
      if (a.accept) s.challenge.state = 'active'
      else s.challenge = null
      return s
  }
  return null
}
