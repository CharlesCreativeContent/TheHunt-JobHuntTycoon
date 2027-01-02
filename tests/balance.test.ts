import { expect, test } from 'vitest'
import * as E from '../src/engine'
import type { Difficulty, PathId } from '../src/engine'
import { pick, rand } from '../src/engine/rng'
import { EXPERT, playCareer, playPlus, playRun, randomAction, SENSIBLE, type Style } from './bots'

const PATHS: PathId[] = ['tech', 'business', 'creative']

test('random play never breaks the state or gets stuck', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const r = { rng: seed }
    let s = E.newRun(E.newMeta(), pick(r, PATHS), 'otis', seed)
    for (let i = 0; i < 2000 && s.phase !== 'ended'; i++) {
      s = E.reduce(s, randomAction(s, r))
      const numbers = [s.cash, s.energy, s.morale, s.patience, s.slots, s.career?.stress ?? 0, s.career?.standing ?? 0, ...Object.values(s.skills)]
      for (const n of numbers) if (!Number.isFinite(n) || n < 0) throw new Error(`seed ${seed}: bad number in ${JSON.stringify(numbers)}`)
    }
    expect(E.advice(s)).toBeTruthy()
    expect(s.day > 3 || s.phase === 'ended').toBe(true)
  }
  expect(rand({ rng: 1 })).toBeLessThan(1)
}, 60_000)

/** The day each run moved in, soonest first. 99 when it never did. */
const moveDays = (runs: E.RunState[]) => runs.map((s) => s.when.movedIn ?? 99).sort((a, b) => a - b)
const middle = (days: number[]) => days[days.length >> 1]
test('steady play earns a first home late in the sixty days, and good play earns it sooner', () => {
  const N = 90
  const [typical, sharp] = [SENSIBLE, EXPERT].map((st) => moveDays(Array.from({ length: N }, (_, i) => playRun(E.newMeta(), PATHS[i % 3], st, i * 7919 + 1))))
  expect(typical.filter((d) => d < 99).length / N).toBeGreaterThan(0.9)
  expect(middle(typical)).toBeGreaterThan(40)
  expect(middle(sharp)).toBeLessThan(middle(typical) - 8)
  expect(middle(sharp)).toBeGreaterThan(25)
}, 60_000)

const careers = PATHS.map((path) => ({ path, all: Array.from({ length: 24 }, (_, i) => playCareer(path, EXPERT, i + 500)) }))
test.each(careers)('$path: executive is reachable, and every run ends', ({ all }) => {
  expect(all.every((a) => a.meta.wins === 1)).toBe(true)
  for (const a of all) for (const r of a.runs) expect(r.end).not.toBeNull()
})
test('each difficulty is easier or harder in the right order, and all can be won', () => {
  const M = 90
  const days = (st: Style, difficulty: Difficulty) => moveDays(Array.from({ length: M }, (_, i) => playRun(E.newMeta(), PATHS[i % 3], st, i * 7919 + 1, { difficulty })))
  const [gentle, standard, tough] = (['gentle', 'standard', 'tough'] as const).map((d) => days(SENSIBLE, d))
  expect(middle(gentle)).toBeLessThanOrEqual(middle(standard))
  expect(middle(tough)).toBeGreaterThan(middle(standard) + 6)
  // Only Tough still turns a good share of typical players away the first time.
  expect(tough.filter((d) => d < 99).length / M).toBeLessThan(0.85)
  expect(tough.filter((d) => d < 99).length / M).toBeGreaterThan(0.4)
  expect(middle(days(EXPERT, 'tough'))).toBeGreaterThan(middle(days(EXPERT, 'standard')) + 4)
  for (let i = 0; i < 9; i++) expect(playCareer(PATHS[i % 3], EXPERT, i + 40, 25, { difficulty: 'tough' }).meta.wins).toBe(1)
}, 60_000)
test('New Game+ is clearly harder than a classic run from the same save, and can still be won', () => {
  const M = 36
  const [classic, plus] = [false, true].map((ai) => Array.from({ length: M }, (_, i) => playPlus(PATHS[i % 3], EXPERT, i + 1, 12, { ai })))
  const first = (all: typeof plus) => middle(moveDays(all.map((a) => a.runs[0])))
  expect(first(plus)).toBeGreaterThan(first(classic) + 2)
  expect(plus.filter((a) => a.meta.wins > 1).length / M).toBeGreaterThan(0.9)
}, 60_000)
test('random play in New Game+ never breaks the state', () => {
  const won = { ...E.newMeta(), runs: 3, wins: 1 }
  for (let seed = 1; seed <= 20; seed++) {
    const r = { rng: seed }
    let s = E.newRun(won, pick(r, PATHS), 'june', seed, { ai: true })
    for (let i = 0; i < 1500 && s.phase !== 'ended'; i++) s = E.reduce(s, randomAction(s, r))
    for (const n of [s.cash, s.energy, s.morale, s.patience, ...Object.values(s.skills)]) expect(Number.isFinite(n) && n >= 0).toBe(true)
  }
})
