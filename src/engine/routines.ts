import { COMPANIES, COMPANY, PATHS, ROUTINES } from '../content'
import { addStudy, clamp, hasRoutine, inReach, MASTERY, mastered, mod, multi, news, routinePower } from './helpers'
import { makeListing, sendApplication } from './hiring'
import { toInterview } from './outcome'
import { pick } from './rng'
import type { RunState } from './types'

export const routineUnlocked = (s: RunState, id: string) => ROUTINES[id].act === s.act && ROUTINES[id].have(s) >= ROUTINES[id].need
export const routinesFor = (s: RunState) => Object.keys(ROUTINES).filter((id) => ROUTINES[id].act === s.act && inReach(s, ROUTINES[id]))

/** One more day or week of everything that is on. */
function practise(s: RunState) {
  for (const id of s.routines.active) {
    s.routineDays[id] = (s.routineDays[id] ?? 0) + 1
    if (mastered(s, id) && s.routineDays[id] === MASTERY) news(s, `"${ROUTINES[id].name}" is second nature now. It does half as much again.`, true)
  }
}

/** What routines do overnight on the couch. Plain modifiers are in content/routines.ts. */
export function morningRoutines(s: RunState) {
  practise(s)
  const p = (id: string) => (hasRoutine(s, id) ? routinePower(s, id) : 0)
  for (let i = 0; i < 2 * p('alerts'); i++) s.listings.push(makeListing(s))
  s.morale = clamp(s.morale + Math.round(5 * p('walk') + 2 * p('mealprep') + mod(s, 'dayMorale')))
  if (p('flashcards')) {
    const weak = [...PATHS[s.path].skills].sort((a, b) => s.skills[a] + (s.study[a] ?? 0) / 10 - s.skills[b] - (s.study[b] ?? 0) / 10)[0]
    addStudy(s, weak, 0.3 * p('flashcards'))
  }
  if (p('sidegig') && s.energy >= 9) {
    const pay = Math.round(30 * p('sidegig') * multi(s, 'pay'))
    s.cash += pay
    s.energy -= 9
    news(s, `Your standing gig paid $${pay}.`, true)
  }
  if (p('autoapply')) {
    const sent = s.listings.slice(0, 2 * p('autoapply'))
    for (const l of sent) sendApplication(s, l, true)
    if (sent.length) news(s, `Your script sent ${sent.length} application${sent.length > 1 ? 's' : ''} overnight.`, true)
  }
  const warm = s.contacts.filter((c) => c.warmth >= 2)
  if (p('referrals') && warm.length && s.day % (mastered(s, 'referrals') ? 3 : 4) === 0) {
    const c = pick(s, warm)
    const app = sendApplication(s, makeListing(s, c.company, true))
    app.willReply = true
    toInterview(s, app, 1)
    news(s, `${c.name} walked your resume to ${COMPANY[c.company].name}. Interview by tomorrow evening.`)
  }
  if (p('coffeelist') && s.contacts.length && s.day % (mastered(s, 'coffeelist') ? 2 : 3) === 0) {
    const c = pick(s, s.contacts)
    if (c.warmth < 2) {
      c.warmth++
      news(s, `Your coffee list reached ${c.name}. They would refer you now.`, true)
    } else {
      s.listings.push(makeListing(s, c.company, true))
      news(s, `${c.name} sent you a listing at ${COMPANY[c.company].name}, over coffee.`, true)
    }
  }
}

/** What routines do over a weekend at work. */
export function weeklyRoutines(s: RunState) {
  practise(s)
  const c = s.career!
  const p = (id: string) => (hasRoutine(s, id) ? routinePower(s, id) : 0)
  if (p('nightclass')) addStudy(s, [...PATHS[s.path].skills].sort((a, b) => s.skills[b] - s.skills[a])[0], 0.6 * p('nightclass'))
  if (p('toastclub')) addStudy(s, 'talk', 0.6 * p('toastclub'))
  if (p('savings')) {
    const grew = Math.round(Math.min(300, s.cash * 0.04) * p('savings'))
    s.cash += grew
    if (grew) news(s, `The money you forgot about made $${grew}.`, true)
  }
  if (p('headhunter') && !c.hopOffer && c.level < 4 && c.week % (mastered(s, 'headhunter') ? 4 : 5) === 0) {
    c.hopOffer = pick(s, COMPANIES.filter((x) => x.id !== c.company)).id
    news(s, `Your headhunter called: ${COMPANY[c.hopOffer].name} wants to meet you about a bigger job.`)
  }
}
/** An extra slot every other week, or every week once it is second nature. */
export const guarded = (s: RunState) => (hasRoutine(s, 'assistant') && (mastered(s, 'assistant') || s.career!.week % 2 === 0) ? 1 : 0)
