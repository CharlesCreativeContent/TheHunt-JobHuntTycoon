import type { PathId, Tone } from '../engine/types'

export interface Company {
  id: string
  name: string
  pitch: string
  likes: Tone
  /** Added to the interview pass mark. */
  tough: number
  pay: number
  color: string
}
export const COMPANIES: Company[] = [
  { id: 'synergex', name: 'Synergex', pitch: 'We do synergy. Please stop asking.', likes: 'buzzword', tough: 4, pay: 1.15, color: '#5b6ee1' },
  { id: 'crumbly', name: 'Crumbly', pitch: 'The operating system for muffins.', likes: 'plain', tough: 0, pay: 0.92, color: '#d98b3a' },
  { id: 'nimbus', name: 'Nimbus & Daughters', pitch: 'Insurance for weather you have not met yet.', likes: 'formal', tough: 2, pay: 1.05, color: '#3d8a8f' },
  { id: 'blorp', name: 'Blorp', pitch: 'Pre-revenue. Pre-product. Pre-pants Fridays.', likes: 'buzzword', tough: -3, pay: 0.9, color: '#e0559a' },
  { id: 'ledgerly', name: 'Ledgerly', pitch: 'Accounting software that sighs with you.', likes: 'formal', tough: 3, pay: 1.12, color: '#4c8f4a' },
  { id: 'petflix', name: 'Petwatch', pitch: 'Streaming for dogs. Cats may browse.', likes: 'plain', tough: 1, pay: 1, color: '#c9503c' },
  { id: 'meetwell', name: 'Meetwell', pitch: 'This company could have been an email.', likes: 'buzzword', tough: 0, pay: 1, color: '#7a5fc0' },
  { id: 'grout', name: 'Grout Brothers', pitch: 'Tile. Since 1961. What else do you need?', likes: 'plain', tough: -2, pay: 0.94, color: '#7d7468' },
  { id: 'halcyon', name: 'Halcyon Group', pitch: 'We manage things. Discreetly.', likes: 'formal', tough: 6, pay: 1.25, color: '#33475f' },
  { id: 'zest', name: 'Zest Logistics', pitch: 'Your lemons, rerouted.', likes: 'plain', tough: 1, pay: 1.02, color: '#a8a021' },
]
export const COMPANY = Object.fromEntries(COMPANIES.map((c) => [c.id, c])) as Record<string, Company>

export const BLURBS: string[] = [
  'Entry level. Seven years of experience required.',
  'Must thrive in ambiguity. The role is ambiguous.',
  'Competitive salary. It is competing with another, higher salary.',
  'We are a family. Uncle Rick is in HR.',
  'Unlimited time off. Nobody has found the limit, or the form.',
  'You will wear many hats. Hats not provided.',
  'Hybrid: remote in spirit, in person in body.',
  'Seeking a rockstar. Please do not bring a guitar again.',
  'Snacks on site. Snack, singular.',
  'Fast-paced environment (the elevator is broken).',
  'Flat structure. Eleven vice presidents.',
  'Reports to three people who do not speak.',
  'Urgently hiring since 2019.',
  'Please upload your resume, then type your resume.',
  'Cover letter optional. We will know, though.',
  'Ideal candidate is already employed here.',
]

export const INTERVIEWERS = ['Brenda from Talent', 'Kyle (he/him, decaf)', 'A panel of Todds', 'Priya, Head of People Who Are Heads', 'Mr. Okonkwo-Bly', 'Deb, three days from retirement', 'Chad, Chief Vibes Officer', 'Ingrid, visibly on another call', 'Marcus, who wrote the question himself', 'Someone named Fitz']

export const PROJECTS: Record<PathId, string[]> = {
  tech: ['Migrate the thing nobody documented', 'Add AI to the toaster page', 'Delete 40,000 lines of code', 'Make the login button log in', 'Survive launch day', 'Rename the database, carefully', 'Fix the Friday outage by Friday'],
  business: ['Merge two rival spreadsheets', 'Explain the numbers to the board', 'Win back the angry client', 'Trim the budget, keep the coffee', 'Open the Tulsa office', 'Renegotiate the copier contract', 'Build a five-year plan by five'],
  creative: ['Rebrand without changing anything', 'Make the logo bigger, smaller', 'Write an apology nobody notices', 'Shoot the holiday video in June', 'Name the mascot. Legal is watching.', 'Redesign the annual report', 'Make it pop (undefined)'],
}
