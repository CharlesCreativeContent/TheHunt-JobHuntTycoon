import { useState } from 'react'
import { FRIEND, PATHS } from '../../content'
import * as E from '../../engine'
import { Page } from '../bits'
import { Avatar, FRIEND_LOOK } from '../scenes/Person'
import { startDaily, useGame } from '../store'

export const dayName = (date: string, style: 'long' | 'short' = 'long') => new Date(`${date}T12:00`).toLocaleDateString('en-US', { weekday: style, month: style, day: 'numeric' })

export function ShareResult({ date }: { date: string }) {
  const { meta } = useGame()
  const [done, setDone] = useState<'' | 'copied' | 'shown'>('')
  const result = meta.daily[date]
  if (!result) return null
  const text = E.shareText(date, result)
  const share = async () => {
    try {
      // Phones get their own share sheet. Everything else copies.
      if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ text })
      await navigator.clipboard.writeText(text)
      setDone('copied')
    } catch (e) { if ((e as Error).name !== 'AbortError') setDone('shown') }
  }
  return (
    <div className="share">
      <button className="secondary wide" onClick={() => void share()}>Share this result</button>
      {done === 'copied' && <p role="status">Copied.</p>}
      {done === 'shown' && <textarea readOnly rows={5} value={text} aria-label="Your result" onFocus={(e) => e.target.select()} />}
    </div>
  )
}
export function Daily({ onBack, onStart }: { onBack: () => void; onStart: () => void }) {
  const { meta, run, parked } = useGame()
  const [now] = useState(() => new Date())
  const days = Array.from({ length: 14 }, (_, i) => E.dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)))
  const [date, setDate] = useState(days[0])
  const d = E.dailySetup(date)
  const result = meta.daily[date]
  const going = [run, parked].find((r) => r?.daily && !r.end)
  return (
    <Page title="Daily couch" onBack={onBack}>
      <p className="lead">Everyone who plays a day gets the same friend, the same job market, and no Life Lessons. Past days stay open, so there is nothing to miss.</p>
      <section className="card daily">
        <Avatar look={FRIEND_LOOK[d.friend]} face="happy" size={92} />
        <div><h2>{date === days[0] ? 'Today' : dayName(date)}</h2><p>{PATHS[d.path].name}, on {FRIEND[d.friend].name}'s couch.</p>{d.twist && <p><b>{E.TWIST[d.twist].name}.</b> {E.TWIST[d.twist].text}</p>}{result && <p className="reached">Your best: {result.score}</p>}</div>
        <button className="primary wide" onClick={() => { startDaily(date); onStart() }}>{result ? 'Play it again' : 'Play this day'}</button>
        {going && <p className="note">This replaces the daily run you have open, from {dayName(going.daily!)}.</p>}
        {result && <ShareResult date={date} key={date} />}
      </section>
      <section><h2>The last two weeks</h2>
        <div className="calendar">{days.map((k) => <button key={k} aria-pressed={k === date} className={k === date ? 'on' : ''} onClick={() => setDate(k)}><span>{k === days[0] ? 'Today' : dayName(k, 'short')}</span><b>{meta.daily[k]?.score ?? 'Open'}</b></button>)}</div>
      </section>
    </Page>
  )
}
