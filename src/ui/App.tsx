import { useEffect, useState } from 'react'
import { setTrack, type Track } from '../platform/audio'
import { Crash } from './Crash'
import { Effects } from './Effects'
import { clearRun, useGame, type Game } from './store'
import { GameScreen, Toast } from './screens/GameScreen'
import { Title } from './screens/Title'
import { NewRun } from './screens/NewRun'
import { Ending } from './screens/Ending'
import { Lessons } from './screens/Lessons'
import { Decor } from './screens/Decor'
import { Creator } from './screens/Creator'
import { Scrapbook } from './screens/Scrapbook'
import { SettingsPage } from './screens/SettingsPage'

export type View = 'title' | 'new' | 'game' | 'lessons' | 'decor' | 'settings' | 'scrapbook' | 'look'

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
  const song = songFor(view, game)
  useEffect(() => { setTrack(song) }, [song])
  if (!game.ready) return <div className="loading" />
  const back = () => go(from === 'game' && game.run ? 'game' : 'title')

  return (
    <>
      {game.saveFailed && <p className="save-warning" role="alert">This device is not letting the game save. Progress will be lost when you close it.</p>}
      {view === 'title' && <Title open={open} />}
      {view === 'new' && <NewRun onBack={() => go('title')} onStart={() => go('game')} />}
      {view === 'lessons' && <Lessons onBack={back} onNext={() => go('new')} />}
      {view === 'decor' && <Decor onBack={back} onLook={() => go('look')} />}
      {view === 'look' && <Creator onBack={() => go('decor')} />}
      {view === 'scrapbook' && <Scrapbook onBack={back} />}
      {view === 'settings' && <SettingsPage onBack={back} onReset={() => go('title')} />}
      {view === 'game' && game.run && (game.run.phase === 'ended'
        ? <Ending run={game.run} onNext={() => { clearRun(); setFrom('title'); go('lessons') }} />
        : <GameScreen run={game.run} open={open} />)}
      {view === 'game' && game.run && <Toast run={game.run} key={game.run.id} />}
      <Effects />
    </>
  )
}
