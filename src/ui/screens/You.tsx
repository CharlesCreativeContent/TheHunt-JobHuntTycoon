import { useState } from 'react'
import { BREAK, FRIEND, pathSkills, ROUTINES, SKILLS } from '../../content'
import * as E from '../../engine'
import type { AutomationId, RunState } from '../../engine'
import { money } from '../bits'
import { dispatch } from '../store'

let lastMode = false
export function SkillList({ run: s, study }: { run: RunState; study?: boolean }) {
  const [deep, setDeep] = useState(lastMode)
  const choose = (v: boolean) => { lastMode = v; setDeep(v) }
  return (
    <section>
      <h2>{study ? 'Study' : 'Skills'}</h2>
      {study && <div className="seg" role="radiogroup" aria-label="How to study">{([[false, 'Steady'], [true, 'Deep']] as const).map(([v, name]) => <label key={name} className={deep === v ? 'on' : ''}><input type="radio" name="study" checked={deep === v} onChange={() => choose(v)} />{name}</label>)}</div>}
      {study && <p className="fine">{deep ? `One practice question. Right gives ${(E.studyPoints(s) * E.DEEP.right).toFixed(1)} progress, wrong gives ${(E.studyPoints(s) * E.DEEP.wrong).toFixed(1)}.` : `A sure ${E.studyPoints(s).toFixed(1)} progress.`} {s.act === 1 ? `Costs 1 slot and ${E.COST.study + (deep ? E.COST.deep : 0)} energy.` : 'Costs 1 slot and a little stress.'}</p>}
      <ul className="skills" data-coach={study ? 'study' : undefined}>
        {pathSkills(s.path).map((id) => {
          const level = s.skills[id]
          const need = E.studyNeed(level)
          return (
            <li key={id}>
              <div><b>{SKILLS[id].name}</b><span>{SKILLS[id].blurb}</span>
                <span className="level" role="img" aria-label={`Level ${level} of 10`}>{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < level ? 'on' : ''}>{i === level && <u style={{ width: `${((s.study[id] ?? 0) / need) * 100}%` }} />}</i>)}</span>
              </div>
              {study ? <button className="secondary" aria-disabled={s.slots <= 0 || level >= 10} onClick={() => dispatch({ type: 'study', skill: id, deep })} aria-label={`Study ${SKILLS[id].name}`}>{level >= 10 ? 'Max' : 'Study'}</button> : <strong>{level}</strong>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function You({ run: s }: { run: RunState }) {
  const night = s.phase === 'night'
  const c = s.career
  const nextHome = c && E.HOMES[c.home]
  return (
    <>
      {s.act === 1 && (
        <section>
          <h2>Routines <small>{s.routines.active.length} of {E.routineSlots(s)} running</small></h2>
          <p className="fine">A chore you have done enough by hand can run itself. Set routines up at night.</p>
          {(Object.keys(ROUTINES) as AutomationId[]).map((id) => {
            const r = ROUTINES[id]
            const owned = s.routines.owned.includes(id)
            const on = s.routines.active.includes(id)
            const open = E.routineUnlocked(s, id)
            return (
              <article key={id} className={`card routine${on ? ' on' : ''}${!owned && !open ? ' locked' : ''}`}>
                <div><h3>{r.name}</h3><p>{owned || open ? r.text : `To unlock: ${r.unlock.toLowerCase()}`}</p></div>
                {owned ? <button className="secondary" aria-pressed={on} onClick={() => dispatch({ type: 'toggleRoutine', id })}>{on ? 'Turn off' : 'Turn on'}</button>
                  : open && <button className="secondary" aria-disabled={!night || s.slots <= 0} disabled={!night} onClick={() => dispatch({ type: 'installRoutine', id })}>{night ? 'Set up' : 'Tonight'}<small>1 slot{r.cost ? `, ${money(r.cost)}` : ''}</small></button>}
              </article>
            )
          })}
        </section>
      )}
      {c && (
        <section>
          <h2>Home</h2>
          <article className="card routine"><div><h3>{E.HOMES[c.home - 1].name}</h3><p>Rent {money(c.rent)} a week. Pay {money(c.pay)} a week.</p></div></article>
          {nextHome && <article className="card routine"><div><h3>Move to: {nextHome.name}</h3><p>Recover {nextHome.calm - E.HOMES[c.home - 1].calm} more stress a week. Rent goes up {money(nextHome.rent)}.</p></div><button className="secondary" disabled={s.cash < nextHome.cost} onClick={() => dispatch({ type: 'upgradeHome' })}>Move<small>{money(nextHome.cost)}</small></button></article>}
        </section>
      )}
      <SkillList run={s} />
      <section>
        <h2>About this run</h2>
        <ul className="perks">
          {s.ai && <li><b>New Game+: {E.AI_ERA.name}</b><span>{E.AI_ERA.rules.map(([name]) => name).join(', ')}.</span></li>}
          {(s.twist || s.daily || s.difficulty !== 'standard') && <li><b>{[s.daily && 'Daily couch', s.difficulty !== 'standard' && E.DIFFICULTY[s.difficulty].name, s.twist && E.TWIST[s.twist].name].filter(Boolean).join(', ')}</b><span>{s.twist ? E.TWIST[s.twist].text : s.daily ? 'The same start for everyone today.' : E.DIFFICULTY[s.difficulty].text}</span></li>}
          {s.act === 1 && <li><b>Staying with {FRIEND[s.friend].name}</b><span>{FRIEND[s.friend].perk}. {FRIEND[s.friend].quirk}.</span></li>}
          {s.breaks.map((b) => <li key={b}><b>{BREAK[b].name}</b><span>{BREAK[b].text}</span></li>)}
        </ul>
      </section>
      {s.log.length > 0 && (
        <section>
          <h2>Recent messages</h2>
          <ul className="log">{[...s.log].reverse().slice(0, 12).map((l, i) => <li key={s.log.length - i}><b>{c ? 'Week' : 'Day'} {l.at}</b><span>{l.text}</span></li>)}</ul>
        </section>
      )}
    </>
  )
}
