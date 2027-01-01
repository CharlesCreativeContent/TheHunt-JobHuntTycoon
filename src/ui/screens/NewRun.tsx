import { useMemo, useState } from 'react'
import { FRIEND, PATHS, SKILLS } from '../../content'
import { nextFriend, type PathId } from '../../engine'
import { Page } from '../bits'
import { Scene } from '../scenes/Scene'
import { startRun, themeColors, useGame } from '../store'

const STORY = [
  { title: 'Tuesday, 9:02 a.m.', text: 'The video call is called "Quick Sync". There are 340 people on it. By 9:06 none of you work there.', place: 'cubicle', time: 'morning', mood: 'tired' },
  { title: 'Three weeks later', text: 'The rent goes up the same month the paychecks stop. You fit your life into two boxes. One says MUGS.', place: 'studio', time: 'day', mood: 'tired' },
  { title: 'A text from Sam', text: '"Take my couch. Thirty days. Get a job, get a place, and bring the good mugs."', place: 'couch', time: 'night', mood: 'calm' },
] as const

export function NewRun({ onBack, onStart }: { onBack: () => void; onStart: () => void }) {
  const g = useGame()
  const [step, setStep] = useState(g.meta.runs ? STORY.length : 0)
  const [path, setPath] = useState<PathId>('tech')
  const friend = useMemo(() => FRIEND[nextFriend(g.meta, (g.meta.runs + 1) * 7919)], [g.meta])
  if (step < STORY.length) {
    const p = STORY[step]
    return (
      <main className="story">
        <div className="story-scene"><Scene place={p.place} time={p.time} mood={p.mood} theme={themeColors(g)} /></div>
        <div className="story-text" key={step}><h1>{p.title}</h1><p>{p.text}</p>
          <div className="row"><button className="quiet" onClick={() => setStep(STORY.length)}>Skip</button><button className="primary" onClick={() => setStep(step + 1)}>{step === 2 ? 'Move in' : 'Next'}</button></div>
        </div>
      </main>
    )
  }
  return (
    <Page title={g.meta.runs ? `${friend.name}'s couch` : 'Your plan'} onBack={onBack}>
      <div className="friend-card">
        <div className="friend-scene"><Scene place="couch" time="day" friend={friend.id} theme={themeColors(g)} /></div>
        <div><h2>You are staying with {friend.name}</h2><p>It is {friend.home}.</p><ul><li>{friend.perk}</li><li>{friend.quirk}</li></ul></div>
      </div>
      <h2>What work are you looking for?</h2>
      <div className="paths" role="radiogroup" aria-label="Career path">
        {(Object.keys(PATHS) as PathId[]).map((id) => (
          <button key={id} role="radio" aria-checked={path === id} className={`path${path === id ? ' on' : ''}`} onClick={() => setPath(id)}>
            <b>{PATHS[id].name}</b><span>{PATHS[id].blurb}</span><small>{PATHS[id].skills.map((s) => SKILLS[s].name).join(', ')}</small>
          </button>
        ))}
      </div>
      {g.meta.wins > 0 && <p className="note">You have made executive {g.meta.wins === 1 ? 'once' : `${g.meta.wins} times`}, so the market is tougher now. Runs pay {g.meta.wins * 10}% more Experience.</p>}
      <button className="primary wide" onClick={() => { startRun(path, friend.id); onStart() }}>Start day one</button>
    </Page>
  )
}
