import type { Mods, SkillId } from '../engine/types'
import { UPGRADES } from './upgrades'

/** Permanent upgrades bought with Experience between runs. `mods` apply once per rank. */
export interface Lesson { id: string; name: string; text: string; costs: number[]; mods: Mods; needs?: string; branch: 'mind' | 'hustle' | 'people' | 'climb' }
export const LESSONS: Lesson[] = [
  { id: 'muscle', name: 'Muscle memory', text: 'Start with up to +1 level per rank in skills you have learned before', costs: [15, 35, 65], mods: {}, branch: 'mind' },
  { id: 'focus', name: 'Learned how you learn', text: '+15% study progress', costs: [25, 50], mods: { study: 0.15 }, branch: 'mind' },
  { id: 'calm', name: 'It is only an interview', text: '+5 on every interview', costs: [20, 40, 75], mods: { interview: 5 }, needs: 'muscle', branch: 'mind' },
  { id: 'rejection', name: 'Thicker skin', text: 'Rejections cost 3 less morale', costs: [15, 30], mods: { rejectionMorale: -3 }, branch: 'mind' },
  { id: 'sock', name: 'Emergency sock', text: '+$600 starting cash', costs: [15, 35, 60], mods: { startCash: 600 }, branch: 'hustle' },
  { id: 'stamina', name: 'Real breakfast', text: '+10 maximum energy', costs: [20, 45, 75], mods: { energyMax: 10 }, branch: 'hustle' },
  { id: 'rates', name: 'Know your worth', text: 'Gigs pay $10 more', costs: [20, 45], mods: { gigPay: 10 }, needs: 'sock', branch: 'hustle' },
  { id: 'routine', name: 'Creature of habit', text: '+1 routine slot', costs: [35, 80], mods: { routineSlots: 1 }, needs: 'stamina', branch: 'hustle' },
  { id: 'deposit', name: 'Read the whole lease', text: 'Deposits are 10% cheaper', costs: [25, 50], mods: { depositOff: 0.1 }, needs: 'rates', branch: 'hustle' },
  { id: 'oldfriend', name: 'Someone remembers you', text: 'Start with a warm contact', costs: [30, 65], mods: {}, branch: 'people' },
  { id: 'draft', name: 'A better first draft', text: '+6% chance of a reply', costs: [20, 45], mods: { reply: 0.06 }, branch: 'people' },
  { id: 'guest', name: 'Good houseguest', text: 'Your friend loses patience more slowly', costs: [15, 30], mods: { patienceDrain: -0.4 }, branch: 'people' },
  { id: 'boundaries', name: 'Logging off', text: 'Work causes 1 less stress', costs: [40, 80], mods: { stressWork: -1 }, needs: 'guest', branch: 'people' },
  { id: 'footing', name: 'Hit the ground running', text: 'Start the job with 15 performance', costs: [20, 45], mods: { startPerf: 15 }, branch: 'climb' },
  { id: 'known', name: 'They asked for you by name', text: 'Start the job with 8 more standing', costs: [20, 45], mods: { startStanding: 8 }, branch: 'climb' },
  { id: 'deepwork', name: 'One thing at a time', text: 'Project work goes 8% faster', costs: [30, 60, 95], mods: { workOutput: 0.08 }, needs: 'footing', branch: 'climb' },
  { id: 'payrise', name: 'Say the number first', text: '+10% salary', costs: [30, 65], mods: { salary: 0.1 }, needs: 'footing', branch: 'climb' },
  { id: 'seen', name: 'Seen, not loud', text: 'Standing fades 0.6 slower every week', costs: [30, 60, 90], mods: { standingDecay: -0.6 }, needs: 'known', branch: 'climb' },
  { id: 'order', name: 'You know their coffee order', text: 'Coffee with a boss gives 3 more standing', costs: [25, 55], mods: { politics: 3 }, needs: 'known', branch: 'climb' },
  { id: 'weekends', name: 'A real weekend', text: 'Recover 2 more stress every week', costs: [30, 65], mods: { weekRest: 2 }, branch: 'climb' },
  { id: 'evenings', name: 'Evenings are yours', text: 'One more slot every evening at work', costs: [120], mods: { eveningSlots: 1 }, needs: 'weekends', branch: 'climb' },
  { id: 'race', name: 'It was never a race', text: 'Rivals move 1.5 points slower every week', costs: [35, 70], mods: { rivalPace: -1.5 }, branch: 'climb' },
  { id: 'rooms', name: 'Bigger rooms', text: '+4 on promotion interviews', costs: [35, 75], mods: { promo: 4 }, needs: 'race', branch: 'climb' },
  { id: 'crew', name: 'The team comes first', text: 'Team morale +2 every week, and your team gets 10% more done', costs: [40, 80], mods: { teamCare: 2, teamWork: 0.1 }, branch: 'climb' },
  { id: 'parachute', name: 'A golden handshake', text: 'Once a run, a layoff passes you by', costs: [110], mods: { parachute: 1 }, needs: 'crew', branch: 'climb' },
  { id: 'reader', name: 'Room reader', text: '+1 social energy at events', costs: [25], mods: { social: 1 }, needs: 'oldfriend', branch: 'people' },
]
export const LESSON = Object.fromEntries(LESSONS.map((l) => [l.id, l])) as Record<string, Lesson>

/** Upgrades for the rest of a run: pick one of three. Several feed each other on purpose. */
export interface LuckyBreak {
  id: string; name: string; text: string; mods: Mods; act?: 1 | 2
  /** Happens on the spot. `apply` is free applications, `referral` new referred listings, and `rep` counts at every company on the board. */
  now?: { cash?: number; energy?: number; morale?: number; patience?: number; stress?: number; standing?: number; perf?: number; teamMorale?: number; study?: [SkillId | 'main', number]; apply?: number; referral?: number; rep?: number; rival?: number }
  /** An everyday one from upgrades.ts, which can come back. */
  small?: boolean
}
export const BREAKS: LuckyBreak[] = [
  { id: 'podcast', name: 'Podcasts on the job', text: 'Every gig also teaches your main skill a little', mods: { gigStudy: 0.5 }, act: 1 },
  { id: 'cart', name: 'Borrowed cargo bike', text: 'Gigs pay $12 more', mods: { gigPay: 12 }, act: 1 },
  { id: 'shoes', name: 'Very good shoes', text: 'Gigs cost 7 less energy', mods: { gigEnergy: -7 }, act: 1 },
  { id: 'fuel', name: 'Spite', text: 'Every rejection teaches your main skill, and hurts less', mods: { rejectionStudy: 1, rejectionMorale: -3 }, act: 1 },
  { id: 'printer', name: 'Library printer card', text: 'Send 1 more application per slot', mods: { applyBatch: 1 }, act: 1 },
  { id: 'board', name: 'Insider job board', text: 'Searches find 2 more listings', mods: { boardSize: 2 }, act: 1 },
  { id: 'blazer', name: 'The lucky blazer', text: '+7 on every interview', mods: { interview: 7 } },
  { id: 'planner', name: 'A planner you actually use', text: '+1 routine slot', mods: { routineSlots: 1 } },
  { id: 'nap', name: 'Blackout curtains', text: 'Sleep restores 10 more energy', mods: { sleep: 10 }, act: 1 },
  { id: 'refund', name: 'Surprise tax refund', text: '$160, right now', mods: {}, now: { cash: 160 }, act: 1 },
  { id: 'face', name: 'One of those faces', text: '+1 social energy, and new contacts start warm', mods: { social: 1, warmContacts: 1 } },
  { id: 'poker', name: 'Poker face', text: 'Stretched resume claims are half as likely to be caught', mods: { lieSafe: 0.5 }, act: 1 },
  { id: 'tutor', name: 'Free course code', text: '+30% study progress', mods: { study: 0.3 } },
  { id: 'algorithm', name: 'The algorithm likes you', text: '+10% chance of a reply', mods: { reply: 0.1 }, act: 1 },
  { id: 'thermos', name: 'A very good thermos', text: '+12 maximum energy', mods: { energyMax: 12 }, act: 1 },
  { id: 'coupon', name: 'A drawer of coupons', text: 'Food costs $6 less a day', mods: { food: -6 }, act: 1 },
  { id: 'landlord', name: 'Your friend knows a landlord', text: 'Deposits are 8% cheaper', mods: { depositOff: 0.08 }, act: 1 },
  { id: 'dishwasher', name: 'You fixed the dishwasher', text: 'Your friend loses patience much more slowly', mods: { patienceDrain: -1 }, act: 1 },
  { id: 'rooftop', name: 'A door to the roof', text: 'Rejections cost 4 less morale, and sleep restores 4 more energy', mods: { rejectionMorale: -4, sleep: 4 }, act: 1 },
  { id: 'audiobook', name: 'Audiobooks at double speed', text: 'Gigs teach your main skill, and cost 3 less energy', mods: { gigStudy: 0.3, gigEnergy: -3 }, act: 1 },
  { id: 'mirror', name: 'Practice in the mirror', text: '+4 on every interview, and +10% study progress', mods: { interview: 4, study: 0.1 } },
  { id: 'sneakers', name: 'Sensible sneakers', text: 'Work causes 1 less stress, and goes 8% faster', mods: { stressWork: -1, workOutput: 0.08 }, act: 2 },
  { id: 'assistant', name: 'You made friends with IT', text: 'Project work goes 15% faster', mods: { workOutput: 0.15 }, act: 2 },
  { id: 'window', name: 'A desk by the window', text: 'Work causes 1 less stress, and standing fades more slowly', mods: { stressWork: -1, standingDecay: -1 }, act: 2 },
  { id: 'newsletter', name: 'People read your newsletter', text: 'Standing fades much more slowly', mods: { standingDecay: -2.5 }, act: 2 },
  { id: 'course', name: 'The company pays for courses', text: '+35% study progress', mods: { study: 0.35 }, act: 2 },
  { id: 'plant', name: 'Desk plant named Gerald', text: 'Work causes 2 less stress', mods: { stressWork: -2 }, act: 2 },
  { id: 'visible', name: 'Good at being seen', text: 'Standing fades more slowly', mods: { standingDecay: -1.5 }, act: 2 },
  { id: 'flow', name: 'Noise-cancelling headphones', text: 'Project work goes 20% faster', mods: { workOutput: 0.2 }, act: 2 },
  { id: 'sponsor', name: 'Someone important likes you', text: '+5 on promotion interviews, and coffee with a boss gives 3 more standing', mods: { promo: 5, politics: 3 }, act: 2 },
  { id: 'weekendoff', name: 'The phone has an off button', text: 'Recover 4 more stress every week', mods: { weekRest: 4 }, act: 2 },
  { id: 'slowrival', name: 'Your rival took up golf', text: 'Rivals move 3 points slower every week', mods: { rivalPace: -3 }, act: 2 },
  { id: 'snacks', name: 'A snack budget', text: 'Team morale +4 every week, and your team gets 15% more done', mods: { teamCare: 4, teamWork: 0.15 }, act: 2 },
  { id: 'lateshift', name: 'The cleaners know your name', text: 'One more slot every evening', mods: { eveningSlots: 1 }, act: 2 },
  { id: 'raise', name: 'A raise, in writing', text: '+15% salary', mods: { salary: 0.15 }, act: 2 },
]
export const BREAK = Object.fromEntries([...BREAKS, ...UPGRADES].map((b) => [b.id, b])) as Record<string, LuckyBreak>

/** Milestones pay Experience once per run, and Golden Tickets once ever. */
export const MILESTONES: Record<string, { name: string; xp: number; tickets: number }> = {
  firstApply: { name: 'Sent the first application', xp: 3, tickets: 1 },
  firstContact: { name: 'Made a contact', xp: 4, tickets: 1 },
  firstGear: { name: 'Bought something powerful', xp: 3, tickets: 1 },
  firstDate: { name: 'Went on a date', xp: 4, tickets: 1 },
  secondMonth: { name: 'Earned a second month', xp: 10, tickets: 3 },
  firstRoutine: { name: 'Built a routine', xp: 4, tickets: 1 },
  firstInterview: { name: 'Got an interview', xp: 6, tickets: 2 },
  secondRound: { name: 'Reached a final round', xp: 8, tickets: 2 },
  firstOffer: { name: 'Got an offer', xp: 12, tickets: 3 },
  hired: { name: 'Took a job', xp: 8, tickets: 3 },
  saved500: { name: 'Saved $500', xp: 6, tickets: 1 },
  saved1000: { name: 'Saved $1,000', xp: 10, tickets: 2 },
  movedIn: { name: 'Got your own front door', xp: 30, tickets: 8 },
  level1: { name: 'Promoted to senior', xp: 25, tickets: 5 },
  level2: { name: 'Promoted to manager', xp: 35, tickets: 8 },
  level3: { name: 'Promoted to director', xp: 50, tickets: 12 },
  level4: { name: 'Made executive', xp: 100, tickets: 25 },
}
