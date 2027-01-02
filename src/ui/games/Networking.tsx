import { useState } from 'react'
import { COMPANY, INTERESTS } from '../../content'
import type { RunState } from '../../engine'
import { Pips } from '../bits'
import { Icon } from '../Icon'
import { Avatar } from '../scenes/Person'
import { dispatch } from '../store'

export function Networking({ run: s }: { run: RunState }) {
  const n = s.networking!
  const [open, setOpen] = useState<number | null>(null)
  const [total] = useState(n.social + n.guests.filter((g) => g.result).length)
  const [hints] = useState((n.hints ?? 0) + n.guests.reduce((t, g) => t + (g.out?.length ?? 0) - (g.again ? 1 : 0), 0))
  const done = n.social <= 0 || n.guests.every((g) => g.result)
  return (
    <main className="minigame party">
      <header><h1>{n.title}</h1><p>Look for clues. Open with something they care about.</p><p className="social">Social energy <Pips left={n.social} total={total} /></p>{hints > 0 && <p className="social">Hints <Pips left={n.hints ?? 0} total={hints} what="hints" /></p>}</header>
      <div className="guests">
        {n.guests.map((g, i) => (
          <article key={g.name} className={`guest ${g.result ?? ''}`}>
            <Avatar look={g.look} face={g.result === 'hit' ? 'happy' : g.result === 'miss' ? 'skeptical' : 'calm'} size={64} />
            <div><h2>{g.name}</h2><p>{COMPANY[g.company].name}</p><p className="clue">{g.result ? g.reply ?? `It was ${INTERESTS[g.interest].name.toLowerCase()}.` : g.clue}</p>{g.result === 'hit' && <p className="new-contact">{g.saved ? 'Saved by charm. New contact' : 'New contact'}</p>}</div>
            {!g.result && n.social > 0 && (open === i
              ? <div className="topics">{g.again && <p className="again" role="status">Not that. But you stayed calm, so you get one more try.</p>}{g.topics.map((t) => <button key={t} className={`secondary${g.out?.includes(t) ? ' out' : ''}`} disabled={g.out?.includes(t)} onClick={() => { dispatch({ type: 'chat', guest: i, topic: t }) }}>{INTERESTS[t].opener}</button>)}
                {!!n.hints && g.topics.length - (g.out?.length ?? 0) > 1 && <button className="hint" onClick={() => dispatch({ type: 'hint', guest: i })}><Icon name="search" size={18} /> Rule one out ({n.hints} hint{n.hints > 1 ? 's' : ''} left)</button>}</div>
              : <button className="secondary" onClick={() => setOpen(i)} aria-label={`Talk to ${g.name}`}>Say hello</button>)}
          </article>
        ))}
      </div>
      <button className={`${done ? 'primary' : 'quiet'} wide`} onClick={() => dispatch({ type: 'leaveNetworking' })}>{done ? 'Head out' : 'Leave early'}</button>
    </main>
  )
}
