import { bulletTier, EVENT, FRIEND_STORIES, SKILLS } from '../content'
import { pickEvent } from './events'
import { offerBreaks, takeBreak } from './upgrades'
import { beginDay, COST, finish, nextDay, reduceAct1, spend, studyPoints } from './act1'
import * as A2 from './act2'
import { makeDrill } from './drills'
import { unlocksOf } from './unlocks'
import { addStudy, applyEffect, clamp, maxEnergy, mod, restGain, studyNeed, tally, toast } from './helpers'
import { endRun, progressChallenge } from './outcome'
import { rand } from './rng'
import { countGoal } from './rivals'
import { reduceLife } from './life'
import { nightSlots } from './run'
import { reduceWork } from './work'
import type { Action, RunState, SkillId } from './types'

/** Days on which a friend's story can move forward, once you are home. */
const STORY_DAYS = [4, 16, 27]
export function storyReady(s: RunState) {
  const due = STORY_DAYS.filter((d) => s.day >= d).length
  return s.act === 1 && !s.host && s.patience >= 30 && s.story.seen < due && !!FRIEND_STORIES[s.friend].parts[s.story.base + s.story.seen]
}
export const storyPart = (s: RunState) => FRIEND_STORIES[s.friend].parts[s.story.base + s.story.seen]

/** Deep study is worth this much of a steady session, depending on the practice question. */
export const DEEP = { right: 1.6, wrong: 0.8 }
function study(s: RunState, skill: SkillId, times: number) {
  const before = s.skills[skill]
  const up = addStudy(s, skill, studyPoints(s) * times)
  if (s.career) {
    s.career.stress = clamp(s.career.stress + 3)
    countGoal(s.career, 'study')
    tally(s, 'night')
  }
  s.counts.study++
  const open = up ? unlocksOf(skill).filter((u) => u.level > before && u.level <= before + up) : []
  if (open.length) toast(s, `${SKILLS[skill].name} ${before + up}! Unlocked: ${open.map((u) => u.name).join(', ')}.`, 'good')
  else toast(s, up ? `Level up! ${SKILLS[skill].name} is now level ${before + up}.${s.act === 1 && bulletTier(before + up) > bulletTier(before) ? ' Your resume lines for it just got stronger.' : ''}` : `${SKILLS[skill].name}: ${(s.study[skill] ?? 0).toFixed(1)} of ${studyNeed(before)} to the next level.`, up ? 'good' : 'plain')
  progressChallenge(s, 'study')
}

/** A recruiter's offer does not wait overnight. */
function passOffer(s: RunState) {
  if (s.challenge?.state === 'offered') s.challenge = null
}

/** A deep copy of plain data. Several times faster than structuredClone, and it happens on every move. */
function copy<T>(x: T): T {
  if (typeof x !== 'object' || x === null) return x
  if (Array.isArray(x)) return x.map(copy) as T
  const out = {} as T
  for (const k in x) out[k] = copy(x[k])
  return out
}

/** The whole game: takes a state and an action, returns the next state. Never mutates its input. */
export function reduce(prev: RunState, a: Action): RunState {
  const s = copy(prev)
  const day = s.phase === 'day'
  const night = s.phase === 'night'
  const act1 = s.act === 1
  const c = s.career

  switch (a.type) {
    case 'pickBreak': {
      if (s.phase !== 'break' || !s.breakChoices.includes(a.id)) return prev
      takeBreak(s, a.id)
      // A break after a promotion lands mid-week, when slots may remain.
      if (s.slots > 0 || (c && !s.report.length)) s.phase = 'day'
      else beginDay(s)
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
      s.phase = 'night'
      if (c && c.stress >= 100) endRun(s, 'burnout')
      else if (c && c.standing <= 0) endRun(s, 'laidoff')
      else if (act1 && s.patience <= 0) endRun(s, 'patience')
      return s
    }
    case 'startDay':
      if (s.phase !== 'morning') return prev
      beginDay(s, true)
      return s
    case 'goHome':
      if (!day) return prev
      s.fullDay = s.slots <= 0
      s.slots = act1 ? nightSlots(s) : A2.eveningSlots(s)
      passOffer(s)
      // Every evening starts with something: a friend's story when one is due, or else an event.
      if (storyReady(s)) s.phase = 'story'
      else {
        pickEvent(s, s.act)
        s.phase = s.event ? 'event' : 'night'
      }
      return s
    case 'sleep': {
      if (!night) return prev
      s.fullDay = s.fullDay && s.slots <= 0
      s.slots = 0
      passOffer(s)
      if (a.room && !s.daily) s.room = a.room
      if (act1) nextDay(s)
      else {
        const over = A2.nextWeek(s)
        if (over) endRun(s, over)
        else offerBreaks(s, 'morning', false)
      }
      return s
    }
    case 'finishStory': {
      const choice = s.phase === 'story' && storyPart(s)?.choices[a.choice]
      if (!choice) return prev
      applyEffect(s, choice.effect)
      s.story.seen++
      s.phase = 'night'
      toast(s, choice.result, 'plain')
      return s
    }
    case 'study': {
      if (!night || s.skills[a.skill] >= 10 || !spend(s, COST.study + (a.deep && act1 ? COST.deep : 0))) return finish(prev, s)
      if (a.deep) {
        s.drill = { skill: a.skill, round: makeDrill(s, a.skill) }
        s.phase = 'drill'
        return s
      }
      study(s, a.skill, 1)
      return s
    }
    case 'finishDrill': {
      if (s.phase !== 'drill' || !s.drill) return prev
      const { skill } = s.drill
      s.drill = null
      s.phase = 'night'
      study(s, skill, a.right || mod(s, 'deepSafe') ? DEEP.right : DEEP.wrong)
      return s
    }
    case 'rest': {
      if (!night || !spend(s, 0)) return finish(prev, s)
      const gain = restGain(s)
      if (c) {
        c.stress = clamp(c.stress - gain)
        tally(s, 'unwind')
        toast(s, `You closed the laptop and nothing exploded. Stress -${gain}.`, 'good')
      } else {
        s.energy = clamp(s.energy + gain, 0, maxEnergy(s))
        s.morale = clamp(s.morale + 7)
        tally(s, 'rest')
        toast(s, 'An old movie and a borrowed blanket. Better.', 'good')
      }
      return s
    }
    case 'endRun':
      if (s.phase === 'ended') return prev
      endRun(s, 'quit')
      return s
  }
  return reduceAct1(prev, s, a) ?? reduceWork(prev, s, a) ?? reduceLife(prev, s, a) ?? prev
}
