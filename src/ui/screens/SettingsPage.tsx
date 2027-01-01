import { useState } from 'react'
import { Page } from '../bits'
import { changeSettings, dispatch, resetAll, useGame } from '../store'

export function SettingsPage({ onBack, onReset }: { onBack: () => void; onReset: () => void }) {
  const g = useGame()
  const [ask, setAsk] = useState<null | 'run' | 'all'>(null)
  return (
    <Page title="Settings" onBack={onBack}>
      <label className="toggle"><span><b>Untimed interviews</b><span>Take as long as you like. Scores are not affected.</span></span>
        <input type="checkbox" checked={g.settings.untimed} onChange={(e) => changeSettings({ untimed: e.target.checked })} /></label>
      {g.run && g.run.phase !== 'ended' && (ask === 'run'
        ? <div className="confirm"><p>End this run now? You keep the Experience it has earned so far.</p><div className="row"><button className="secondary" onClick={() => setAsk(null)}>Keep playing</button><button className="danger" onClick={() => { dispatch({ type: 'endRun' }); onBack() }}>End this run</button></div></div>
        : <button className="secondary wide" onClick={() => setAsk('run')}>End this run</button>)}
      {ask === 'all'
        ? <div className="confirm"><p>This erases your run, Life Lessons, and Golden Tickets on this device. It cannot be undone.</p><div className="row"><button className="secondary" onClick={() => setAsk(null)}>Keep everything</button><button className="danger" onClick={() => { resetAll(); onReset() }}>Erase everything</button></div></div>
        : <button className="secondary wide" onClick={() => setAsk('all')}>Erase all progress</button>}
      <p className="note">Saves live on this device only.</p>
    </Page>
  )
}
