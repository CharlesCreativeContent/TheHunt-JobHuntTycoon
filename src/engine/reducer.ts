import { APARTMENTS, BREAK, CHALLENGES, COMPANIES, COMPANY, EVENT, EVENTS, INTERESTS, MILESTONES, NAMES, NETWORKING_TITLES, PATHS, RECRUITERS, ROUTINES } from '../content'
import * as A2 from './act2'
import {
  ACT1_DAYS, addStudy, applyBatch, applyEffect, changeRep, clamp, DAY_SLOTS, foodCost, gigEnergy, gigPay, hasRoutine, lessonMods,
  mainSkill, maxEnergy, milestone, mod, NIGHT_SLOTS, routineSlots, SAVE_VERSION, studyNeed, toast, WORK_SLOTS,
} from './helpers'
import { interviewEdge, interviewOpen, makeInterview, makeListing, PLAY_POINTS, sendApplication } from './hiring'
import { int, pick, rand, roll, sample, shuffle } from './rng'
import type { Action, Application, AutomationId, ChallengeGoal, EndReason, Interest, Meta, PathId, RunState, SkillId } from './types'

const BREAK_DAYS = [1, 8, 16, 23]

export function newRun(meta: Meta, path: PathId, friend: string, seed: number): RunState {
  const skills = Object.fromEntries(
    ['talk', 'grit', 'code', 'data', 'systems', 'sales', 'finance', 'strategy', 'design', 'writing', 'video'].map((k) => [k, 0]),
  ) as Record<SkillId, number>
  const main = PATHS[path].skills[0]
  skills[main] = 1
  skills.talk = 1
  const memory = meta.lessons.muscle ?? 0
  for (const k in skills) {
    const id = k as SkillId
    skills[id] += Math.min(memory, Math.max(0, (meta.bestSkills[id] ?? 0) - skills[id]))
  }
  const s: RunState = {
    v: SAVE_VERSION, id: `r${meta.runs + 1}-${(seed >>> 0).toString(36)}`, rng: seed | 0, runNo: meta.runs + 1, heat: meta.wins,
    path, friend, mods: lessonMods(meta), breaks: [], breakChoices: [],
    act: 1, phase: 'morning', day: 1, slots: 0, nextId: 1,
    cash: 140, energy: 100, morale: 60, patience: 70,
    skills, study: {}, bullets: [{ id: `${main}-${path === 'creative' ? 'care' : path === 'business' ? 'metrics' : 'speed'}`, stretch: false }, { id: 'talk-teamwork', stretch: false }], tone: 'plain',
    listings: [], apps: [], applyCredit: 0, contacts: [], rep: {},
    routines: { owned: [], active: [] },
    counts: { browse: 0, apply: 0, gig: 0, study: 0, chat: 0, interviewWin: 0, rejected: 0 },
    apartments: [], job: null, networking: null, networkingDay: 0, interview: null, event: null, seenEvents: [],
    challenge: null, challengesDone: 0, career: null,
    report: [], toast: null, milestones: [], end: null,
  }
  s.cash += mod(s, 'startCash')
  s.morale = clamp(s.morale + mod(s, 'startMorale'))
  s.energy = maxEnergy(s)
  s.networkingDay = int(s, 2, 4)
  for (let i = 0; i < 2; i++) s.listings.push(makeListing(s))
  for (let i = 0; i < (meta.lessons.oldfriend ?? 0); i++) addContact(s, 2)
  s.report = ['Day one on the couch. Thirty days to find a job and a place of your own.']
  A2.offerBreaks(s, 'morning')
  return s
}

function addContact(s: RunState, warmth: number, from?: { name: string; company: string; interest: Interest; look: number }) {
  const used = new Set(s.contacts.map((c) => c.name))
  const who = from ?? {
    name: pick(s, NAMES.filter((n) => !used.has(n))), company: pick(s, COMPANIES).id,
    interest: pick(s, Object.keys(INTERESTS) as Interest[]), look: int(s, 0, 999),
  }
  s.contacts.push({ id: s.nextId++, warmth: Math.min(3, warmth), usedDay: -9, ...who })
  milestone(s, 'firstContact')
}

/** Slots a given day offers, after the job takes its share. */
export const daySlots = (s: RunState) => DAY_SLOTS - (s.job && s.day >= s.job.startDay ? WORK_SLOTS : 0)

export function routineUnlocked(s: RunState, id: AutomationId): boolean {
  switch (id) {
    case 'alerts': return s.counts.browse >= 2
    case 'templates': return s.counts.apply >= 4
    case 'sidegig': return s.counts.gig >= 4
    case 'autoapply': return s.counts.apply >= 9 && s.routines.owned.includes('templates')
    case 'referrals': return s.contacts.filter((c) => c.warmth >= 2).length >= 2
  }
}

function progressChallenge(s: RunState, goal: ChallengeGoal) {
  const c = s.challenge
  if (!c || c.state !== 'active' || c.goal !== goal) return
  if (++c.progress < c.target) return
  s.cash += c.cash
  s.challengesDone++
  s.morale = clamp(s.morale + 6)
  toast(s, `${c.recruiter.split(',')[0]} pays up: $${c.cash}${c.tickets ? ` and ${c.tickets} Golden Tickets` : ''}.`, 'good')
  s.challenge = null
}

function endRun(s: RunState, reason: EndReason) {
  const days = s.act === 1 ? s.day : ACT1_DAYS
  const weeks = s.career ? s.career.week : 0
  const base = Math.floor(days / 3) + weeks + s.challengesDone * 3 + s.milestones.reduce((t, m) => t + MILESTONES[m].xp, 0)
  s.end = { reason, xp: Math.round(base * (1 + mod(s, 'xp') + s.heat * 0.1)) }
  s.phase = 'ended'
  s.event = null
  s.interview = null
}

function reject(s: RunState, app: Application, note: string) {
  app.status = 'rejected'
  app.note = note
  s.counts.rejected++
  s.morale = clamp(s.morale - Math.max(1, 7 + mod(s, 'rejectionMorale') - Math.floor(s.skills.grit / 2)))
  const lesson = mod(s, 'rejectionStudy')
  if (lesson) addStudy(s, mainSkill(s), lesson * 0.5)
}

function toInterview(s: RunState, app: Application, inDays: number) {
  app.status = 'interview'
  app.day = s.day + inDays
  app.note = app.round === 1 ? 'First interview' : 'Final interview'
  milestone(s, app.round === 1 ? 'firstInterview' : 'secondRound')
}

/** Everything that happens between going to sleep and the next morning in Act 1. */
function nextDay(s: RunState) {
  s.report = []
  if (s.job && s.day >= s.job.startDay) {
    s.job.owed += s.job.listing.pay
    if ((s.day - s.job.startDay + 1) % 4 === 0) {
      s.cash += s.job.owed
      s.report.push(`Payday! $${s.job.owed} from ${COMPANY[s.job.listing.company].name}.`)
      s.job.owed = 0
    }
  }
  const food = foodCost(s)
  const hungry = s.cash < food
  s.cash = Math.max(0, s.cash - food)
  s.energy = clamp(s.energy + 42 + mod(s, 'sleep') - (hungry ? 15 : 0) - (s.morale < 25 ? 8 : 0), 0, maxEnergy(s))
  if (hungry) {
    s.morale = clamp(s.morale - 6)
    s.report.push('You were short on food money and slept badly. A gig would help.')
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
        s.report.push(`${name} wants to interview you. You have until tomorrow evening.`)
      } else if (roll(s, 0.5)) {
        reject(s, app, 'We went with someone who already works here.')
        s.report.push(`${name} said no, in four paragraphs.`)
      } else {
        app.status = 'ghosted'
        app.note = 'No reply. The portal says "In review" forever.'
      }
    } else if (app.status === 'interview' && app.day < s.day) {
      app.status = 'ghosted'
      app.note = 'You missed the interview.'
      changeRep(s, app.listing.company, -20)
      s.report.push(`You missed the ${name} interview. They will remember.`)
    } else if (app.status === 'offer' && app.day < s.day) {
      app.status = 'declined'
      app.note = 'The offer expired.'
      changeRep(s, app.listing.company, -6)
      s.report.push(`The offer from ${name} expired.`)
    }
  }
  s.listings = s.listings.filter((l) => l.expires >= s.day)

  // Routines.
  if (hasRoutine(s, 'alerts')) for (let i = 0; i < 2; i++) s.listings.push(makeListing(s))
  if (hasRoutine(s, 'sidegig') && s.energy >= 9) {
    s.cash += 30
    s.energy -= 9
    s.report.push('Your standing gig paid $30.')
  }
  if (hasRoutine(s, 'autoapply')) {
    const sent = s.listings.slice(0, 2)
    for (const l of sent) sendApplication(s, l, true)
    if (sent.length) s.report.push(`Your script sent ${sent.length} application${sent.length > 1 ? 's' : ''} overnight.`)
  }
  const warm = s.contacts.filter((c) => c.warmth >= 2)
  if (hasRoutine(s, 'referrals') && warm.length && s.day % 4 === 0) {
    const c = pick(s, warm)
    const l = makeListing(s, c.company, true)
    const app = sendApplication(s, l)
    app.willReply = true
    toInterview(s, app, 1)
    s.report.push(`${c.name} walked your resume to ${COMPANY[c.company].name}. Interview by tomorrow evening.`)
  }
  s.listings = s.listings.slice(-12)

  // Recruiter challenges.
  if (s.challenge && s.day > s.challenge.due) {
    if (s.challenge.state === 'active') {
      s.morale = clamp(s.morale - 4)
      s.report.push(`${s.challenge.recruiter.split(',')[0]} is "circling back" to someone else. Challenge failed.`)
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
  if (!s.report.length) s.report.push(pick(s, ['A quiet morning. The couch has started to remember your shape.', 'No news. The inbox is mostly shoes.', 'Coffee, toast, and a plan.']))

  if (roll(s, 0.34)) {
    const pool = EVENTS.filter((e) => e.act === 1 && !s.seenEvents.includes(e.id))
    if (pool.length) {
      s.event = pick(s, pool).id
      s.seenEvents.push(s.event)
    }
  }
  s.applyCredit = 0
  if (BREAK_DAYS.includes(s.day)) A2.offerBreaks(s, 'morning')
  else s.phase = 'morning'
}

function resolveInterview(s: RunState, play: number) {
  const iv = s.interview!
  s.interview = null
  s.phase = 'day'
  const played = Math.round(clamp(play, 0, 1) * PLAY_POINTS)

  if (iv.target.type !== 'job') {
    const hop = iv.target.type === 'hop'
    const edge = A2.promotionEdge(s, hop)
    if (played + edge.total >= edge.need) {
      changeRep(s, iv.company, 8)
      if (hop) changeRep(s, s.career!.company, -12)
      if (A2.promote(s, hop ? iv.company : undefined)) return endRun(s, 'executive')
      toast(s, `You are now ${A2.jobTitle(s)}${hop ? ` at ${COMPANY[iv.company].name}` : ''}.`, 'good')
      return A2.offerBreaks(s, 'day')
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
  const caughtChance = app.lies * 0.2 * (1 - clamp(mod(s, 'lieSafe'), 0, 1))
  const caught = roll(s, caughtChance)
  if (caught) {
    total -= 22
    changeRep(s, iv.company, -12)
  }
  if (total >= edge.need) {
    s.counts.interviewWin++
    changeRep(s, iv.company, 8)
    s.morale = clamp(s.morale + 8)
    if (app.round === 1) {
      app.round = 2
      toInterview(s, app, 2)
      toast(s, `You passed, ${total} to ${edge.need}. Final interview at ${name} within two days.`, 'good')
    } else {
      app.status = 'offer'
      app.day = s.day + 3
      app.note = 'Offer on the table'
      milestone(s, 'firstOffer')
      toast(s, `${name} made you an offer: $${app.listing.pay} a day!`, 'good')
    }
    progressChallenge(s, 'interviewWin')
  } else {
    reject(s, app, caught ? 'They asked about a stretched claim on your resume.' : `Scored ${total}, needed ${edge.need}.`)
    toast(s, caught ? `They checked a stretched claim. ${total} of ${edge.need}. It was a long walk out.` : `${name} passed on you: ${total} of ${edge.need} needed.`, 'bad')
  }
}

/** Spends a slot and energy, or explains why it cannot. */
function spend(s: RunState, energy: number, cash = 0): boolean {
  if (s.slots <= 0) return toast(s, 'No time left for that today.', 'bad'), false
  if (s.act === 1 && s.energy < energy) return toast(s, 'You are too tired. Rest tonight.', 'bad'), false
  if (s.cash < cash) return toast(s, `That costs $${cash}.`, 'bad'), false
  s.slots--
  if (s.act === 1) s.energy -= energy
  s.cash -= cash
  return true
}

export const COST = { browse: 5, apply: 8, network: 12, view: 8, interview: 10, study: 9, resume: 4, message: 3, chores: 9, routine: 6, networkCash: 8, rest: 24 }
export const studyPoints = (s: RunState) => (1 + mod(s, 'study')) * (s.morale >= 70 ? 1.15 : s.morale < 30 ? 0.8 : 1) * (s.act === 2 ? 1.7 : 1)

/** The whole game: takes a state and an action, returns the next state. Never mutates its input. */
export function reduce(prev: RunState, a: Action): RunState {
  const s = structuredClone(prev)
  const day = s.phase === 'day'
  const night = s.phase === 'night'
  const act1 = s.act === 1
  const c = s.career

  switch (a.type) {
    case 'pickBreak': {
      if (s.phase !== 'break' || !s.breakChoices.includes(a.id)) return prev
      const b = BREAK[a.id]
      s.breaks.push(a.id)
      s.breakChoices = []
      if (b.now) applyEffect(s, b.now)
      if (b.mods.energyMax) s.energy = clamp(s.energy + b.mods.energyMax, 0, maxEnergy(s))
      if (c && b.mods.salary) c.pay = Math.round((c.pay * (1 + b.mods.salary)) / 10) * 10
      // A break after a promotion lands mid-week, when slots may remain.
      s.phase = s.slots > 0 ? 'day' : 'morning'
      if (c && s.phase === 'morning' && !s.report.length) s.phase = 'day'
      return s
    }
    case 'choose': {
      const ev = s.event && EVENT[s.event]
      const ch = ev && ev.choices[a.index]
      if (!ch || s.phase !== 'event') return prev
      const won = ch.chance === undefined || rand(s) < ch.chance
      const out = won ? ch : ch.fail!
      applyEffect(s, out.effect)
      toast(s, out.result, won ? 'plain' : 'bad')
      s.event = null
      s.phase = 'day'
      if (c && c.stress >= 100) endRun(s, 'burnout')
      else if (c && c.standing <= 0) endRun(s, 'laidoff')
      else if (act1 && s.patience <= 0) endRun(s, 'patience')
      return s
    }
    case 'startDay':
      if (s.phase !== 'morning') return prev
      s.slots = act1 ? daySlots(s) : A2.WEEK_SLOTS
      s.report = []
      s.phase = s.event ? 'event' : 'day'
      return s
    case 'goHome':
      if (!day) return prev
      s.phase = 'night'
      s.slots = act1 ? NIGHT_SLOTS : A2.EVENING_SLOTS
      s.applyCredit = 0
      return s
    case 'sleep': {
      if (!night) return prev
      s.slots = 0
      if (act1) nextDay(s)
      else {
        const over = A2.nextWeek(s)
        if (over) endRun(s, over)
        else s.phase = 'morning'
      }
      return s
    }

    // ---- Act 1, day ----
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
      if (!day || !act1 || !spend(s, gigEnergy(s))) return finish(prev, s)
      s.cash += gigPay(s)
      s.counts.gig++
      if (mod(s, 'gigStudy')) addStudy(s, mainSkill(s), mod(s, 'gigStudy'))
      toast(s, `${pick(s, ['You assembled a wardrobe.', 'You walked four dogs, one of them twice.', 'You wore the sandwich costume.', 'You carried boxes up. Then down.', 'You handed out flyers about flyers.'])} +$${gigPay(s)}`, 'good')
      progressChallenge(s, 'gig')
      return s
    }
    case 'viewApartments': {
      if (!day || !act1 || !spend(s, COST.view)) return finish(prev, s)
      s.apartments = sample(s, APARTMENTS, 3).map((t) => ({
        id: s.nextId++, name: t.name, quirk: t.quirk, calm: t.calm,
        deposit: Math.round((2330 * t.cost * (1 - mod(s, 'depositOff')) * (1 + s.heat * 0.1) + int(s, -40, 40)) / 10) * 10,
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
      A2.enterAct2(s, s.apartments[0])
      return s
    case 'startInterview': {
      const app = s.apps.find((x) => x.listing.id === a.listing && interviewOpen(s, x))
      if (!day || !act1 || !app || !spend(s, COST.interview)) return finish(prev, s)
      const kind = app.round === 1 ? 'room' : roll(s, 0.5) ? 'star' : 'skill'
      s.interview = makeInterview(s, { type: 'job', listing: app.listing.id }, app.listing.company, app.listing.title, kind)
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
      if (!app || app.haggled) return prev
      app.haggled = true
      if (roll(s, clamp(0.3 + s.skills.talk * 0.07, 0, 0.9))) {
        app.listing.pay = Math.round(app.listing.pay * 1.15)
        toast(s, `They found more budget in "the other budget". $${app.listing.pay} a day.`, 'good')
      } else toast(s, 'They say the range is the range. The offer still stands.', 'plain')
      return s
    }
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

    // ---- Night, both acts ----
    case 'study': {
      if (!night || s.skills[a.skill] >= 10 || !spend(s, COST.study)) return finish(prev, s)
      const before = s.skills[a.skill]
      const up = addStudy(s, a.skill, studyPoints(s))
      if (c) c.stress = clamp(c.stress + 3)
      s.counts.study++
      toast(s, up ? `Level up! Now level ${before + up}.` : `Progress: ${(s.study[a.skill] ?? 0).toFixed(1)} of ${studyNeed(s.skills[a.skill])}.`, up ? 'good' : 'plain')
      progressChallenge(s, 'study')
      return s
    }
    case 'rest':
      if (!night || !spend(s, 0)) return finish(prev, s)
      if (c) {
        c.stress = clamp(c.stress - 17)
        toast(s, 'You closed the laptop and nothing exploded. Stress -17.', 'good')
      } else {
        s.energy = clamp(s.energy + COST.rest, 0, maxEnergy(s))
        s.morale = clamp(s.morale + 7)
        toast(s, 'An old movie and a borrowed blanket. Better.', 'good')
      }
      return s

    // ---- Act 1, night ----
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

    // ---- Act 2 ----
    case 'pickProject':
      if (!c || !day || c.project || !c.options[a.index]) return prev
      c.project = c.options[a.index]
      c.options = []
      return s
    case 'work':
      if (!c || !day || !c.project || !spend(s, 0)) return finish(prev, s)
      c.stress = clamp(c.stress + A2.workStress(s))
      if (!A2.advanceProject(s, A2.workOutput(s))) toast(s, pick(s, ['Good progress. Nobody said "circle back".', 'You found a quiet room and used it.', 'Two hours of work in only five hours.']), 'plain')
      return s
    case 'politics': {
      if (!c || !day || !spend(s, 0)) return finish(prev, s)
      const gain = 9 + Math.round(s.skills.talk * 1.2)
      c.standing = clamp(c.standing + gain)
      c.stress = clamp(c.stress + 3)
      toast(s, `Coffee with someone important. You laughed at the right time. Standing +${gain}.`, 'good')
      return s
    }
    case 'mentor':
      if (!c || !day || !c.team || !spend(s, 0)) return finish(prev, s)
      c.teamMorale = clamp(c.teamMorale + 24)
      c.standing = clamp(c.standing + 2)
      toast(s, 'You listened to your team for an hour. It was the whole trick. Team morale +24.', 'good')
      return s
    case 'toggleDelegate':
      if (!c || !c.team) return prev
      c.delegating = !c.delegating
      return s
    case 'promotion':
      if (!c || !day || A2.promotionBlockers(s).length || !spend(s, 0)) return finish(prev, s)
      A2.beginPromotion(s, false)
      return s
    case 'recruiterCall':
      if (!c || !night || c.hopOffer || !spend(s, 0)) return finish(prev, s)
      A2.recruiterCall(s)
      return s
    case 'takeHop': {
      // Outside offers skip standing and some performance, but still want the skills.
      if (!c || !day || !c.hopOffer || c.perf < 60 || A2.topSkill(s) < A2.PROMOTION[c.level].skill || !spend(s, 0)) return finish(prev, s)
      A2.beginPromotion(s, true)
      return s
    }
    case 'upgradeHome': {
      const next = c && A2.HOMES[c.home]
      if (!c || !next || s.cash < next.cost) return prev
      s.cash -= next.cost
      c.home++
      c.rent += next.rent
      c.calm += next.calm - A2.HOMES[c.home - 2].calm
      toast(s, `${next.name}. You carried the plant in first.`, 'good')
      return s
    }
    case 'endRun':
      if (s.phase === 'ended') return prev
      endRun(s, 'quit')
      return s
  }
}
/** A refused action only matters if it left a message for the player. */
const finish = (prev: RunState, s: RunState) => (s.toast !== prev.toast && s.toast?.n !== prev.toast?.n ? s : prev)

