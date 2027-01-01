import { DEPOSIT } from './act1'
import { layoffNear, layoffRisk } from './rivals'
import { promotionBlockers, topSkill, PROMOTION } from './act2'
import { interviewOpen, PREP_POINTS, resumeMatch } from './hiring'
import { routineUnlocked } from './run'
import { hasRoutine, routineSlots } from './helpers'
import { COMPANY, SKILLS } from '../content'
import { lessonStatus } from './meta'
import type { Meta, RunState, SkillId } from './types'

/** One line on the most useful thing to do next. It also names the current bottleneck. */
export function advice(s: RunState): string {
  const c = s.career
  if (c) {
    if (c.stress > 70) return 'Stress is the danger now. Spend evenings resting before burnout ends the run.'
    if (c.standing < 25) return 'Your standing is low. Get coffee with someone important before they "restructure".'
    if (layoffNear(c) && layoffRisk(s) > 0.15) return `Layoffs are close, and your risk is ${Math.round(layoffRisk(s) * 100)}%. Coffee with a boss lowers it.`
    if (c.rival && !c.rival.ally && c.rival.perf >= 75 && s.phase === 'day') return `${c.rival.name} is about to take your promotion. ${c.rival.bot ? 'Outshine it, or take charge of it.' : 'Outshine them, or win them over.'}`
    if (!c.project && s.phase === 'day') return 'Pick a project. Bigger ones earn more performance but need more weeks.'
    if (!promotionBlockers(s).length) return s.phase === 'night' ? 'You are ready for the next title. Rest up and ask next week.' : 'You are ready. Ask for the promotion.'
    if (c.members.length && !c.delegating && s.phase === 'day') return 'You cannot do it all now. Delegate, and keep an eye on team morale.'
    if (c.perf > 60 && topSkill(s) < PROMOTION[c.level].skill) return `Your work is good. Study a career skill to ${PROMOTION[c.level].skill} for the next title.`
    if (s.phase === 'night') return 'Evenings are yours. Rest to shed stress, or study for the next title.'
    return 'Finish projects for performance, keep standing up, and keep stress down.'
  }
  const offer = s.apps.find((a) => a.status === 'offer')
  if (offer && !s.job) return 'You have an offer. Accept it in Jobs, or ask for more first.'
  const interview = s.apps.find((a) => interviewOpen(s, a))
  if (interview && s.phase === 'day') return 'An interview is waiting. Go today: late means missed.'
  if (s.patience < 25) return 'Your friend is running out of patience. Do some chores tonight.'
  const low = Math.min(...(s.apartments.length ? s.apartments.map((a) => a.deposit) : [DEPOSIT * 0.8]))
  if (s.job && s.cash >= low) return s.apartments.length ? 'You can afford a deposit. Sign a lease on the Today tab.' : 'You have a job and savings. Go and view apartments.'
  if (s.job) return `Save about $${low.toLocaleString('en-US')} for a deposit. Every gig and payday counts.`
  if (s.phase === 'night') {
    const ahead = !s.job && s.apps.find((a) => a.status === 'interview' && !a.prep)
    if (ahead && s.slots > 0) return `Prepare for ${COMPANY[ahead.listing.company].name} tonight. You will know what to expect, and it is worth ${PREP_POINTS} points.`
    if (routineUnlocked(s, 'alerts') && !s.routines.owned.length) return 'Searching by hand eats your day. Set up job alerts in Routines.'
    if (routineUnlocked(s, 'templates') && !hasRoutine(s, 'templates') && s.routines.active.length < routineSlots(s)) return 'Applying is the slow part now. Resume templates would help.'
    if (s.bullets.length < 4) return 'Your resume has room. Add lines that match the jobs you want.'
    return 'Evenings are for study. Better skills mean more replies and easier interviews.'
  }
  if (!s.listings.length) return 'The board is empty. Search for listings.'
  const best = Math.max(...s.listings.map((l) => resumeMatch(s, l).score))
  if (best < 0.45) return 'Nothing fits your resume well. Apply to the best match, and fix the resume tonight.'
  if (s.cash < 40) return 'Money is tight. A gig keeps food on the table.'
  if (s.ai) return 'Read before you apply. Some of these jobs are not real, and a contact who works there can tell you.'
  return 'Apply to your best matches. You will hear back in 1 to 3 days.'
}

export interface LookBack { good: string[]; bottleneck: string; lesson: string | null }
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** What went well in a finished run, what held it back, and the Life Lesson that would help most. */
export function lookBack(s: RunState, meta: Meta): LookBack {
  const good: string[] = []
  const n = s.counts
  const interviews = s.apps.filter((a) => a.round > 1 || ['interview', 'offer', 'hired'].includes(a.status) || a.note.includes('needed') || a.note.startsWith('So close') || a.note.startsWith('They asked')).length
  const best = (Object.entries(s.skills) as [SkillId, number][]).sort((a, b) => b[1] - a[1])[0]
  if (s.career?.goalsMet) good.push(`You met ${plural(s.career.goalsMet, 'quarterly goal')}.`)
  if (n.interviewWin) good.push(`You passed ${plural(n.interviewWin, 'interview')}.`)
  if (s.contacts.length >= 2) good.push(`You know ${plural(s.contacts.length, 'new person', 'new people')}.`)
  if (best[1] >= 3) good.push(`${SKILLS[best[0]].name} reached level ${best[1]}.`)
  if (s.routines.owned.length) good.push(`You had ${plural(s.routines.owned.length, 'routine')} doing the boring parts.`)
  if (s.challengesDone) good.push(`You finished ${plural(s.challengesDone, 'recruiter challenge')}.`)

  const [bottleneck, wanted]: [string, string[]] = (() => {
    switch (s.end?.reason) {
      case 'executive': return ['Nothing. You made it.', []]
      case 'burnout': return ['Stress. Rest two evenings in a row whenever it passes 60.', ['boundaries', 'guest']]
      case 'laidoff': return ['Standing. Coffee with a boss before a layoff round cuts your risk the most.', ['calm', 'muscle', 'boundaries']]
      case 'patience': return ['Your friend ran out of patience. One evening of chores buys about a week.', ['guest']]
    }
    if (s.act === 2) return ['You still had road ahead of you.', ['boundaries', 'calm']]
    if (s.job) return ['Money. You had the job, but not the deposit in time.', ['sock', 'rates', 'deposit']]
    if (s.milestones.includes('firstOffer')) return ['Time. The offer came, but you never started.', ['draft', 'calm']]
    if (n.apply < 12) return [`Too few applications. You sent ${n.apply}, and strong runs send 30 or more.`, ['stamina', 'routine', 'draft']]
    if (interviews < n.apply * 0.2) return [`Replies. Only ${interviews} of ${n.apply} applications led to an interview. Match your resume to the listing first.`, ['draft', 'oldfriend', 'muscle']]
    return [`Interviews. You got ${interviews} and passed ${n.interviewWin}. Study the skills on the listing before you go.`, ['muscle', 'calm', 'focus']]
  })()
  // The first one they can learn now, or else the one to save up for.
  const open = wanted.map((id) => ({ id, ...lessonStatus(meta, id) })).filter((l) => !l.maxed && !l.locked)
  const lesson = (open.find((l) => l.canBuy) ?? open[0])?.id ?? null
  return { good: good.slice(0, 3), bottleneck, lesson }
}
