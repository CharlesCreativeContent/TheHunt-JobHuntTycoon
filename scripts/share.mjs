// Takes the picture shown when someone shares a link to the game.
// Run `npm run build` and `npx vite preview --port 4180` first, then: node scripts/share.mjs
import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1200, height: 630 } })
await p.clock.setFixedTime(new Date('2027-01-01T13:00:00'))
await p.goto('http://localhost:4180/')
await p.getByRole('button', { name: 'Start the hunt' }).waitFor()
await p.addStyleTag({ content: '.title-links, .title button { display: none !important } .title h1 { font-size: 7rem !important } .title p { font-size: 2rem !important } *, *::before, *::after { animation: none !important }' })
await p.waitForTimeout(500)
await p.screenshot({ path: 'public/share.jpg', type: 'jpeg', quality: 82 })
await b.close()
