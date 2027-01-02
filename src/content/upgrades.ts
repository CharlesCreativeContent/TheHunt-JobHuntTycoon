import type { LuckyBreak } from './progression'

/**
 * Small upgrades for an ordinary morning. They can turn up again, and lasting ones add up.
 * Ones with `once` happen on the spot. The big ones are BREAKS in progression.ts.
 */
type Small = Omit<LuckyBreak, 'small'>
const once = (id: string, name: string, text: string, now: NonNullable<Small['now']>, act?: 1 | 2): LuckyBreak => ({ id, name, text, mods: {}, now, act, small: true })
const keep = (id: string, name: string, text: string, mods: Small['mods'], act?: 1 | 2): LuckyBreak => ({ id, name, text, mods, act, small: true })

export const UPGRADES: LuckyBreak[] = [
  // The couch
  once('d-coat', 'A twenty in an old coat', '$25, right now', { cash: 25 }, 1),
  once('d-sleep', 'You slept through the night', 'Energy +16, right now', { energy: 16 }, 1),
  once('d-note', 'A note on the fridge: "proud of you"', 'Morale +10 and patience +3, right now', { morale: 10, patience: 3 }, 1),
  once('d-dishes', 'You woke up early and did the dishes', 'Patience +8, right now', { patience: 8 }, 1),
  once('d-wifi', 'The good Wi-Fi spot', '2 free applications, for today only', { apply: 2 }, 1),
  once('d-tip', 'Somebody sends you a listing', 'One new listing with a referral', { referral: 1 }, 1),
  once('d-click', 'It finally clicks', 'Your main skill improves by 1 study session', { study: ['main', 1] }, 1),
  once('d-chat', 'A good talk with the neighbor', 'People improves by 1 study session', { study: ['talk', 1] }, 1),
  once('d-calm', 'You let a phone call ring out', 'Composure improves by 1 study session', { study: ['grit', 1] }, 1),
  once('d-wave', 'Someone remembers you', 'Reputation +12 at every company on your board', { rep: 12 }, 1),
  keep('d-socks', 'Dry socks', 'Gigs cost 1 less energy', { gigEnergy: -1 }, 1),
  keep('d-tips', 'A winning smile', 'Gigs pay $2 more', { gigPay: 2 }, 1),
  keep('d-typo', 'You found the typo', '+2% chance of a reply', { reply: 0.02 }, 1),
  keep('d-toast', 'The good bread', '+4 maximum energy', { energyMax: 4 }, 1),
  keep('d-pillow', 'The better pillow', 'Sleep restores 2 more energy', { sleep: 2 }, 1),
  keep('d-beans', 'A large bag of beans', 'Food costs $1 less a day', { food: -1 }, 1),
  keep('d-lease', 'You read a page of tenant law', 'Deposits are 1.5% cheaper', { depositOff: 0.015 }, 1),
  keep('d-skin', 'You reread an old rejection and laughed', 'Rejections cost 1 less morale', { rejectionMorale: -1 }, 1),
  // Both
  keep('d-index', 'Better index cards', '+6% study progress', { study: 0.06 }),
  keep('d-posture', 'You sat up straight', '+1 on every interview', { interview: 1 }),
  // The climb
  once('w-nap', 'A nap in the phone booth', 'Stress -9, right now', { stress: -9 }, 2),
  once('w-praise', 'Praised in the big channel', 'Standing +8, right now', { standing: 8 }, 2),
  once('w-early', 'Friday you helped Monday you', 'Performance +6, right now', { perf: 6 }, 2),
  once('w-bonus', 'A small, confusing bonus', '$180, right now', { cash: 180 }, 2),
  once('w-book', 'A book someone left on your desk', 'Your main skill improves by 1 study session', { study: ['main', 1] }, 2),
  once('w-lift', 'A good talk in the elevator', 'People improves by 1 study session', { study: ['talk', 1] }, 2),
  once('w-stumble', 'Your rival replied to all', 'Your rival falls back 10 points', { rival: -10 }, 2),
  once('w-donuts', 'You brought the good donuts', 'Team morale +14, right now', { teamMorale: 14 }, 2),
  keep('w-keys', 'A keyboard shortcut', 'Project work goes 2% faster', { workOutput: 0.02 }, 2),
  keep('w-raise', 'A cost of living adjustment', '+3% salary', { salary: 0.03 }, 2),
  keep('w-name', 'People spell your name right', 'Standing fades a little slower', { standingDecay: -0.2 }, 2),
  keep('w-chair', 'A chair that goes up', 'Recover 0.5 more stress a week', { weekRest: 0.5 }, 2),
]
