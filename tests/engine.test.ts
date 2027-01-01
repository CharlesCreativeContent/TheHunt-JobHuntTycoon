import { describe, expect, test } from 'vitest'
import { BULLETS, EVENTS, LESSONS, MOODS, PATHS, pathSkills, QUESTIONS } from '../src/content'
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
  test('a day has three slots and a night has two', () => {
    let s = atDay()
    expect(s.slots).toBe(3)
    s = run({ type: 'browse' }, { type: 'browse' }, { type: 'browse' })(s)
    expect(s.slots).toBe(0)
    const listings = s.listings.length
    s = E.reduce(s, { type: 'browse' })
    expect(s.listings.length).toBe(listings)
    expect(s.toast?.tone).toBe('bad')
    s = E.reduce(s, { type: 'goHome' })
    expect([s.phase, s.slots]).toEqual(['night', 2])
    s = E.reduce(s, { type: 'sleep' })
    expect(s.day).toBe(2)
  })
  test('the reducer never changes its input, and the same seed replays the same', () => {
    const s = atDay()
    const copy = structuredClone(s)
    const a = E.reduce(s, { type: 'browse' })
    expect(s).toEqual(copy)
    expect(E.reduce(s, { type: 'browse' })).toEqual(a)
  })
  test('day 30 without a home ends the run', () => {
    const s = { ...atDay(), day: 30, phase: 'night' as const }
    expect(E.reduce(s, { type: 'sleep' }).end?.reason).toBe('time')
  })
  test('a job takes two of the three day slots', () => {
    const s = atDay()
    s.job = { listing: s.listings[0], startDay: 1, owed: 0 }
    expect(E.daySlots(s)).toBe(1)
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
    expect(s.slots).toBe(1)
    expect(s.apps).toHaveLength(2)
  })
})

describe('interviews and offers', () => {
  function withInterview(score: number, round: 1 | 2) {
    const s = atDay()
    const l = s.listings[0]
    l.company = 'crumbly'
    s.skills.code = s.skills.data = s.skills.systems = s.skills.talk = 6
    const app = E.sendApplication(s, l)
    Object.assign(app, { status: 'interview', round, day: s.day + 1, lies: 0 })
    return run({ type: 'startInterview', listing: l.id }, { type: 'finishInterview', score })(s)
  }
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
    s = run({ type: 'goHome' }, { type: 'sleep' })(s)
    expect(s.apps[0].status).toBe('ghosted')
    expect(s.rep[app.listing.company]).toBeLessThan(0)
  })
  test('scoring rewards the right reply and the right order', () => {
    for (const id in MOODS) expect(E.scoreReply(id, MOODS[id].best)).toBe(1)
    expect(E.scoreStar(['S', 'T', 'A', 'R'])).toBe(1)
    expect(E.scoreStar(['S', 'T', 'X', 'R'])).toBe(0.75)
  })
  test('a lease needs both a job and the deposit', () => {
    let s = E.reduce({ ...atDay(), cash: 9000 }, { type: 'viewApartments' })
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
    const t = run({ type: 'installRoutine', id: 'alerts' }, { type: 'installRoutine', id: 'templates' })(s)
    expect(t.routines.owned).toEqual(['alerts', 'templates'])
    expect(t.routines.active).toEqual(['alerts'])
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

test('content is complete', () => {
  for (const p of Object.keys(PATHS) as (keyof typeof PATHS)[])
    for (const k of pathSkills(p)) expect(BULLETS.filter((b) => b.skill === k).length).toBe(2)
  for (const e of EVENTS) for (const c of e.choices) expect(c.chance === undefined).toBe(c.fail === undefined)
  for (const l of LESSONS) if (l.needs) expect(LESSONS.some((x) => x.id === l.needs)).toBe(true)
  for (const q of QUESTIONS) expect(Object.keys(q.a)).toHaveLength(4)
})
