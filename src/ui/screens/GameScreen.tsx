import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { BREAK, EVENT, FRIEND, GOALS, SKILLS } from '../../content'
import * as E from '../../engine'
import type { RunState } from '../../engine'
import { play } from '../../platform/audio'
import { balance } from '../../economy/wallet'
import type { View } from '../App'
import { Count, Meter, money, Pips, Sheet } from '../bits'
import { Icon } from '../Icon'
import { coach } from '../coach'
import { Messages } from '../Effects'
import { endTurn, useFx } from '../fx'
import { Scene, type Place, type Time } from '../scenes/Scene'
import { Avatar, FRIEND_LOOK, type Face } from '../scenes/Person'
import { changeSettings, dispatch, themeColors, useGame } from '../store'
import { Negotiation } from '../games/Negotiation'
import { Story } from './Story'
import { Interview } from '../games/Interview'
import { Networking } from '../games/Networking'
import { Glance } from './Glance'
import { Jobs } from './Jobs'
import { People } from './People'
import { Resume } from './Resume'
import { Today } from './Today'
import { You } from './You'
import { Life } from './Life'
import { Work } from './Work'

/** How a result shows on people's faces for a moment. */
const FELT: Record<'cheer' | 'slump', { you: Face; friend: Face }> = { cheer: { you: 'happy', friend: 'happy' }, slump: { you: 'sad', friend: 'surprised' } }
export type Tab = 'today' | 'jobs' | 'resume' | 'people' | 'life' | 'you'
const TABS: { id: Tab; name: string; icon: string; act1?: boolean }[] = [
  { id: 'today', name: 'Today', icon: 'home' }, { id: 'jobs', name: 'Jobs', icon: 'case', act1: true }, { id: 'resume', name: 'Resume', icon: 'doc', act1: true },
  { id: 'people', name: 'People', icon: 'people', act1: true }, { id: 'life', name: 'Life', icon: 'heart' }, { id: 'you', name: 'You', icon: 'star' },
]
function placeOf(s: RunState): Place {
  const c = s.career
  if (!c) return s.phase === 'movein' ? 'studio' : 'couch'
  if (s.phase === 'day' || s.phase === 'review') return c.level >= 4 ? 'corner' : c.level >= 2 ? 'office' : 'cubicle'
  return (['studio', 'flat', 'loft'] as const)[c.home - 1]
}

export function GameScreen({ run: s, open }: { run: RunState; open: (v: View) => void }) {
  const g = useGame()
  const [tab, setTab] = useState<Tab>('today')
  const fx = useFx()
  const hud = useRef<HTMLDivElement>(null)
  const [cover, setCover] = useState(60)
  useLayoutEffect(() => { const h = hud.current?.offsetHeight; if (h && h !== cover) setCover(h) })
  const c = s.career
  const night = s.phase === 'night' || s.phase === 'drill' || s.phase === 'event'
  const time: Time = night ? 'night' : s.phase === 'morning' || s.phase === 'break' ? 'morning' : 'day'
  const active = s.act === 2 && TABS.find((t) => t.id === tab)?.act1 ? 'today' : tab
  useEffect(() => { document.querySelector('.panel')?.scrollTo(0, 0); window.scrollTo(0, 0) }, [active, s.phase])

  if (s.phase === 'interview' && s.interview) return <Interview run={s} key={s.interview.title + s.rng} />
  if (s.phase === 'networking' && s.networking) return <Networking run={s} />
  if (s.phase === 'negotiate' && s.negotiation) return <Negotiation run={s} />
  if (s.phase === 'story') return <Story run={s} key={s.story.seen} />

  const host = s.host && { name: s.host.name, look: s.host.look, ...E.hostKind(s.host) }
  const them = (face: Face, size: number) => <Avatar look={s.host ? s.host.look : FRIEND_LOOK[s.friend]} face={face} size={size} />
  const low = c ? c.stress > 70 : s.energy < 25 || s.morale < 25
  const pose = fx.pose
  const friendFace: Face = s.patience > 65 ? 'happy' : s.patience > 40 ? 'calm' : s.patience > 18 ? 'skeptical' : 'angry'
  const tip = g.settings.guide ? coach(s) : null
  const lead = c?.rival && !c.rival.ally ? { look: c.rival.look, bot: c.rival.bot, face: (c.rival.perf >= 75 ? 'happy' : 'skeptical') as Face } : null
  const mood: Face = low ? 'tired' : (c ? c.stress < 30 : s.morale > 75) ? 'happy' : 'calm'
  const felt = fx.feeling && FELT[fx.feeling.kind]
  const alerts = s.apps.filter((a) => a.status === 'offer' || E.interviewOpen(s, a)).length
  const big = s.breakChoices.some((id) => !BREAK[id].small)
  let body: ReactNode
  if (active === 'jobs') body = <Jobs run={s} />
  else if (active === 'resume') body = <Resume run={s} key={`${s.tone}${s.bullets.map((b) => b.id + b.stretch)}`} />
  else if (active === 'people') body = <People run={s} />
  else if (active === 'life') body = <Life run={s} key={s.phase} />
  else if (active === 'you') body = <You run={s} />
  else body = c ? <Work run={s} go={setTab} /> : <Today run={s} go={setTab} />

  return (
    <div className={`game ${night ? 'night' : 'daytime'}`}>
      <div className={`stage${fx.feeling ? ` ${fx.feeling.kind}` : ''}`}>
        <Scene place={pose?.place ?? placeOf(s)} time={time} theme={themeColors(g)} look={g.settings.look} friend={s.friend} friendFace={felt?.friend ?? friendFace} host={host} mood={felt?.you ?? mood} weather={E.weatherOn(s)} cover={cover}
          asleep={night && s.slots <= 0 && !pose} item={pose ? pose.item : active === 'jobs' || active === 'resume' ? 'laptop' : night ? 'mug' : null} standing={pose?.standing} alone={s.phase === 'day' && s.slots < 2}
          notes={c ? c.level * 2 + 2 : Math.min(8, s.counts.study)} trophies={c?.level} savings={s.cash / E.depositFor(s)} rival={lead} team={c?.members.map((m) => m.look)} />
        {fx.turn && <div className={`turn ${fx.turn.to}`} key={fx.turn.id} aria-hidden="true" onPointerDown={endTurn}><b>{fx.turn.label}</b></div>}
        <Messages calm={night && s.slots <= 0} />
        <div className="hud" ref={hud}>
          <span className="when"><b>{c ? `Week ${c.week}` : `Day ${s.day}`}</b><span>{c ? E.jobTitle(s) : `of ${E.ACT1_DAYS}`}</span></span>
          {s.streak > 0 && <span className="streak" title="Full days in a row"><Icon name="bolt" size={17} /><b>{s.streak}</b><span className="sr">full days in a row</span></span>}
          <span className="cash"><Count value={s.cash} format={money} gain={(d) => `${d > 0 ? '+' : '-'}${money(Math.abs(d))}`} /></span>
          <button className="icon-btn tickets" aria-label={`Style, ${balance(g.wallet).total} Golden Tickets`} onClick={() => open('decor')}><Icon name="ticket" /><b>{balance(g.wallet).total}</b></button>
          <button className="icon-btn" aria-label="Settings" onClick={() => open('settings')}><Icon name="gear" /></button>
        </div>
      </div>
      <div className={`stats${c?.members.length ? ' four' : ''}`}>
        {c ? (
          <><Meter label="Performance" value={c.perf} tone="gold" /><Meter label="Standing" value={c.standing} mark={E.PROMOTION[c.level]?.standing} /><Meter label="Stress" value={c.stress} tone="rose" lowIsGood />{c.members.length > 0 && <Meter label="Team" unit="%" value={c.teamMorale} tone="violet" mark={E.TEAM.high} />}</>
        ) : (
          <><Meter label="Energy" value={s.energy} max={E.maxEnergy(s)} tone="gold" /><Meter label="Morale" value={s.morale} /><Meter label={g.settings.text === 3 ? 'Patience' : `${E.hostName(s)}'s patience`} value={s.patience} tone="violet" /></>
        )}
      </div>
      <Glance run={s} />
      <div className="panel">
        {tip ? (
          <div className="tip" role="status">{them('happy', 52)}<div><p>{tip.text}</p><button onClick={() => changeSettings({ guide: false })}>Skip the tips</button></div></div>
        ) : active === 'today' && <p className="advice">{E.advice(s)}</p>}
        {tip?.target && <style>{`[data-coach="${tip.target}"]{animation:coach 1.5s ease-in-out infinite;z-index:1}`}</style>}
        {body}
      </div>
      <div className="dock">
        {s.phase === 'day' && <button className="next" data-coach="next" onClick={() => { dispatch({ type: 'goHome' }); setTab('today') }}><Pips left={s.slots} total={c ? E.weekSlots(s) : E.daySlots(s)} /><span>{s.slots ? 'Head home early' : 'Head home'}</span><Icon name="moon" /></button>}
        {night && <button className="next" data-coach="next" onClick={() => { dispatch({ type: 'sleep' }); setTab('today') }}><Pips left={s.slots} total={c ? E.eveningSlots(s) : E.nightSlots(s)} /><span>{c ? 'End the week' : 'Go to sleep'}</span><Icon name="sun" /></button>}
        <nav aria-label="Game sections">
          {TABS.filter((t) => s.act === 1 || !t.act1).map((t) => (
            <button key={t.id} data-coach={t.id} aria-current={active === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
              <Icon name={t.icon} /><span>{t.id === 'today' && c ? (night ? 'Evening' : 'Work') : t.id === 'today' && night ? 'Tonight' : t.name}</span>{t.id === 'jobs' && alerts > 0 && <em aria-label={`${alerts} waiting`}>{alerts}</em>}
            </button>
          ))}
        </nav>
      </div>
      {s.phase === 'break' && (
        <Sheet title={big ? 'Something goes your way' : c ? 'This week\'s upgrade' : 'Today\'s upgrade'} key={`break${s.day}-${c?.week}-${s.breaks.length}`} tone="lucky">
          <p>{big ? 'A big one. Pick one, and it lasts for the rest of this run.' : 'Pick one. Some happen right now, and the rest last for the whole run and add up.'}</p>
          <div className="choices">{s.breakChoices.map((id) => <button key={id} onClick={() => dispatch({ type: 'pickBreak', id })}><b>{BREAK[id].name}</b><span>{BREAK[id].text}</span></button>)}</div>
        </Sheet>
      )}
      {s.phase === 'morning' && (
        <Sheet title={c ? `Monday, week ${c.week}` : `Day ${s.day}`} key={`m${s.day}-${c?.week}`}>
          <ul className="report">{s.report.map((r, i) => <li key={i}>{r}</li>)}</ul>
          {s.day === 1 && !c && <blockquote className="says"><Avatar look={FRIEND_LOOK[s.friend]} face="happy" size={64} />{FRIEND[s.friend].hello}<cite>{FRIEND[s.friend].name}</cite></blockquote>}
          {!c && s.day >= E.ACT1_DAYS - 6 && <p className="note">{E.ACT1_DAYS - s.day === 0 ? 'This is the last day.' : `${E.ACT1_DAYS - s.day} day${E.ACT1_DAYS - s.day > 1 ? 's' : ''} left after today.`}</p>}
          <button className="primary wide" onClick={() => dispatch({ type: 'startDay' })}>{c ? 'Go to work' : 'Get up'}</button>
        </Sheet>
      )}
      {s.phase === 'stage' && <SecondMonth run={s} />}
      {s.phase === 'review' && c && (
        <Sheet title="Quarterly review" key={`r${c.week}`}>
          <p>Pick your goal for the next {E.QUARTER} weeks. Meet it for a bonus. Miss it and your standing drops.</p>
          <div className="choices">{c.goalChoices.map((id, i) => <button key={id} onClick={() => dispatch({ type: 'chooseGoal', index: i })}><b>{GOALS[id].name}</b><span>{GOALS[id].text}</span></button>)}</div>
        </Sheet>
      )}
      {s.phase === 'drill' && s.drill && <Drill run={s} key="drill" />}
      {s.phase === 'event' && s.event && (
        <Sheet title={EVENT[s.event].title} key={s.event}>
          <p>{EVENT[s.event].text}</p>
          <div className="choices">{EVENT[s.event].choices.map((ch, i) => <button key={i} onClick={() => dispatch({ type: 'choose', index: i })}><b>{ch.label}</b>{ch.chance !== undefined && <span>{Math.round(ch.chance * 100)}% chance it works out</span>}</button>)}</div>
        </Sheet>
      )}
      {s.phase === 'movein' && (
        <Sheet title="Your own front door" key="movein">
          <p>{s.apartments[0].name}. {s.apartments[0].quirk}</p>
          <p>You turn the key yourself. Then you do it again, just to hear it.</p>
          <blockquote className="says">{them('happy', 64)}{s.host ? 'You came with two boxes and left with friends. Take the good lamp.' : FRIEND[s.friend].bye}<cite>{E.hostName(s)}</cite></blockquote>
          <p>The couch is behind you. Next: the climb. Turns are weeks now, and stress replaces energy.</p>
          {s.sideJobs.length > 0 && <><h3>Which job is your career?</h3><p className="fine">The others carry on as side jobs. Each takes one slot a week, and you can quit any time.</p></>}
          {s.sideJobs.length > 0
            ? <div className="choices">{E.jobsOf(s).map((j) => <button key={j.listing.id} onClick={() => { dispatch({ type: 'enterAct2', job: j.listing.id }); setTab('today') }}><b>{j.listing.title}</b><span>{E.companyName(j.listing.company)}, {money(j.listing.pay)} a day</span></button>)}</div>
            : <button className="primary wide" onClick={() => { dispatch({ type: 'enterAct2' }); setTab('today') }}>Start the job</button>}
        </Sheet>
      )}
    </div>
  )
}

/** Day 31: whose couch is it now? */
function SecondMonth({ run: s }: { run: RunState }) {
  const { stay, friends } = E.couches(s)
  const f = FRIEND[s.friend]
  return (
    <Sheet title="A month on the couch" key="stage">
      <p>Thirty days are up. {stay ? `${f.name} has stopped calling it "for now".` : `${f.name} needs the living room back, and is sorry, and means both.`} You have thirty more days to get a place of your own.</p>
      <div className="couches">
        <button disabled={!stay} onClick={() => dispatch({ type: 'moveCouch', contact: null })}><Avatar look={FRIEND_LOOK[s.friend]} face={stay ? 'happy' : 'sad'} size={56} /><span><b>{stay ? `Stay with ${f.name}` : `${f.name} can't`}</b><span>{stay ? `${f.perk}. Patience ${Math.round(s.patience)}, +10.` : `Patience is ${Math.floor(s.patience)}, and it takes ${E.STAY_PATIENCE}.`}</span></span></button>
        {friends.map((c) => <button key={c.id} onClick={() => dispatch({ type: 'moveCouch', contact: c.id })}><Avatar look={c.look} face="happy" size={56} /><span><b>Move in with {c.name}</b><span>{E.hostKind(c).perk}. Patience starts at 75.</span></span></button>)}
      </div>
      <p className="fine">{friends.length ? `If you move, you leave ${f.name}'s perk${f.quirk ? ' and quirk' : ''} behind.` : 'Nobody else knows you well enough yet. Three evenings of messages make a friend.'} Second months are harder on everyone: patience drops a little faster.</p>
    </Sheet>
  )
}

/** One practice question, in the middle of an evening. No timer: this is where you learn. */
function Drill({ run: s }: { run: RunState }) {
  const { skill, round: r } = s.drill!
  const [pick, setPick] = useState<number | null>(null)
  const over = pick !== null
  const right = pick === r.answer
  return (
    <Sheet title={`Practice: ${SKILLS[skill].name}`}>
      <p className="drill-q">{r.prompt}</p>
      {r.code && <pre>{r.code}</pre>}
      <div className="choices">{r.options.map((o, i) => <button key={o} disabled={over} className={over ? (i === r.answer ? 'right' : i === pick ? 'wrong' : 'rest') : ''} onClick={() => { setPick(i); play(i === r.answer ? 'good' : 'bad') }}>{o}</button>)}</div>
      {over && <div className="after" role="status"><p>{right ? 'Right.' : 'Not quite.'} {r.why}</p><button className="primary" autoFocus onClick={() => dispatch({ type: 'finishDrill', right })}>Done</button></div>}
    </Sheet>
  )
}
