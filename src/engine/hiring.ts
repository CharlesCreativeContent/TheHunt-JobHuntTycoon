import { BOT_INTERVIEWERS, BOT_TELLS, GHOST_BLURBS, GROUP, HARD, BLURBS, BULLET, bulletTier, COMPANIES, COMPANY, INTERVIEWERS, MOODS, NAMES, PATHS, QUESTIONS, QUIZ, SKILLS, STORIES } from '../content'
import { AI_BAR, DRAFT, GHOST_SHARE, SCREENER } from './ai'
import { changeRep, clamp, milestone, mod, multi } from './helpers'
import { makeDrill } from './drills'
import { retryChance, rollHints, saveChance } from './social'
import { int, pick, roll, sample, shuffle } from './rng'
import type { Application, GameKind, InterviewState, Listing, MiniGame, PathId, RunState, Style } from './types'

export function makeListing(s: RunState, company?: string, referral = false): Listing {
  const c = company ? COMPANY[company] : pick(s, COMPANIES)
  const path = PATHS[s.path]
  const [a, b] = shuffle(s, path.skills)
  const hard = int(s, 0, 2) // harder listings pay more
  const reqs = [
    { skill: a, level: 2 + hard + (s.heat > 1 ? 1 : 0) },
    { skill: roll(s, 0.35) ? ('talk' as const) : b, level: 2 + (hard > 1 ? 1 : 0) },
  ]
  const ghost = s.ai && !referral && roll(s, GHOST_SHARE)
  return {
    id: s.nextId++,
    company: c.id,
    title: pick(s, path.titles),
    blurb: pick(s, ghost ? GHOST_BLURBS : BLURBS),
    reqs,
    trait: pick(s, ['metrics', 'teamwork', 'speed', 'care'] as const),
    pay: Math.round((74 + hard * 9 + int(s, -3, 5)) * c.pay),
    expires: s.day + int(s, 4, 7),
    referral,
    ...(ghost && { ghost }),
  }
}

/** How well the saved resume fits a listing, from 0 to 1, with the parts shown to the player. */
export function resumeMatch(s: Pick<RunState, 'bullets' | 'tone' | 'skills'>, l: Listing) {
  const bullets = s.bullets.map((x) => ({ ...BULLET[x.id], stretched: x.stretch }))
  const reqs = l.reqs.map((r) => {
    const shown = bullets.filter((x) => x.skill === r.skill)
    if (!shown.length) return { ...r, covered: false, value: 0 }
    const claimed = s.skills[r.skill] + (shown.some((x) => x.stretched) ? 2 : 0)
    return { ...r, covered: true, value: clamp(claimed / r.level, 0.25, 1) }
  })
  const trait = bullets.some((x) => x.trait === l.trait)
  const tone = COMPANY[l.company].likes === s.tone
  const score = (reqs.reduce((t, r) => t + r.value, 0) / reqs.length) * 0.7 + (trait ? 0.18 : 0) + (tone ? 0.12 : 0)
  return { score, reqs, trait, tone }
}

/** How good the lines on the saved resume are: one for each time a line's skill passed 3, 6, or 10. */
export const polish = (s: Pick<RunState, 'bullets' | 'skills'>) => s.bullets.reduce((t, b) => t + bulletTier(s.skills[BULLET[b.id].skill]), 0)

/** Points a typical company wants to hear in an interview. */
const BAR = 89
/** What everyone else's applications take off your chance of a reply. */
const PILE = 0.32

/** One reason behind a number the player sees. `tip` says how to improve it. */
export interface Part { label: string; value: number; tip?: string }

/** The reasons behind a reply chance, from 0 to 1 each. */
export function replyParts(s: RunState, l: Listing, match: number): Part[] {
  const parts = [
    { label: 'Resume fit', value: match * 0.58, tip: 'Show the skills and the trait they ask for, in the tone they like.' },
    { label: 'Strong resume lines', value: polish(s) * 0.012, tip: 'Lines get better when their skill reaches level 3, 6, and 10.' },
    { label: 'Reputation there', value: (s.rep[l.company] ?? 0) * 0.004, tip: 'It grows when you meet their people and show up on time.' },
    { label: 'Referral', value: l.referral ? 0.3 : 0 },
    { label: 'Perks', value: mod(s, 'reply') },
    { label: match >= SCREENER.fit ? 'The AI screener likes you' : 'The AI screener', value: !s.ai ? 0 : match >= SCREENER.fit ? SCREENER.pass : SCREENER.fail, tip: `It wants a resume fit of ${SCREENER.fit * 100}% or more. Match the skills, trait, and tone.` },
    { label: 'Written by AI, like the rest', value: s.drafting ? DRAFT.reply : 0, tip: 'Write your own for a better chance.' },
    { label: 'The pile of other applicants', value: -PILE - s.heat * 0.03 },
  ].filter((p) => p.value !== 0)
  const sum = parts.reduce((t, p) => t + p.value, 0)
  const charm = multi(s, 'charm') - 1
  return charm && sum > 0 ? [...parts, { label: `Charm multiplier, ×${(1 + charm).toFixed(2)}`, value: sum * charm }] : parts
}
export function replyChance(s: RunState, l: Listing, match: number, auto = false) {
  const base = replyParts(s, l, match).reduce((t, p) => t + p.value, 0)
  return clamp(auto ? base * 0.55 : base, 0.03, 0.95)
}

export function sendApplication(s: RunState, l: Listing, auto = false): Application {
  const match = resumeMatch(s, l).score
  const app: Application = {
    listing: l, status: 'sent', match, auto, round: 1,
    lies: s.bullets.filter((b) => b.stretch).length,
    day: s.day + int(s, 1, 3),
    willReply: roll(s, replyChance(s, l, match, auto)) && !l.ghost,
    ...(s.drafting && { drafted: true }),
    haggled: false,
    note: auto ? 'Sent by script' : 'Sent',
  }
  s.apps.unshift(app)
  s.listings = s.listings.filter((x) => x.id !== l.id)
  s.counts.apply++
  if (auto) changeRep(s, l.company, -2)
  milestone(s, 'firstApply')
  return app
}

/** Draws from a pool without repeating anything this run, until the pool runs out. */
export function draw<T>(s: RunState, name: string, pool: readonly T[], n: number): T[] {
  const unseen = () => pool.map((_, i) => i).filter((i) => !s.asked.includes(`${name}${i}`))
  let from = unseen()
  if (from.length < n) {
    s.asked = s.asked.filter((k) => !k.startsWith(name))
    const left = from
    from = [...left, ...sample(s, unseen().filter((i) => !left.includes(i)), n - left.length)]
  }
  const got = sample(s, from, n)
  s.asked.push(...got.map((i) => `${name}${i}`))
  return got.map((i) => pool[i])
}

/** Whether the kind of each answer is labeled. Tough never does, and Standard stops after the first two interviews. */
const blind = (s: RunState) => (s.difficulty === 'tough' || (s.difficulty === 'standard' && (s.act === 2 || s.practice >= 2)) ? { blind: true as const } : {})

export function makeGame(s: RunState, kind: GameKind, path: PathId): MiniGame {
  const tough = s.difficulty === 'tough'
  const rounds = tough ? 4 : 3
  if (kind === 'bot') {
    // The same bot for a while, then an update changes what it likes.
    const [before, after] = sample(s, Object.keys(BOT_TELLS), 2)
    const tells = [pick(s, BOT_TELLS[before]), pick(s, BOT_TELLS[after])]
    const change = int(s, 1, 3)
    const version = int(s, 2, 9)
    return {
      kind,
      rounds: draw(s, 'room', QUESTIONS, 4).map(({ q, a }, i) => {
        const late = i >= change
        return { ...blind(s), mood: late ? after : before, tell: tells[late ? 1 : 0], version: `${version}.${late ? 1 : 0}`, updated: i === change, question: q, replies: shuffle(s, Object.keys(a) as Style[]).map((style) => ({ style, text: a[style] })) }
      }),
    }
  }
  if (kind === 'room') {
    return {
      kind,
      rounds: draw(s, 'room', QUESTIONS, rounds).map(({ q, a }) => {
        const mood = pick(s, Object.keys(MOODS))
        const m = MOODS[mood]
        const wrong = sample(s, (Object.keys(a) as Style[]).filter((x) => x !== m.best && x !== m.ok), tough ? 2 : 1)
        return { ...blind(s), mood, tell: pick(s, m.tells), question: q, replies: shuffle(s, [m.best, m.ok, ...wrong]).map((style) => ({ style, text: a[style] })) }
      }),
    }
  }
  if (kind === 'group') {
    return {
      kind,
      rounds: draw(s, 'group', GROUP, 4).map((g) => ({
        speaker: pick(s, NAMES), look: int(s, 0, 999), line: g.line, why: g.why,
        replies: shuffle(s, [{ text: g.best, value: 1 }, { text: g.ok, value: 0.5 }, { text: g.bad, value: 0 }]),
      })),
    }
  }
  if (kind === 'star') {
    return {
      kind,
      rounds: draw(s, 'star', STORIES, 2).map((x) => ({
        prompt: x.prompt,
        // On Tough, a stray line from some other story gets in too.
        cards: shuffle(s, [...(['S', 'T', 'A', 'R', 'X'] as const).map((part) => ({ part: part as string, text: x[part] })), ...(tough ? [{ part: 'Y', text: pick(s, STORIES.filter((o) => o !== x)).X }] : [])]),
      })),
    }
  }
  const hard = tough ? 3 : s.difficulty === 'gentle' ? 0 : 1
  return {
    kind,
    // One question is made from fresh numbers each time. The rest come from the easier or the harder pool.
    rounds: shuffle(s, [
      makeDrill(s, pick(s, PATHS[path].skills)),
      ...[...draw(s, 'hard', HARD[path], hard), ...draw(s, 'skill', QUIZ[path], rounds - 1 - hard)].map((r) => {
        const options = shuffle(s, r.options)
        return { ...r, options, answer: options.indexOf(r.options[r.answer]) }
      }),
    ]),
  }
}

export const scoreReply = (mood: string, style: Style) => (MOODS[mood].best === style ? 1 : MOODS[mood].ok === style ? 0.5 : 0)
/** Share of the four STAR positions filled with the right card. */
export const scoreStar = (order: string[]) => ['S', 'T', 'A', 'R'].filter((p, i) => order[i] === p).length / 4

export function makeInterview(s: RunState, target: InterviewState['target'], company: string, title: string, kind: GameKind, game?: MiniGame): InterviewState {
  const interviewer = pick(s, (game?.kind ?? kind) === 'bot' ? BOT_INTERVIEWERS : INTERVIEWERS)
  const played = game ?? makeGame(s, kind, s.path)
  const luck = saveChance(s)
  return { target, company, title, interviewer, game: played, hints: rollHints(s), saves: played.rounds.map(() => roll(s, luck)), retry: roll(s, retryChance(s)) }
}

/** First rounds read the room, or the bot in New Game+. Finals ask for a story or test the work. */
export const pickKind = (s: RunState, app: Application): GameKind => (app.round === 1 ? (s.ai ? 'bot' : 'room') : roll(s, 0.5) ? 'star' : 'skill')

/** Everything that decides a job interview besides how well you played it. */
export function interviewEdge(s: RunState, app: Application) {
  const l = app.listing
  const fit = l.reqs.reduce((t, r) => t + Math.min(1, s.skills[r.skill] / r.level), 0) / l.reqs.length
  const parts: Part[] = [
    { label: 'Skills for the role', value: Math.round(fit * 30), tip: `Study ${l.reqs.map((r) => `${SKILLS[r.skill].name} to ${r.level}`).join(' and ')} for all 30.` },
    { label: 'Morale', value: Math.round(s.morale / 12), tip: 'Rest the night before. Worth up to 8.' },
    { label: 'People skill', value: Math.min(8, s.skills.talk), tip: 'One point a level, up to 8.' },
    { label: 'Proof on your resume', value: Math.max(0, ...l.reqs.filter((r) => s.bullets.some((b) => BULLET[b.id].skill === r.skill)).map((r) => bulletTier(s.skills[r.skill]))) * 2, tip: 'Put a line on your resume for a skill they want. It gets better at levels 3, 6, and 10.' },
    { label: 'Reputation there', value: Math.round((s.rep[l.company] ?? 0) / 4), tip: 'It grows when you meet their people and do well in their interviews.' },
    { label: 'Interview practice', value: Math.min(PRACTICE.max, s.practice * PRACTICE.each), tip: 'Every interview makes the next one easier, even a bad one.' },
    { label: 'You did your homework', value: app.prep ? PREP_POINTS : 0 },
    { label: 'Strong first round', value: app.lift ?? 0 },
    { label: 'You sound like an AI', value: app.drafted ? DRAFT.interview : 0, tip: 'Write your own application next time.' },
    { label: 'Perks', value: Math.round(mod(s, 'interview')) },
    { label: 'Referral', value: l.referral ? 5 : 0 },
  ].filter((p) => p.value !== 0)
  return { parts, total: parts.reduce((t, p) => t + p.value, 0), need: BAR + (app.round === 2 ? 6 : -3) + COMPANY[l.company].tough + s.heat * 3 + (s.ai ? (app.round === 1 ? AI_BAR.first : AI_BAR.later) : 0) }
}
export const PLAY_POINTS = 42
export const PREP_POINTS = 5
/** What each interview you have sat through this run is worth in the next one. */
export const PRACTICE = { each: 3, max: 15 }

/** First rounds can be taken at once. Final rounds need a night in between. */
export const interviewOpen = (s: RunState, app: Application) =>
  app.status === 'interview' && app.day >= s.day && (app.round === 1 || app.day <= s.day + 1)
