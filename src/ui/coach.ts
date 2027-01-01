import type { RunState } from '../engine'

export interface Tip { text: string; target?: string }
/** The guided first two days: one idea at a time, then it gets out of the way. Returns null when there is nothing left to teach. */
export function coach(s: RunState): Tip | null {
  if (s.act !== 1 || s.runNo > 1 || s.day > 2) return null
  const fresh = s.counts
  if (s.phase === 'day') {
    if (s.slots <= 0 && !s.applyCredit) return { text: 'That is your whole day used. Head home to start the evening.', target: 'next' }
    if (s.day === 1) {
      if (!fresh.apply && s.listings.length) return { text: 'Your day has three time slots, shown as dots at the bottom. Spend the first one on applications. Open Jobs and tap Quick Apply.', target: 'jobs' }
      if (s.applyCredit > 0 && s.listings.length) return { text: 'The next one is free: one slot covers a few applications, so send another. Green tags are things your resume already shows.', target: 'jobs' }
      if (s.slots <= 0) return { text: 'You still have free applications, for today only. Searching for more listings is free too.', target: 'jobs' }
      if (!fresh.gig) return { text: 'Replies take a day or two. Until then, earn money. You need over $4,500 for a deposit, so pick one of today\'s gigs.', target: 'gig' }
      return { text: 'One more slot. Another gig is safe money, or search the board for new listings.', target: 'gig' }
    }
    if (s.slots === 3) return { text: 'Use every slot for three days in a row, and momentum gives you a boost. An empty evening breaks the streak.' }
    return { text: 'Keep an eye on energy. At zero you can do very little, and rest at night brings it back.' }
  }
  if (s.phase === 'night') {
    if (s.slots <= 0) return { text: 'Good first evening. Sleep restores energy and starts a new day.', target: 'next' }
    if (s.day === 1) {
      if (!fresh.study) return { text: 'Evenings have two slots. Study a career skill first: it helps your resume and your interviews.', target: 'study' }
      return { text: `Now use the last slot. Chores keep your friend patient, and a better resume gets more replies.`, target: 'chores' }
    }
    return { text: 'You know the basics now. Chores you repeat become routines that run themselves. Look under You to see them.', target: 'you' }
  }
  return null
}
