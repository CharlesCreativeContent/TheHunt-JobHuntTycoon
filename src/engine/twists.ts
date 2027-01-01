import type { Mods } from './types'

/** Optional rules for a run, open after the first home. Each one helps and hurts, and pays extra Experience. */
export interface Twist { id: string; name: string; text: string; mods: Mods; /** People you already know on day one. */ contacts?: number }
export const TWISTS: Twist[] = [
  { id: 'freeze', name: 'Hiring freeze', text: 'Companies answer far less often, but gigs pay $2 more.', mods: { reply: -0.16, gigPay: 2, xp: 0.3 } },
  { id: 'crowded', name: 'Two friends, one couch', text: 'Someone else is crashing here too. Patience runs out faster, but you start with two contacts.', mods: { patienceDrain: 0.9, startMorale: 10, xp: 0.2 }, contacts: 2 },
  { id: 'boom', name: 'Boomtown', text: 'Everyone is hiring and everything costs more. More replies, and deposits are 6% higher.', mods: { reply: 0.1, depositOff: -0.06, xp: 0.35 } },
  { id: 'heat', name: 'Heat wave', text: 'Nobody sleeps well, but you think clearly at night. Less rest, and study goes 25% further.', mods: { sleep: -9, study: 0.25, xp: 0.25 } },
  { id: 'panels', name: 'Panel season', text: 'Every interview has one extra person in it. They want more points, and rejections teach you something.', mods: { interview: -7, rejectionStudy: 1, xp: 0.3 } },
]
export const TWIST = Object.fromEntries(TWISTS.map((t) => [t.id, t])) as Record<string, Twist>
