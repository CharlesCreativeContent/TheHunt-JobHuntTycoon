import { COMPANY, INTERESTS } from '../../content'
import * as E from '../../engine'
import { COST, type RunState } from '../../engine'
import { Avatar } from '../scenes/Person'
import { dispatch } from '../store'

const WARMTH = ['', 'Knows you', 'Would refer you', 'Would help you move']
export function People({ run: s }: { run: RunState }) {
  const night = s.phase === 'night'
  return (
    <section>
      <h2>Contacts</h2>
      <p className="fine">Message people at night. Warm contacts send referrals, which raise your chance of a reply by 30 points. Write to someone on {E.FRIEND_TALKS} evenings and they become a friend, with a couch for your second month.</p>
      {!s.contacts.length && <p className="empty">Nobody yet. Go to a networking event and find out what people care about.</p>}
      {s.contacts.map((c) => (
        <article key={c.id} className="card person">
          <Avatar look={c.look} face={c.warmth > 1 ? 'happy' : 'calm'} />
          <div><h3>{c.name}</h3><p>{COMPANY[c.company].name}. Into {INTERESTS[c.interest]?.name.toLowerCase() ?? 'many things'}.</p><p className="fine">{WARMTH[c.warmth]}. {E.isFriend(c) ? <b className="pal">A friend. {E.hostKind(c).perk}</b> : `${c.talks} of ${E.FRIEND_TALKS} messages to a friend`}</p></div>
          <button className="secondary" disabled={!night || c.usedDay === s.day} aria-disabled={s.slots <= 0} onClick={() => dispatch({ type: 'message', contact: c.id })}>{c.usedDay === s.day ? 'Messaged' : !night ? 'Tonight' : c.warmth >= 2 ? 'Ask for a lead' : 'Catch up'}<small>1 slot, {COST.message} energy</small></button>
        </article>
      ))}
    </section>
  )
}
