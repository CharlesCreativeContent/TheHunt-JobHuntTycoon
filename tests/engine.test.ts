import { describe, expect, test } from 'vitest'
import { BOT_TELLS, BREAKS, bulletText, BULLETS, EVENTS, GEAR_BY_ID, GHOST_BLURBS, INTERESTS, LESSONS, MISSES, MOODS, PARTNER, PATHS, pathSkills, QUESTIONS, ROUTINES, SHIFTS, UPGRADES } from '../src/content'
import { CATALOG, ITEM } from '../src/economy/catalog'
import { pickEvent } from '../src/engine/events'
import { makeDrill } from '../src/engine/drills'
import fixture from './fixtures/save-v1.json'
import fixture2 from './fixtures/save-v2.json'
import * as E from '../src/engine'
import type { Action, RunState } from '../src/engine'

const run = (...a: Action[]) => (s: RunState) => a.reduce(E.reduce, s)
/** A fresh run on the morning of day one, with the first lucky break taken. */
function fresh(seed = 7, meta = E.newMeta()): RunState {
  const s = E.newRun(meta, 'tech', 'sam', seed)
  s.breaks = []
  s.breakChoices = []
  s.phase = 'morning'
  return s
}
const atDay = (seed = 7) => run({ type: 'startDay' })(fresh(seed))

describe('day and night', () => {
  test('a day and a night have four slots each', () => {
    let s = atDay()
    expect(s.slots).toBe(4)
    s = run({ type: 'browse' }, { type: 'browse' }, { type: 'browse' }, { type: 'browse' })(s)
    expect(s.slots).toBe(0)
    const listings = s.listings.length
    s = E.reduce(s, { type: 'browse' })
    expect(s.listings.length).toBe(listings)
    expect(s.toast?.tone).toBe('bad')
    s = E.reduce(s, { type: 'goHome' })
    expect([s.phase, s.slots]).toEqual(['event', 4])
    s = run({ type: 'choose', index: 0 }, { type: 'sleep' })(s)
    expect(s.day).toBe(2)
  })
  test('the reducer never changes its input, and the same seed replays the same', () => {
    const s = atDay()
    const copy = structuredClone(s)
    const a = E.reduce(s, { type: 'browse' })
    expect(s).toEqual(copy)
    expect(E.reduce(s, { type: 'browse' })).toEqual(a)
  })
  test('day 60 without a home ends the run', () => {
    const s = { ...atDay(), day: 60, phase: 'night' as const }
    expect(E.reduce(s, { type: 'sleep' }).end?.reason).toBe('time')
  })
  test('a job takes one of the four day slots', () => {
    const s = atDay()
    s.job = { listing: s.listings[0], startDay: 1, owed: 0 }
    expect(E.daySlots(s)).toBe(3)
  })
})

describe('resume and applications', () => {
  test('matching lines, trait and tone each raise the score', () => {
    const s = atDay()
    const l = { ...s.listings[0], company: 'crumbly', trait: 'speed' as const, reqs: [{ skill: 'code' as const, level: 2 }] }
    s.skills.code = 2
    const score = (bullets: RunState['bullets'], tone: RunState['tone']) => E.resumeMatch({ ...s, bullets, tone }, l).score
    expect(score([], 'formal')).toBe(0)
    expect(score([{ id: 'code-teamwork', stretch: false }], 'formal')).toBeCloseTo(0.7)
    expect(score([{ id: 'code-speed', stretch: false }], 'plain')).toBeCloseTo(1)
  })
  test('a stretched claim helps a weak skill on paper', () => {
    const s = atDay()
    const l = { ...s.listings[0], reqs: [{ skill: 'code' as const, level: 4 }] }
    const at = (stretch: boolean) => E.resumeMatch({ ...s, bullets: [{ id: 'code-speed', stretch }] }, l).score
    expect(at(true)).toBeGreaterThan(at(false))
  })
  test('one slot sends a batch', () => {
    let s = E.reduce(atDay(), { type: 'browse' })
    const [a, b] = s.listings
    s = run({ type: 'apply', listing: a.id }, { type: 'apply', listing: b.id })(s)
    expect(s.slots).toBe(2)
    expect(s.apps).toHaveLength(2)
  })
})

describe('interviews and offers', () => {
  function withInterview(score: number, round: 1 | 2) {
    const s = atDay()
    const l = s.listings[0]
    l.company = 'crumbly'
    s.skills.code = s.skills.data = s.skills.systems = s.skills.talk = 6
    s.practice = round - 1
    const app = E.sendApplication(s, l)
    Object.assign(app, { status: 'interview', round, day: s.day + 1, lies: 0, lift: round === 2 ? 8 : 0 })
    return run({ type: 'startInterview', listing: l.id }, { type: 'finishInterview', score })(s)
  }
  test('someone skilled and sharp can pass their very first interview without any help', () => {
    const s = withInterview(1, 1)
    expect([s.practice, s.apps[0].round]).toEqual([1, 2])
  })
  test('a strong first round leads to a final, and a strong final to an offer', () => {
    expect(withInterview(1, 1).apps[0]).toMatchObject({ status: 'interview', round: 2 })
    expect(withInterview(1, 2).apps[0].status).toBe('offer')
  })
  test('a poor interview is a rejection', () => {
    const s = withInterview(0, 1)
    expect(s.apps[0].status).toBe('rejected')
    expect(s.morale).toBeLessThan(60)
  })
  test('final rounds need a night in between', () => {
    const s = withInterview(1, 1)
    expect(E.interviewOpen(s, s.apps[0])).toBe(false)
  })
  test('missing an interview hurts that company’s opinion of you', () => {
    let s = atDay()
    const app = E.sendApplication(s, s.listings[0])
    Object.assign(app, { status: 'interview', day: s.day })
    s = run({ type: 'goHome' }, { type: 'choose', index: 0 }, { type: 'sleep' })(s)
    expect(s.apps[0].status).toBe('ghosted')
    expect(s.rep[app.listing.company]).toBeLessThan(0)
  })
  test('scoring rewards the right reply and the right order', () => {
    for (const id in MOODS) expect(E.scoreReply(id, MOODS[id].best)).toBe(1)
    expect(E.scoreStar(['S', 'T', 'A', 'R'])).toBe(1)
    expect(E.scoreStar(['S', 'T', 'X', 'R'])).toBe(0.75)
  })
  test('a lease needs both a job and the deposit', () => {
    let s = E.reduce({ ...atDay(), cash: 60000 }, { type: 'viewApartments' })
    const lease: Action = { type: 'signLease', apartment: s.apartments[0].id }
    expect(E.reduce(s, lease).phase).toBe('day')
    s.job = { listing: E.makeListing(s), startDay: 1, owed: 0 }
    s = E.reduce(s, lease)
    expect(s.phase).toBe('movein')
    s = E.reduce(s, { type: 'enterAct2' })
    expect([s.act, s.career?.level]).toEqual([2, 0])
  })
})

describe('routines', () => {
  test('locked until the chore has been done by hand, and limited by slots', () => {
    const s: RunState = { ...atDay(), phase: 'night', slots: 2 }
    expect(E.routineUnlocked(s, 'alerts')).toBe(false)
    s.counts.browse = 2
    s.counts.apply = 4
    const t = run({ type: 'installRoutine', id: 'alerts' }, { type: 'installRoutine', id: 'templates' }, { type: 'installRoutine', id: 'mock' })({ ...s, slots: 3, counts: { ...s.counts, interviewWin: 9 } })
    expect(t.routines.active).toEqual(['alerts', 'templates'])
    expect(t.routines.owned).not.toContain('chorechart')
  })
})

describe('progress between runs', () => {
  const ended = () => E.reduce({ ...atDay(), milestones: ['firstApply', 'firstInterview'], skills: { ...atDay().skills, code: 4 } }, { type: 'endRun' })
  test('a run is banked exactly once', () => {
    const s = ended()
    const meta = E.recordRun(E.newMeta(), s)
    expect(meta.runs).toBe(1)
    expect(meta.xp).toBe(s.end!.xp)
    expect(E.recordRun(meta, s)).toBe(meta)
  })
  test('lessons cost Experience and change the next run', () => {
    const meta = { ...E.recordRun(E.newMeta(), ended()), xp: 500 }
    const wise = ['muscle', 'sock', 'stamina', 'oldfriend'].reduce(E.buyLesson, meta)
    expect(wise.xp).toBeLessThan(500)
    const a = E.newRun(meta, 'tech', 'sam', 3)
    const b = E.newRun(wise, 'tech', 'sam', 3)
    expect(b.skills.code).toBe(a.skills.code + 1)
    expect(b.cash).toBeGreaterThan(a.cash)
    expect(b.energy).toBeGreaterThan(a.energy)
    expect(b.contacts).toHaveLength(1)
  })
  test('locked or unaffordable lessons cannot be bought', () => {
    const meta = E.newMeta()
    expect(E.buyLesson(meta, 'sock')).toBe(meta)
    const rich = { ...meta, xp: 999 }
    expect(E.buyLesson(rich, 'deposit')).toBe(rich)
  })
  test('ticket rewards have stable ids', () => {
    const s = ended()
    expect(E.ticketGrants(s).map((g) => g.id)).toEqual(['first:firstApply', 'first:firstInterview'])
  })
  test('unreadable saves are refused, not half-loaded', () => {
    expect(E.migrateRun(null)).toBeNull()
    expect(E.migrateRun({ v: 99 })).toBeNull()
    expect(E.migrateMeta({ v: 1, xp: 12 })).toMatchObject({ xp: 12, lessons: {} })
    expect(E.migrateRun(JSON.parse(JSON.stringify(atDay())))).toEqual(atDay())
  })
})

describe('new systems', () => {
  const offered = (talk = 4) => {
    const s = atDay()
    s.skills.talk = talk
    s.skills.code = s.skills.data = s.skills.systems = 6
    const app = E.sendApplication(s, s.listings[0])
    Object.assign(app, { status: 'offer', day: s.day + 3 })
    return E.reduce(s, { type: 'haggle', listing: app.listing.id })
  }
  test('negotiating can raise an offer but never past the ceiling', () => {
    let s = offered()
    expect(s.phase).toBe('negotiate')
    const { ceiling, base } = s.negotiation!
    s = run({ type: 'negotiate', move: 'quiet' }, { type: 'negotiate', move: 'evidence' })(s)
    expect(s.negotiation!.offer).toBeGreaterThan(base)
    expect(s.negotiation!.offer).toBeLessThanOrEqual(ceiling)
    const offer = s.negotiation!.offer
    s = E.reduce(s, { type: 'negotiate', move: 'done' })
    expect([s.phase, s.apps[0].listing.pay]).toEqual(['day', offer])
  })
  test('pushing too hard falls back to the first number', () => {
    const s = offered(0)
    s.negotiation!.ceiling = s.negotiation!.base
    const t = run({ type: 'negotiate', move: 'ask30' }, { type: 'negotiate', move: 'ask20' })(s)
    expect(t.negotiation).toMatchObject({ over: true, offer: t.negotiation!.base })
  })
  test('a near miss stings less and teaches something', () => {
    const play = (score: number) => {
      const s = atDay()
      s.practice = 2
      s.listings[0].company = 'crumbly'
      for (const k in s.skills) s.skills[k as E.SkillId] = 5
      const app = E.sendApplication(s, s.listings[0])
      Object.assign(app, { status: 'interview', day: s.day + 1, lies: 0 })
      const edge = E.interviewEdge(s, app)
      const want = (edge.need - 2 - edge.total) / E.PLAY_POINTS
      return { s, t: run({ type: 'startInterview', listing: app.listing.id }, { type: 'finishInterview', score: score ? want : 0 })(s), want }
    }
    const near = play(1)
    expect(near.want).toBeLessThanOrEqual(1)
    expect(near.t.toast!.text).toContain('So close')
    expect(near.t.morale).toBeGreaterThan(play(0).t.morale)
  })
  test('friend stories open on time, once, and finish with a lasting perk', () => {
    let s: RunState = { ...atDay(), day: 4 }
    s = E.reduce(s, { type: 'goHome' })
    expect(s.phase).toBe('story')
    s = E.reduce(s, { type: 'finishStory', choice: 0 })
    expect([s.phase, s.story.seen]).toEqual(['night', 1])
    const meta = { ...E.newMeta(), stories: { sam: 3 } }
    expect(E.newRun(meta, 'tech', 'sam', 1).morale).toBe(E.newRun(E.newMeta(), 'tech', 'sam', 1).morale + 8)
  })
  test('three full days in a row build momentum', () => {
    let s = atDay()
    for (let d = 0; d < 3; d++) {
      s = { ...s, phase: 'day', slots: 0, event: null, story: { base: 3, seen: 0 } }
      s = E.reduce(s, { type: 'goHome' })
      s = E.reduce({ ...E.reduce(s, { type: 'choose', index: 0 }), slots: 0 }, { type: 'sleep' })
    }
    expect(s.streak).toBe(3)
    s = E.reduce(s, { type: 'pickBreak', id: s.breakChoices[0] })
    expect([...s.report, ...s.log.map((l) => l.text)].join()).toContain('momentum')
  })
  const climbing = () => {
    const s = atDay()
    s.job = { listing: s.listings[0], startDay: 1, owed: 0 }
    E.enterAct2(s, { id: 1, name: '', quirk: '', deposit: 0, rent: 100, calm: 0 })
    return { ...s, phase: 'night' as const, slots: 0, breakChoices: [] }
  }
  test('a rival who fills their bar takes the opening', () => {
    const s = climbing()
    s.career!.rival!.perf = 99
    const t = E.reduce(s, { type: 'sleep' })
    expect(t.career!.lostTo).toBe(1)
    expect(t.career!.rival!.name).not.toBe(s.career!.rival!.name)
  })
  test('layoffs are announced, and good standing protects you', () => {
    const s = climbing()
    const c = s.career!
    c.standing = 90
    expect(E.layoffRisk(s)).toBeLessThan(0.05)
    c.standing = 20
    expect(E.layoffRisk(s)).toBeGreaterThan(0.5)
    c.cuts = c.week + 4
    expect(E.reduce(s, { type: 'sleep' }).report.join()).toContain('rightsizing')
    c.cuts = c.week + 1
    const ends = Array.from({ length: 30 }, (_, i) => E.reduce({ ...s, rng: i * 999 }, { type: 'sleep' }).end?.reason)
    expect(ends).toContain('laidoff')
    expect(ends).toContain(undefined)
  })
  test('quarterly goals are chosen, counted, and settled', () => {
    let s = E.reduce(climbing(), { type: 'sleep' })
    s = run({ type: 'pickBreak', id: s.breakChoices[0] }, { type: 'startDay' })(s)
    expect(s.phase).toBe('review')
    s = E.reduce(s, { type: 'chooseGoal', index: 0 })
    expect(s.career!.goal!.due).toBe(s.career!.week + E.QUARTER - 1)
    s.career!.goal = { id: 'grow', due: s.career!.week, done: 4 }
    const t = E.reduce({ ...s, phase: 'night' }, { type: 'sleep' })
    expect(t.career!.goalsMet).toBe(1)
  })
  test('saves from the first version still load and play on', () => {
    for (const old of [fixture.act1, fixture.act2]) {
      const s = E.migrateRun(old)!
      expect(s.v).toBe(E.SAVE_VERSION)
      expect(s.cash).toBe(old.cash)
      const t = run({ type: 'goHome' }, { type: 'finishStory', choice: 0 }, { type: 'choose', index: 0 }, { type: 'sleep' })(s)
      expect(t.day + (t.career?.week ?? 0)).toBeGreaterThan(s.day + (s.career?.week ?? 0) - 1)
      expect(E.advice(t)).toBeTruthy()
    }
    const lead = E.migrateRun(fixture.act2)!.career!
    expect(lead.members).toHaveLength(3)
    expect(lead.rival).toBeTruthy()
    expect(E.migrateMeta(fixture.meta)).toMatchObject({ xp: fixture.meta.xp, stories: {}, history: [] })
  })
  test('achievements are found once', () => {
    const s = { ...atDay(), milestones: ['firstOffer'] }
    expect(E.newAchievements(E.newMeta(), s)).toContain('offer')
    expect(E.newAchievements({ ...E.newMeta(), achievements: ['offer'] }, s)).not.toContain('offer')
  })
})

test('content is complete', () => {
  for (const p of Object.keys(PATHS) as (keyof typeof PATHS)[])
    for (const k of pathSkills(p)) expect(BULLETS.filter((b) => b.skill === k).length).toBe(2)
  for (const e of EVENTS) for (const c of e.choices) expect(c.chance === undefined).toBe(c.fail === undefined)
  for (const l of LESSONS) if (l.needs) expect(LESSONS.some((x) => x.id === l.needs)).toBe(true)
  for (const q of QUESTIONS) expect(Object.keys(q.a)).toHaveLength(4)
})

test.each([['version 1', fixture], ['version 2', fixture2]])('a run saved by %s loads and plays on to its end', async (_, f) => {
  const { decide, SENSIBLE } = await import('./bots')
  for (const raw of [f.act1, f.act2]) {
    let s = E.migrateRun(raw)!
    expect(s.v).toBe(E.SAVE_VERSION)
    expect(s.cash).toBe(raw.cash)
    const r = { rng: 3 }
    for (let i = 0; i < 4000 && s.phase !== 'ended'; i++) s = E.reduce(s, decide(s, SENSIBLE, r))
    expect(s.end).not.toBeNull()
    expect(E.lookBack(s, E.migrateMeta(f.meta)).bottleneck).toBeTruthy()
  }
})
test('odds shown to the player are the odds the game uses', () => {
  const s = atDay()
  for (const l of s.listings) {
    const m = E.resumeMatch(s, l).score
    const sum = E.replyParts(s, l, m).reduce((t, p) => t + p.value, 0)
    expect(E.replyChance(s, l, m)).toBeCloseTo(Math.min(0.95, Math.max(0.03, sum)))
  }
})
test('looking back suggests a lesson that can be learned', () => {
  const s = run({ type: 'endRun' })(atDay())
  const meta = E.recordRun(E.newMeta(), s)
  const { lesson } = E.lookBack(s, meta)
  expect(lesson && E.lessonStatus(meta, lesson).locked).toBe(false)
})

describe('choices that matter', () => {
  const night = (): RunState => ({ ...atDay(), phase: 'night', slots: 2 })
  test('each gig pays what it says, and leaves the list for the day', () => {
    for (const shift of SHIFTS) {
      const s = { ...atDay(), shifts: [shift.id] }
      const terms = E.shiftTerms(s, shift.id)
      const t = E.reduce(s, { type: 'gig', shift: shift.id })
      expect([t.cash - s.cash, s.energy - t.energy, t.shifts]).toEqual([terms.pay, terms.energy, []])
      expect(E.reduce(t, { type: 'gig', shift: shift.id })).toBe(t)
    }
    expect(E.newRun(E.newMeta(), 'tech', 'sam', 3).shifts).toHaveLength(3)
  })
  test('deep study asks a question, and the answer decides how much you learn', () => {
    const s = E.reduce(night(), { type: 'study', skill: 'data', deep: true })
    expect([s.phase, s.slots]).toEqual(['drill', 1])
    const gain = (right: boolean) => { const t = E.reduce(s, { type: 'finishDrill', right }); expect(t.phase).toBe('night'); return t.skills.data * 10 + (t.study.data ?? 0) }
    expect(gain(true)).toBeGreaterThan(gain(false))
  })
  test('practice questions always have one right answer among different options', () => {
    const r = { rng: 5 }
    for (const p of Object.keys(PATHS) as (keyof typeof PATHS)[]) for (const k of pathSkills(p)) for (let i = 0; i < 150; i++) {
      const q = makeDrill(r, k)
      expect(new Set(q.options).size).toBe(q.options.length)
      expect(q.options.length).toBeGreaterThanOrEqual(3)
      expect(q.options[q.answer]).toBeTruthy()
      for (const o of q.options) expect(o).not.toMatch(/NaN|undefined|Infinity|-\d/)
    }
  })
  test('preparing shows the real interview and is worth points', () => {
    let s = night()
    const app = E.sendApplication(s, s.listings[0])
    Object.assign(app, { status: 'interview', day: s.day + 1 })
    const before = E.interviewEdge(s, app).total
    s = E.reduce(s, { type: 'prep', listing: app.listing.id })
    expect(E.interviewEdge(s, s.apps[0]).total).toBe(before + E.PREP_POINTS)
    const game = s.apps[0].prep
    s = E.reduce({ ...s, phase: 'day', slots: 1 }, { type: 'startInterview', listing: app.listing.id })
    expect(s.interview!.game).toEqual(game)
  })
  test('no question comes back until the pool runs out', () => {
    const s = atDay()
    const seen = Array.from({ length: Math.floor(QUESTIONS.length / 3) }, () => E.makeGame(s, 'room', 'tech').rounds.map((r) => (r as E.RoomRound).question)).flat()
    expect(new Set(seen).size).toBe(seen.length)
    for (let i = 0; i < 30; i++) expect(new Set(E.makeGame(s, 'skill', 'tech').rounds.map((r) => JSON.stringify(r))).size).toBe(3)
  })
  test('sending the best applications picks the best chances', () => {
    let s = E.reduce(atDay(), { type: 'browse' })
    const top = Math.max(...s.listings.map((l) => E.replyChance(s, l, E.resumeMatch(s, l).score)))
    s = E.reduce(s, { type: 'applyBest' })
    expect(s.apps).toHaveLength(E.applyBatch(s))
    expect(Math.max(...s.apps.map((a) => E.replyChance(s, a.listing, a.match)))).toBeCloseTo(top)
  })
  test('a quiet night goes straight to the next day, and real news stops for a report', () => {
    const phases = { quiet: 0, report: 0 }
    for (let seed = 1; seed < 60; seed++) {
      const s: RunState = { ...atDay(seed), phase: 'night', slots: 0, day: 5 }
      if (seed % 2) { const app = E.sendApplication(s, s.listings[0]); Object.assign(app, { willReply: true, day: 6 }) }
      let t = E.reduce(s, { type: 'sleep' })
      expect(t.phase).toBe('break')
      t = E.reduce(t, { type: 'pickBreak', id: t.breakChoices[0] })
      if (seed % 2) { expect(t.phase).toBe('morning'); phases.report++ } else if (t.phase !== 'morning') { expect(t.phase).toBe('day'); expect(t.slots).toBe(4); phases.quiet++ }
    }
    expect(phases.quiet).toBeGreaterThan(20)
  })
})

describe('difficulty', () => {
  const at = (difficulty: E.Difficulty) => E.newRun(E.newMeta(), 'tech', 'sam', 5, { difficulty })
  test('it only changes modifiers, and Standard changes nothing', () => {
    expect(at('standard')).toEqual(E.newRun(E.newMeta(), 'tech', 'sam', 5))
    const { mods: a, difficulty: b, ...gentle } = at('gentle')
    const { mods: c, difficulty: d, ...tough } = at('tough')
    expect([b, d]).toEqual(['gentle', 'tough'])
    expect(a).not.toEqual(c)
    expect(gentle).toEqual(tough)
  })
  test('deposits and interviews follow the setting', () => {
    const deposit = (d: E.Difficulty) => { const s = E.reduce({ ...at(d), phase: 'day', slots: 3 }, { type: 'viewApartments' }); return Math.min(...s.apartments.map((x) => x.deposit)) }
    expect(deposit('gentle')).toBe(deposit('standard'))
    expect(deposit('tough')).toBeGreaterThan(deposit('standard'))
  })
  test('a save from before this setting loads as Standard', () => {
    const { difficulty: _, ...old } = at('gentle')
    expect(E.migrateRun(old)!.difficulty).toBe('standard')
  })
})

describe('daily couch and twists', () => {
  const day = '2027-01-01'
  const rich = { ...E.newMeta(), runs: 9, wins: 2, lessons: { savings: 3 }, stories: { sam: 3 }, recentEvents: ['x'], bestSkills: { code: 9 } }
  const play = (meta: E.Meta) => { const d = E.dailySetup(day); return E.newRun(meta, d.path, d.friend, d.seed, { daily: day, twist: d.twist }) }
  test('a date gives everyone the same run, whatever they have earned', () => {
    const { id: _a, runNo: _b, ...fresh } = play(E.newMeta())
    const { id: _c, runNo: _d, ...veteran } = play(rich)
    expect(veteran).toEqual(fresh)
    expect(E.dailySetup(day)).toEqual(E.dailySetup(day))
  })
  test('days differ, and cover every path, friend, and twist', () => {
    const all = Array.from({ length: 200 }, (_, i) => E.dailySetup(E.dateKey(new Date(2027, 0, 1 + i))))
    expect(new Set(all.map((d) => d.seed)).size).toBe(200)
    expect([new Set(all.map((d) => d.path)).size, new Set(all.map((d) => d.friend)).size, new Set(all.map((d) => d.twist)).size]).toEqual([3, 5, E.TWISTS.length + 1])
  })
  test('the best result is kept, and can be shared', () => {
    const end = (xp: number): RunState => ({ ...play(E.newMeta()), id: `r${xp}`, phase: 'ended', when: { hired: 14 }, end: { reason: 'time', xp } })
    let meta = E.recordRun(E.newMeta(), end(50))
    meta = E.recordRun(meta, end(80))
    meta = E.recordRun(meta, end(60))
    expect(meta.daily[day].score).toBe(80)
    expect(E.shareText(day, meta.daily[day])).toContain('Hired on day 14')
    expect(E.shareText(day, meta.daily[day])).toContain('Score 80')
  })
  test('each twist changes the run, pays more, and survives a save', () => {
    const plain = E.newRun(E.newMeta(), 'tech', 'sam', 5)
    for (const t of E.TWISTS) {
      const s = E.newRun(E.newMeta(), 'tech', 'sam', 5, { twist: t.id })
      expect(s.mods).not.toEqual(plain.mods)
      expect(t.mods.xp).toBeGreaterThan(0)
      expect(s.contacts.length).toBe(t.contacts ?? 0)
      expect(E.migrateRun(JSON.parse(JSON.stringify(s)))).toEqual(s)
    }
    expect(E.migrateRun({ ...plain, twist: 'gone' })!.twist).toBeNull()
  })
  test('milestones remember their day', () => {
    const s = E.reduce({ ...atDay(), day: 12, job: { listing: atDay().listings[0], startDay: 1, owed: 0 }, cash: 9999, apartments: [{ id: 5, name: 'x', quirk: '', deposit: 10, rent: 1, calm: 0 }] }, { type: 'signLease', apartment: 5 })
    expect(s.when.movedIn).toBe(12)
  })
})

describe('New Game+', () => {
  const won = { ...E.newMeta(), runs: 4, wins: 1 }
  const plus = (seed = 5) => { const s = E.newRun(won, 'tech', 'sam', seed, { ai: true }); s.breakChoices = []; s.phase = 'morning'; return run({ type: 'startDay' })(s) }
  const many = () => Array.from({ length: 400 }, (_, i) => E.makeListing({ ...plus(i + 1) }))
  test('it needs a win, and a daily couch never uses it', () => {
    expect(E.newRun(E.newMeta(), 'tech', 'sam', 1, { ai: true }).ai).toBe(false)
    expect(E.newRun(won, 'tech', 'sam', 1).ai).toBe(false)
    expect(E.newRun(won, 'tech', 'sam', 1, { ai: true, daily: '2027-01-01' }).ai).toBe(false)
    expect(plus().ai).toBe(true)
  })
  test('about a quarter of listings are fake, and only reading tells you which', () => {
    const all = many()
    const fake = all.filter((l) => l.ghost)
    expect(fake.length / all.length).toBeGreaterThan(0.17)
    expect(fake.length / all.length).toBeLessThan(0.33)
    for (const l of all) expect(GHOST_BLURBS.includes(l.blurb)).toBe(!!l.ghost)
    expect(Array.from({ length: 200 }, (_, i) => E.makeListing(atDay(i + 1))).some((l) => l.ghost)).toBe(false)
  })
  test('a fake job never answers, and a contact there gives it away', () => {
    const s = plus()
    const l = { ...s.listings[0], ghost: true }
    s.listings = [l]
    expect(E.knownFake(s, l)).toBe(false)
    for (let i = 0; i < 60; i++) expect(E.sendApplication({ ...structuredClone(s), rng: i }, l).willReply).toBe(false)
    s.contacts = [{ id: 1, name: 'Ana', company: l.company, interest: 'music', warmth: 1, talks: 0, usedDay: -9, look: 1 }]
    expect(E.knownFake(s, l)).toBe(true)
    expect(E.reduce(s, { type: 'applyBest' })).toBe(s)
  })
  test('AI writing sends more, gets fewer answers, and cannot be switched mid-batch', () => {
    const s = plus()
    s.contacts = []
    const on = E.reduce(s, { type: 'toggleDrafting' })
    expect(E.applyBatch(on)).toBe(E.applyBatch(s) + E.DRAFT.batch)
    const l = s.listings[0]
    expect(E.replyChance(on, l, 1)).toBeCloseTo(E.replyChance(s, l, 1) + E.DRAFT.reply)
    const sent = E.reduce(on, { type: 'apply', listing: l.id })
    expect(sent.apps[0].drafted).toBe(true)
    expect(E.reduce(sent, { type: 'toggleDrafting' })).toBe(sent)
    expect(E.reduce(atDay(), { type: 'toggleDrafting' }).drafting).toBe(false)
  })
  test('the bot updates once, says what it likes, and always offers that answer', () => {
    for (let i = 1; i < 60; i++) {
      const g = E.makeGame({ ...plus(), rng: i }, 'bot', 'tech')
      if (g.kind !== 'bot') throw new Error('wrong game')
      expect(g.rounds.filter((r) => r.updated)).toHaveLength(1)
      expect(new Set(g.rounds.map((r) => r.mood)).size).toBe(2)
      for (const r of g.rounds) {
        expect(BOT_TELLS[r.mood]).toContain(r.tell)
        expect(r.replies.some((x) => E.scoreReply(r.mood, x.style) === 1)).toBe(true)
      }
    }
  })
  test('someone skilled, sharp, and prepared can pass their very first bot interview', () => {
    const s = plus()
    for (const k in s.skills) s.skills[k as keyof typeof s.skills] = 8
    const app = E.sendApplication(s, { ...s.listings[0], company: 'crumbly', ghost: undefined })
    Object.assign(app, { status: 'interview', day: s.day + 1, lies: 0, prep: E.makeGame(s, 'bot', 'tech') })
    expect(run({ type: 'startInterview', listing: app.listing.id }, { type: 'finishInterview', score: 1 })(s).apps[0].round).toBe(2)
  })
  test('the first rival is a machine, and skill counts for more than charm', () => {
    const s = plus()
    s.job = { listing: s.listings[0], startDay: 1, owed: 0 }
    E.enterAct2(s, { id: 1, name: '', quirk: '', deposit: 1, rent: 90, calm: 0 })
    expect(s.career!.rival!.bot).toBe(true)
    Object.assign(s, { phase: 'day', slots: 3 })
    s.career!.rival!.perf = 90
    s.skills.code = 10
    expect(E.reduce(s, { type: 'rival', move: 'compete' }).career!.rival!.perf).toBe(90 - 22)
  })
  test('AI events stay in New Game+, and older saves load as classic', () => {
    for (let i = 1; i < 300; i++) { const s = { ...atDay(), rng: i, seenEvents: [] }; pickEvent(s, 1); expect(EVENTS.find((e) => e.id === s.event)!.ai).toBeUndefined() }
    const old = atDay() as Partial<RunState>
    delete old.ai
    delete old.drafting
    expect(E.migrateRun(old)).toMatchObject({ ai: false, drafting: false })
    expect(E.migrateRun(plus())!.ai).toBe(true)
  })
})

describe('the second round of player requests', () => {
  const night = (s: RunState): RunState => ({ ...s, phase: 'night', slots: 2 })
  const working = (level = 1) => {
    const s = atDay()
    s.job = { listing: s.listings[0], startDay: 1, owed: 0 }
    E.enterAct2(s, { id: 1, name: '', quirk: '', deposit: 0, rent: 100, calm: 0 })
    Object.assign(s, { phase: 'day', slots: 3, breakChoices: [] })
    s.career!.level = level
    s.career!.members = [{ name: 'Ana Ruiz', skill: 'code', look: 1 }, { name: 'Bo Lind', skill: 'data', look: 2 }] as never
    return s
  }
  test('free applications last all day, survive a search, and are gone the next morning', () => {
    let s = atDay()
    s.breaks = ['blazer', 'blazer']
    const more = (n: number) => Array.from({ length: n }, () => E.makeListing(s))
    s.applyCredit = 4
    s.listings = more(2)
    s.slots = 0
    for (let i = 0; i < 2; i++) s = E.reduce(s, { type: 'apply', listing: s.listings[0].id })
    expect([s.slots, s.applyCredit, s.listings.length]).toEqual([0, 2, 0])
    // Out of listings with two free ones left: searching costs no slot, and neither do they.
    s = E.reduce(s, { type: 'browse' })
    expect(s.listings.length).toBeGreaterThanOrEqual(3)
    expect([s.slots, s.applyCredit]).toEqual([0, 2])
    // With enough listings, a search costs a slot again, and the free ones stay.
    expect(E.reduce(s, { type: 'browse' }).listings).toHaveLength(s.listings.length)
    const paid = E.reduce({ ...s, slots: 1 }, { type: 'browse' })
    expect([paid.slots, paid.applyCredit]).toEqual([0, 2])
    s = E.reduce(s, { type: 'apply', listing: s.listings[0].id })
    expect([s.slots, s.applyCredit]).toEqual([0, 1])
    s = run({ type: 'goHome' }, { type: 'choose', index: 0 }, { type: 'sleep' })(s)
    expect([s.day, s.applyCredit]).toEqual([2, 0])
  })
  test('routines change only at night, in both acts', () => {
    for (const [s, id] of [[atDay(), 'alerts'], [working(), 'focusblock']] as const) {
      s.routines = { owned: [id], active: [] }
      expect(E.reduce(s, { type: 'toggleRoutine', id }).routines.active).toEqual([])
      expect(E.reduce(night(s), { type: 'toggleRoutine', id }).routines.active).toEqual([id])
    }
    for (const s of [atDay(), working()]) expect(E.routinesFor(s).length).toBeGreaterThanOrEqual(12)
  })
  test('a routine from the other act does nothing, and second nature makes one stronger', () => {
    const s = atDay()
    const plain = E.applyBatch(s)
    s.routines = { owned: ['templates'], active: ['templates'] }
    expect(E.applyBatch(s)).toBe(plain + ROUTINES.templates.mods!.applyBatch!)
    s.routineDays = { templates: E.MASTERY }
    expect(E.applyBatch(s)).toBe(plain + ROUTINES.templates.mods!.applyBatch! * 1.5)
    s.act = 2
    expect(E.mod(s, 'applyBatch')).toBe(0)
  })
  test('a challenge nobody answered is passed on when you go home', () => {
    const s = atDay()
    Object.assign(s, { challenge: { goal: 'apply', target: 4, by: 6, have: 0, cash: 50, tickets: 1, recruiter: 'x', text: 'x', state: 'offered' } })
    expect(E.reduce(s, { type: 'goHome' }).challenge).toBeNull()
    s.challenge!.state = 'active'
    expect(E.reduce(s, { type: 'goHome' }).challenge).not.toBeNull()
  })
  test('fifty interests, and nobody shares one until they have all come up', () => {
    expect(Object.keys(INTERESTS).length).toBeGreaterThanOrEqual(40)
    for (const i of Object.values(INTERESTS)) expect(new Set([...i.clues, ...i.wins]).size).toBe(i.clues.length + i.wins.length)
    let s = atDay()
    const likes: string[] = []
    const lines: string[] = []
    for (let e = 0; e < 10; e++) {
      s = E.reduce({ ...s, phase: 'day', slots: 3, networkingDay: s.day, cash: 900, energy: 100, event: null }, { type: 'network' })
      for (const [i, g] of s.networking!.guests.entries()) {
        expect(new Set(g.topics).size).toBe(4)
        expect(g.topics).toContain(g.interest)
        likes.push(g.interest)
        const t = E.reduce(s, { type: 'chat', guest: i, topic: g.interest })
        const reply = t.networking?.guests[i].reply
        if (reply) lines.push(reply)
      }
    }
    expect(new Set(likes).size).toBe(likes.length)
    expect(new Set(lines).size).toBe(lines.length)
    expect(lines.length).toBeGreaterThan(20)
    expect(MISSES.length).toBeGreaterThan(5)
  })
  test('resume lines improve at levels 3, 6, and 10, and help', () => {
    for (const b of BULLETS) expect(new Set([1, 3, 6, 10].map((l) => bulletText(b, l))).size).toBe(4)
    const s = atDay()
    const part = (t: RunState) => E.replyParts(t, t.listings[0], 0).find((p) => p.label === 'Strong resume lines')?.value ?? 0
    const low = part(s)
    for (const k in s.skills) s.skills[k as keyof typeof s.skills] = 10
    expect(part(s)).toBeGreaterThan(low)
  })
  test('tough interviews have more answers, more rounds, and no labels', () => {
    for (const [difficulty, rounds, replies] of [['gentle', 3, 3], ['tough', 4, 4]] as const) {
      const g = E.makeGame({ ...atDay(), difficulty }, 'room', 'tech')
      expect(g.rounds).toHaveLength(rounds)
      expect((g.rounds[0] as E.RoomRound).replies).toHaveLength(replies)
      expect('blind' in g.rounds[0]).toBe(difficulty === 'tough')
    }
    expect(QUESTIONS.length).toBeGreaterThan(35)
  })
  test('a better offer can replace a job in the first thirty days', () => {
    const s = atDay()
    s.skills = { ...s.skills, code: 0, data: 0, systems: 0, grit: 0 }
    s.job = { listing: { ...s.listings[0], pay: 90 }, startDay: 1, owed: 180 }
    const old = s.job.listing.company
    const app = E.sendApplication(s, { ...E.makeListing(s), company: old === 'zest' ? 'crumbly' : 'zest', pay: 150 })
    app.status = 'offer'
    const t = E.reduce(s, { type: 'acceptOffer', listing: app.listing.id, quit: s.job.listing.id })
    expect(t.sideJobs).toEqual([])
    expect(t.job).toMatchObject({ startDay: s.day + 1, owed: 0 })
    expect(t.job!.listing.pay).toBe(150)
    expect(t.cash).toBe(s.cash + 270)
    expect(t.rep[old]).toBeLessThan(s.rep[old] ?? 0)
    expect(E.reduce(s, { type: 'browse' }).listings.length).toBeGreaterThan(s.listings.length)
  })
  test('several jobs at once: each takes a slot and pays, and one slot always stays free', () => {
    let s = atDay()
    s.skills = { ...s.skills, code: 0, data: 0, systems: 0, grit: 0 }
    for (let i = 0; i < 4; i++) {
      const app = E.sendApplication(s, { ...E.makeListing(s), id: 800 + i, pay: 100 + i })
      app.status = 'offer'
    }
    for (let i = 0; i < 4; i++) s = E.reduce(s, { type: 'acceptOffer', listing: 800 + i })
    // The fourth does not fit, and its offer stays open.
    expect(E.jobsOf(s).map((j) => j.listing.id)).toEqual([800, 801, 802])
    expect(s.apps.find((a) => a.listing.id === 803)!.status).toBe('offer')
    expect(E.totalPay(s)).toBe(303)
    expect(E.daySlots(s)).toBe(E.DAY_SLOTS)
    const later = { ...s, day: s.day + 1 }
    expect(E.daySlots(later)).toBe(1)
    const sleep = (x: E.RunState) => E.reduce({ ...x, phase: 'night', slots: 0, energy: 10, morale: 60, cash: 500, patience: 60, breakChoices: [] }, { type: 'sleep' })
    const one = sleep({ ...later, sideJobs: [] })
    const three = sleep(later)
    expect(three.sideJobs.map((j) => j.owed)).toEqual([101, 102])
    expect(one.energy - three.energy).toBe(2 * E.JUGGLE.energy)
    // Quitting the first one moves the next one up.
    const quit = E.reduce({ ...three, phase: 'day' }, { type: 'quitJob', listing: 800 })
    expect([quit.job!.listing.id, quit.sideJobs.length]).toEqual([801, 1])
    expect(quit.cash).toBeGreaterThan(three.cash)
  })
  test('side jobs carry on into the climb, until you quit them', () => {
    const s = atDay()
    s.skills = { ...s.skills, code: 0, data: 0, systems: 0, grit: 0 }
    const [a, b] = [0, 1].map((i) => ({ listing: { ...E.makeListing(s), id: 700 + i, pay: 100 }, startDay: 1, owed: 50 }))
    Object.assign(s, { job: a, sideJobs: [b], phase: 'movein', cash: 0, apartments: [{ id: 1, name: '', quirk: '', deposit: 0, rent: 100, calm: 0 }] })
    const t = E.reduce(s, { type: 'enterAct2', job: 701 })
    expect([t.career!.company, t.sideJobs[0].listing.id, t.cash]).toEqual([b.listing.company, 700, 100])
    expect(E.weekSlots(t)).toBe(E.WEEK_SLOTS - 1)
    const week = (x: E.RunState) => E.reduce({ ...x, rng: 5, phase: 'night', slots: 0, breakChoices: [] }, { type: 'sleep' })
    const q = E.reduce({ ...t, phase: 'night' }, { type: 'quitJob', listing: 700 })
    expect(E.weekSlots(q)).toBe(E.WEEK_SLOTS)
    expect(week(t).cash - week(q).cash).toBe(500)
    expect(week(t).career!.stress).toBeGreaterThan(week(q).career!.stress)
    // The career itself is not a side job.
    expect(E.reduce({ ...t, phase: 'night' }, { type: 'quitJob', listing: 701 }).sideJobs).toHaveLength(1)
  })
  test('the first host lets you stay from 85 patience', () => {
    const s = atDay()
    expect([84.9, 85].map((patience) => E.couches({ ...s, patience }).stay)).toEqual([false, true])
  })
  test('followers and charm raise the odds of a post, up to a limit', () => {
    const s = atDay()
    expect(E.postOdds(s, 'hot').total).toBe(0.45)
    const known = { ...s, online: { followers: 1600, posted: 0 } }
    const odds = E.postOdds(known, 'hot')
    expect([odds.fame, odds.charm]).toEqual([expect.closeTo(0.12), expect.closeTo(0.05)])
    expect(odds.total).toBeCloseTo(0.62)
    // The same following with more charm does better.
    expect(E.postOdds({ ...known, gear: ['cards'] }, 'hot').total).toBeGreaterThan(odds.total)
    expect(E.postOdds({ ...known, gear: ['cards', 'watch', 'horseshoe'], hobbies: { guitar: 15, improv: 15 }, online: { followers: 30000, posted: 0 } }, 'hot').total).toBe(0.7)
    expect(E.postOdds(s, 'advice').total).toBe(1)
  })
  test('People skill gives hints: a chance at first, one at level 5, two at level 10, and double off Tough', () => {
    const count = (talk: number, difficulty: E.Difficulty) => {
      const got = Array.from({ length: 400 }, (_, i) => E.rollHints({ ...atDay(), rng: i * 7919 + 1, difficulty, skills: { ...atDay().skills, talk } }))
      return { all: [...new Set(got)].sort(), often: got.filter((x) => x === Math.max(...got)).length / got.length }
    }
    expect(count(0, 'tough').all).toEqual([0])
    expect(count(5, 'tough').all).toEqual([1])
    expect(count(10, 'tough').all).toEqual([2])
    expect(count(5, 'standard').all).toEqual([2])
    expect(count(10, 'gentle').all).toEqual([4])
    const some = count(2, 'tough')
    expect(some.all).toEqual([0, 1])
    expect(some.often).toBeGreaterThan(0.3)
    expect(some.often).toBeLessThan(0.5)
    expect(count(7, 'standard').all).toEqual([2, 4])
  })
  test('a hint rules out the worst answer, and never the best one', () => {
    expect(E.ruleOut([0.5, 1, 0], [])).toBe(2)
    expect(E.ruleOut([0.5, 1, 0], [2])).toBe(0)
    expect(E.ruleOut([0.5, 1, 0], [2, 0])).toBe(-1)
  })
  test('charm can save a wrong answer, at events and in interviews', () => {
    const party = (seed: number, charm: boolean) => {
      const s = { ...atDay(), rng: seed, gear: charm ? ['cards', 'watch', 'horseshoe'] : [] }
      s.networkingDay = s.day
      const t = E.reduce(s, { type: 'network' })
      const g = t.networking!.guests[0]
      return E.reduce(t, { type: 'chat', guest: 0, topic: g.topics.find((x) => x !== g.interest)! })
    }
    const plain = Array.from({ length: 200 }, (_, i) => party(i * 31 + 7, false))
    expect(plain.every((s) => s.networking!.guests[0].result === 'miss')).toBe(true)
    const charming = Array.from({ length: 200 }, (_, i) => party(i * 31 + 7, true))
    const saved = charming.filter((s) => s.networking!.guests[0].saved)
    expect(saved.length / 200).toBeCloseTo(E.saveChance(charming[0]), 0)
    expect(saved.length).toBeGreaterThan(20)
    expect(saved.every((s) => s.networking!.guests[0].result === 'hit' && s.contacts.length === 1)).toBe(true)
    const s = atDay()
    expect(E.makeInterview(s, { type: 'promotion' }, 'zest', '', 'skill').saves).toEqual([false, false, false])
    expect(E.saveChance({ ...s, gear: ['cards', 'watch', 'horseshoe'], hobbies: { guitar: 15, improv: 15 }, online: { followers: 30000, posted: 0 } })).toBe(0.4)
  })
  test('a hint at an event rules out a wrong opener', () => {
    const s = { ...atDay(), skills: { ...atDay().skills, talk: 10 } }
    s.networkingDay = s.day
    let t = E.reduce(s, { type: 'network' })
    expect(t.networking!.hints).toBe(4)
    for (let i = 0; i < 4; i++) t = E.reduce(t, { type: 'hint', guest: 0 })
    const g = t.networking!.guests[0]
    // Three wrong ones to rule out, so the fourth hint is not spent.
    expect([g.out!.length, g.out!.includes(g.interest), t.networking!.hints]).toEqual([3, false, 1])
  })
  const withSkills = (skills: Partial<Record<E.SkillId, number>>, s = atDay()) => ({ ...s, skills: { ...s.skills, ...skills } })
  test('every skill opens an item at level 3, something later, and a mastery at 10', () => {
    for (const path of ['tech', 'business', 'creative'] as const) {
      const kinds = new Set<string>()
      for (const skill of pathSkills(path)) {
        const opens = E.unlocksOf(skill)
        expect([opens[0].level, opens[0].kind]).toEqual([3, 'Store'])
        expect(opens.length).toBeGreaterThanOrEqual(4)
        expect(opens.at(-1)!.kind).toBe('Mastery')
        opens.forEach((u) => kinds.add(u.kind))
      }
      expect([...kinds].sort()).toEqual(['Hobby', 'Mastery', 'Online', 'Partner', 'Routine', 'Store'])
    }
  })
  test('what a skill opens stays shut until the level is there', () => {
    const at = (s: E.RunState) => ({ ...night(s), cash: 5000, energy: 100, slots: 4 })
    const low = at(withSkills({ code: 2, systems: 4, data: 4 }))
    const high = at(withSkills({ code: 5, systems: 5, data: 5 }))
    expect(E.reduce(low, { type: 'buyGear', id: 'keyboard' }).gear).toEqual([])
    expect(E.reduce(high, { type: 'buyGear', id: 'keyboard' }).gear).toEqual(['keyboard'])
    expect(E.reduce(low, { type: 'hobby', id: 'closet' }).hobbies.closet).toBeUndefined()
    expect(E.reduce(high, { type: 'hobby', id: 'closet' }).hobbies.closet).toBe(1)
    expect(E.reduce(low, { type: 'post', style: 'demo' }).online.followers).toBe(low.online.followers)
    expect(E.reduce(high, { type: 'post', style: 'demo' }).online.followers).toBeGreaterThan(high.online.followers)
    expect(E.reduce(low, { type: 'installRoutine', id: 'script' }).routines.owned).not.toContain('script')
    expect(E.reduce(high, { type: 'installRoutine', id: 'script' }).routines.owned).toContain('script')
    expect(E.reduce(low, { type: 'findDates' }).matches.some((m) => PARTNER[m.kind].needs)).toBe(false)
    expect(E.reduce(high, { type: 'findDates' }).matches[0].kind).toBe('stats')
    // Another career's things never show up.
    expect(E.routinesFor(high)).not.toContain('coldcalls')
  })
  test('career skills feed a multiplier every level, and level 10 gives something big', () => {
    const none = withSkills({ code: 0, data: 0, systems: 0, grit: 0 })
    expect(E.multi(withSkills({ code: 5 }, none), 'pay') / E.multi(none, 'pay')).toBeCloseTo(1.1)
    expect(E.mod(withSkills({ code: 10 }, none), 'daySlots') - E.mod(none, 'daySlots')).toBe(1)
    expect(E.mod(withSkills({ code: 9 }, none), 'daySlots') - E.mod(none, 'daySlots')).toBe(0)
    expect(E.routineSlots(withSkills({ grit: 10 }, none)) - E.routineSlots(none)).toBe(1)
  })
  test('composure helps with rest and salary talks', () => {
    const low = withSkills({ grit: 0 })
    const high = withSkills({ grit: 9 })
    expect(E.restGain(high)).toBeGreaterThan(E.restGain(low))
    expect(E.talkPatience(high)).toBe(E.talkPatience(low) + 3)
  })
  test('composure gives one more try at an event, for free, and only once', () => {
    expect(E.retryChance(withSkills({ grit: 5 }))).toBeCloseTo(0.3)
    const s = withSkills({ grit: 0 })
    s.networkingDay = s.day
    let t = E.reduce(s, { type: 'network' })
    expect(t.networking!.retry).toBe(false)
    t = { ...t, networking: { ...t.networking!, retry: true } }
    const social = t.networking!.social
    const wrong = t.networking!.guests[0].topics.filter((x) => x !== t.networking!.guests[0].interest)
    t = E.reduce(t, { type: 'chat', guest: 0, topic: wrong[0] })
    expect([t.networking!.social, t.networking!.guests[0].result, t.networking!.guests[0].again, t.networking!.retry]).toEqual([social, null, true, false])
    t = E.reduce(t, { type: 'chat', guest: 0, topic: wrong[1] })
    expect([t.networking!.social, t.networking!.guests[0].result]).toEqual([social - 1, 'miss'])
  })
  test('chores pay a little, and more with a better Pay multiplier', () => {
    const s = night(atDay())
    const t = E.reduce(s, { type: 'chores' })
    expect(t.cash - s.cash).toBe(E.chorePay(s))
    expect(E.chorePay(s)).toBeGreaterThan(0)
    // Once an evening. The next one pays again.
    expect(E.reduce({ ...t, slots: 4, energy: 100 }, { type: 'chores' }).cash).toBe(t.cash)
    expect(E.chorePay({ ...t, day: t.day + 1 })).toBe(E.chorePay(s))
    expect(t.patience).toBe(Math.min(100, s.patience + 15))
    expect(E.chorePay({ ...s, gear: ['boots'] })).toBeGreaterThan(E.chorePay(s))
  })
  test('a first home costs about $10,000, and $20,000 on Tough', () => {
    const typical = (difficulty: E.Difficulty) => E.depositFor(E.newRun(E.newMeta(), 'tech', 'otis', 3, { difficulty }))
    expect([typical('gentle'), typical('standard'), typical('tough')]).toEqual([10000, 10000, 20000])
    const seen = E.reduce({ ...atDay(), heat: 0, mods: {} }, { type: 'viewApartments' }).apartments.map((a) => a.deposit)
    expect(Math.min(...seen)).toBeGreaterThan(8500)
    expect(Math.max(...seen)).toBeLessThan(11900)
  })
  test('a run saved before deposits came down gets the new price', () => {
    for (const [difficulty, old] of [['gentle', 0.35], ['tough', -0.2]] as const) {
      const s = { ...E.newRun(E.newMeta(), 'tech', 'otis', 3, { difficulty }), v: 6, mods: { depositOff: old } }
      const t = E.migrateRun({ ...s, apartments: [{ id: 1, name: 'Studio with a bathtub in the kitchen', quirk: '', deposit: 31000, rent: 110, calm: 1 }] })!
      const now = difficulty === 'tough' ? 20000 : 10000
      expect([t.v, E.depositFor(t), t.apartments[0].deposit]).toEqual([E.SAVE_VERSION, expect.closeTo(now), now])
    }
  })
  test('every night wears on morale and on your host, and more from higher up', () => {
    const at = (morale: number, more: Partial<E.RunState> = {}) => ({ ...night(atDay()), morale, patience: 70, energy: 80, cash: 500, slots: 0, breakChoices: [], streak: 0, ...more })
    expect(E.moraleWear(at(100))).toBeGreaterThan(E.moraleWear(at(50)) + 10)
    expect(E.moraleWear(at(60, { energy: 10 }))).toBeGreaterThan(E.moraleWear(at(60)))
    expect(E.moraleWear(at(60, { skills: { ...at(60).skills, grit: 9 } }))).toBeLessThan(E.moraleWear(at(60)))
    const s = at(100)
    const t = E.reduce(s, { type: 'sleep' })
    expect(t.morale).toBeLessThan(s.morale - 10)
    expect(s.patience - t.patience).toBeGreaterThanOrEqual(3)
    // A pile of discounts never stops it.
    expect(E.patienceWear({ ...s, mods: { patienceDrain: -20 } })).toBe(E.PATIENCE.least)
  })
  test('every owned room gives a bonus from the next morning, except on a daily couch', () => {
    for (const t of CATALOG.filter((x) => x.theme && x.id !== CATALOG[0].id)) { expect(t.perk).toBeTruthy(); expect(Object.keys(t.mods!).length).toBeGreaterThan(0) }
    const s = night(atDay())
    const t = E.reduce(s, { type: 'sleep', room: 'theme-seaside' })
    expect(E.maxEnergy(t)).toBe(E.maxEnergy({ ...t, room: null }) + ITEM['theme-seaside'].mods!.energyMax!)
    expect(E.reduce({ ...s, daily: '2026-01-01' }, { type: 'sleep', room: 'theme-seaside' }).room).toBeNull()
  })
  test('team morale changes how fast the team works, and what a week does to you', () => {
    const s = working()
    const week = (teamMorale: number, rng = 5) => E.reduce({ ...s, rng, phase: 'night', slots: 0, career: { ...s.career!, teamMorale, standing: 60 } }, { type: 'sleep' }).career!
    expect(week(95).standing).toBeGreaterThan(week(55).standing)
    expect(week(95).stress).toBeLessThan(week(55).stress)
    expect(week(20).standing).toBeLessThan(week(55).standing)
    expect(Array.from({ length: 30 }, (_, i) => week(20, i * 999).members.length)).toContain(1)
    s.career!.teamMorale = 90
    const fast = E.teamPace(s)
    s.career!.teamMorale = 30
    expect(E.teamPace(s)).toBeLessThan(fast)
  })
  test('there are lessons for the climb', () => {
    expect(LESSONS.filter((l) => l.branch === 'climb').length).toBeGreaterThanOrEqual(10)
  })
  test('every day starts with an upgrade and every night with an encounter, in both acts', () => {
    let s = atDay()
    for (let d = 0; d < 12; d++) {
      s = E.reduce({ ...s, phase: 'day', slots: 0, energy: 90, patience: 90, story: { base: 3, seen: 0 } }, { type: 'goHome' })
      expect(s.phase).toBe('event')
      s = E.reduce(s, { type: 'choose', index: 0 })
      expect(s.phase).toBe('night')
      s = E.reduce({ ...s, patience: 90 }, { type: 'sleep' })
      expect([s.phase, s.breakChoices.length]).toEqual(['break', 3])
      expect(s.breakChoices.every((id) => UPGRADES.some((u) => u.id === id))).toBe(!E.BIG_DAYS.includes(s.day))
      s = E.reduce(s, { type: 'pickBreak', id: s.breakChoices[0] })
    }
    let w = working()
    for (let d = 0; d < 6; d++) {
      w = E.reduce({ ...w, phase: 'day', slots: 0, story: { base: 3, seen: 0 }, career: { ...w.career!, stress: 20, standing: 90, cuts: null as never } }, { type: 'goHome' })
      expect(w.phase).toBe('event')
      w = run({ type: 'choose', index: 0 }, { type: 'sleep' })(w)
      expect(w.phase).toBe('break')
      w = E.reduce(w, { type: 'pickBreak', id: w.breakChoices[0] })
    }
  })
  test('each new upgrade, event, and big break has its own id', () => {
    for (const list of [[...BREAKS, ...UPGRADES], EVENTS]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length)
  })
})

describe('sixty days, and a life outside the hunt', () => {
  const night = (over: Partial<RunState> = {}): RunState => ({ ...atDay(), phase: 'night', slots: 4, story: { base: 3, seen: 0 }, ...over })
  const pal = (talks: number, interest = 'baking'): E.Contact => ({ id: 900, name: 'Noor', company: 'crumbly', interest, warmth: 2, usedDay: -9, look: 4, talks })

  test('the second month needs a patient friend, or a contact you wrote to three times', () => {
    const last = (over: Partial<RunState>) => E.reduce(night({ day: 30, slots: 0, ...over }), { type: 'sleep' })
    expect(last({ patience: 84, contacts: [pal(2)] }).end?.reason).toBe('time')
    const kept = last({ patience: 95 })
    expect([kept.day, kept.phase]).toEqual([31, 'stage'])
    expect(E.reduce(kept, { type: 'moveCouch', contact: 900 })).toBe(kept)
    const stayed = E.reduce(kept, { type: 'moveCouch', contact: null })
    expect([stayed.phase, stayed.host]).toEqual(['break', null])
    const out = last({ patience: 20, contacts: [pal(3)] })
    expect(E.reduce(out, { type: 'moveCouch', contact: null })).toBe(out)
    const moved = E.reduce(out, { type: 'moveCouch', contact: 900 })
    expect([moved.host?.name, E.hostName(moved), moved.patience]).toEqual(['Noor', 'Noor', 75])
    // Sam's cheap meals stay with Sam, and Noor's kitchen takes over.
    expect(E.foodCost(moved) - E.foodCost(out)).toBe(-5)
    expect(E.storyReady({ ...moved, day: 40, story: { base: 0, seen: 0 } })).toBe(false)
  })
  test('three evenings of messages make a friend', () => {
    let s = night({ contacts: [pal(0)] })
    for (let d = 0; d < 3; d++) {
      expect(E.isFriend(s.contacts[0])).toBe(false)
      s = E.reduce({ ...s, day: 5 + d, slots: 4 }, { type: 'message', contact: 900 })
      // Once an evening, however many slots are left.
      expect(E.reduce(s, { type: 'message', contact: 900 })).toBe(s)
    }
    expect(E.isFriend(s.contacts[0])).toBe(true)
    expect(s.toast?.text).toContain('friends now')
  })
  test('sources multiply each other, and reach pay, study, replies, rest, and work', () => {
    const s = night({ gear: ['boots', 'headphones', 'cards', 'topper'], hobbies: { woodwork: 15 } })
    s.skills = { ...s.skills, code: 0, data: 0, systems: 0, grit: 0 }
    expect(E.multi(s, 'pay')).toBeCloseTo(1.12 * 1.2)
    expect(E.multiParts(s, 'pay').map((p) => p.label)).toEqual(['Store', 'Hobbies'])
    const plain = night({ skills: s.skills })
    expect(E.studyPoints(s)).toBeCloseTo(E.studyPoints(plain) * 1.25)
    expect(E.restGain(s)).toBe(29)
    const l = s.listings[0]
    expect(E.replyChance(s, l, 1)).toBeCloseTo(E.replyChance(plain, l, 1) * 1.15)
    expect(E.replyParts(s, l, 1).reduce((t, p) => t + p.value, 0)).toBeCloseTo(E.replyChance(s, l, 1))
    const job = { listing: l, startDay: 1, owed: 0 }
    expect(E.dayPay({ ...s, job })).toBe(Math.round(l.pay * 1.12 * 1.2))
  })
  test('the store takes cash once, and an extra slot counts right away', () => {
    const poor = E.reduce(night({ cash: 10 }), { type: 'buyGear', id: 'lamp' })
    expect([poor.gear, poor.toast?.tone]).toEqual([[], 'bad'])
    const s = E.reduce(night({ cash: 5000 }), { type: 'buyGear', id: 'lamp' })
    expect([s.slots, E.nightSlots(s), s.cash]).toEqual([5, 5, 5000 - GEAR_BY_ID.lamp.cost])
    expect(E.reduce(s, { type: 'buyGear', id: 'lamp' })).toBe(s)
    expect(E.reduce(s, { type: 'buyGear', id: 'chair' })).toBe(s)
  })
  test('hobbies level up with practice, and only three fit', () => {
    let s = night()
    for (let i = 0; i < 15; i++) s = E.reduce({ ...s, slots: 4, energy: 90 }, { type: 'hobby', id: 'running' })
    expect(E.hobbyLevel(s, 'running')).toBe(5)
    expect(E.daySlots(s)).toBe(5)
    for (const id of ['chess', 'guitar']) s = E.reduce({ ...s, slots: 4 }, { type: 'hobby', id })
    expect(E.reduce(s, { type: 'hobby', id: 'birds' })).toBe(s)
  })
  test('one post a night counts, and followers turn into multipliers', () => {
    const s = E.reduce(night(), { type: 'post', style: 'advice' })
    expect(s.online.followers).toBeGreaterThan(10)
    expect(E.reduce(s, { type: 'post', style: 'advice' })).toBe(s)
    expect(E.multi(night({ online: { followers: 400, posted: 0 } }), 'charm')).toBeCloseTo(1.15)
  })
  test('a partner gives a multiplier, then a power, and leaves when ignored', () => {
    let s = E.reduce(night({ cash: 900 }), { type: 'findDates' })
    expect(s.matches).toHaveLength(3)
    s = E.reduce(s, { type: 'askOut', match: 1 })
    expect([s.partner?.bond, s.matches.length, s.slots]).toEqual([1, 0, 2])
    expect(E.reduce(s, { type: 'date', idea: 0 })).toBe(s)
    const love = (bond: number, last = 5) => night({ day: 5, partner: { name: 'Ash', look: 1, kind: 'teacher', bond, last } })
    expect(E.multi(love(1), 'study')).toBeCloseTo(1.08)
    expect([E.mod(love(7), 'deepSafe'), E.mod(love(8), 'deepSafe'), E.nightSlots(love(20))]).toEqual([0, 1, 5])
    s = { ...love(2, -5), day: 12 }
    for (let d = 0; d < 2; d++) s = E.reduce({ ...s, phase: 'night', slots: 0, patience: 90 }, { type: 'sleep' })
    expect(s.partner).toBeNull()
  })
  test('a second take turns one near miss into a yes, once a run', () => {
    const s = atDay()
    const app = E.sendApplication(s, s.listings[0])
    Object.assign(app, { status: 'interview', round: 1, day: 2 })
    s.partner = { name: 'Ash', look: 1, kind: 'actor', bond: 8, last: 1 }
    for (const k in s.skills) s.skills[k as E.SkillId] = 5
    let t = E.reduce(s, { type: 'startInterview', listing: app.listing.id })
    const edge = E.interviewEdge(t, t.apps[0])
    const score = (edge.need - 8 - edge.total) / E.PLAY_POINTS
    t = E.reduce(t, { type: 'finishInterview', score })
    expect([t.apps[0].round, t.done.takeTwo]).toEqual([2, 1])
    const again = E.reduce({ ...s, done: { takeTwo: 1 } }, { type: 'startInterview', listing: app.listing.id })
    expect(E.reduce(again, { type: 'finishInterview', score }).apps[0].status).toBe('rejected')
  })
  test('sixty evenings have enough going on without repeats', () => {
    expect(EVENTS.filter((e) => e.act === 1 && !e.ai).length).toBeGreaterThanOrEqual(60)
  })
  test('a save from before all this still opens', () => {
    const old = JSON.parse(JSON.stringify(night({ contacts: [pal(0)] })))
    for (const k of ['host', 'gear', 'hobbies', 'online', 'matches', 'partner']) delete old[k]
    delete old.contacts[0].talks
    const s = E.migrateRun({ ...old, v: 4 })!
    expect([s.v, s.gear, s.partner, s.contacts[0].talks]).toEqual([E.SAVE_VERSION, [], null, 1])
    expect(E.reduce(s, { type: 'sleep' }).day).toBe(2)
  })
})
