import { createRoot } from 'react-dom/client'
import '@fontsource-variable/grandstander'
import '@fontsource-variable/figtree'
import './ui/styles.css'
import { App } from './ui/App'
import { startPlatform } from './platform/lifecycle'
import { loadGame } from './ui/store'

startPlatform()
void loadGame()
createRoot(document.getElementById('root')!).render(<App />)
