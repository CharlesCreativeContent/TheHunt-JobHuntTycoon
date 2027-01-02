// Players made of code. They use only actions a person has, and back the balance script and tests.
import { BULLETS, GEAR, HOBBIES, LESSONS, PARTNER, PATHS, POSTS, pathSkills, ROUTINES, SHIFT } from '../src/content'
import * as E from '../src/engine'
import { rand, pick } from '../src/engine/rng'
import type { Action, Meta, PathId, RunState } from '../src/engine'

export interface Style { name: string; play: [number, number]; savvy: number; /** Lets an AI write, in New Game+. */ drafts?: boolean }
/** `play` is the range of mini-game scores. `savvy` is how well it plans, from 0 to 1. */
export const SENSIBLE: Style = { name: 'sensible', play: [0.35, 0.85], savvy: 0.5 }
export const EXPERT: Style = { name: 'expert', play: [0.75, 1], savvy: 1 }

type R = { rng: number }

export function bestResume(s: RunState, stretch: boolean): { bullets: RunState['bullets']; tone: RunState['tone'] } {
  const order = [...PATHS[s.path].skills, 'talk'] as const
  const byLevel = [...order].sort((a, b) => s.skills[b] - s.skills[a])
  const used = new Set<string>()
  const bullets = byLevel.map((k) => {
    const options = BULLETS.filter((b) => b.skill === k)
    const b = options.find((o) => !used.has(o.trait)) ?? options[0]
    used.add(b.trait)
    return { id: b.id, stretch: stretch && s.skills[k] < 2 }
  })
  return { bullets, tone: 'plain' }
}

const HABITS = ['script', 'coldcalls', 'portfolio', 'dashboard', 'oncall', 'budget', 'fridayplan', 'memo', 'recap', 'templates', 'alerts', 'referrals', 'flashcards', 'mock', 'followups', 'chorechart', 'bedtime', 'sidegig', 'mealprep', 'focusblock', 'lunchwalk', 'winsemail', 'nightclass', 'nomeetings', 'radar', 'standup']
/** Once there is a job, habits that earn money take over from ones that find work. */
const EARNING = ['sidegig', 'regulars', 'mealprep', 'bedtime', 'chorechart']
function habit(s: RunState): Action | undefined {
  const want = s.job && !s.career ? EARNING : HABITS
  const ready = (x: string) => E.routineUnlocked(s, x) && s.cash >= ROUTINES[x].cost
  if (s.routines.active.length < E.routineSlots(s)) {
    const on = want.find((x) => s.routines.owned.includes(x) && !s.routines.active.includes(x))
    if (on) return { type: 'toggleRoutine', id: on }
    const id = want.find((x) => !s.routines.owned.includes(x) && ready(x))
    return id ? { type: 'installRoutine', id } : undefined
  }
  const off = s.routines.active.find((x) => !want.includes(x))
  return off && want.some((x) => s.routines.owned.includes(x) || ready(x)) && want !== HABITS ? { type: 'toggleRoutine', id: off } : undefined
}

/** What a planner buys, best first. Others buy what catches their eye. */
const WISH = ['calculator', 'camera', 'keyboard', 'whiteboard', 'typewriter', 'glasses', 'hotline', 'screens', 'battery', 'boots', 'ebike', 'headphones', 'topper', 'cards', 'suit', 'espresso', 'kettle', 'notebook', 'chair', 'horseshoe', 'lamp', 'watch', 'cabin', 'coach']
function shop(s: RunState, savvy: boolean): Action | undefined {
  // Things take a while to pay for themselves, so nobody shops in the last weeks.
  if (s.act === 1 && s.day > 42) return
  const open = GEAR.filter((g) => !s.gear.includes(g.id) && (!g.act || g.act === s.act) && E.opened(s, g))
  const g = savvy ? WISH.map((id) => open.find((x) => x.id === id)).find((x) => x) : open[0]
  return g && s.cash >= g.cost + (s.act === 1 ? 60 : 400) && (!savvy || !s.job || s.act === 2 || g.cost < 700) ? { type: 'buyGear', id: g.id } : undefined
}
/** Evenings that are not about the hunt: a hobby, a post, a date. */
function offTheClock(s: RunState, st: Style, r: R): Action | undefined {
  // With a job, nights are free, and nobody sits out four slots in a row.
  if (!s.job && rand(r) > 0.35 + st.savvy * 0.3) return
  const now = E.turnNo(s)
  if (s.energy >= 10 && s.cash > 80) {
    if (!s.partner && s.matches.length) return { type: 'askOut', match: Math.max(0, s.matches.findIndex((m) => st.savvy > 0.7 && ['accountant', 'actor', 'teacher'].includes(m.kind) || !!PARTNER[m.kind].needs)) }
    if (!s.partner) return { type: 'findDates' }
    if (s.partner.last < now) return { type: 'date', idea: s.cash > 1200 ? 1 : 0 }
  }
  if (s.online.posted < now && rand(r) < 0.6) return { type: 'post', style: st.savvy > 0.7 ? (['demo', 'deal', 'reveal'] as const).find((k) => E.opened(s, POSTS[k])) ?? 'story' : pick(r, ['advice', 'story', 'hot'] as const) }
  const mine = Object.keys(s.hobbies).filter((id) => s.hobbies[id] < 15)
  const want = st.savvy > 0.7 ? ['woodwork', 'running', 'chess'] : mine.length ? mine : HOBBIES.filter((h) => E.opened(s, h)).map((h) => h.id)
  const id = st.savvy > 0.7 ? want.find((x) => (s.hobbies[x] ?? 0) < 15) : pick(r, want)
  return id && (s.hobbies[id] !== undefined || Object.keys(s.hobbies).length < 3) ? { type: 'hobby', id } : undefined
}

export function decide(s: RunState, st: Style, r: R): Action {
  const c = s.career
  const main = PATHS[s.path].skills
  const savvy = rand(r) < st.savvy
  switch (s.phase) {
    case 'break': {
      const want = ['cart', 'podcast', 'planner', 'blazer', 'tutor', 'shoes', 'refund', 'algorithm', 'lateshift', 'sponsor', 'plant', 'visible', 'flow', ...(s.job ? ['d-coat', 'd-lease', 'd-tips'] : ['d-posture', 'd-click', 'd-index', 'd-chat', 'd-typo', 'd-tip', 'd-wifi', 'd-wave']), 'w-praise', 'w-nap', 'w-early', 'w-keys', 'w-chair']
      const good = want.find((w) => s.breakChoices.includes(w))
      return { type: 'pickBreak', id: savvy && good ? good : pick(r, s.breakChoices) }
    }
    case 'event': return { type: 'choose', index: rand(r) < 0.5 ? 0 : 1 }
    case 'morning': return { type: 'startDay' }
    case 'story': return { type: 'finishStory', choice: rand(r) < 0.5 ? 0 : 1 }
    case 'review': {
      const g = s.career!.goalChoices
      const want = ['steady', 'grow', 'people', 'loved', 'ship', 'calm']
      return { type: 'chooseGoal', index: savvy ? g.indexOf(want.find((w) => g.includes(w))!) : Math.floor(rand(r) * g.length) }
    }
    case 'negotiate': {
      const n = s.negotiation!
      const order = ['quiet', 'evidence', 'ask10', 'ask20', 'ask30'] as const
      const next = order.find((m) => !n.used.includes(m) && (m === 'quiet' || n.patience > 2) && !(m === 'ask10' && n.offer >= n.base * 1.1))
      return { type: 'negotiate', move: n.over || !next || !savvy ? 'done' : next }
    }
    case 'drill': return { type: 'finishDrill', right: rand(r) < (st.savvy > 0.7 ? 0.92 : 0.6) }
    case 'stage': {
      const { stay, friends } = E.couches(s)
      return { type: 'moveCouch', contact: friends.length && (!stay || s.patience < 60) ? friends[0].id : null }
    }
    case 'movein': return { type: 'enterAct2' }
    case 'interview': {
      const iv = s.interview!
      const n = iv.game.rounds.length
      let miss = 1 - (st.play[0] + rand(r) * (st.play[1] - st.play[0]))
      // A hint takes about half the doubt out of a round. Charm saves the ones that go wrong anyway.
      miss *= 1 - Math.min(1, (iv.hints ?? 0) / n) * 0.5
      if (iv.retry) miss *= 1 - 0.6 / n
      miss *= 1 - (iv.saves ?? []).filter(Boolean).length / n
      return { type: 'finishInterview', score: 1 - miss }
    }
    case 'networking': {
      const i = s.networking!.guests.findIndex((g) => !g.result)
      if (i < 0 || s.networking!.social <= 0) return { type: 'leaveNetworking' }
      const g = s.networking!.guests[i]
      if (s.networking!.hints && (g.out?.length ?? 0) < 2) return { type: 'hint', guest: i }
      return { type: 'chat', guest: i, topic: rand(r) < 0.5 + st.savvy * 0.45 ? g.interest : pick(r, g.topics.filter((t) => !g.out?.includes(t))) }
    }
  }
  const gig = (): Action => {
    const open = s.shifts.filter((x) => s.energy >= E.shiftTerms(s, x).energy)
    if (!open.length) return { type: 'goHome' }
    const worth = (x: string) => E.shiftTerms(s, x).pay - E.shiftTerms(s, x).energy * 0.5 + (SHIFT[x].study ? (s.job ? 0 : 12) : 0) + (SHIFT[x].meet && !s.job ? 8 : 0)
    return { type: 'gig', shift: savvy ? [...open].sort((a, b) => worth(b) - worth(a))[0] : pick(r, open) }
  }
  // A planner holds as many jobs as the day allows while there is time for them to pay. Others stop at two.
  const more = !c && !!s.job && s.day < 46 && E.roomForJob(s) && E.jobsOf(s).length < (savvy ? 9 : 2)
  if (c && s.sideJobs.length && (c.level > 0 || c.stress > 45) && (s.phase === 'day' || s.phase === 'night')) return { type: 'quitJob', listing: s.sideJobs[0].listing.id }
  if (!c) {
    if (s.challenge?.state === 'offered') return { type: 'answerChallenge', accept: true }
    const offer = s.apps.find((a) => a.status === 'offer')
    if (offer && (!s.job || more)) return offer.haggled || !savvy ? { type: 'acceptOffer', listing: offer.listing.id } : { type: 'haggle', listing: offer.listing.id }
    if (s.job) {
      const apt = s.apartments.find((a) => a.deposit <= s.cash)
      if (apt) return { type: 'signLease', apartment: apt.id }
    }
  }
  if (st.drafts && s.ai && !c && !s.drafting && s.phase === 'day' && !s.applyCredit) return { type: 'toggleDrafting' }
  const wants = shop(s, savvy)
  if (wants) return wants
  if (s.phase === 'day') {
    if (s.slots <= 0) return { type: 'goHome' }
    if (c) {
      const next = E.HOMES[c.home]
      if (next && s.cash > next.cost + 300) return { type: 'upgradeHome' }
      if (!c.project) return { type: 'pickProject', index: savvy ? 1 : Math.floor(rand(r) * 3) }
      if (!E.promotionBlockers(s).length) return { type: 'promotion' }
      if (c.members.length && !c.delegating && c.teamMorale > 50) return { type: 'toggleDelegate' }
      if (c.members.length && c.delegating && c.teamMorale < 40) return { type: 'mentor' }
      if (savvy && E.layoffNear(c) && E.layoffRisk(s) > 0.15 && c.stress < 85) return { type: 'politics' }
      if (c.standing < (st.savvy > 0.7 ? 62 : 40)) return { type: 'politics' }
      if (c.hopOffer && c.perf >= 60 && E.topSkill(s) >= E.PROMOTION[c.level].skill) return { type: 'takeHop' }
      if (c.rival && !c.rival.ally && !c.rival.asked && rand(r) < 0.35) return { type: 'rival', move: 'befriend' }
      if (c.rival && !c.rival.ally && c.rival.perf > (st.savvy > 0.7 ? 65 : 80) && c.stress < 80) return { type: 'rival', move: 'compete' }
      if (c.stress > (st.savvy > 0.7 ? 75 : 88)) return { type: 'goHome' }
      if (c.perf >= 100 && c.standing < E.PROMOTION[c.level].standing + 5) return { type: 'politics' }
      return { type: 'work' }
    }
    const ready = s.apps.find((a) => E.interviewOpen(s, a))
    if (ready && (!s.job || more) && s.energy >= 10) return { type: 'startInterview', listing: ready.listing.id }
    if (s.job && !s.apartments.length && s.cash > 850) return { type: 'viewApartments' }
    if (s.job && !(more && savvy) || s.cash < 30) return gig()
    const open = s.apps.filter((a) => a.status === 'sent' || a.status === 'interview').length
    // A careful reader skips the fake jobs, so they apply one at a time.
    const real = s.listings.filter((l) => !l.ghost)
    const reads = s.ai && savvy
    const ranked = (reads ? real : [...s.listings]).sort((a, b) => E.resumeMatch(s, b).score - E.resumeMatch(s, a).score)
    if (ranked.length && (s.applyCredit > 0 || (open < 6 && ranked.length >= 2 && s.energy >= 8))) return reads ? { type: 'apply', listing: ranked[0].id } : savvy || rand(r) < 0.6 ? { type: 'applyBest' } : { type: 'apply', listing: pick(r, s.listings).id }
    if (s.day === s.networkingDay && s.energy >= 12 && s.cash > 30 && rand(r) < 0.6) return { type: 'network' }
    if (open < 4 && !ranked.length && s.energy >= 5) return { type: 'browse' }
    if (s.energy >= E.gigEnergy(s) + (savvy ? 12 : 0)) return gig()
    return { type: 'goHome' }
  }
  // night
  if (s.slots <= 0) return { type: 'sleep' }
  if (c) {
    const need = E.PROMOTION[c.level]
    if (!need) return { type: 'sleep' }
    const auto = habit(s)
    if (auto) return auto
    if (c.stress > (s.slots >= 3 ? 35 : 60)) return { type: 'rest' }
    const fun = offTheClock(s, st, r)
    if (fun) return fun
    const k = [...main].sort((a, b) => s.skills[b] - s.skills[a])[0]
    if (s.skills[k] < need.skill) return { type: 'study', skill: k }
    if (s.skills.talk < need.talk) return { type: 'study', skill: 'talk' }
    if (c.perf >= 60 && !c.hopOffer && rand(r) < 0.4) return { type: 'recruiterCall' }
    return c.stress > 20 ? { type: 'rest' } : { type: 'study', skill: 'talk' }
  }
  // Somebody has to want you there for the second month.
  const plan = s.day > 12 && s.day <= E.STAGE_DAY && !E.couches(s).friends.length
  if (s.energy >= 9 && s.patience < (plan && s.day > 22 ? E.STAY_PATIENCE + 6 : 20) && rand(r) < 0.4 + st.savvy * 0.6) return { type: 'chores' }
  if (s.energy < (savvy ? 45 : 25) || s.morale < 30) return { type: 'rest' }
  const ahead = s.apps.find((a) => a.status === 'interview' && !a.prep)
  if (ahead && (!s.job || more) && s.energy >= 20 && rand(r) < st.savvy) return { type: 'prep', listing: ahead.listing.id }
  const auto = habit(s)
  if (auto) return auto
  if (s.bullets.length < 4) return { type: 'saveResume', ...bestResume(s, st.savvy < 0.7 && rand(r) < 0.25) }
  const close = plan && [...s.contacts].sort((a, b) => b.talks - a.talks).find((x) => x.usedDay < s.day)
  if (close && rand(r) < 0.5) return { type: 'message', contact: close.id }
  const fun = offTheClock(s, st, r)
  if (fun) return fun
  const warm = s.contacts.find((x) => x.usedDay < s.day - 1)
  if (warm && !s.job && rand(r) < 0.35) return { type: 'message', contact: warm.id }
  if (s.job) return { type: s.energy >= 30 && E.chorePay(s) ? 'chores' : s.energy < 80 ? 'rest' : 'sleep' }
  const weakest = [...main, 'talk' as const].sort((a, b) => s.skills[a] - s.skills[b])[0]
  return { type: 'study', skill: savvy ? weakest : pick(r, [...main, 'talk' as const]), deep: s.energy >= 35 && rand(r) < 0.4 + st.savvy * 0.6 }
}

/** Career after career in the AI job market, starting from the save of someone who has just won. */
export function playPlus(path: PathId, st: Style, seed: number, maxRuns = 12, opts: Parameters<typeof E.newRun>[4] = {}) {
  let { meta } = playCareer(path, EXPERT, seed)
  const r = { rng: seed ^ 0x7654321 }
  const runs: RunState[] = []
  while (runs.length < maxRuns && meta.wins === 1) {
    const s = playRun(meta, path, st, seed * 6007 + runs.length * 50021, { ai: true, ...opts })
    runs.push(s)
    meta = spendXp(E.recordRun(meta, s), r)
  }
  return { meta, runs }
}
/** Roughly how many taps an action takes on a phone, mini-games included. */
export function taps(s: RunState, a: Action): number {
  if (a.type === 'finishInterview') return s.interview ? 2 + (s.interview.game.kind === 'star' ? 6 : 2) * s.interview.game.rounds.length : 0
  if (a.type === 'chat') return 2
  if (a.type === 'finishDrill') return 2
  if (a.type === 'finishStory') return 6
  return 1
}
export const tapCount = { taps: 0, interviews: 0, runs: 0 }
export function playRun(meta: Meta, path: PathId, st: Style, seed: number, opts: Parameters<typeof E.newRun>[4] = {}): RunState {
  if (meta.runs === 0) tapCount.runs++
  let s = E.newRun(meta, path, E.nextFriend(meta, seed), seed, opts)
  const r = { rng: seed ^ 0x5bd1e995 }
  let stuck = 0
  for (let i = 0; i < 6000 && s.phase !== 'ended'; i++) {
    const action = decide(s, st, r)
    if (meta.runs === 0 && s.act === 1) { tapCount.taps += taps(s, action); if (action.type === 'startInterview') tapCount.interviews++ }
    const next = E.reduce(s, action)
    if (next === s || (next.slots === s.slots && next.phase === s.phase && next.toast?.tone === 'bad')) {
      // A refused action: move time forward as a person would.
      if (++stuck > 3) s = E.reduce(next, { type: s.phase === 'day' ? 'goHome' : 'sleep' })
      else s = next
    } else {
      stuck = 0
      s = next
    }
  }
  return s
}

/** Any legal-looking action at random. Used to look for crashes and dead ends. */
export function randomAction(s: RunState, r: R): Action {
  const l = s.listings.length ? pick(r, s.listings).id : 0
  const app = s.apps.length ? pick(r, s.apps).listing.id : 0
  const skill = pick(r, pathSkills(s.path))
  const g = s.networking ? Math.floor(rand(r) * s.networking.guests.length) : 0
  return pick<Action>(r, [
    { type: 'pickBreak', id: s.breakChoices[0] ?? '' }, { type: 'choose', index: Math.floor(rand(r) * 2) }, { type: 'startDay' }, { type: 'goHome' }, { type: 'sleep' },
    { type: 'browse' }, { type: 'apply', listing: l }, { type: 'gig' }, { type: 'applyBest' }, { type: 'toggleDrafting' }, { type: 'prep', listing: app }, { type: 'finishDrill', right: rand(r) < 0.5 }, { type: 'viewApartments' }, { type: 'signLease', apartment: s.apartments[0]?.id ?? 0 }, { type: 'enterAct2' },
    { type: 'startInterview', listing: app }, { type: 'finishInterview', score: rand(r) }, { type: 'acceptOffer', listing: app }, { type: 'acceptOffer', listing: app, quit: s.job?.listing.id }, { type: 'quitJob', listing: s.sideJobs[0]?.listing.id ?? s.job?.listing.id ?? 0 }, { type: 'declineOffer', listing: app }, { type: 'haggle', listing: app },
    { type: 'negotiate', move: pick(r, ['quiet', 'evidence', 'ask10', 'ask20', 'ask30', 'done'] as const) }, { type: 'finishStory', choice: Math.floor(rand(r) * 2) }, { type: 'rival', move: pick(r, ['befriend', 'compete'] as const) }, { type: 'chooseGoal', index: Math.floor(rand(r) * 3) },
    { type: 'network' }, { type: 'chat', guest: g, topic: s.networking?.guests[g].topics[Math.floor(rand(r) * 3)] ?? 'music' }, { type: 'leaveNetworking' }, { type: 'hint', guest: g },
    { type: 'study', skill, deep: rand(r) < 0.5 }, { type: 'saveResume', ...bestResume(s, rand(r) < 0.5) }, { type: 'message', contact: s.contacts[0]?.id ?? 0 }, { type: 'chores' }, { type: 'rest' },
    { type: 'installRoutine', id: pick(r, Object.keys(ROUTINES)) }, { type: 'toggleRoutine', id: pick(r, Object.keys(ROUTINES)) },
    { type: 'answerChallenge', accept: rand(r) < 0.7 }, { type: 'pickProject', index: 0 }, { type: 'work' }, { type: 'politics' }, { type: 'mentor' }, { type: 'toggleDelegate' },
    { type: 'promotion' }, { type: 'recruiterCall' }, { type: 'takeHop' }, { type: 'upgradeHome' },
    { type: 'moveCouch', contact: null }, { type: 'moveCouch', contact: s.contacts.find(E.isFriend)?.id ?? null }, { type: 'buyGear', id: pick(r, GEAR).id }, { type: 'hobby', id: pick(r, HOBBIES).id }, { type: 'post', style: pick(r, ['advice', 'story', 'hot'] as const) },
    { type: 'findDates' }, { type: 'askOut', match: Math.floor(rand(r) * 3) }, { type: 'date', idea: Math.floor(rand(r) * 3) },
  ])
}

/** Buys lessons the way a player would: cheapest useful one first. */
export function spendXp(meta: Meta, r: R): Meta {
  for (;;) {
    const open = LESSONS.filter((l) => E.lessonStatus(meta, l.id).canBuy)
    if (!open.length) return meta
    meta = E.buyLesson(meta, pick(r, open).id)
  }
}
export function playCareer(path: PathId, st: Style, seed: number, maxRuns = 25, opts: Parameters<typeof E.newRun>[4] = {}) {
  let meta = E.newMeta()
  const r = { rng: seed ^ 0x1234567 }
  const runs: RunState[] = []
  while (runs.length < maxRuns && !meta.wins) {
    const s = playRun(meta, path, st, seed * 7919 + runs.length * 104729, opts)
    runs.push(s)
    meta = spendXp(E.recordRun(meta, s), r)
  }
  return { meta, runs }
}
