import { advanceProject, beginPromotion, HOMES, promotionBlockers, PROMOTION, recruiterCall, topSkill, workOutput, workStress } from './act2'
import { finish, spend } from './act1'
import { clamp, mod, multi, tally, toast } from './helpers'
import { pick } from './rng'
import { chooseGoal, countGoal, faceRival } from './rivals'
import type { Action, RunState } from './types'

export const coffeeStanding = (s: RunState) => Math.round((9 + s.skills.talk * 1.2 + mod(s, 'politics')) * multi(s, 'charm'))

/** Act 2 actions. Returns null when the action isn't one of them. */
export function reduceWork(prev: RunState, s: RunState, a: Action): RunState | null {
  const day = s.phase === 'day'
  const night = s.phase === 'night'
  const c = s.career
  switch (a.type) {
    case 'pickProject':
      if (!c || !day || c.project || !c.options[a.index]) return prev
      c.project = c.options[a.index]
      c.options = []
      return s
    case 'work':
      if (!c || !day || !c.project || !spend(s, 0)) return finish(prev, s)
      c.stress = clamp(c.stress + workStress(s))
      tally(s, 'work')
      if (!advanceProject(s, workOutput(s))) toast(s, pick(s, ['Good progress. Nobody said "circle back".', 'You found a quiet room and used it.', 'Two hours of work in only five hours.']), 'plain')
      return s
    case 'politics': {
      if (!c || !day || !spend(s, 0)) return finish(prev, s)
      const gain = coffeeStanding(s)
      tally(s, 'politics')
      c.standing = clamp(c.standing + gain)
      c.stress = clamp(c.stress + 3)
      toast(s, `Coffee with someone important. You laughed at the right time. Standing +${gain}.`, 'good')
      return s
    }
    case 'mentor':
      if (!c || !day || !c.members.length || !spend(s, 0)) return finish(prev, s)
      countGoal(c, 'support')
      tally(s, 'mentor')
      c.teamMorale = clamp(c.teamMorale + 24)
      c.standing = clamp(c.standing + 2)
      toast(s, 'You listened to your team for an hour. It was the whole trick. Team morale +24.', 'good')
      return s
    case 'toggleDelegate':
      if (!c || !c.members.length) return prev
      c.delegating = !c.delegating
      return s
    case 'promotion':
      if (!c || !day || promotionBlockers(s).length || !spend(s, 0)) return finish(prev, s)
      beginPromotion(s, false)
      return s
    case 'recruiterCall':
      if (!c || !night || c.hopOffer || !spend(s, 0)) return finish(prev, s)
      tally(s, 'calls')
      recruiterCall(s)
      return s
    case 'takeHop': {
      // Outside offers skip standing and some performance, but still want the skills.
      if (!c || !day || !c.hopOffer || c.perf < 60 || topSkill(s) < PROMOTION[c.level].skill || !spend(s, 0)) return finish(prev, s)
      beginPromotion(s, true)
      return s
    }
    case 'upgradeHome': {
      const next = c && HOMES[c.home]
      if (!c || !next || s.cash < next.cost) return prev
      s.cash -= next.cost
      c.home++
      c.rent += next.rent
      c.calm += next.calm - HOMES[c.home - 2].calm
      toast(s, `${next.name}. You carried the plant in first.`, 'good')
      return s
    }
    case 'rival':
      if (!c?.rival || !day || (a.move === 'befriend' && (c.rival.asked || c.rival.ally)) || (a.move === 'compete' && c.rival.ally) || !spend(s, 0)) return finish(prev, s)
      tally(s, 'rival')
      faceRival(s, a.move)
      return s
    case 'chooseGoal':
      return s.phase === 'review' && chooseGoal(s, a.index) ? s : prev
  }
  return null
}
