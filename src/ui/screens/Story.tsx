import { useState } from 'react'
import { FRIEND, FRIEND_STORIES, STORY_PARTS } from '../../content'
import { storyPart, type RunState } from '../../engine'
import { Scene } from '../scenes/Scene'
import { dispatch, themeColors, useGame } from '../store'

/** An evening with the friend you are staying with. */
export function Story({ run: s }: { run: RunState }) {
  const g = useGame()
  const [step, setStep] = useState(0)
  const part = storyPart(s)
  const f = FRIEND[s.friend]
  const line = part.lines[step]
  const number = s.story.base + s.story.seen + 1
  const last = number === STORY_PARTS
  return (
    <main className="story">
      <div className="story-scene"><Scene place="couch" time="night" friend={s.friend} friendFace={line ? (line.who === 'them' ? 'happy' : 'calm') : 'happy'} mood={line?.who === 'you' ? 'happy' : 'calm'} item="mug" theme={themeColors(g)} look={g.settings.look} /></div>
      <div className="story-text">
        <p className="chapter">{f.name}, {number} of {STORY_PARTS}</p>
        <h1>{part.title}</h1>
        {line ? (
          <>
            <div key={step} className={`line ${line.who}`}><b>{line.who === 'you' ? 'You' : f.name}</b><p>{line.text}</p></div>
            <div className="row"><button className="quiet" onClick={() => setStep(part.lines.length)}>Skip ahead</button><button className="primary" key={step} autoFocus onClick={() => setStep(step + 1)}>Next</button></div>
          </>
        ) : (
          <>
            {last && <p className="perk">After tonight, for good: {FRIEND_STORIES[s.friend].perk.text}.</p>}
            <div className="choices">{part.choices.map((c, i) => <button key={c.label} onClick={() => dispatch({ type: 'finishStory', choice: i })}><b>{c.label}</b></button>)}</div>
          </>
        )}
      </div>
    </main>
  )
}
