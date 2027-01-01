// Renders the PNG app icons from public/icon.svg. Needs Playwright: node scripts/icons.mjs
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')
const svg = readFileSync('public/icon.svg', 'utf8')
const b = await chromium.launch()
for (const size of [192, 512, 1024]) {
  const p = await b.newPage({ viewport: { width: size, height: size } })
  await p.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`)
  await p.screenshot({ path: size === 1024 ? 'assets/icon.png' : `public/icon-${size}.png` })
}
await b.close()
