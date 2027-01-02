import { useEffect, useRef } from 'react'
import { COMPANY } from '../../content'
import * as E from '../../engine'
import type { NegotiationMove, RunState } from '../../engine'
import { Count, Logo, money, Pips } from '../bits'
import { Avatar } from '../scenes/Person'
import { dispatch } from '../store'

const MOVES: { id: NegotiationMove; name: string; text: string }[] = [
  { id: 'quiet', name: 'Say nothing', text: 'Free. Silence makes people talk' },
  { id: 'evidence', name: 'Show evidence', text: 'Shows their limit, if your skills fit the role' },
  { id: 'ask10', name: 'Ask for 10% more', text: 'Costs 1 patience, or 2 if it is too much' },
  { id: 'ask20', name: 'Ask for 20% more', text: 'Costs 1 patience, or 2 if it is too much' },
  { id: 'ask30', name: 'Ask for 30% more', text: 'Bold. Costs 1 patience, or 2 if it is too much' },
]
export function Negotiation({ run: s }: { run: RunState }) {
  const n = s.negotiation!
  const app = s.apps.find((a) => a.listing.id === n.listing)!
  const end = useRef<HTMLLIElement>(null)
  const head = useRef<HTMLHeadingElement>(null)
  useEffect(() => { head.current?.focus() }, [])
  // Braces matter: some browsers return a promise here, and React would call it as a cleanup.
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [n.log.length])
  const total = Math.max(E.talkPatience(s), n.patience)
  return (
    <main className="minigame corp interview negotiate">
      <header><Logo id={app.listing.company} /><div><h1 ref={head} tabIndex={-1}>The salary talk</h1><p>{COMPANY[app.listing.company].name}</p></div></header>
      <div className="deal"><Avatar look={app.listing.id * 13 + 5} suit face={n.over ? 'angry' : n.patience <= 1 ? 'skeptical' : n.offer > n.base ? 'rushed' : 'happy'} size={96} bg="#d5deea" />
        <div><p className="offer"><Count value={n.offer} format={money} /><small> a day</small></p><p>Their patience <Pips left={Math.max(0, n.patience)} total={total} what="patience" /></p></div></div>
      <p className="tell">{n.mood}</p>
      <ol className="talk" aria-live="polite">{n.log.map((l, i) => <li key={i} className={l.who} ref={i === n.log.length - 1 ? end : undefined}>{l.text}</li>)}</ol>
      {!n.over && <div className="replies">{MOVES.filter((m) => !n.used.includes(m.id) && !(m.id.startsWith('ask') && Math.round(n.base * (1 + Number(m.id.slice(3)) / 100)) <= n.offer)).map((m) => <button key={m.id} onClick={() => dispatch({ type: 'negotiate', move: m.id })}><b>{m.name}</b><small>{m.text}</small></button>)}</div>}
      <p className="fine">If their patience runs out, the offer goes back to the first number. You never lose the job.</p>
      <button className="corp-btn wide" onClick={() => dispatch({ type: 'negotiate', move: 'done' })}>{n.offer > n.base ? `Shake on ${money(n.offer)}` : 'Keep the offer as it is'}</button>
    </main>
  )
}
