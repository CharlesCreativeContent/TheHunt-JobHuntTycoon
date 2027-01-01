import { BREAK, EVENT, FRIEND_STORIES } from '../content'
import { COST, finish, nextDay, reduceAct1, spend, studyPoints } from './act1'
import * as A2 from './act2'
import { addStudy, applyEffect, clamp, maxEnergy, NIGHT_SLOTS, studyNeed, toast } from './helpers'
import { endRun, progressChallenge } from './outcome'
import { rand } from './rng'
import { countGoal } from './rivals'
import { daySlots } from './run'
import { reduceWork } from './work'
import type { Action, RunState } from './types'

/** Days on which a friend's story can move forward, once you are home. */
const STORY_DAYS = [4, 14]
export function storyReady(s: RunState) {
  const due = STORY_DAYS.filter((d) => s.day >= d).length
  return s.act === 1 && s.patience >= 30 && s.story.seen < due && !!FRIEND_STORIES[s.friend].parts[s.story.base + s.story.seen]
}
export const storyPart = (s: RunState) => FRIEND_STORIES[s.friend].parts[s.story.base + s.story.seen]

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
      s.phase = c?.reviewDue ? 'review' : s.event ? 'event' : 'day'
      return s
    case 'goHome':
      if (!day) return prev
      s.fullDay = s.slots <= 0
      s.phase = storyReady(s) ? 'story' : 'night'
      s.slots = act1 ? NIGHT_SLOTS : A2.EVENING_SLOTS
      s.applyCredit = 0
      return s
    case 'sleep': {
      if (!night) return prev
      s.fullDay = s.fullDay && s.slots <= 0
      s.slots = 0
      if (act1) nextDay(s)
      else {
        const over = A2.nextWeek(s)
        if (over) endRun(s, over)
        else s.phase = 'morning'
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
      if (!night || s.skills[a.skill] >= 10 || !spend(s, COST.study)) return finish(prev, s)
      const before = s.skills[a.skill]
      const up = addStudy(s, a.skill, studyPoints(s))
      if (c) {
        c.stress = clamp(c.stress + 3)
        countGoal(c, 'study')
      }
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
    case 'endRun':
      if (s.phase === 'ended') return prev
      endRun(s, 'quit')
      return s
  }
  return reduceAct1(prev, s, a) ?? reduceWork(prev, s, a) ?? prev
}
