// Draws every app icon and launch image from public/icon.svg: node scripts/icons.mjs
import { chromium } from 'playwright'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'

const art = readFileSync('public/icon.svg', 'utf8')
const couch = art.slice(art.indexOf('<g fill="#d9573f">'), art.indexOf('</svg>'))
// Android crops its icons to a circle or other shape, so the couch stays inside the middle two thirds.
const android = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-136 -92 784 784">${body}</svg>`
const wall = '<rect x="-136" y="-92" width="784" height="784" fill="#3f7f86"/><rect x="-136" y="372" width="784" height="320" fill="#b9804f"/><circle cx="350" cy="130" r="40" fill="#ffd166"/>'
const mono = '<g fill="#fff"><path fill-opacity=".55" d="M142 176h228a46 46 0 0 1 46 46v60H96v-60a46 46 0 0 1 46-46Z"/><rect x="60" y="236" width="76" height="150" rx="34"/><rect x="376" y="236" width="76" height="150" rx="34"/><rect x="146" y="296" width="220" height="90" rx="18"/><rect x="102" y="380" width="20" height="50" rx="10"/><rect x="390" y="380" width="20" height="50" rx="10"/></g>'
const launch = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1110 -1064 2732 2732"><rect x="-1110" y="-1064" width="2732" height="2732" fill="#1d2b3a"/>${couch}</svg>`

const browser = await chromium.launch()
async function draw(svg, size, path, clear = false) {
  mkdirSync(dirname(path), { recursive: true })
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`)
  await page.screenshot({ path, omitBackground: clear })
  await page.close()
}
await draw(art, 192, 'public/icon-192.png')
await draw(art, 512, 'public/icon-512.png')
await draw(art, 1024, 'assets/icon.png')
await draw(art, 1024, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
await draw(launch, 1366, 'ios/App/App/Assets.xcassets/Splash.imageset/splash.png')
const res = 'android/app/src/main/res'
for (const [name, scale] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  await draw(android(couch), 108 * scale, `${res}/mipmap-${name}/ic_launcher_foreground.png`, true)
  await draw(android(wall), 108 * scale, `${res}/mipmap-${name}/ic_launcher_background.png`)
  await draw(android(mono), 108 * scale, `${res}/mipmap-${name}/ic_launcher_monochrome.png`, true)
}
await draw(android(couch), 1152, `${res}/drawable-xxxhdpi/splash_icon.png`, true)
await browser.close()
