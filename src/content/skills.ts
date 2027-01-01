import type { PathId, SkillId, Tone, Trait } from '../engine/types'

export const SKILLS: Record<SkillId, { name: string; blurb: string }> = {
  talk: { name: 'People', blurb: 'Interviews, politics, asking for more money' },
  grit: { name: 'Composure', blurb: 'Softens rejection and work stress' },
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

export interface Bullet { id: string; skill: SkillId; trait: Trait; text: string; stretch: string }
const b = (skill: SkillId, trait: Trait, text: string, stretch: string): Bullet => ({ id: `${skill}-${trait}`, skill, trait, text, stretch })
export const BULLETS: Bullet[] = [
  b('code', 'speed', 'Built and shipped small web tools', 'Architected a platform used worldwide (my cousin lives in Oslo)'),
  b('code', 'teamwork', 'Reviewed code with a team of four', 'Led a global engineering organization'),
  b('data', 'metrics', 'Cleaned up reports people actually used', 'Pioneered predictive analytics'),
  b('data', 'care', 'Found errors in a 9,000-row spreadsheet', 'Personally audited Big Data'),
  b('systems', 'care', 'Kept the office network running', 'Achieved 100% uptime, forever'),
  b('systems', 'speed', 'Cut setup time for new laptops in half', 'Invented the cloud'),
  b('sales', 'metrics', 'Beat my quota three quarters in a row', 'Tripled revenue of all companies I have touched'),
  b('sales', 'teamwork', 'Trained two new hires on the phones', 'Mentored a generation of closers'),
  b('finance', 'care', 'Balanced the books for a small shop', 'Managed a nine-figure portfolio'),
  b('finance', 'metrics', 'Found $4,000 in billing mistakes', 'Saved the economy'),
  b('strategy', 'teamwork', 'Ran planning for a five-person team', 'Advised world leaders (of a five-person team)'),
  b('strategy', 'speed', 'Killed a doomed project early', 'Disrupted several industries before lunch'),
  b('design', 'care', 'Redesigned a menu people could read', 'Award-winning visionary'),
  b('design', 'teamwork', 'Worked with developers, still friends', 'Unified design and engineering for all time'),
  b('writing', 'metrics', 'Wrote emails that got opened', 'Author (several million impressions)'),
  b('writing', 'speed', 'Filed clean copy on deadline', 'Ghostwrote a bestseller. Cannot say which.'),
  b('video', 'speed', 'Cut weekly videos for a local gym', 'Directed a major fitness franchise'),
  b('video', 'care', 'Fixed audio nobody thought could be fixed', 'Academy Award adjacent'),
  b('talk', 'teamwork', 'Calmed angry customers for two years', 'World-class conflict negotiator'),
  b('talk', 'metrics', 'Ran a front desk, 200 people a day', 'Managed a community of 50,000'),
  b('grit', 'speed', 'Worked nights while taking classes', 'Have never once been tired'),
  b('grit', 'care', 'Never missed a shift in three years', 'Physically unable to quit'),
]
export const BULLET = Object.fromEntries(BULLETS.map((x) => [x.id, x])) as Record<string, Bullet>
