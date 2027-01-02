import type { Mods } from '../engine/types'

/**
 * Everything Golden Tickets can buy. Prices are in tickets only, never money.
 * To add paid content, add an entry here. `path` and `coaching` are reserved for the premium career paths
 * and coaching packs that come later. A room also gives a small bonus while it is in use, from the next
 * morning on. A daily couch ignores it, so results there stay comparable.
 */
export type CatalogKind = 'theme' | 'path' | 'coaching'
export interface ThemeColors { wall: string; wall2: string; floor: string; trim: string; accent: string }
export interface CatalogItem {
  id: string
  kind: CatalogKind
  name: string
  text: string
  price: number
  theme?: ThemeColors
  /** What living in it does, in words and in numbers. */
  perk?: string
  mods?: Mods
}
export const DEFAULT_THEME = 'theme-house'
export const CATALOG: CatalogItem[] = [
  { id: DEFAULT_THEME, kind: 'theme', name: 'House paint', text: 'The walls as you found them.', price: 0, perk: 'No bonus. It is honest paint.', mods: {}, theme: { wall: '#3f7f86', wall2: '#37717a', floor: '#b9804f', trim: '#f3dfb6', accent: '#f2b33d' } },
  { id: 'theme-sorbet', kind: 'theme', name: 'Sorbet', text: 'Pink walls and a can-do attitude.', price: 12, perk: 'Cheerful: morale +2 every morning, and standing fades a little slower', mods: { dayMorale: 2, standingDecay: -0.5 }, theme: { wall: '#d9788b', wall2: '#cb697e', floor: '#8a5a68', trim: '#ffe9d6', accent: '#ffd166' } },
  { id: 'theme-nightshift', kind: 'theme', name: 'Night shift', text: 'Deep violet, one very good lamp.', price: 20, perk: 'Night owl: +12% study progress', mods: { study: 0.12 }, theme: { wall: '#574b90', wall2: '#4c4182', floor: '#3c3257', trim: '#d8cff5', accent: '#7ee0c9' } },
  { id: 'theme-greenhouse', kind: 'theme', name: 'Greenhouse', text: 'Moss walls. The fern approves, silently.', price: 30, perk: 'Fresh air: sleep restores 6 more energy, and you recover 2 more stress a week', mods: { sleep: 6, weekRest: 2 }, theme: { wall: '#6b8f4e', wall2: '#5f8244', floor: '#8c6a43', trim: '#f4efcf', accent: '#f08a4b' } },
  { id: 'theme-diner', kind: 'theme', name: 'Diner', text: 'Red, cream, and open all night.', price: 30, perk: 'Never closed: gigs pay $6 more, and +6% salary', mods: { gigPay: 6, salary: 0.06 }, theme: { wall: '#b8433f', wall2: '#a83a37', floor: '#4c5560', trim: '#fdf3e0', accent: '#7fd6d0' } },
  { id: 'theme-seaside', kind: 'theme', name: 'Seaside', text: 'You can almost hear gulls. It is the kettle.', price: 40, perk: 'Clear head: +8 maximum energy, and project work goes 7% faster', mods: { energyMax: 8, workOutput: 0.07 }, theme: { wall: '#4d8fc4', wall2: '#4484b8', floor: '#d6b483', trim: '#ffffff', accent: '#ff8360' } },
  { id: 'theme-midnight', kind: 'theme', name: 'Velvet room', text: 'For people who own one good record.', price: 55, perk: 'Main character: +5 on every interview, and coffee with a boss gives 2 more standing', mods: { interview: 5, politics: 2 }, theme: { wall: '#7a2f4f', wall2: '#6d2846', floor: '#3a2430', trim: '#f0c98b', accent: '#f0c98b' } },
]
export const ITEM = Object.fromEntries(CATALOG.map((i) => [i.id, i])) as Record<string, CatalogItem>
