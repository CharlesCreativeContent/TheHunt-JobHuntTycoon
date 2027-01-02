import type { PathId, SkillId, Tone, Trait } from '../engine/types'

export const SKILLS: Record<SkillId, { name: string; blurb: string }> = {
  talk: { name: 'People', blurb: 'Interviews, hints, asking for more money' },
  grit: { name: 'Composure', blurb: 'Rest, second tries, and steady salary talks' },
  code: { name: 'Coding', blurb: 'Making computers do what you meant' },
  data: { name: 'Data', blurb: 'Turning a mess into a chart' },
  systems: { name: 'Systems', blurb: 'Keeping it running at 3 a.m.' },
  sales: { name: 'Sales', blurb: 'Hearing no and calling back' },
  finance: { name: 'Finance', blurb: 'Spreadsheets with consequences' },
  strategy: { name: 'Strategy', blurb: 'Deciding what not to do' },
  design: { name: 'Design', blurb: 'Making the logo the right size' },
  writing: { name: 'Writing', blurb: 'Words people finish reading' },
  video: { name: 'Video', blurb: 'Cutting until it is good' },
}

export const PATHS: Record<PathId, { name: string; blurb: string; skills: [SkillId, SkillId, SkillId]; titles: string[]; ladder: string[] }> = {
  tech: {
    name: 'Tech',
    blurb: 'Steady puzzles. Code, data, and systems that break on Fridays.',
    skills: ['code', 'data', 'systems'],
    titles: ['Junior Developer', 'Support Engineer', 'Data Technician', 'QA Analyst', 'Web Developer'],
    ladder: ['Junior Developer', 'Senior Engineer', 'Engineering Manager', 'Director of Engineering', 'Chief Technology Officer'],
  },
  business: {
    name: 'Business',
    blurb: 'Numbers and nerve. Sales, finance, and strategy.',
    skills: ['sales', 'finance', 'strategy'],
    titles: ['Sales Associate', 'Operations Analyst', 'Account Coordinator', 'Junior Consultant', 'Billing Specialist'],
    ladder: ['Operations Analyst', 'Senior Analyst', 'Business Manager', 'Director of Operations', 'Chief Operating Officer'],
  },
  creative: {
    name: 'Creative',
    blurb: 'Taste under deadline. Design, writing, and video.',
    skills: ['design', 'writing', 'video'],
    titles: ['Junior Designer', 'Content Writer', 'Production Assistant', 'Social Editor', 'Brand Assistant'],
    ladder: ['Junior Designer', 'Senior Designer', 'Creative Manager', 'Creative Director', 'Chief Creative Officer'],
  },
}

export const pathSkills = (p: PathId): SkillId[] => [...PATHS[p].skills, 'talk', 'grit']

export const TRAITS: Record<Trait, { name: string; hint: string }> = {
  metrics: { name: 'Results', hint: '"data-driven"' },
  teamwork: { name: 'Teamwork', hint: '"we are a family"' },
  speed: { name: 'Speed', hint: '"fast-paced environment"' },
  care: { name: 'Care', hint: '"attention to detail"' },
}
export const TONES: Record<Tone, { name: string; sample: string }> = {
  plain: { name: 'Plain', sample: 'I fixed the thing.' },
  formal: { name: 'Formal', sample: 'Oversaw the remediation of the thing.' },
  buzzword: { name: 'Buzzword', sample: 'Spearheaded thing-fixing at scale.' },
}

/** `better` holds the lines for levels 3, 6, and 10. */
export interface Bullet { id: string; skill: SkillId; trait: Trait; text: string; stretch: string; better: [string, string, string] }
const b = (skill: SkillId, trait: Trait, text: string, stretch: string, better: Bullet['better']): Bullet => ({ id: `${skill}-${trait}`, skill, trait, text, stretch, better })
export const BULLETS: Bullet[] = [
  b('code', 'speed', 'Built and shipped small web tools', 'Architected a platform used worldwide (my cousin lives in Oslo)', ['Shipped a tool 400 people use every day', 'Cut page load from nine seconds to one', 'Built the system three companies now run on']),
  b('code', 'teamwork', 'Reviewed code with a team of four', 'Led a global engineering organization', ['Ran code review for a team of nine', 'Led the rewrite nobody else wanted, on time', 'Grew a team of engineers who still call me']),
  b('data', 'metrics', 'Cleaned up reports people actually used', 'Pioneered predictive analytics', ['Built the report the director opens first', 'Forecast demand within 3%, four quarters in a row', 'My model decides what the company makes next']),
  b('data', 'care', 'Found errors in a 9,000-row spreadsheet', 'Personally audited Big Data', ['Caught an error worth $60,000 before payday', 'Set the data rules 12 teams now follow', 'Called in when the numbers must not be wrong']),
  b('systems', 'care', 'Kept the office network running', 'Achieved 100% uptime, forever', ['Kept 99.9% uptime through a move and a flood', 'Planned the switchover that no customer noticed', 'Ran systems that hospitals depend on']),
  b('systems', 'speed', 'Cut setup time for new laptops in half', 'Invented the cloud', ['Automated two days of setup into ten minutes', 'Cut recovery time from hours to four minutes', 'Rebuilt the whole platform while it was running']),
  b('sales', 'metrics', 'Beat my quota three quarters in a row', 'Tripled revenue of all companies I have touched', ['Top of the board five quarters running', 'Opened a region worth $2 million a year', 'Signed the account everyone said was impossible']),
  b('sales', 'teamwork', 'Trained two new hires on the phones', 'Mentored a generation of closers', ['Coached six people to their first full quota', 'Built a sales team from two to fifteen', 'Half the managers in this city started on my team']),
  b('finance', 'care', 'Balanced the books for a small shop', 'Managed a nine-figure portfolio', ['Closed the books in three days, not ten', 'Led a clean audit for a company of 300', 'Trusted with the numbers during a merger']),
  b('finance', 'metrics', 'Found $4,000 in billing mistakes', 'Saved the economy', ['Cut costs by 12% and nobody lost a chair', 'Found $1.2 million in contracts nobody had read', 'Turned a loss into a profit in four quarters']),
  b('strategy', 'teamwork', 'Ran planning for a five-person team', 'Advised world leaders (of a five-person team)', ['Got four departments to agree on one plan', 'Ran planning for a division of 200', 'Wrote the five-year plan, and then it happened']),
  b('strategy', 'speed', 'Killed a doomed project early', 'Disrupted several industries before lunch', ['Stopped three projects and doubled the fourth', 'Took a product from a sketch to a market in six months', 'Called the turn a year before the rest did']),
  b('design', 'care', 'Redesigned a menu people could read', 'Award-winning visionary', ['Redesigned a form, and errors fell by half', 'Built the design system 40 people work from', 'Work in two museums and one very good airport']),
  b('design', 'teamwork', 'Worked with developers, still friends', 'Unified design and engineering for all time', ['Ran design for a launch with three teams', 'Hired and led a studio of eight', 'Taught the people whose work you admire']),
  b('writing', 'metrics', 'Wrote emails that got opened', 'Author (several million impressions)', ['Wrote a page that doubled sign-ups', 'Edited a newsletter with 90,000 readers', 'Wrote the line people quote back to me']),
  b('writing', 'speed', 'Filed clean copy on deadline', 'Ghostwrote a bestseller. Cannot say which.', ['Ran a daily column for a year, never late', 'Rebuilt the voice of a national brand in a month', 'Called at midnight, and it is done by six']),
  b('video', 'speed', 'Cut weekly videos for a local gym', 'Directed a major fitness franchise', ['Delivered 50 videos in a year, all on time', 'Ran three crews in two cities at once', 'Cut the film that opened the festival']),
  b('video', 'care', 'Fixed audio nobody thought could be fixed', 'Academy Award adjacent', ['Graded a series that won a regional award', 'Saved a shoot after the cards failed', 'Directors wait for my dates']),
  b('talk', 'teamwork', 'Calmed angry customers for two years', 'World-class conflict negotiator', ['Turned the angriest client into the longest one', 'Settled the dispute two managers had given up on', 'Asked to be in the room when it matters']),
  b('talk', 'metrics', 'Ran a front desk, 200 people a day', 'Managed a community of 50,000', ['Ran events for 800 people, with a waiting list', 'Raised team satisfaction from 61 to 88', 'Spoke for the company, and the price went up']),
  b('grit', 'speed', 'Worked nights while taking classes', 'Have never once been tired', ['Delivered on time through a layoff and a flu', 'Ran a crisis desk for 40 nights', 'Calm is the reason they call me']),
  b('grit', 'care', 'Never missed a shift in three years', 'Physically unable to quit', ['Five years, and not one missed deadline', 'Held a team together through two reorganizations', 'The person they send when it is already on fire']),
]
export const BULLET = Object.fromEntries(BULLETS.map((x) => [x.id, x])) as Record<string, Bullet>
/** Skill levels at which a resume line gets better. */
export const BULLET_LEVELS = [3, 6, 10]
export const bulletTier = (level: number) => BULLET_LEVELS.filter((n) => level >= n).length
/** What the line says at a skill level. */
export const bulletText = (x: Bullet, level: number) => [x.text, ...x.better][bulletTier(level)]
