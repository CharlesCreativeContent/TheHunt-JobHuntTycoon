import { useState } from 'react'
import { BREAK, pathSkills, ROUTINES, SKILL_PERKS, SKILLS } from '../../content'
import * as E from '../../engine'
import type { RunState } from '../../engine'
import { ITEM } from '../../economy/catalog'
import { money } from '../bits'
import { Icon } from '../Icon'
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
          const opens = E.unlocksOf(id)
          const next = opens.find((u) => u.level > level)
          return (
            <li key={id}>
              <div><b>{SKILLS[id].name}</b><span>{SKILLS[id].blurb}</span>
                <span className="level" role="img" aria-label={`Level ${level} of 10`}>{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < level ? 'on' : ''}>{i === level && <u style={{ width: `${((s.study[id] ?? 0) / need) * 100}%` }} />}</i>)}</span>
                <span className="per">Every level: {SKILL_PERKS[id].per}</span>
                {study && next && <span className="per"><b>Level {next.level}, {next.kind}:</b> {next.name}</span>}
                {!study && <details><summary>What it unlocks ({opens.filter((u) => u.level <= level).length} of {opens.length})</summary><ul>{opens.map((u) => <li key={u.name} className={u.level <= level ? 'got' : ''}><Icon name={u.level <= level ? 'check' : 'lock'} size={16} /><span><b>Level {u.level}, {u.kind}: {u.name}</b> {u.text}</span></li>)}</ul></details>}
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
  const unit = c ? 'week' : 'day'
  // Running ones first, then what is ready, then what is still locked.
  const rank = (id: string) => (s.routines.active.includes(id) ? 0 : s.routines.owned.includes(id) ? 1 : E.routineUnlocked(s, id) ? 2 : 3)
  const routines = E.routinesFor(s).sort((a, b) => rank(a) - rank(b))
  const upgrades = [...new Set(s.breaks)].map((id) => ({ ...BREAK[id], times: s.breaks.filter((b) => b === id).length }))
  const room = s.room ? ITEM[s.room] : undefined
  return (
    <>
      <section>
        <h2>Routines <small>{s.routines.active.length} of {E.routineSlots(s)} running</small></h2>
        <p className="fine">A chore you have done enough by hand can run itself. {night ? `Change what runs as often as you like tonight.` : 'Routines can only change at night.'} After {E.MASTERY} {unit}s of running, one becomes second nature and does half as much again.</p>
        {routines.map((id) => {
          const r = ROUTINES[id]
          const owned = s.routines.owned.includes(id)
          const on = s.routines.active.includes(id)
          const open = E.routineUnlocked(s, id)
          const days = s.routineDays[id] ?? 0
          return (
            <article key={id} className={`card routine${on ? ' on' : ''}${!owned && !open ? ' locked' : ''}`}>
              <div><h3>{r.name}</h3><p>{r.text}</p>{owned ? <p className="fine">{E.mastered(s, id) ? 'Second nature: half as strong again' : days || on ? `Second nature in ${E.MASTERY - days} more ${unit}${E.MASTERY - days > 1 ? 's' : ''}` : 'Ready to run'}</p> : !open && <p className="fine">To unlock: {r.unlock.toLowerCase()} ({Math.min(r.need, Math.floor(r.have(s))).toLocaleString('en-US')} of {r.need.toLocaleString('en-US')})</p>}</div>
              {owned ? <button className="secondary" disabled={!night} aria-pressed={on} onClick={() => dispatch({ type: 'toggleRoutine', id })}>{on ? 'Turn off' : 'Turn on'}{!night && <small>Tonight</small>}</button>
                : open && <button className="secondary" aria-disabled={s.slots <= 0} disabled={!night} onClick={() => dispatch({ type: 'installRoutine', id })}>{night ? 'Set up' : 'Tonight'}<small>1 slot{r.cost ? `, ${money(r.cost)}` : ''}</small></button>}
            </article>
          )
        })}
      </section>
      {c && (
        <section>
          <h2>Home</h2>
          <article className="card routine"><div><h3>{E.HOMES[c.home - 1].name}</h3><p>Rent {money(c.rent)} a week. Pay {money(E.payNow(s))} a week.</p></div></article>
          {nextHome && <article className="card routine"><div><h3>Move to: {nextHome.name}</h3><p>Recover {nextHome.calm - E.HOMES[c.home - 1].calm} more stress a week. Rent goes up {money(nextHome.rent)}.</p></div><button className="secondary" disabled={s.cash < nextHome.cost} onClick={() => dispatch({ type: 'upgradeHome' })}>Move<small>{money(nextHome.cost)}</small></button></article>}
        </section>
      )}
      <SkillList run={s} />
      <section>
        <h2>About this run</h2>
        <ul className="perks">
          {s.ai && <li><b>New Game+: {E.AI_ERA.name}</b><span>{E.AI_ERA.rules.map(([name]) => name).join(', ')}.</span></li>}
          {(s.twist || s.daily || s.difficulty !== 'standard') && <li><b>{[s.daily && 'Daily couch', s.difficulty !== 'standard' && E.DIFFICULTY[s.difficulty].name, s.twist && E.TWIST[s.twist].name].filter(Boolean).join(', ')}</b><span>{s.twist ? E.TWIST[s.twist].text : s.daily ? 'The same start for everyone today.' : E.DIFFICULTY[s.difficulty].text}</span></li>}
          {s.act === 1 && <li><b>Staying with {E.hostPerk(s).name}</b><span>{E.hostPerk(s).text}.</span></li>}
          {room?.perk && <li><b>Your room: {room.name}</b><span>{room.perk}</span></li>}
          {upgrades.map((b) => <li key={b.id}><b>{b.name}{b.times > 1 && ` ×${b.times}`}</b><span>{b.text}</span></li>)}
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
