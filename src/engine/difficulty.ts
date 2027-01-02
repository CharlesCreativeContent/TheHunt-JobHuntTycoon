import type { Difficulty, Mods } from './types'

/** Each setting is a set of modifiers, and decides how much help the mini-games give. Endings and achievements are the same in all three. */
export const DIFFICULTIES: { id: Difficulty; name: string; text: string; mods: Mods }[] = [
  { id: 'gentle', name: 'Gentle', text: 'Kinder interviewers, calmer work, and a very patient friend. Every ending and achievement is still here.', mods: { interview: 10, reply: 0.05, patienceDrain: -0.8, standingDecay: -1.5, stressWork: -2 } },
  { id: 'standard', name: 'Standard', text: 'Steady play gets you a home before the 60 days are up. The climb is the real test.', mods: {} },
  { id: 'tough', name: 'Tough', text: 'Double deposits, more layoffs, and interviews with more answers, harder questions, and no hints. Pays 25% more Experience.', mods: { interview: -3, patienceDrain: 0.5, standingDecay: 1, stressWork: 1, xp: 0.25 } },
]
/** What a typical first home costs up front, before anything that changes it. */
export const DEPOSITS: Record<Difficulty, number> = { gentle: 10000, standard: 10000, tough: 20000 }
export const DIFFICULTY = Object.fromEntries(DIFFICULTIES.map((d) => [d.id, d])) as Record<Difficulty, (typeof DIFFICULTIES)[number]>
