import { LESSON, MILESTONES, PATHS } from '../../content'
import { hostKind, hostName, lookBack, STAGE_DAY } from '../../engine'
import type { EndReason, RunState } from '../../engine'
import { ShareResult } from './Daily'
import { Messages } from '../Effects'
import { Scene } from '../scenes/Scene'
import { themeColors, useGame } from '../store'

const COPY: Record<EndReason, { title: string; text: (f: string) => string }> = {
  time: { title: 'Sixty days', text: (f) => `The time was always going to run out. You strip the couch and fold the blanket. ${f} hugs you longer than usual. Someone else you know has a couch, and you are better at this now.` },
  patience: { title: 'Time to go', text: (f) => `${f} is kind about it, which is worse. You take your boxes down the stairs yourself. Next couch, you will do the dishes.` },
  burnout: { title: 'You burned out', text: () => 'You cried in a room named "Innovation 2". You hand in the badge and sleep for eleven days. The title was not worth this, and now you know where the edge is.' },
  laidoff: { title: 'Laid off, again', text: () => 'The call is named "Quick Sync". You recognize it this time. You save your files, thank your team, and leave with a better resume than the last one.' },
  executive: { title: 'The corner office', text: () => 'The door has your name on it, spelled right. Before anything else, you call a friend. "I have a couch now," you tell them. "If anyone ever needs it."' },
  quit: { title: 'You called it early', text: () => 'Some hunts are worth walking away from. You pack the mugs and keep what you learned.' },
}
export function Ending({ run, onNext }: { run: RunState; onNext: (lesson: string | null) => void }) {
  const g = useGame()
  const end = run.end!
  const win = end.reason === 'executive'
  const c = run.career
  const month = end.reason === 'time' && run.day <= STAGE_DAY
  const past = g.meta.history.slice(0, -1)
  const score = (level: number, n: number) => (level + 1) * 1000 + n
  const best = past.length > 0 && past.every((h) => score(h.level, h.level < 0 ? h.day : 0) < score(c?.level ?? -1, c ? 0 : run.day))
  const closest = run.apps.filter((a) => a.status === 'rejected' && a.note.startsWith('So close')).length
  const back = lookBack(run, g.meta)
  return (
    <main className="story">
      <div className="story-scene"><Scene place={win ? 'corner' : run.act === 2 ? 'street' : 'couch'} time={win ? 'day' : 'morning'} mood={win ? 'happy' : 'tired'} friendFace="sad" item={win ? 'mug' : run.act === 2 ? 'box' : null} friend={run.friend} host={run.host && { ...run.host, ...hostKind(run.host) }} theme={themeColors(g)} look={g.settings.look} /><Messages /></div>
      <div className="story-text ending">
        <h1>{month ? 'Thirty days' : COPY[end.reason].title}</h1>
        <p>{month ? `${hostName(run)} needs the living room back, and nobody else you know has a couch free yet. Next time, keep the peace at home, or write to one person often enough to call them a friend.` : COPY[end.reason].text(hostName(run))}</p>
        {win && run.ai && <p>An AI wrote your farewell card. It got your name wrong. Every person in the building signed it anyway.</p>}
        {win && !run.ai && !run.daily && <section className="card plus"><h2>New Game+ is open</h2><p>Years later, the hunt starts again, and the machines got there first. Your next run can take on the AI job market: fake listings, bot interviewers, and rivals that never sleep.</p></section>}
        {best && <p className="best">Your best run yet</p>}
        <p className="reached">{c ? `You reached ${PATHS[run.path].ladder[c.level]} in ${c.week} weeks.` : `You made it to day ${run.day} with $${run.cash} saved${run.sideJobs.length ? ` and ${run.sideJobs.length + 1} jobs` : run.job ? ' and a job' : ''}.`}</p>
        <section className="look-back">
          {back.good.length > 0 && <div><h2>What went well</h2><ul>{back.good.map((x) => <li key={x}>{x}</li>)}</ul></div>}
          {!win && <div><h2>What held you back</h2><p>{back.bottleneck}{!c && closest > 0 && ` You missed by a few points ${closest === 1 ? 'once' : `${closest} times`}.`}</p></div>}
          {back.lesson && <div><h2>Try learning</h2><p><b>{LESSON[back.lesson].name}</b>. {LESSON[back.lesson].text}.</p></div>}
        </section>
        <ul className="earned">
          {run.milestones.map((m) => <li key={m}><span>{MILESTONES[m].name}</span><b>+{MILESTONES[m].xp}</b></li>)}
          <li className="total"><span>Experience gained, including time spent</span><b>{end.xp}</b></li>
        </ul>
        {run.daily && <ShareResult date={run.daily} />}
        <button className="primary wide" onClick={() => onNext(back.lesson)}>Spend it on Life Lessons</button>
      </div>
    </main>
  )
}
