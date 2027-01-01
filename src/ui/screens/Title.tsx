import { balance } from '../../economy/wallet'
import * as E from '../../engine'
import type { View } from '../App'
import { Messages } from '../Effects'
import { Icon } from '../Icon'
import { Scene } from '../scenes/Scene'
import { swapRuns, themeColors, useGame } from '../store'

const at = (r: E.RunState) => (r.act === 1 ? `day ${r.day}` : `week ${r.career!.week}`)
const name = (r: E.RunState) => `${r.daily ? 'A daily couch' : 'Your run'}, ${at(r)},`
export function Title({ open }: { open: (v: View) => void }) {
  const g = useGame()
  const hour = new Date().getHours()
  const time = hour < 6 || hour >= 19 ? 'night' : hour < 10 ? 'morning' : 'day'
  return (
    <main className="title">
      <header><h1>The Hunt</h1><p className="title-sub">Job Hunt Tycoon</p></header>
      <div className="title-scene"><Scene place="couch" time={time} theme={themeColors(g)} item="laptop" look={g.settings.look} friend={g.run?.friend ?? 'sam'} friendFace="happy" mood="calm" /><Messages /></div>
      <div className="title-panel">
        <p>No job. No apartment.<br />One couch, One Job please!</p>
        {g.run ? (
          <button className="primary" onClick={() => open('game')}>{g.run.phase === 'ended' ? 'See how it ended' : `Continue${g.run.daily ? ' the daily couch' : ''}: ${at(g.run)}`}</button>
        ) : (
          <button className="primary" onClick={() => open('new')}>{g.meta.runs ? 'Find another couch' : 'Start the hunt'}</button>
        )}
        {!g.run && g.meta.wins > 0 && !g.meta.history.some((h) => h.ai) && <p className="plus-note">New Game+ is open: the AI job market</p>}
        {g.parked && <button className="waiting" onClick={() => { swapRuns(); open('game') }}>{name(g.parked)} is waiting</button>}
        {g.run?.daily && !g.parked && <button className="waiting" onClick={() => open('new')}>Find another couch</button>}
        {g.meta.runs > 0 && !g.run?.daily && !g.parked && <button className="waiting" onClick={() => open('daily')}>Daily couch<span>{g.meta.daily[E.dateKey(new Date())] ? 'Played today' : 'New today'}</span></button>}
        <div className="title-links">
          <button className="lessons" onClick={() => open('lessons')}><i><Icon name="star" /></i><span>Life Lessons {g.meta.xp > 0 && <b>{g.meta.xp}</b>}</span></button>
          <button className="scraps" onClick={() => open('scrapbook')}><i><Icon name="book2" /></i><span>Scrapbook</span></button>
          <button className="style" onClick={() => open('decor')}><i><Icon name="brush" /></i><span>Style {balance(g.wallet).total > 0 && <b>{balance(g.wallet).total}</b>}</span></button>
          <button className="to-settings" onClick={() => open('settings')}><i><Icon name="gear" /></i><span>Settings</span></button>
        </div>
      </div>
    </main>
  )
}
