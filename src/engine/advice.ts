import { layoffNear, layoffRisk } from './rivals'
import { promotionBlockers, topSkill, PROMOTION } from './act2'
import { interviewOpen, resumeMatch } from './hiring'
import { routineUnlocked } from './run'
import { hasRoutine, routineSlots } from './helpers'
import type { RunState } from './types'

/** One line on the most useful thing to do next. It also names the current bottleneck. */
export function advice(s: RunState): string {
  const c = s.career
  if (c) {
    if (c.stress > 70) return 'Stress is the danger now. Spend evenings resting before burnout ends the run.'
    if (c.standing < 25) return 'Your standing is low. Get coffee with someone important before they "restructure".'
    if (layoffNear(c) && layoffRisk(s) > 0.15) return `Layoffs are close, and your risk is ${Math.round(layoffRisk(s) * 100)}%. Coffee with a boss lowers it.`
    if (c.rival && !c.rival.ally && c.rival.perf >= 75 && s.phase === 'day') return `${c.rival.name} is about to take your promotion. Outshine them, or win them over.`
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
  const low = Math.min(...(s.apartments.length ? s.apartments.map((a) => a.deposit) : [2000]))
  if (s.job && s.cash >= low) return s.apartments.length ? 'You can afford a deposit. Sign a lease on the Today tab.' : 'You have a job and savings. Go and view apartments.'
  if (s.job) return `Save about $${low.toLocaleString('en-US')} for a deposit. Every gig and payday counts.`
  if (s.phase === 'night') {
    if (routineUnlocked(s, 'alerts') && !s.routines.owned.length) return 'Searching by hand eats your day. Set up job alerts in Routines.'
    if (routineUnlocked(s, 'templates') && !hasRoutine(s, 'templates') && s.routines.active.length < routineSlots(s)) return 'Applying is the slow part now. Resume templates would help.'
    if (s.bullets.length < 4) return 'Your resume has room. Add lines that match the jobs you want.'
    return 'Evenings are for study. Better skills mean more replies and easier interviews.'
  }
  if (!s.listings.length) return 'The board is empty. Search for listings.'
  const best = Math.max(...s.listings.map((l) => resumeMatch(s, l).score))
  if (best < 0.45) return 'Nothing fits your resume well. Apply to the best match, and fix the resume tonight.'
  if (s.cash < 40) return 'Money is tight. A gig keeps food on the table.'
  return 'Apply to your best matches. You will hear back in 1 to 3 days.'
}
