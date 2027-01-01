import { balance } from '../../economy/wallet'
import type { View } from '../App'
import { Messages } from '../Effects'
import { Icon } from '../Icon'
import { Scene } from '../scenes/Scene'
import { themeColors, useGame } from '../store'

export function Title({ open }: { open: (v: View) => void }) {
  const g = useGame()
  const hour = new Date().getHours()
  const time = hour < 6 || hour >= 19 ? 'night' : hour < 10 ? 'morning' : 'day'
  return (
    <main className="title">
      <div className="title-scene"><Scene place="couch" time={time} theme={themeColors(g)} item="laptop" look={g.settings.look} friend={g.run?.friend ?? 'sam'} friendFace="happy" mood="calm" /><Messages /></div>
      <div className="title-panel">
        <h1>The Hunt</h1>
        <p>No job. No apartment. One couch, thirty days.</p>
        {g.run ? (
          <button className="primary" onClick={() => open('game')}>{g.run.phase === 'ended' ? 'See how it ended' : `Continue: ${g.run.act === 1 ? `day ${g.run.day}` : `week ${g.run.career!.week}`}`}</button>
        ) : (
          <button className="primary" onClick={() => open('new')}>{g.meta.runs ? 'Find another couch' : 'Start the hunt'}</button>
        )}
        <div className="title-links">
          <button onClick={() => open('lessons')}><Icon name="star" /> Life Lessons {g.meta.xp > 0 && <b>{g.meta.xp}</b>}</button>
          <button onClick={() => open('scrapbook')}><Icon name="book2" /> Scrapbook</button>
          <button onClick={() => open('decor')}><Icon name="brush" /> Style {balance(g.wallet).total > 0 && <b>{balance(g.wallet).total}</b>}</button>
          <button className="to-settings" onClick={() => open('settings')}><Icon name="gear" /> Settings</button>
        </div>
      </div>
    </main>
  )
}
