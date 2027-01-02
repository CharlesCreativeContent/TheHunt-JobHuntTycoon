import { useState } from 'react'
import { ACHIEVEMENTS, FRIEND_STORIES, FRIENDS, PATHS, STORY_PARTS } from '../../content'
import { TWIST, type EndReason } from '../../engine'
import { Page } from '../bits'
import { Icon } from '../Icon'
import { Avatar, FRIEND_LOOK } from '../scenes/Person'
import { useGame } from '../store'

const ENDINGS: Record<EndReason, [name: string, hint: string]> = {
  time: ['Out of days', 'Run out of time on the couch'], patience: ['Time to go', 'Run out of patience, and not your own'], burnout: ['You burned out', 'Work too much'],
  laidoff: ['Laid off, again', 'Lose a job you fought for'], executive: ['The corner office', 'Climb all the way'], quit: ['You called it early', 'Walk away'],
}
const TABS = ['Achievements', 'Friends', 'Runs', 'Endings'] as const
export function Scrapbook({ onBack }: { onBack: () => void }) {
  const { meta } = useGame()
  const [tab, setTab] = useState<(typeof TABS)[number]>('Achievements')
  const count = (r: EndReason) => meta.history.filter((h) => h.reason === r).length
  return (
    <Page title="Scrapbook" onBack={onBack} aside={<span className="purse">{meta.achievements.length}/{ACHIEVEMENTS.length}</span>}>
      <div className="seg" role="group" aria-label="Scrapbook pages">{TABS.map((t) => <button key={t} aria-pressed={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'Achievements' && <ul className="badges">{ACHIEVEMENTS.map((a) => { const got = meta.achievements.includes(a.id); return <li key={a.id} className={got ? 'got' : ''}><span className="seal"><Icon name={got ? 'star' : 'lock'} /></span><div><b>{a.name}</b><span>{a.text}</span></div><small><Icon name="ticket" size={16} /> {a.tickets}<span className="sr">{got ? ' tickets earned' : ' tickets'}</span></small></li> })}</ul>}
      {tab === 'Friends' && <ul className="album">{FRIENDS.map((f) => { const met = meta.friendsSeen.includes(f.id); const seen = meta.stories[f.id] ?? 0; const perk = FRIEND_STORIES[f.id].perk; return (
        <li key={f.id} className={met ? 'met' : ''}>{met ? <Avatar look={FRIEND_LOOK[f.id]} face="happy" size={92} /> : <span className="unknown"><Icon name="lock" size={30} /></span>}<b>{met ? f.name : 'Not met yet'}</b><span>{met ? f.home[0].toUpperCase() + f.home.slice(1) : 'A couch somewhere'}</span>
          {met && <ol>{FRIEND_STORIES[f.id].parts.map((p, i) => <li key={p.title} className={i < seen ? 'on' : ''}>{i < seen ? p.title : 'A story to come'}</li>)}</ol>}
          {met && <small>{seen >= STORY_PARTS ? `For good: ${perk.text}` : 'Finish all three for a lasting perk'}</small>}</li>) })}</ul>}
      {tab === 'Runs' && (meta.history.length ? <ol className="runs">{[...meta.history].reverse().map((h, i) => <li key={meta.history.length - i}><b>{h.daily ? 'Daily' : `Run ${h.run}`}</b><span>{h.ai ? 'New Game+. ' : ''}{h.level >= 0 ? `${PATHS[h.path].ladder[h.level]}, week ${h.week}` : `${PATHS[h.path].name}, day ${h.day}`}{h.twist && TWIST[h.twist] ? `, ${TWIST[h.twist].name}` : ''}</span><em>{ENDINGS[h.reason][0]}</em></li>)}</ol> : <p className="lead">Your finished runs will be listed here.</p>)}
      {tab === 'Endings' && <ul className="badges">{(Object.keys(ENDINGS) as EndReason[]).map((r) => { const n = count(r); return <li key={r} className={n ? 'got' : ''}><span className="seal"><Icon name={n ? 'check' : 'lock'} /></span><div><b>{n ? ENDINGS[r][0] : 'Not seen yet'}</b><span>{ENDINGS[r][1]}</span></div>{n > 0 && <small>{n === 1 ? 'Once' : `${n} times`}</small>}</li> })}</ul>}
    </Page>
  )
}
