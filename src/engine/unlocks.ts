import { GEAR, HOBBIES, MASTER, PARTNERS, POSTS, ROUTINES, SKILL_PERKS } from '../content'
import type { Needs } from '../content'
import type { SkillId } from './types'

export interface Unlock { level: number; kind: string; name: string; text: string }
/** Everything a skill opens, in order. */
export function unlocksOf(skill: SkillId): Unlock[] {
  const from = <T extends { needs?: Needs }>(kind: string, list: T[], name: (x: T) => string, text: (x: T) => string): Unlock[] =>
    list.filter((x) => x.needs?.[0] === skill).map((x) => ({ level: x.needs![1], kind, name: name(x), text: text(x) }))
  const ten = SKILL_PERKS[skill].ten
  return [
    ...from('Store', GEAR, (x) => x.name, (x) => x.text),
    ...from('Routine', Object.values(ROUTINES), (x) => x.name, (x) => `${x.text}${x.act === 2 ? '. For the climb' : ''}`),
    ...from('Online', Object.values(POSTS), (x) => x.name, () => 'A new kind of post, with better odds'),
    ...from('Hobby', HOBBIES, (x) => x.name, (x) => `${x.per} a level`),
    ...from('Partner', PARTNERS, (x) => x.job, (x) => `${x.per} a stage`),
    { level: MASTER, kind: 'Mastery', name: ten.name, text: ten.text },
  ].sort((a, b) => a.level - b.level)
}
