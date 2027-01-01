import { Component, type ReactNode } from 'react'
import { clearRun } from './store'
import { CopySave } from './screens/SettingsPage'

/** If a screen breaks, the player can still save their progress and get going again. */
export class Crash extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError = () => ({ broken: true })
  render() {
    if (!this.state.broken) return this.props.children
    return (
      <main className="crash">
        <h1>Well, that broke</h1>
        <p>Your progress is saved. Reopening the game usually fixes it.</p>
        <button className="primary wide" onClick={() => location.reload()}>Reopen the game</button>
        <CopySave />
        <p className="note">If it keeps happening, you can leave this run behind. Life Lessons and Golden Tickets stay.</p>
        <button className="danger wide" onClick={() => { clearRun(); this.setState({ broken: false }) }}>Leave this run</button>
      </main>
    )
  }
}
