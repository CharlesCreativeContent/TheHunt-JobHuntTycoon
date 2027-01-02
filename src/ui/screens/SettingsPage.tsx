import { useState } from 'react'
import { play, soundState } from '../../platform/audio'
import { buzz } from '../../platform/haptics'
import { Page } from '../bits'
import { changeSettings, dispatch, exportSave, importSave, resetAll, useGame, type Settings } from '../store'

export function CopySave() {
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    const t = exportSave()
    setText(t)
    try { await navigator.clipboard.writeText(t); setCopied(true) } catch { setCopied(false) }
  }
  return (
    <>
      <button className="secondary wide" onClick={() => void copy()}>Copy my save</button>
      {text && <div className="confirm"><p role="status">{copied ? 'Copied. Keep it somewhere safe, or paste it on another device.' : 'Select this text and copy it.'}</p><textarea readOnly value={text} rows={3} aria-label="Your save" onFocus={(e) => e.target.select()} /></div>}
    </>
  )
}
/** Plays something, and says what to check when it can't be heard. */
function SoundTest({ off }: { off: boolean }) {
  const [said, setSaid] = useState('')
  const test = () => {
    if (off) return setSaid('Effects are turned off. Raise the slider above first.')
    play('offer')
    setTimeout(() => setSaid(soundState() === 'on' ? 'Playing now. Hear nothing? Turn up the volume on your phone while this plays, turn off silent mode, and check for a muted tab or Bluetooth headphones.' : 'Your browser is holding the sound back. Tap once more, or close this tab and open the game again.'), 400)
  }
  return <div className="sound-test"><button className="secondary wide" onClick={test}>Test the sound</button>{said && <p className="note" role="status">{said}</p>}</div>
}
export function SettingsPage({ onBack, onReset }: { onBack: () => void; onReset: () => void }) {
  const g = useGame()
  const s = g.settings
  const [ask, setAsk] = useState<null | 'run' | 'all' | 'import'>(null)
  const [paste, setPaste] = useState('')
  const [bad, setBad] = useState(false)
  const toggle = (name: string, text: string, key: 'untimed' | 'vibration' | 'guide' | 'contrast' | 'calm') => (
    <label className="toggle"><span><b>{name}</b><span>{text}</span></span><input type="checkbox" checked={s[key]} onChange={(e) => { changeSettings({ [key]: e.target.checked }); play('tap'); if (key === 'vibration') buzz('good') }} /></label>
  )
  const slider = (name: string, key: 'music' | 'effects') => (
    <label className="toggle slide"><b>{name}</b><input type="range" min="0" max="1" step="0.1" value={s[key]} aria-valuetext={s[key] ? `${Math.round(s[key] * 100)}%` : 'Off'} onChange={(e) => changeSettings({ [key]: Number(e.target.value) })} onPointerUp={() => key === 'effects' && play('good')} /><output>{s[key] ? `${Math.round(s[key] * 100)}%` : 'Off'}</output></label>
  )
  const choice = <K extends 'text' | 'fast'>(name: string, key: K, options: [Settings[K], string][]) => (
    <div className="toggle pick"><b id={`set-${key}`}>{name}</b><div className="seg" role="radiogroup" aria-labelledby={`set-${key}`}>{options.map(([v, label]) => <label key={label} className={s[key] === v ? 'on' : ''}><input type="radio" name={key} checked={s[key] === v} onChange={() => changeSettings({ [key]: v })} />{label}</label>)}</div></div>
  )
  return (
    <Page title="Settings" onBack={onBack}>
      <section><h2>Sound</h2>{slider('Music', 'music')}{slider('Effects', 'effects')}<SoundTest off={!s.effects} />{toggle('Vibration', 'On phones that support it.', 'vibration')}</section>
      <section><h2>Play</h2>{toggle('Untimed interviews', 'Take as long as you like. Scores are not affected.', 'untimed')}{toggle('Tips on the first days', 'Shown during your first run.', 'guide')}
        {g.run && g.run.phase !== 'ended' && (ask === 'run'
          ? <div className="confirm"><p>End this run now? You keep the Experience it has earned so far.</p><div className="row"><button className="secondary" onClick={() => setAsk(null)}>Keep playing</button><button className="danger" onClick={() => { dispatch({ type: 'endRun' }); onBack() }}>End this run</button></div></div>
          : <button className="secondary wide" onClick={() => setAsk('run')}>End this run</button>)}
      </section>
      <section><h2>Comfort</h2>
        {choice('Text size', 'text', [[1, 'Normal'], [2, 'Large'], [3, 'Largest']])}
        {choice('Animations', 'fast', [[false, 'Normal'], [true, 'Fast']])}
        {toggle('High contrast', 'Stronger colors and outlines.', 'contrast')}{toggle('Less motion', 'Turns off most movement.', 'calm')}
      </section>
      <section><h2>Keyboard and controller</h2>
        <table className="keys"><thead><tr><th>Action</th><th>Keyboard</th><th>Controller</th></tr></thead><tbody>
          {[['Move', 'Arrows', 'Stick or D-pad'], ['Choose', 'Enter', 'A'], ['Back', 'Esc', 'B'], ['Switch tabs', 'Q and E', 'LB and RB'], ['End the day', 'N', 'Y'], ['Settings', 'O', 'Menu'], ['Pick an answer', '1 to 4', '']].map(([a, k, c]) => <tr key={a}><th scope="row">{a}</th><td>{k}</td><td>{c}</td></tr>)}
        </tbody></table>
      </section>
      <section><h2>Your save</h2>
        <p className="note">Saves live on this device only. Copy yours to move it or keep a backup.</p>
        <CopySave />
        {ask === 'import' ? (
          <div className="confirm"><p>Paste a copied save. It replaces everything on this device.</p><textarea rows={3} value={paste} aria-label="Paste a save here" onChange={(e) => { setPaste(e.target.value); setBad(false) }} />{bad && <p role="alert" className="error">That is not a save from this game. Nothing was changed.</p>}
            <div className="row"><button className="secondary" onClick={() => setAsk(null)}>Cancel</button><button className="danger" disabled={!paste.trim()} onClick={() => (importSave(paste) ? onReset() : setBad(true))}>Replace my save</button></div></div>
        ) : <button className="secondary wide" onClick={() => setAsk('import')}>Load a copied save</button>}
        {ask === 'all'
          ? <div className="confirm"><p>This erases your run, Life Lessons, scrapbook, and Golden Tickets on this device. It cannot be undone.</p><div className="row"><button className="secondary" onClick={() => setAsk(null)}>Keep everything</button><button className="danger" onClick={() => { resetAll(); onReset() }}>Erase everything</button></div></div>
          : <button className="secondary wide" onClick={() => setAsk('all')}>Erase all progress</button>}
      </section>
    </Page>
  )
}
