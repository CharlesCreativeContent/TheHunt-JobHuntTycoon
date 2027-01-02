import type { Mods, RunState } from '../engine/types'
import type { Needs } from './mastery'

/**
 * Chores that run themselves. `mods` count while the routine is on. Anything else a routine does each
 * morning or week is in engine/routines.ts. Every effect grows by half once it becomes second nature.
 */
export interface Routine {
  name: string
  act: 1 | 2
  text: string
  /** What to do by hand first, and how far along that is. */
  unlock: string
  need: number
  have: (s: RunState) => number
  cost: number
  mods?: Mods
  needs?: Needs
}
const done = (k: string) => (s: RunState) => s.done[k] ?? 0
const warm = (n: number) => (s: RunState) => s.contacts.filter((c) => c.warmth >= n).length

export const ROUTINES: Record<string, Routine> = {
  // The couch. Effects land every morning.
  alerts: { act: 1, name: 'Job alerts', text: 'Finds 2 listings every morning', unlock: 'Search the board 2 times', need: 2, have: (s) => s.counts.browse, cost: 0 },
  templates: { act: 1, name: 'Resume templates', text: 'Send 2 more applications per slot', unlock: 'Send 4 applications', need: 4, have: (s) => s.counts.apply, cost: 0, mods: { applyBatch: 2 } },
  chorechart: { act: 1, name: 'Chore chart', text: 'Your friend loses patience much more slowly', unlock: 'Do chores 2 times', need: 2, have: done('chores'), cost: 0, mods: { patienceDrain: -1.2 } },
  bedtime: { act: 1, name: 'An actual bedtime', text: 'Sleep restores 9 more energy', unlock: 'Rest 2 evenings', need: 2, have: done('rest'), cost: 0, mods: { sleep: 9 } },
  flashcards: { act: 1, name: 'Breakfast flash cards', text: 'Your weakest career skill improves a little every morning', unlock: 'Study 4 times', need: 4, have: (s) => s.counts.study, cost: 10 },
  mealprep: { act: 1, name: 'Soup on Sunday', text: 'Food costs $7 less a day, and morale +2 every morning', unlock: 'Work 3 gigs', need: 3, have: (s) => s.counts.gig, cost: 20, mods: { food: -7 } },
  sidegig: { act: 1, name: 'Standing gig', text: 'Earns $30 every morning for 9 energy', unlock: 'Work 4 gigs', need: 4, have: (s) => s.counts.gig, cost: 40 },
  walk: { act: 1, name: 'A walk before the inbox', text: 'Morale +5 every morning', unlock: 'Get 3 rejections', need: 3, have: (s) => s.counts.rejected, cost: 0 },
  followups: { act: 1, name: 'Follow-up emails', text: '+7% chance of a reply', unlock: 'Send 8 applications', need: 8, have: (s) => s.counts.apply, cost: 0, mods: { reply: 0.07 } },
  autoapply: { act: 1, name: 'Auto-apply script', text: 'Sends 2 applications every morning. Companies can tell.', unlock: 'Send 12 applications', need: 12, have: (s) => s.counts.apply, cost: 60 },
  mock: { act: 1, name: 'Mock interviews with a lamp', text: '+6 on every interview', unlock: 'Sit through 2 interviews', need: 2, have: (s) => s.practice, cost: 0, mods: { interview: 6 } },
  regulars: { act: 1, name: 'Regulars who ask for you', text: 'Gigs pay $9 more', unlock: 'Work 7 gigs', need: 7, have: (s) => s.counts.gig, cost: 0, mods: { gigPay: 9 } },
  coffeelist: { act: 1, name: 'The coffee list', text: 'Every 3 days, one contact gets closer or sends you a referral', unlock: 'Know 3 people', need: 3, have: warm(1), cost: 15 },
  referrals: { act: 1, name: 'Referral pipeline', text: 'A warm contact skips you to an interview every 4 days', unlock: 'Have 2 warm contacts', need: 2, have: warm(2), cost: 0 },

  // From skills.
  smalltalk: { act: 1, name: 'Small talk, on purpose', text: '+4 on every interview, and +5% chance of a reply', needs: ['talk', 5], unlock: 'Reach People level 5', need: 5, have: (s) => s.skills.talk, cost: 0, mods: { interview: 4, reply: 0.05 } },
  breathing: { act: 1, name: 'Four slow breaths', text: 'Sleep restores 8 more energy, and rejections hurt less', needs: ['grit', 4], unlock: 'Reach Composure level 4', need: 4, have: (s) => s.skills.grit, cost: 0, mods: { sleep: 8, rejectionMorale: -2 } },
  script: { act: 1, name: 'A script for the boring part', text: 'Gigs cost 5 less energy, and send 2 more applications per slot', needs: ['code', 4], unlock: 'Reach Coding level 4', need: 4, have: (s) => s.skills.code, cost: 0, mods: { gigEnergy: -5, applyBatch: 2 } },
  coldcalls: { act: 1, name: 'Ten calls before breakfast', text: '+8% chance of a reply, and gigs pay $4 more', needs: ['sales', 4], unlock: 'Reach Sales level 4', need: 4, have: (s) => s.skills.sales, cost: 0, mods: { reply: 0.08, gigPay: 4 } },
  portfolio: { act: 1, name: 'A portfolio that updates itself', text: '+8% chance of a reply, and +3 on every interview', needs: ['design', 4], unlock: 'Reach Design level 4', need: 4, have: (s) => s.skills.design, cost: 0, mods: { reply: 0.08, interview: 3 } },

  // The climb. Effects land every week.
  focusblock: { act: 2, name: 'Focus block', text: 'Project work goes 15% faster', unlock: 'Work on projects 6 times', need: 6, have: done('work'), cost: 0, mods: { workOutput: 0.15 } },
  winsemail: { act: 2, name: 'The Friday wins email', text: 'Standing fades 2 points slower every week', unlock: 'Have coffee with a boss 4 times', need: 4, have: done('politics'), cost: 0, mods: { standingDecay: -2 } },
  lunchwalk: { act: 2, name: 'Lunch, outside, sitting down', text: 'Stress -5 every week', unlock: 'Switch off 4 evenings', need: 4, have: done('unwind'), cost: 0, mods: { weekRest: 5 } },
  nightclass: { act: 2, name: 'Night class', text: 'Your best career skill improves every week', unlock: 'Study 4 evenings', need: 4, have: done('night'), cost: 200 },
  nomeetings: { act: 2, name: 'No-meeting Thursdays', text: 'Work causes 2 less stress', unlock: 'Work on projects 12 times', need: 12, have: done('work'), cost: 0, mods: { stressWork: -2 } },
  toastclub: { act: 2, name: 'Public speaking club', text: 'People skill improves every week', unlock: 'Have coffee with a boss 7 times', need: 7, have: done('politics'), cost: 100 },
  savings: { act: 2, name: 'Money you forget about', text: 'Your cash grows 4% a week, up to $300', unlock: 'Save $1,500', need: 1500, have: (s) => s.cash, cost: 0 },
  headhunter: { act: 2, name: 'A headhunter who likes you', text: 'An outside offer turns up every 5 weeks', unlock: 'Take 3 recruiter calls', need: 3, have: done('calls'), cost: 150 },
  radar: { act: 2, name: 'Two steps ahead', text: 'Your rival moves 3 points slower every week', unlock: 'Deal with a rival 2 times', need: 2, have: done('rival'), cost: 0, mods: { rivalPace: -3 } },
  standup: { act: 2, name: 'The nine-minute standup', text: 'Team morale +6 every week', unlock: 'Support your team 2 times', need: 2, have: done('mentor'), cost: 0, mods: { teamCare: 6 } },
  oneonones: { act: 2, name: 'Real one-on-ones', text: 'Your team gets 20% more done', unlock: 'Support your team 5 times', need: 5, have: done('mentor'), cost: 0, mods: { teamWork: 0.2 } },
  assistant: { act: 2, name: 'Someone who guards your calendar', text: 'One more work slot every other week', unlock: 'Become a manager', need: 2, have: (s) => s.career?.level ?? 0, cost: 800 },

  // From skills.
  dashboard: { act: 2, name: 'The dashboard everyone opens', text: 'Project work goes 15% faster, and standing fades slower', needs: ['data', 7], unlock: 'Reach Data level 7', need: 7, have: (s) => s.skills.data, cost: 200, mods: { workOutput: 0.15, standingDecay: -1 } },
  oncall: { act: 2, name: 'On call, and nothing rings', text: 'Work causes 2 less stress, and project work goes 10% faster', needs: ['systems', 7], unlock: 'Reach Systems level 7', need: 7, have: (s) => s.skills.systems, cost: 200, mods: { stressWork: -2, workOutput: 0.1 } },
  budget: { act: 2, name: 'A budget that budgets itself', text: 'Stress -4 every week, and standing fades 2 points slower', needs: ['finance', 7], unlock: 'Reach Finance level 7', need: 7, have: (s) => s.skills.finance, cost: 200, mods: { weekRest: 4, standingDecay: -2 } },
  fridayplan: { act: 2, name: 'Friday, planned on Monday', text: 'Project work goes 15% faster, and rivals move slower', needs: ['strategy', 7], unlock: 'Reach Strategy level 7', need: 7, have: (s) => s.skills.strategy, cost: 200, mods: { workOutput: 0.15, rivalPace: -2 } },
  memo: { act: 2, name: 'The memo people quote', text: 'Standing fades 2 points slower, and coffee with a boss gives 3 more', needs: ['writing', 7], unlock: 'Reach Writing level 7', need: 7, have: (s) => s.skills.writing, cost: 200, mods: { standingDecay: -2, politics: 3 } },
  recap: { act: 2, name: 'The two-minute recap', text: 'Coffee with a boss gives 3 more standing, and project work goes 10% faster', needs: ['video', 7], unlock: 'Reach Video level 7', need: 7, have: (s) => s.skills.video, cost: 200, mods: { politics: 3, workOutput: 0.1 } },
}
