import type { Difficulty, Mods } from './types'

/** Each setting is a set of modifiers, and decides how much help the mini-games give. Endings and achievements are the same in all three. */
export const DIFFICULTIES: { id: Difficulty; name: string; text: string; mods: Mods }[] = [
  { id: 'gentle', name: 'Gentle', text: 'Cheaper deposits, kinder interviewers, and a very patient friend. Every ending and achievement is still here.', mods: { depositOff: 0.25, interview: 10, reply: 0.05, patienceDrain: -0.8, standingDecay: -1.5, stressWork: -2 } },
  { id: 'standard', name: 'Standard', text: 'A first home usually takes a few runs. Playing well is rewarded.', mods: {} },
  { id: 'tough', name: 'Tough', text: 'Higher deposits, more layoffs, and interviews with more answers, harder questions, and no hints. Pays 25% more Experience.', mods: { depositOff: -0.06, interview: -3, patienceDrain: 0.5, standingDecay: 1, stressWork: 1, xp: 0.25 } },
]
export const DIFFICULTY = Object.fromEntries(DIFFICULTIES.map((d) => [d.id, d])) as Record<Difficulty, (typeof DIFFICULTIES)[number]>
