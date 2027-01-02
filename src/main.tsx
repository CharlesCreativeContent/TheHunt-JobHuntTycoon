import { createRoot } from 'react-dom/client'
import '@fontsource-variable/grandstander'
import '@fontsource-variable/figtree'
import './ui/styles/index.css'
import { App } from './ui/App'
import { setHidden, unlock } from './platform/audio'
import { startInput } from './platform/input'
import { hideLaunch, onVisibility, startPlatform } from './platform/lifecycle'
import { loadGame } from './ui/store'

startPlatform()
startInput()
// Phones disagree about which of these counts as a tap.
for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, unlock, { passive: true, capture: true })
onVisibility((v) => setHidden(!v))
void loadGame().finally(hideLaunch)
createRoot(document.getElementById('root')!).render(<App />)
