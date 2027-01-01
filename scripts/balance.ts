// Plays thousands of games and prints how hard the game is. Run with: npm run balance
// Arguments: careers per path, one style, some paths, and a difficulty, as in: tsx scripts/balance.ts 150 expert tech,business gentle
import { EXPERT, playCareer, SENSIBLE, tapCount } from '../tests/bots'
import type { Difficulty, PathId } from '../src/engine'

const N = Number(process.argv[2] ?? 400)
const median = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]
const pct = (n: number, d: number) => `${((100 * n) / d).toFixed(1)}%`

const difficulty = (process.argv[5] ?? 'standard') as Difficulty
const only = process.argv[3]
const paths = (process.argv[4]?.split(',') ?? ['tech', 'business', 'creative']) as PathId[]
for (const st of [SENSIBLE, EXPERT].filter((x) => !only || x.name === only)) {
  for (const path of paths) {
    Object.assign(tapCount, { taps: 0, interviews: 0, runs: 0 })
    const all = Array.from({ length: N }, (_, i) => playCareer(path, st, i + 1, 25, { difficulty }))
    const first = all.map((a) => a.runs[0])
    const ends: Record<string, number> = {}
    for (const a of all) for (const r of a.runs) { const k = `${r.act}:${r.end?.reason}`; ends[k] = (ends[k] ?? 0) + 1 }
    const weeks = all.flatMap((a) => a.runs).filter((r) => r.end?.reason === 'executive').map((r) => r.career!.week)
    console.log(`\n${st.name} / ${path} / ${difficulty}`)
    console.log('  run 1: moved in', pct(first.filter((r) => r.act === 2).length, N), '| hired', pct(first.filter((r) => r.milestones.includes('hired')).length, N), '| median cash', median(first.map((r) => r.cash)), '| median xp', median(first.map((r) => (r.end?.xp ?? -1))))
    console.log('  run 1: taps', Math.round(tapCount.taps / tapCount.runs), '| interviews', (tapCount.interviews / tapCount.runs).toFixed(1))
    console.log('  first move-in at run (median)', median(all.map((a) => a.meta.firstMoveInRun ?? 99)), '| by run 2/3/5/8', [2, 3, 5, 8].map((k) => pct(all.filter((a) => (a.meta.firstMoveInRun ?? 99) <= k).length, N)).join(' '))
    console.log('  executive at run (median)', median(all.map((a) => (a.meta.wins ? a.runs.length : 99))), '| ever', pct(all.filter((a) => a.meta.wins).length, N), '| weeks (median)', median(weeks))
    const climbs = all.flatMap((a) => a.runs).filter((r) => r.act === 2)
    console.log('  act 2 lost', pct(climbs.filter((r) => r.end?.reason !== 'executive').length, climbs.length), '| median rivals lost to', median(climbs.map((r) => r.career!.lostTo)), '| goals met', median(climbs.map((r) => r.career!.goalsMet)))
    console.log('  hired day (median)', median(all.flatMap((a) => a.runs).filter((r) => r.job).map((r) => r.job!.startDay)), '| endings', JSON.stringify(ends))
  }
}
