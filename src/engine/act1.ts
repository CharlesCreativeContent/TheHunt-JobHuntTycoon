import { APARTMENTS, CATCH_UPS, CHALLENGES, CHARMED, COMPANIES, COMPANY, INTERESTS, MISSES, NAMES, NETWORKING_TITLES, RECRUITERS, ROUTINES, SHIFT, SKILLS } from '../content'
import { sendable } from './ai'
import { couches, isFriend, lifeTurn, STAGE_DAY, FRIEND_TALKS, hostName } from './life'
import { enterAct2, weekSlots } from './act2'
import { offerBreaks } from './upgrades'
import {
  ACT1_DAYS, addStudy, applyBatch, changeRep, clamp, dayPay, foodCost, mainSkill, maxEnergy, milestone, mod, multi, news, routineSlots, shiftTerms, tally, toast,
} from './helpers'
import { draw, interviewOpen, makeGame, makeInterview, makeListing, pickKind, replyChance, resumeMatch, sendApplication } from './hiring'
import { jobsOf, JUGGLE, maxJobs, roomForJob, workingJobs } from './helpers'
import { retryChance, rollHints, saveChance } from './social'
import { negotiate, openNegotiation } from './negotiate'
import { endRun, progressChallenge, reject, resolveInterview, toInterview } from './outcome'
import { int, pick, roll, sample, shuffle } from './rng'
import { morningRoutines, routineUnlocked } from './routines'
import { addContact, daySlots, makeShifts } from './run'
import type { Action, Job, RunState } from './types'

/** A typical deposit, with the first month, the last month, and a fee for the fee. The biggest dial for how hard the couch is. */
export const DEPOSIT = 31000
/** Mornings with a big upgrade. Every other morning brings a small one. */
export const BIG_DAYS = [1, 8, 16, 24, 31, 38, 46, 53]
/** Energy from a night on a couch, before anything helps. */
const SLEEP = 42
/** A second month is a lot to ask. */
const LONG_STAY = 0.6
/** Full days in a row that earn a bonus. */
export const STREAK = 3

/** Opens the day, or the morning report first when there is news worth stopping for. */
export function beginDay(s: RunState, force = false) {
  if (!force && s.report.length > s.quiet) { s.phase = 'morning'; return }
  if (!force && s.report.length) toast(s, s.report.join(' '))
  s.slots = s.act === 1 ? daySlots(s) : weekSlots(s)
  s.report = []
  s.quiet = 0
  s.phase = s.career?.reviewDue ? 'review' : 'day'
}

/** Leaves a job. It pays what it owes, today included, and remembers how you left. */
function leaveJob(s: RunState, job: Job, note: string) {
  const last = job.owed + (s.act === 1 && s.day >= job.startDay ? dayPay(s, job.listing) : 0)
  s.cash += last
  const was = s.apps.find((x) => x.listing.id === job.listing.id)
  if (was) Object.assign(was, { status: 'declined', note })
  changeRep(s, job.listing.company, -10)
  const rest = jobsOf(s).filter((j) => j !== job)
  s.job = rest[0] ?? null
  s.sideJobs = rest.slice(1)
  return last
}

export function nextDay(s: RunState) {
  // Free applications are for one day only.
  s.applyCredit = 0
  s.report = []
  s.quiet = 0
  const working = workingJobs(s)
  for (const job of working) {
    job.owed += dayPay(s, job.listing)
    if ((s.day - job.startDay + 1) % 4 === 0) {
      s.cash += job.owed
      news(s, `Payday! $${job.owed} from ${COMPANY[job.listing.company].name}.`, true)
      job.owed = 0
    }
  }
  const juggling = Math.max(0, working.length - 1) * JUGGLE.energy
  const food = foodCost(s)
  const hungry = s.cash < food
  s.cash = Math.max(0, s.cash - food)
  s.energy = clamp(s.energy + Math.round((SLEEP + mod(s, 'sleep')) * multi(s, 'rest')) - (hungry ? 15 : 0) - juggling - (s.morale < 25 ? 8 : 0), 0, maxEnergy(s))
  if (hungry) {
    s.morale = clamp(s.morale - 6)
    news(s, 'You were short on food money and slept badly. A gig would help.')
  }
  s.patience = clamp(s.patience - Math.max(0.5, 2 + mod(s, 'patienceDrain') + (s.day > STAGE_DAY ? LONG_STAY : 0)))
  if (s.patience <= 0) return endRun(s, 'patience')
  if (s.day >= ACT1_DAYS) return endRun(s, 'time')
  if (s.day === STAGE_DAY) {
    const open = couches(s)
    if (!open.stay && !open.friends.length) return endRun(s, 'time')
  }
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

  morningRoutines(s)
  lifeTurn(s)
  s.listings = s.listings.slice(-12)

  // Recruiter challenges.
  if (s.challenge && s.day > s.challenge.due) {
    if (s.challenge.state === 'active') {
      s.morale = clamp(s.morale - 4)
      news(s, `${s.challenge.recruiter.split(',')[0]} is "circling back" to someone else. Challenge failed.`)
    }
    s.challenge = null
  }
  if (!s.challenge && s.day >= 3 && s.day <= ACT1_DAYS - 5 && roll(s, 0.3)) {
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
  if (s.day === STAGE_DAY - 10 || s.day === STAGE_DAY - 4) {
    const open = couches(s)
    if (!open.stay && !open.friends.length) news(s, `${STAGE_DAY + 1 - s.day} days until your month here is up. ${hostName(s)} needs more patience to let you stay, or a contact needs ${FRIEND_TALKS} evenings of messages to be a friend with a couch.`)
  }
  if (!s.report.length && roll(s, 0.4)) news(s, pick(s, ['A quiet morning. The couch has started to remember your shape.', 'No news. The inbox is mostly shoes.', 'Coffee, toast, and a plan.']), true)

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
  offerBreaks(s, 'morning', BIG_DAYS.includes(s.day))
  if (s.day === STAGE_DAY + 1) s.phase = 'stage'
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

/** True when there are more free applications than jobs to send them to. Searching is then free too. */
export const freeSearch = (s: RunState) => s.applyCredit > s.listings.length

export const COST = { browse: 5, apply: 8, network: 12, view: 8, interview: 10, study: 9, resume: 4, message: 3, chores: 9, routine: 6, networkCash: 8, rest: 24, prep: 5, deep: 5 }
export const studyPoints = (s: RunState) => (1 + mod(s, 'study')) * multi(s, 'study') * (s.morale >= 70 ? 1.15 : s.morale < 30 ? 0.8 : 1) * (s.act === 2 ? 1.7 : 1)

/** A refused action only matters if it left a message for the player. */
export const finish = (prev: RunState, s: RunState) => (s.toast?.n !== prev.toast?.n ? s : prev)

/** Act 1 actions. Returns null when the action isn't one of them. */
export function reduceAct1(prev: RunState, s: RunState, a: Action): RunState | null {
  const day = s.phase === 'day'
  const night = s.phase === 'night'
  const act1 = s.act === 1
  switch (a.type) {
    case 'browse': {
      if (!day || !act1) return prev
      // A search that keeps a batch going belongs to the slot already paid for it.
      if (!freeSearch(s) && !spend(s, COST.browse)) return finish(prev, s)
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
      toast(s, s.applyCredit ? `Sent to ${COMPANY[l.company].name}. ${s.applyCredit} more ${s.applyCredit > 1 ? 'are' : 'is'} free.` : `Sent to ${COMPANY[l.company].name}.`, 'good')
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
      if (a.job !== undefined) {
        const all = jobsOf(s)
        const main = all.find((j) => j.listing.id === a.job)
        if (!main) return prev
        s.job = main
        s.sideJobs = all.filter((j) => j !== main)
      }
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
      if (!app || !(day || night)) return prev
      const old = a.quit === undefined ? undefined : jobsOf(s).find((j) => j.listing.id === a.quit)
      if (a.quit !== undefined && !old) return prev
      if (!old && s.job && !roomForJob(s)) return toast(s, `${maxJobs(s)} jobs is all a day can hold. Quit one first.`, 'bad'), s
      const first = !s.job
      const name = COMPANY[app.listing.company].name
      const last = old ? leaveJob(s, old, 'You left for something better.') : 0
      app.status = 'hired'
      app.note = 'You work here'
      const job = { listing: app.listing, startDay: s.day + 1, owed: 0 }
      if (s.job) s.sideJobs.push(job)
      else s.job = job
      milestone(s, 'hired')
      s.morale = clamp(s.morale + (first ? 20 : 8))
      const n = jobsOf(s).length
      toast(s, old ? `You quit ${COMPANY[old.listing.company].name}${last ? ` with $${last} of final pay` : ''}, and start at ${name} tomorrow for $${app.listing.pay} a day.`
        : first ? `You start tomorrow at ${name}. Work takes one day slot. Other offers stay open.`
          : `Job ${n} starts tomorrow. Mind the lanyards.`, 'good')
      return s
    }
    case 'quitJob': {
      const job = (s.act === 1 ? jobsOf(s) : s.sideJobs).find((j) => j.listing.id === a.listing)
      if (!job || !(day || night)) return prev
      const last = leaveJob(s, job, 'You quit.')
      toast(s, `You quit ${COMPANY[job.listing.company].name}${last ? ` with $${last} of final pay` : ''}. Your slot is free again from ${s.act === 1 ? 'tomorrow' : 'next week'}.`)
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
      const all = Object.keys(INTERESTS)
      const taken = new Set(s.contacts.map((x) => x.name))
      const names = sample(s, NAMES.filter((n) => !taken.has(n)), 4)
      // Nobody shares an interest until the whole list has come up once.
      const likes = draw(s, 'like', all, names.length)
      const tough = s.difficulty === 'tough'
      s.networking = {
        title: pick(s, NETWORKING_TITLES), social: 3 + mod(s, 'social'), hints: rollHints(s), retry: roll(s, retryChance(s)),
        guests: names.map((name, i) => {
          const interest = likes[i]
          const close = sample(s, all.filter((x) => x !== interest && INTERESTS[x].kind === INTERESTS[interest].kind), tough ? 2 : 1)
          const far = sample(s, all.filter((x) => INTERESTS[x].kind !== INTERESTS[interest].kind), tough ? 1 : 2)
          return {
            name, interest, company: pick(s, COMPANIES).id, clue: pick(s, INTERESTS[interest].clues), look: int(s, 0, 999), result: null,
            topics: shuffle(s, [interest, ...close, ...far]),
          }
        }),
      }
      s.networkingDay = s.day + int(s, 2, 4)
      s.phase = 'networking'
      return s
    }
    case 'chat': {
      const g = s.networking?.guests[a.guest]
      if (!g || g.result || s.networking!.social <= 0 || !g.topics.includes(a.topic) || g.out?.includes(a.topic)) return prev
      s.networking!.social--
      const right = a.topic === g.interest
      if (right || roll(s, saveChance(s))) {
        g.result = 'hit'
        if (!right) g.saved = true
        g.reply = right ? pick(s, INTERESTS[g.interest].wins) : pick(s, CHARMED).replace('{x}', INTERESTS[g.interest].name.toLowerCase())
        addContact(s, 1 + mod(s, 'warmContacts'), g)
        changeRep(s, g.company, 3)
        s.counts.chat++
        progressChallenge(s, 'chat')
      } else if (s.networking!.retry) {
        // Composure: that one did not count.
        s.networking!.retry = false
        s.networking!.social++
        g.again = true
        g.out = [...(g.out ?? []), a.topic]
      } else {
        g.result = 'miss'
        const x = INTERESTS[g.interest].name.toLowerCase()
        g.reply = draw(s, 'miss', MISSES, 1)[0].replace('{x}', x).replace('{X}', x[0].toUpperCase() + x.slice(1))
        s.morale = clamp(s.morale - 2)
      }
      return s
    }
    case 'hint': {
      const n = s.networking
      const g = n?.guests[a.guest]
      if (!n?.hints || !g || g.result || n.social <= 0) return prev
      const out = g.out ?? []
      const wrong = g.topics.filter((t) => t !== g.interest && !out.includes(t))
      if (!wrong.length) return prev
      n.hints--
      // The one furthest from the truth goes first.
      const far = wrong.filter((t) => INTERESTS[t].kind !== INTERESTS[g.interest].kind)
      g.out = [...out, (far.length ? far : wrong)[0]]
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
      who.talks++
      const close = isFriend(who) && who.talks === FRIEND_TALKS ? ` You are friends now. "My couch is yours if you need it."` : ''
      if (who.warmth < 2) {
        who.warmth++
        toast(s, pick(s, CATCH_UPS).replace('{name}', who.name).replace('{x}', INTERESTS[who.interest]?.name.toLowerCase() ?? 'work') + close, 'good')
      } else {
        who.warmth = Math.min(3, who.warmth + 1)
        s.listings.push(makeListing(s, who.company, true))
        toast(s, `${who.name} sent you a listing at ${COMPANY[who.company].name}, with a referral.${close}`, 'good')
      }
      changeRep(s, who.company, 2)
      return s
    }
    case 'chores':
      if (!night || !act1 || !spend(s, COST.chores)) return finish(prev, s)
      s.patience = clamp(s.patience + 15)
      tally(s, 'chores')
      toast(s, 'You did the dishes, including one that was not yours. Patience +15.', 'good')
      return s
    case 'installRoutine': {
      if (!night || !ROUTINES[a.id] || s.routines.owned.includes(a.id) || !routineUnlocked(s, a.id) || !spend(s, COST.routine, ROUTINES[a.id].cost)) return finish(prev, s)
      s.routines.owned.push(a.id)
      if (s.routines.active.length < routineSlots(s)) s.routines.active.push(a.id)
      milestone(s, 'firstRoutine')
      toast(s, s.routines.active.includes(a.id) ? `${ROUTINES[a.id].name} is running.` : `${ROUTINES[a.id].name} is ready. Free up a routine slot to run it.`, 'good')
      return s
    }
    case 'toggleRoutine': {
      // Habits change in the evening, not in the middle of a day.
      if (!night || !s.routines.owned.includes(a.id)) return prev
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
