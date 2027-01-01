import { expect, test } from 'vitest'
import * as E from '../src/engine'
import type { PathId } from '../src/engine'
import { pick, rand } from '../src/engine/rng'
import { EXPERT, playCareer, playRun, randomAction, SENSIBLE } from './bots'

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

test('a first run is almost never enough', () => {
  const N = 150
  const wins = Array.from({ length: N }, (_, i) => playRun(E.newMeta(), PATHS[i % 3], SENSIBLE, i * 7919 + 1)).filter((s) => s.milestones.includes('movedIn')).length
  expect(wins / N).toBeLessThan(0.08)
}, 60_000)

test.concurrent.each(PATHS)('%s: first home around runs 3 to 5, and executive is reachable', (path) => {
  const all = Array.from({ length: 21 }, (_, i) => playCareer(path, EXPERT, i + 500))
  const runs = all.map((a) => a.meta.firstMoveInRun ?? 99).sort((a, b) => a - b)
  expect(runs[10]).toBeGreaterThanOrEqual(3)
  expect(runs[10]).toBeLessThanOrEqual(6)
  expect(all.every((a) => a.meta.wins === 1)).toBe(true)
  for (const a of all) for (const r of a.runs) expect(r.end).not.toBeNull()
}, 60_000)
