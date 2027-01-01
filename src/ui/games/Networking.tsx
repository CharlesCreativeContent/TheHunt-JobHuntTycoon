import { useState } from 'react'
import { COMPANY, INTERESTS } from '../../content'
import type { RunState } from '../../engine'
import { Pips } from '../bits'
import { Avatar } from '../scenes/Person'
import { dispatch } from '../store'

export function Networking({ run: s }: { run: RunState }) {
  const n = s.networking!
  const [open, setOpen] = useState<number | null>(null)
  const [total] = useState(n.social + n.guests.filter((g) => g.result).length)
  const done = n.social <= 0 || n.guests.every((g) => g.result)
  return (
    <main className="minigame party">
      <header><h1>{n.title}</h1><p>Look for clues. Open with something they care about.</p><p className="social">Social energy <Pips left={n.social} total={total} /></p></header>
      <div className="guests">
        {n.guests.map((g, i) => (
          <article key={g.name} className={`guest ${g.result ?? ''}`}>
            <Avatar look={g.look} face={g.result === 'hit' ? 'happy' : g.result === 'miss' ? 'skeptical' : 'calm'} size={64} />
            <div><h2>{g.name}</h2><p>{COMPANY[g.company].name}</p><p className="clue">{g.result === 'hit' ? `You talk ${INTERESTS[g.interest].name.toLowerCase()} until the lights flicker. New contact!` : g.result === 'miss' ? `A polite nod. It was ${INTERESTS[g.interest].name.toLowerCase()}.` : g.clue}</p></div>
            {!g.result && n.social > 0 && (open === i
              ? <div className="topics">{g.topics.map((t) => <button key={t} className="secondary" onClick={() => { dispatch({ type: 'chat', guest: i, topic: t }); setOpen(null) }}>{INTERESTS[t].opener}</button>)}</div>
              : <button className="secondary" onClick={() => setOpen(i)} aria-label={`Talk to ${g.name}`}>Say hello</button>)}
          </article>
        ))}
      </div>
      <button className={`${done ? 'primary' : 'quiet'} wide`} onClick={() => dispatch({ type: 'leaveNetworking' })}>{done ? 'Head out' : 'Leave early'}</button>
    </main>
  )
}
