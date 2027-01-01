/**
 * Everything Golden Tickets can buy. Prices are in tickets only, never money.
 * To add paid content, add an entry here. `path` and `coaching` are reserved for the premium career paths
 * and coaching packs that come later. Nothing here may change the odds of a run.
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
}
export const DEFAULT_THEME = 'theme-house'
export const CATALOG: CatalogItem[] = [
  { id: DEFAULT_THEME, kind: 'theme', name: 'House paint', text: 'The walls as you found them.', price: 0, theme: { wall: '#3f7f86', wall2: '#37717a', floor: '#b9804f', trim: '#f3dfb6', accent: '#f2b33d' } },
  { id: 'theme-sorbet', kind: 'theme', name: 'Sorbet', text: 'Pink walls and a can-do attitude.', price: 12, theme: { wall: '#d9788b', wall2: '#cb697e', floor: '#8a5a68', trim: '#ffe9d6', accent: '#ffd166' } },
  { id: 'theme-nightshift', kind: 'theme', name: 'Night shift', text: 'Deep violet, one very good lamp.', price: 20, theme: { wall: '#574b90', wall2: '#4c4182', floor: '#3c3257', trim: '#d8cff5', accent: '#7ee0c9' } },
  { id: 'theme-greenhouse', kind: 'theme', name: 'Greenhouse', text: 'Moss walls. The fern approves, silently.', price: 30, theme: { wall: '#6b8f4e', wall2: '#5f8244', floor: '#8c6a43', trim: '#f4efcf', accent: '#f08a4b' } },
]
export const ITEM = Object.fromEntries(CATALOG.map((i) => [i.id, i])) as Record<string, CatalogItem>
