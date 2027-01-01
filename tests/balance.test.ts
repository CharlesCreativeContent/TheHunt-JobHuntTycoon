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
    for (let i = 0; i < 1500 && s.phase !== 'ended'; i++) {
      s = E.reduce(s, randomAction(s, r))
      const numbers = [s.cash, s.energy, s.morale, s.patience, s.slots, s.career?.stress ?? 0, s.career?.standing ?? 0, ...Object.values(s.skills)]
      for (const n of numbers) if (!Number.isFinite(n) || n < 0) throw new Error(`seed ${seed}: bad number in ${JSON.stringify(numbers)}`)
    }
    expect(E.advice(s)).toBeTruthy()
    expect(s.day > 3 || s.phase === 'ended').toBe(true)
  }
  expect(rand({ rng: 1 })).toBeLessThan(1)
}, 60_000)

test('playing well pays off on the first run, without making it easy', () => {
  const N = 150
  const wins = Array.from({ length: N }, (_, i) => playRun(E.newMeta(), PATHS[i % 3], SENSIBLE, i * 7919 + 1)).filter((s) => s.milestones.includes('movedIn')).length
  expect(wins / N).toBeGreaterThan(0.01)
  expect(wins / N).toBeLessThan(0.2)
  const sharp = Array.from({ length: N }, (_, i) => playRun(E.newMeta(), PATHS[i % 3], EXPERT, i * 7919 + 1)).filter((s) => s.milestones.includes('movedIn')).length
  // Sixty days reward a plan. Nearly perfect play usually makes it.
  expect(sharp / N).toBeGreaterThan(0.7)
}, 60_000)

const careers = PATHS.map((path) => ({ path, all: Array.from({ length: 24 }, (_, i) => playCareer(path, EXPERT, i + 500)) }))
test('a typical player has a first home around run 4', () => {
  const typical = Array.from({ length: 36 }, (_, i) => playCareer(PATHS[i % 3], SENSIBLE, i + 1, 9))
  // All paths together: a median from one path alone moves too much from luck.
  const runs = typical.map((a) => a.meta.firstMoveInRun ?? 99).sort((a, b) => a - b)
  expect(runs[runs.length >> 1]).toBeGreaterThanOrEqual(3)
  expect(runs[runs.length >> 1]).toBeLessThanOrEqual(5)
}, 60_000)
test.each(careers)('$path: executive is reachable, and every run ends', ({ all }) => {
  expect(all.every((a) => a.meta.wins === 1)).toBe(true)
  for (const a of all) for (const r of a.runs) expect(r.end).not.toBeNull()
})
test('each difficulty is easier or harder in the right order, and all can be won', () => {
  const M = 90
  const homes = (st: Style, difficulty: Difficulty) => Array.from({ length: M }, (_, i) => playRun(E.newMeta(), PATHS[i % 3], st, i * 7919 + 1, { difficulty })).filter((s) => s.milestones.includes('movedIn')).length / M
  // Gentle is for the typical player, and Tough is for the one who plans everything.
  expect(homes(SENSIBLE, 'gentle')).toBeGreaterThan(homes(SENSIBLE, 'standard') + 0.3)
  expect(homes(EXPERT, 'standard')).toBeGreaterThan(homes(EXPERT, 'tough'))
  for (let i = 0; i < 9; i++) expect(playCareer(PATHS[i % 3], EXPERT, i + 40, 25, { difficulty: 'tough' }).meta.wins).toBe(1)
}, 60_000)
test('New Game+ is clearly harder than a classic run from the same save, and can still be won', () => {
  const M = 36
  const [classic, plus] = [false, true].map((ai) => Array.from({ length: M }, (_, i) => playPlus(PATHS[i % 3], EXPERT, i + 1, 12, { ai })))
  const firstHomes = (all: typeof plus) => all.filter((a) => a.runs[0].act === 2).length / M
  expect(firstHomes(plus)).toBeLessThan(firstHomes(classic) - 0.2)
  expect(firstHomes(plus)).toBeGreaterThan(0.2)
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
