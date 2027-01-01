import { FRIEND, MILESTONES, PATHS } from '../../content'
import type { EndReason, RunState } from '../../engine'
import { Scene } from '../scenes/Scene'
import { themeColors, useGame } from '../store'

const COPY: Record<EndReason, { title: string; text: (f: string) => string }> = {
  time: { title: 'Thirty days', text: (f) => `The time was always going to run out. You strip the couch and fold the blanket. ${f} hugs you longer than usual. Someone else you know has a couch, and you are better at this now.` },
  patience: { title: 'Time to go', text: (f) => `${f} is kind about it, which is worse. You take your boxes down the stairs yourself. Next couch, you will do the dishes.` },
  burnout: { title: 'You burned out', text: () => 'You cried in a room named "Innovation 2". You hand in the badge and sleep for eleven days. The title was not worth this, and now you know where the edge is.' },
  laidoff: { title: 'Laid off, again', text: () => 'The call is named "Quick Sync". You recognize it this time. You save your files, thank your team, and leave with a better resume than the last one.' },
  executive: { title: 'The corner office', text: () => 'The door has your name on it, spelled right. Before anything else, you call a friend. "I have a couch now," you tell them. "If anyone ever needs it."' },
  quit: { title: 'You called it early', text: () => 'Some hunts are worth walking away from. You pack the mugs and keep what you learned.' },
}
export function Ending({ run, onNext }: { run: RunState; onNext: () => void }) {
  const g = useGame()
  const end = run.end!
  const win = end.reason === 'executive'
  const c = run.career
  return (
    <main className="story">
      <div className="story-scene"><Scene place={win ? 'corner' : 'couch'} time={win ? 'day' : 'morning'} mood={win ? 'happy' : 'tired'} friend={run.friend} theme={themeColors(g)} boxes={2} /></div>
      <div className="story-text ending">
        <h1>{COPY[end.reason].title}</h1>
        <p>{COPY[end.reason].text(FRIEND[run.friend].name)}</p>
        <p className="reached">{c ? `You reached ${PATHS[run.path].ladder[c.level]} in ${c.week} weeks.` : `You made it to day ${run.day} with $${run.cash} saved${run.job ? ' and a job' : ''}.`}</p>
        <ul className="earned">
          {run.milestones.map((m) => <li key={m}><span>{MILESTONES[m].name}</span><b>+{MILESTONES[m].xp}</b></li>)}
          <li className="total"><span>Experience gained, including time spent</span><b>{end.xp}</b></li>
        </ul>
        <button className="primary wide" onClick={onNext}>Spend it on Life Lessons</button>
      </div>
    </main>
  )
}
