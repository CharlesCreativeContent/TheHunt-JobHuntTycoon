import { useMemo, useState } from 'react'
import { FRIEND, PATHS, SKILLS } from '../../content'
import { DIFFICULTIES, nextFriend, TWISTS, type PathId } from '../../engine'
import { Page } from '../bits'
import { Avatar } from '../scenes/Person'
import { Creator } from './Creator'
import { Scene } from '../scenes/Scene'
import { changeSettings, startRun, themeColors, useGame } from '../store'

const STORY = [
  { title: 'Tuesday, 9:02 a.m.', text: 'The video call is called "Quick Sync". There are 340 people on it. By 9:06 none of you work there.', place: 'cubicle', time: 'morning', mood: 'tired' },
  { title: 'Three weeks later', text: 'The rent goes up the same month the paychecks stop. You fit your life into two boxes. One says MUGS.', place: 'studio', time: 'day', mood: 'tired' },
  { title: 'A text from Sam', text: '"Take my couch. Thirty days. Get a job, get a place, and bring the good mugs."', place: 'couch', time: 'night', mood: 'calm' },
] as const

export function NewRun({ onBack, onStart }: { onBack: () => void; onStart: () => void }) {
  const g = useGame()
  const [step, setStep] = useState(g.meta.runs ? STORY.length : 0)
  const [path, setPath] = useState<PathId>('tech')
  const [twist, setTwist] = useState<string | null>(null)
  const [dressing, setDressing] = useState(false)
  const friend = useMemo(() => FRIEND[nextFriend(g.meta, (g.meta.runs + 1) * 7919)], [g.meta])
  if (step < STORY.length) {
    const p = STORY[step]
    return (
      <main className="story">
        <div className="story-scene"><Scene place={p.place} time={p.time} mood={p.mood} theme={themeColors(g)} look={g.settings.look} friendFace="happy" item={p.place === 'studio' ? 'box' : p.place === 'couch' ? 'mug' : null} standing={p.place === 'studio'} /></div>
        <div className="story-text" key={step}><h1>{p.title}</h1><p>{p.text}</p>
          <div className="row"><button className="quiet" onClick={() => setStep(STORY.length)}>Skip</button><button className="primary" onClick={() => setStep(step + 1)}>{step === 2 ? 'Move in' : 'Next'}</button></div>
        </div>
      </main>
    )
  }
  if (dressing) return <Creator onBack={() => setDressing(false)} />
  return (
    <Page title={g.meta.runs ? `${friend.name}'s couch` : 'Your plan'} onBack={onBack}>
      <div className="friend-card">
        <div className="friend-scene"><Scene place="couch" time="day" friend={friend.id} friendFace="happy" mood="happy" look={g.settings.look} theme={themeColors(g)} /></div>
        <div><h2>You are staying with {friend.name}</h2><p>It is {friend.home}.</p><ul><li>{friend.perk}</li><li>{friend.quirk}</li></ul></div>
      </div>
      <section className="card look-card"><Avatar look={g.settings.look} face="happy" size={76} /><div><h2>This is you</h2><p>Make yourself at home.</p></div><button className="secondary" onClick={() => setDressing(true)}>Change look</button></section>
      <h2>What work are you looking for?</h2>
      <div className="paths" role="group" aria-label="Career path">
        {(Object.keys(PATHS) as PathId[]).map((id) => (
          <button key={id} aria-pressed={path === id} className={`path${path === id ? ' on' : ''}`} onClick={() => setPath(id)}>
            <b>{PATHS[id].name}</b><span>{PATHS[id].blurb}</span><small>{PATHS[id].skills.map((s) => SKILLS[s].name).join(', ')}</small>
          </button>
        ))}
      </div>
      <h2>How hard should it be?</h2>
      <div className="paths levels" role="group" aria-label="Difficulty">
        {DIFFICULTIES.map((d) => (
          <button key={d.id} aria-pressed={g.settings.difficulty === d.id} className={`path${g.settings.difficulty === d.id ? ' on' : ''}`} onClick={() => changeSettings({ difficulty: d.id })}><b>{d.name}</b><span>{d.text}</span></button>
        ))}
      </div>
      {g.meta.firstMoveInRun !== null && <>
        <h2>Add a twist?</h2>
        <div className="paths" role="group" aria-label="Twist">
          {[null, ...TWISTS].map((t) => <button key={t?.id ?? 'none'} aria-pressed={twist === (t?.id ?? null)} className={`path${twist === (t?.id ?? null) ? ' on' : ''}`} onClick={() => setTwist(t?.id ?? null)}><b>{t?.name ?? 'No twist'}</b><span>{t ? `${t.text} ${Math.round((t.mods.xp ?? 0) * 100)}% more Experience.` : 'The usual kind of bad luck.'}</span></button>)}
        </div>
      </>}
      {g.meta.wins > 0 && <p className="note">You have made executive {g.meta.wins === 1 ? 'once' : `${g.meta.wins} times`}, so the market is tougher now. Runs pay {g.meta.wins * 10}% more Experience.</p>}
      <button className="primary wide" onClick={() => { startRun(path, friend.id, twist); onStart() }}>Start day one</button>
    </Page>
  )
}
