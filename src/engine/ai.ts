import type { Listing, Mods, RunState } from './types'

/** New Game+. Winning opens the AI job market, which changes the rules of the search and of the climb. */
export const AI_ERA = {
  name: 'The AI job market',
  rules: [
    ['Fake listings', 'About one in four jobs is not real. Read the listing, or know someone who works there.'],
    ['AI screeners', 'A close match gets through. Anything else has a harder time.'],
    ['AI interviewers', 'First rounds are run by a bot. Work out what it was trained on.'],
    ['AI writing', 'Let it write for you and send twice as many. Everyone can tell.'],
    ['Robots on the job', 'Fewer gigs, riskier layoffs, and rivals that never sleep.'],
    ['A higher bar', 'Deposits cost about 25% more, and final interviews ask for more points.'],
  ],
} as const
/** Extra Experience for a run in the AI job market. */
export const AI_XP = 0.5
export const GHOST_SHARE = 0.25
/** Resume fit that satisfies the screener, and what passing or failing it does to your chance. */
export const SCREENER = { fit: 0.7, pass: 0.04, fail: -0.1 }
/** What letting an AI write your applications gives and costs. */
export const DRAFT = { batch: 2, reply: -0.1, interview: -4 }
export const AI_LAYOFF = 0.2
/** Rents are set by an algorithm, and standing fades faster when a chart can replace you. */
export const AI_MODS: Mods = { depositOff: -0.25, standingDecay: 3 }
/** Extra points interviews ask for. Small in the first round, so a prepared player can always pass the bot. */
export const AI_BAR = { first: -1, later: 11 }
/** How much faster an AI rival closes in each week. */
export const AI_PACE = 7

/** Someone you know at the company can tell you whether the job exists. */
export const insider = (s: RunState, l: Listing) => s.contacts.find((c) => c.company === l.company)
export const knownFake = (s: RunState, l: Listing) => !!l.ghost && !!insider(s, l)
/** Listings worth sending to, as far as the player can know. */
export const sendable = (s: RunState) => s.listings.filter((l) => !knownFake(s, l))
