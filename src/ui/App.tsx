import { useEffect, useState } from 'react'
import { setFeel, setTrack, type Track } from '../platform/audio'
import { Crash } from './Crash'
import { Effects } from './Effects'
import { clearRun, readRecovery, useGame, type Game } from './store'
import { GameScreen } from './screens/GameScreen'
import { Title } from './screens/Title'
import { NewRun } from './screens/NewRun'
import { Ending } from './screens/Ending'
import { Lessons } from './screens/Lessons'
import { Decor } from './screens/Decor'
import { Daily } from './screens/Daily'
import { Creator } from './screens/Creator'
import { Scrapbook } from './screens/Scrapbook'
import { SettingsPage } from './screens/SettingsPage'

export type View = 'title' | 'new' | 'game' | 'lessons' | 'decor' | 'settings' | 'scrapbook' | 'look' | 'daily'

function songFor(view: View, { run }: Game): Track {
  if (view !== 'game' || !run) return 'night'
  if (run.phase === 'interview' || run.phase === 'negotiate') return 'interview'
  if (run.phase === 'networking') return 'party'
  if (['night', 'story', 'ended', 'break'].includes(run.phase)) return 'night'
  return run.act === 2 ? 'office' : 'day'
}
export function App() {
  return <Crash><Main /></Crash>
}
function Main() {
  const game = useGame()
  const [view, go] = useState<View>('title')
  const [from, setFrom] = useState<View>('title')
  const open = (v: View) => { setFrom(view); go(v); window.scrollTo(0, 0) }
  const [suggest, setSuggest] = useState<string | null>(null)
  const song = songFor(view, game)
  useEffect(() => { setTrack(game.elsewhere ? null : song) }, [song, game.elsewhere])
  const { run } = game
  const soft = view === 'game' && (run?.phase === 'story' || run?.phase === 'event' || run?.phase === 'drill' || run?.phase === 'movein')
  // The last week on the couch, or the last weeks before the company loses patience.
  const rush = view !== 'game' || !run || run.phase === 'ended' ? 0 : run.act === 1 ? Math.max(0, Math.min(1, (run.day - 22) / 7)) : run.career!.stress > 75 ? 0.6 : 0
  useEffect(() => setFeel(soft, rush), [soft, rush])
  if (!game.ready) return <div className="loading" />
  if (game.elsewhere) return (
    <main className="crash"><h1>Playing somewhere else</h1><p>The game is open in a newer tab. Your progress is saved there.</p><button className="primary wide" onClick={() => location.reload()}>Play here instead</button></main>
  )
  const back = () => go(from === 'game' && game.run ? 'game' : 'title')

  return (
    <>
      {game.saveFailed && <p className="save-warning" role="alert">This device is not letting the game save. Progress will be lost when you close it.</p>}
      {game.recovered && <p className="notice" role="alert">{game.recovered === 'restored' ? 'Your last save was damaged, so the game went back to the one before it.' : 'Part of your save was damaged and could not be read. A copied save can bring it back, in Settings.'} <button onClick={readRecovery}>Got it</button></p>}
      {view === 'title' && <Title open={open} />}
      {view === 'new' && <NewRun onBack={() => go('title')} onStart={() => go('game')} />}
      {view === 'daily' && <Daily onBack={back} onStart={() => go('game')} />}
      {view === 'lessons' && <Lessons suggest={suggest} onBack={back} onNext={() => go('new')} />}
      {view === 'decor' && <Decor onBack={back} onLook={() => go('look')} />}
      {view === 'look' && <Creator onBack={() => go('decor')} />}
      {view === 'scrapbook' && <Scrapbook onBack={back} />}
      {view === 'settings' && <SettingsPage onBack={back} onReset={() => go('title')} />}
      {view === 'game' && game.run && (game.run.phase === 'ended'
        ? <Ending run={game.run} onNext={(lesson) => { setSuggest(lesson); clearRun(); setFrom('title'); go('lessons') }} />
        : <GameScreen run={game.run} open={open} />)}
      <Effects />
    </>
  )
}
