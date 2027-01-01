import { useEffect, useState, type ReactNode } from 'react'
import { BREAK, EVENT, FRIEND } from '../../content'
import * as E from '../../engine'
import type { RunState } from '../../engine'
import { balance } from '../../economy/wallet'
import type { View } from '../App'
import { Meter, money, Pips, Sheet } from '../bits'
import { Icon } from '../Icon'
import { Scene, type Place, type Time } from '../scenes/Scene'
import type { Face } from '../scenes/Person'
import { dispatch, themeColors, useGame } from '../store'
import { Interview } from '../games/Interview'
import { Networking } from '../games/Networking'
import { Jobs } from './Jobs'
import { People } from './People'
import { Resume } from './Resume'
import { Today } from './Today'
import { You } from './You'
import { Work } from './Work'

type Tab = 'today' | 'jobs' | 'resume' | 'people' | 'you'
const TABS: { id: Tab; name: string; icon: string; act1?: boolean }[] = [
  { id: 'today', name: 'Today', icon: 'home' }, { id: 'jobs', name: 'Jobs', icon: 'case', act1: true }, { id: 'resume', name: 'Resume', icon: 'doc', act1: true },
  { id: 'people', name: 'People', icon: 'people', act1: true }, { id: 'you', name: 'You', icon: 'star' },
]
function placeOf(s: RunState): Place {
  const c = s.career
  if (!c) return s.phase === 'movein' ? 'studio' : 'couch'
  if (s.phase === 'day' || s.phase === 'event') return c.level >= 4 ? 'corner' : c.level >= 2 ? 'office' : 'cubicle'
  return (['studio', 'flat', 'loft'] as const)[c.home - 1]
}

export function GameScreen({ run: s, open }: { run: RunState; open: (v: View) => void }) {
  const g = useGame()
  const [tab, setTab] = useState<Tab>('today')
  const c = s.career
  const night = s.phase === 'night'
  const time: Time = night ? 'night' : s.phase === 'morning' || s.phase === 'break' ? 'morning' : 'day'
  const active = s.act === 2 && TABS.find((t) => t.id === tab)?.act1 ? 'today' : tab
  useEffect(() => { document.querySelector('.panel')?.scrollTo(0, 0); window.scrollTo(0, 0) }, [active, s.phase])

  if (s.phase === 'interview' && s.interview) return <Interview run={s} key={s.interview.title + s.rng} />
  if (s.phase === 'networking' && s.networking) return <Networking run={s} />

  const low = c ? c.stress > 70 : s.energy < 25 || s.morale < 25
  const mood: Face = low ? 'tired' : (c ? c.stress < 30 : s.morale > 75) ? 'happy' : 'calm'
  const alerts = s.apps.filter((a) => a.status === 'offer' || E.interviewOpen(s, a)).length
  let body: ReactNode
  if (active === 'jobs') body = <Jobs run={s} />
  else if (active === 'resume') body = <Resume run={s} key={`${s.tone}${s.bullets.map((b) => b.id + b.stretch)}`} />
  else if (active === 'people') body = <People run={s} />
  else if (active === 'you') body = <You run={s} />
  else body = c ? <Work run={s} /> : <Today run={s} go={setTab} />

  return (
    <div className={`game ${night ? 'night' : 'daytime'}`}>
      <div className="stage">
        <Scene place={placeOf(s)} time={time} theme={themeColors(g)} friend={s.friend} mood={mood} asleep={night && s.slots <= 0} laptop={!!s.routines.active.length || active !== 'today'} notes={c ? c.level + 1 : s.skills.code + s.skills.sales + s.skills.design} boxes={s.act === 1 ? 2 : 0} />
        <div className="hud">
          <span className="when"><b>{c ? `Week ${c.week}` : `Day ${s.day}`}</b><span>{c ? E.jobTitle(s) : `of ${E.ACT1_DAYS}`}</span></span>
          <span className="cash">{money(s.cash)}</span>
          <button className="icon-btn tickets" aria-label={`Decor, ${balance(g.wallet).total} Golden Tickets`} onClick={() => open('decor')}><Icon name="ticket" /><b>{balance(g.wallet).total}</b></button>
          <button className="icon-btn" aria-label="Settings" onClick={() => open('settings')}><Icon name="gear" /></button>
        </div>
      </div>
      <div className="stats">
        {c ? (
          <><Meter label="Performance" value={c.perf} tone="gold" /><Meter label="Standing" value={c.standing} mark={E.PROMOTION[c.level]?.standing} /><Meter label="Stress" value={c.stress} tone="rose" /></>
        ) : (
          <><Meter label="Energy" value={s.energy} max={E.maxEnergy(s)} tone="gold" /><Meter label="Morale" value={s.morale} /><Meter label={`${FRIEND[s.friend].name}'s patience`} value={s.patience} tone="violet" /></>
        )}
      </div>
      <div className="panel">
        {active === 'today' && <p className="advice">{E.advice(s)}</p>}
        {body}
      </div>
      <div className="dock">
        {s.phase === 'day' && <button className="next" onClick={() => { dispatch({ type: 'goHome' }); setTab('today') }}><Pips left={s.slots} total={c ? E.WEEK_SLOTS : E.daySlots(s)} /><span>{s.slots ? 'Head home early' : 'Head home'}</span><Icon name="moon" /></button>}
        {night && <button className="next" onClick={() => { dispatch({ type: 'sleep' }); setTab('today') }}><Pips left={s.slots} total={2} /><span>{c ? 'End the week' : 'Go to sleep'}</span><Icon name="sun" /></button>}
        <nav aria-label="Game sections">
          {TABS.filter((t) => s.act === 1 || !t.act1).map((t) => (
            <button key={t.id} aria-current={active === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
              <Icon name={t.icon} /><span>{t.id === 'today' && c ? (night ? 'Evening' : 'Work') : t.id === 'today' && night ? 'Tonight' : t.name}</span>{t.id === 'jobs' && alerts > 0 && <em aria-label={`${alerts} waiting`}>{alerts}</em>}
            </button>
          ))}
        </nav>
      </div>
      {s.phase === 'break' && (
        <Sheet title="Something goes your way" key="break" tone="lucky">
          <p>Pick one. It lasts for the rest of this run.</p>
          <div className="choices">{s.breakChoices.map((id) => <button key={id} onClick={() => dispatch({ type: 'pickBreak', id })}><b>{BREAK[id].name}</b><span>{BREAK[id].text}</span></button>)}</div>
        </Sheet>
      )}
      {s.phase === 'morning' && (
        <Sheet title={c ? `Monday, week ${c.week}` : `Day ${s.day}`} key={`m${s.day}-${c?.week}`}>
          <ul className="report">{s.report.map((r, i) => <li key={i}>{r}</li>)}</ul>
          {s.day === 1 && !c && <blockquote>{FRIEND[s.friend].hello}<cite>{FRIEND[s.friend].name}</cite></blockquote>}
          {!c && s.day >= 24 && <p className="note">{E.ACT1_DAYS - s.day === 0 ? 'This is the last day.' : `${E.ACT1_DAYS - s.day} day${E.ACT1_DAYS - s.day > 1 ? 's' : ''} left after today.`}</p>}
          <button className="primary wide" onClick={() => dispatch({ type: 'startDay' })}>{c ? 'Go to work' : 'Get up'}</button>
        </Sheet>
      )}
      {s.phase === 'event' && s.event && (
        <Sheet title={EVENT[s.event].title} key={s.event}>
          <p>{EVENT[s.event].text}</p>
          <div className="choices">{EVENT[s.event].choices.map((ch, i) => <button key={i} onClick={() => dispatch({ type: 'choose', index: i })}><b>{ch.label}</b>{ch.chance !== undefined && <span>Could go either way</span>}</button>)}</div>
        </Sheet>
      )}
      {s.phase === 'movein' && (
        <Sheet title="Your own front door" key="movein">
          <p>{s.apartments[0].name}. {s.apartments[0].quirk}</p>
          <p>You turn the key yourself. Then you do it again, just to hear it.</p>
          <blockquote>{FRIEND[s.friend].bye}<cite>{FRIEND[s.friend].name}</cite></blockquote>
          <p>The couch is behind you. Next: the climb. Turns are weeks now, and stress replaces energy.</p>
          <button className="primary wide" onClick={() => { dispatch({ type: 'enterAct2' }); setTab('today') }}>Start the job</button>
        </Sheet>
      )}
    </div>
  )
}

export function Toast({ run }: { run: RunState }) {
  const [seen, setSeen] = useState(run.toast?.n ?? 0)
  const n = run.toast?.n ?? 0
  useEffect(() => {
    if (n === seen) return
    const t = setTimeout(() => setSeen(n), Math.max(3800, (run.toast?.text.length ?? 0) * 65))
    return () => clearTimeout(t)
  }, [n, seen, run.toast])
  return <div className="toast-area" role="status" aria-live="polite">{run.toast && n !== seen && <p key={n} className={`toast ${run.toast.tone}`}>{run.toast.text}</p>}</div>
}
