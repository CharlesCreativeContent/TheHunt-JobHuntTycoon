import { useState } from 'react'
import { clearRun, useGame } from './store'
import { GameScreen, Toast } from './screens/GameScreen'
import { Title } from './screens/Title'
import { NewRun } from './screens/NewRun'
import { Ending } from './screens/Ending'
import { Lessons } from './screens/Lessons'
import { Decor } from './screens/Decor'
import { SettingsPage } from './screens/SettingsPage'

export type View = 'title' | 'new' | 'game' | 'lessons' | 'decor' | 'settings'

export function App() {
  const game = useGame()
  const [view, go] = useState<View>('title')
  const [from, setFrom] = useState<View>('title')
  const open = (v: View) => { setFrom(view); go(v) }
  if (!game.ready) return <div className="loading" />
  const back = () => go(from === 'game' && game.run ? 'game' : 'title')

  return (
    <>
      {game.saveFailed && <p className="save-warning" role="alert">This device is not letting the game save. Progress will be lost when you close it.</p>}
      {view === 'title' && <Title open={open} />}
      {view === 'new' && <NewRun onBack={() => go('title')} onStart={() => go('game')} />}
      {view === 'lessons' && <Lessons onBack={back} onNext={() => go('new')} />}
      {view === 'decor' && <Decor onBack={back} />}
      {view === 'settings' && <SettingsPage onBack={back} onReset={() => go('title')} />}
      {view === 'game' && game.run && (game.run.phase === 'ended'
        ? <Ending run={game.run} onNext={() => { clearRun(); setFrom('title'); go('lessons') }} />
        : <GameScreen run={game.run} open={open} />)}
      {view === 'game' && game.run && <Toast run={game.run} key={game.run.id} />}
    </>
  )
}
