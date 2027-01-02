import type { Mods, Multis, SkillId } from '../engine/types'

/** A skill and the level of it that opens something. */
export type Needs = [skill: SkillId, level: number]
export const MASTER = 10

/** What each skill does besides interviews and replies: `multi` for every level, and something big at level 10. */
export const SKILL_PERKS: Record<SkillId, { per: string; multi: Multis; ten: { name: string; text: string; mods?: Mods; multi?: Multis } }> = {
  talk: { per: 'Hints, warmer bosses, and better salary talks', multi: {}, ten: { name: 'Everyone\'s favorite', text: '+8 on every interview, and +1 social energy', mods: { interview: 8, social: 1 } } },
  grit: { per: 'Rest +2%, and a 6% better chance of a second try', multi: { rest: 0.02 }, ten: { name: 'Unshakeable', text: '+1 routine slot', mods: { routineSlots: 1 } } },

  code: { per: 'Pay +2%', multi: { pay: 0.02 }, ten: { name: 'Automated yourself', text: 'One more slot every day', mods: { daySlots: 1 } } },
  data: { per: 'Study +2%', multi: { study: 0.02 }, ten: { name: 'Saw it coming', text: '+10% chance of a reply, and +8 on every interview', mods: { reply: 0.1, interview: 8 } } },
  systems: { per: 'Rest +2%', multi: { rest: 0.02 }, ten: { name: 'It runs itself', text: 'One more slot every night', mods: { nightSlots: 1 } } },

  sales: { per: 'Charm +1.5%', multi: { charm: 0.015 }, ten: { name: 'They call you now', text: 'Companies write to you, and coffee with a boss gives 4 more standing', mods: { inbound: 1, politics: 4 } } },
  finance: { per: 'Pay +2%', multi: { pay: 0.02 }, ten: { name: 'Money likes you', text: 'Pay +20%, and deposits are 8% cheaper', multi: { pay: 0.2 }, mods: { depositOff: 0.08 } } },
  strategy: { per: 'Study +2%', multi: { study: 0.02 }, ten: { name: 'Nine moves ahead', text: 'One more slot every day', mods: { daySlots: 1 } } },

  design: { per: 'Charm +1.5%', multi: { charm: 0.015 }, ten: { name: 'A whole aesthetic', text: 'Every multiplier +10%', multi: { pay: 0.1, study: 0.1, charm: 0.1, rest: 0.1, work: 0.1 } } },
  writing: { per: 'Study +2%', multi: { study: 0.02 }, ten: { name: 'Quoted without credit', text: '+10% chance of a reply, and +8 on every interview', mods: { reply: 0.1, interview: 8 } } },
  video: { per: 'Pay +2%', multi: { pay: 0.02 }, ten: { name: 'Fixed in the edit', text: 'One more slot every night', mods: { nightSlots: 1 } } },
}
