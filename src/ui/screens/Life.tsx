import { useState } from 'react'
import { BOND, type Needs, PARTNERS, SKILLS, DATES, DEVOTED, FAME, GEAR, HOBBIES, HOBBY_LEVELS, HOBBY_ROOM, MULTIPLIERS, NETWORK, PARTNER, POSTS, type PostStyle } from '../../content'
import * as E from '../../engine'
import type { Multis, RunState } from '../../engine'
import { Meter, money } from '../bits'
import { Icon } from '../Icon'
import { Avatar } from '../scenes/Person'
import { dispatch } from '../store'

export type LifePart = 'store' | 'hobbies' | 'online' | 'love'
const PARTS: [LifePart, string][] = [['store', 'Store'], ['hobbies', 'Hobbies'], ['online', 'Online'], ['love', 'Partner']]
let last: LifePart = 'store'
/** Opens the Life tab on one of its parts. */
export const openLife = (p: LifePart) => { last = p }
const times = (n: number) => `×${n.toFixed(2)}`
const count = (n: number) => n.toLocaleString('en-US')

const asks = ([skill, level]: Needs) => `${SKILLS[skill].name} ${level}`
/** Shown in place of a button until a skill opens it. */
const Locked = ({ needs }: { needs: Needs }) => <b className="owned needs"><Icon name="lock" size={18} /><span>Needs {asks(needs)}</span></b>

/** Every multiplier, and what it is made of. */
function Multipliers({ run: s }: { run: RunState }) {
  const [open, setOpen] = useState<keyof Multis | null>(null)
  const keys = (Object.keys(MULTIPLIERS) as (keyof Multis)[]).filter((k) => !MULTIPLIERS[k].act || s.act === 2)
  const parts = open ? E.multiParts(s, open) : []
  return (
    <section className="multis">
      <h2>Your multipliers</h2>
      <div className="multi-row">{keys.map((k) => { const x = E.multi(s, k); return <button key={k} className={x > 1.001 ? 'on' : ''} aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}><Icon name={MULTIPLIERS[k].icon} size={18} /><b>{times(x)}</b><span>{MULTIPLIERS[k].name}</span></button> })}</div>
      {open ? <p className="fine" role="status">{MULTIPLIERS[open].text[s.act - 1]}. {parts.length ? parts.map((p) => `${p.label} ${times(1 + p.value)}`).join(', ') + (parts.length > 1 ? '. They multiply each other.' : '.') : 'Nothing adds to it yet.'}{open === 'charm' && E.saveChance(s) > 0 && ` Right now it saves ${pct(E.saveChance(s))} of wrong answers.`}</p>
        : <p className="fine">Skills, the store, hobbies, followers, and a partner multiply each other. Tap one to see why.</p>}
    </section>
  )
}

function Store({ run: s }: { run: RunState }) {
  const goods = GEAR.filter((g) => (!g.act || g.act === s.act) && E.inReach(s, g))
  const order = [...goods].sort((a, b) => Number(s.gear.includes(a.id)) - Number(s.gear.includes(b.id)) || Number(!E.opened(s, a)) - Number(!E.opened(s, b)) || a.cost - b.cost)
  return (
    <section>
      <h2>The store <small>{money(s.cash)} in your pocket</small></h2>
      <p className="fine">Buying takes no time. Things last for the whole run{s.act === 1 ? ', except the ones marked "couch only"' : ''}.</p>
      {order.map((g) => {
        const own = s.gear.includes(g.id)
        return (
          <article key={g.id} className={`card gear${own ? ' own' : E.opened(s, g) ? '' : ' shut'}`}>
            <span className="action-icon"><Icon name={g.icon} size={24} /></span>
            <div><h3>{g.name}</h3><p>{g.text}{g.act === 1 && ' (couch only)'}</p><p className="fine">{g.joke}</p></div>
            {own ? <b className="owned"><Icon name="check" size={18} />Yours</b> : !E.opened(s, g) ? <Locked needs={g.needs!} /> : <button className="secondary" aria-disabled={s.cash < g.cost} onClick={() => dispatch({ type: 'buyGear', id: g.id })}>{money(g.cost)}<small>Buy</small></button>}
          </article>
        )
      })}
    </section>
  )
}

const Steps = ({ on, label }: { on: number; label: string }) => <span className="level five" role="img" aria-label={label}>{HOBBY_LEVELS.map((_, i) => <i key={i} className={i < on ? 'on' : ''} />)}</span>
function Hobbies({ run: s }: { run: RunState }) {
  const night = s.phase === 'night'
  const mine = Object.keys(s.hobbies)
  const full = mine.length >= HOBBY_ROOM
  const list = [...HOBBIES].sort((a, b) => Number(mine.includes(b.id)) - Number(mine.includes(a.id))).sort((a, b) => Number(!E.opened(s, a)) - Number(!E.opened(s, b))).filter((h) => (!full || mine.includes(h.id)) && E.inReach(s, h))
  return (
    <section>
      <h2>Hobbies <small>{mine.length} of {HOBBY_ROOM}</small></h2>
      <p className="fine">Each level adds to a multiplier. Levels 3 and 5 do something special. One evening slot and {E.COSTS.hobby} energy a session{s.act === 1 ? ', and morale +4' : ', and stress -4'}.</p>
      {list.map((h) => {
        const level = E.hobbyLevel(s, h.id)
        const have = s.hobbies[h.id] ?? 0
        const next = HOBBY_LEVELS[level]
        return (
          <article key={h.id} className={`card gear${level ? ' mine' : E.opened(s, h) ? '' : ' shut'}`}>
            <span className="action-icon"><Icon name={h.icon} size={24} /></span>
            <div><h3>{h.name}</h3><Steps on={level} label={`Level ${level} of 5`} /><p>{h.per} a level</p>
              <p className={`fine${level >= 3 ? ' got' : ''}`}><b>Level 3, {h.three.name}.</b> {h.three.text}</p><p className={`fine${level >= 5 ? ' got' : ''}`}><b>Level 5, {h.five.name}.</b> {h.five.text}</p></div>
            {!E.opened(s, h) ? <Locked needs={h.needs!} /> : <button className="secondary" disabled={!night} aria-disabled={s.slots <= 0} aria-label={`${have ? 'Practice' : 'Start'} ${h.name}`} onClick={() => dispatch({ type: 'hobby', id: h.id })}>{!night ? 'Tonight' : have ? 'Practice' : 'Start'}<small>{next ? `${next - have} to level ${level + 1}` : 'Mastered'}</small></button>}
          </article>
        )
      })}
    </section>
  )
}

const pct = (n: number) => `${Math.round(n * 100)}%`
function Online({ run: s }: { run: RunState }) {
  const night = s.phase === 'night'
  const tier = E.fameOf(s)
  const next = FAME[tier + 1]
  const done = s.online.posted === E.turnNo(s)
  const odds = E.postOdds(s, 'story')
  return (
    <section>
      <h2>{NETWORK} <small>{count(s.online.followers)} followers</small></h2>
      <p className="fine">The app where everyone is thrilled to announce something. One post {s.act === 1 ? 'a night' : 'a week'}, for one evening slot and {E.COSTS.post} energy.</p>
      <article className="card fame">
        <h3>{FAME[tier].name}</h3><p>{FAME[tier].text}</p>
        {next && <><Meter key={tier} label={`Next: ${next.name}`} value={s.online.followers - FAME[tier].at} max={next.at - FAME[tier].at} tone="violet" /><p className="fine">At {count(next.at)}: {next.text}</p></>}
      </article>
      <div className="choices">{(Object.keys(POSTS) as PostStyle[]).filter((k) => E.inReach(s, POSTS[k])).map((k) => <button key={k} disabled={!night || done || !E.opened(s, POSTS[k])} aria-disabled={s.slots <= 0} onClick={() => dispatch({ type: 'post', style: k })}><b>{POSTS[k].name}</b><span>{E.opened(s, POSTS[k]) ? POSTS[k].text.replace('{p}', pct(E.postOdds(s, k).total)) : `Needs ${asks(POSTS[k].needs!)}`}</span></button>)}</div>
      <p className="fine">{odds.fame || odds.charm ? `Your odds: ${[odds.fame && `+${pct(odds.fame)} from your following`, odds.charm && `+${pct(odds.charm)} from charm`].filter(Boolean).join(' and ')}.` : 'Your odds get better with more followers and more charm.'}</p>
      {(!night || done) && <p className="fine">{done && night ? 'Posted. The algorithm ignores a second one.' : 'You post in the evening, like everyone.'}</p>}
    </section>
  )
}

function Love({ run: s }: { run: RunState }) {
  const night = s.phase === 'night'
  const [sure, setSure] = useState(false)
  const p = s.partner
  if (!p)
    return (
      <section>
        <h2>Someone to come home to</h2>
        <p className="fine">A partner gives you a multiplier that grows with every stage, and a power of their own.</p>
        {s.matches.map((m, i) => { const k = PARTNER[m.kind]; return (
          <article key={m.name} className="card person"><Avatar look={m.look} face="happy" size={64} /><div><h3>{m.name}</h3><p>{k.job}. {k.line}</p><p className="fine">{k.per} a stage. Power: {k.power.text[0].toLowerCase() + k.power.text.slice(1)}.</p></div>
            <button className="secondary" disabled={!night} aria-disabled={s.slots <= 0} aria-label={`Ask out ${m.name}`} onClick={() => dispatch({ type: 'askOut', match: i })}>{night ? 'Ask out' : 'Tonight'}<small>1 slot, {money(E.COSTS.askCash)}</small></button></article>
        ) })}
        <button className="secondary wide" disabled={!night} aria-disabled={s.slots <= 0} onClick={() => dispatch({ type: 'findDates' })}>{s.matches.length ? 'See three other people' : 'Look for a date'}<small>{night ? `1 slot, ${E.COSTS.look} energy` : 'In the evening'}</small></button>
        {PARTNERS.filter((k) => k.needs && E.inReach(s, k)).map((k) => <p key={k.id} className="fine">{E.opened(s, k) ? `Someone who notices your ${SKILLS[k.needs![0]].name} turns up every time: ${k.job[0].toLowerCase() + k.job.slice(1)}.` : `At ${asks(k.needs!)}, someone new starts to notice you.`}</p>)}
      </section>
    )
  const k = PARTNER[p.kind]
  const stage = E.stageOf(p.bond)
  const next = BOND[stage]
  const gap = E.turnNo(s) - p.last
  const met = gap === 0
  return (
    <section>
      <h2>{p.name} <small>{BOND[stage - 1].name}</small></h2>
      <article className="card person"><Avatar look={p.look} face={gap >= E.missing(s) ? 'sad' : 'happy'} size={72} /><div><p>{k.job}. {k.line}</p><p className="fine">{k.per} a stage. Stage {stage} of {BOND.length}</p>
        {next ? <Meter key={stage} label={`Next: ${next.name}`} value={p.bond - BOND[stage - 1].at} max={next.at - BOND[stage - 1].at} tone="rose" /> : <p>Nothing left to prove.</p>}</div></article>
      <ul className="perks powers"><li className={stage >= 2 ? 'on' : ''}><b>{stage < 2 && <Icon name="lock" size={16} />}{k.power.name}</b><span>{k.power.text}. {stage < 2 && 'Once you are together.'}</span></li><li className={stage >= 3 ? 'on' : ''}><b>{stage < 3 && <Icon name="lock" size={16} />}{DEVOTED.name}</b><span>{DEVOTED.text}. {stage < 3 && 'Once you are in it for good.'}</span></li></ul>
      {gap >= E.missing(s) && <p className="note">{p.name} misses you, and your bond is fading.</p>}
      <div className="choices">{DATES.map((d, i) => { const cost = E.dateCost(s, i); return <button key={d.name} disabled={!night || met} aria-disabled={s.slots <= 0 || s.cash < cost} onClick={() => dispatch({ type: 'date', idea: i })}><b>{d.name}</b><span>{d.text}, {s.act === 1 ? `morale +${d.morale}` : `stress -${d.morale}`}. {cost ? money(cost) : 'Free'}</span></button> })}</div>
      <p className="fine">{met && night ? 'You already spent this evening together.' : `One evening together ${s.act === 1 ? 'a day' : 'a week'} counts. After ${E.missing(s)} ${s.act === 1 ? 'days' : 'weeks'} without one, your bond starts to fade.`}</p>
      <button className="quiet" onClick={() => { if (sure) dispatch({ type: 'breakUp' }); setSure(!sure) }}>{sure ? `Yes, break up with ${p.name}` : 'Break up'}</button>
    </section>
  )
}

export function Life({ run: s }: { run: RunState }) {
  const [part, setPart] = useState<LifePart>(last)
  const go = (p: LifePart) => { last = p; setPart(p) }
  return (
    <>
      <Multipliers run={s} />
      <div className="seg life-seg" role="radiogroup" aria-label="Your life">{PARTS.map(([id, name]) => <label key={id} className={part === id ? 'on' : ''}><input type="radio" name="life" checked={part === id} onChange={() => go(id)} />{name}</label>)}</div>
      {part === 'store' ? <Store run={s} /> : part === 'hobbies' ? <Hobbies run={s} /> : part === 'online' ? <Online run={s} /> : <Love run={s} />}
    </>
  )
}

/** Shortcuts to the evenings that are not about work. */
export function EveningCards({ run: s, go }: { run: RunState; go: () => void }) {
  const out = s.slots <= 0
  const to = (p: LifePart) => () => { openLife(p); go() }
  const now = E.turnNo(s)
  const mine = HOBBIES.filter((h) => s.hobbies[h.id])
  const p = s.partner
  const dim = (used: boolean) => out || used
  const cards: [LifePart, string, string, string, boolean, string][] = [
    ['hobbies', 'star', 'Practice a hobby', mine.length ? mine.map((h) => `${h.name} ${E.hobbyLevel(s, h.id)}`).join(', ') : 'Multipliers, and special effects', dim(false), `1 slot, ${E.COSTS.hobby} energy`],
    ['online', 'phone', `Post on ${NETWORK}`, s.online.posted === now ? 'Posted' : `${count(s.online.followers)} followers`, dim(s.online.posted === now), `1 slot, ${E.COSTS.post} energy`],
    ['love', 'heart', p ? `An evening with ${p.name}` : 'Look for a date', p ? (p.last === now ? 'You had a good time' : now - p.last >= E.missing(s) ? 'They miss you' : BOND[E.stageOf(p.bond) - 1].name) : 'A partner has multipliers and a power', dim(p?.last === now), '1 slot'],
  ]
  return <>{cards.map(([part, icon, title, text, off, cost]) => (
    <button key={part} className={`action${off ? ' dim' : ''}`} onClick={to(part)}><span className="action-icon"><Icon name={icon} size={24} /></span><span className="action-body"><b>{title}</b><span>{text}</span><small>{cost}</small></span></button>
  ))}</>
}
