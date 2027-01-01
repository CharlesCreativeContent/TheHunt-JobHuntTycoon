// Plays the installed debug app on a connected Android device or emulator.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { _android } from 'playwright'

const pkg = 'com.charlescreativecontent.thehunt'
const OUT = 'tests/native/output'
mkdirSync(OUT, { recursive: true })
const [device] = await _android.devices()
assert.ok(device, 'no Android device is connected')
device.setDefaultTimeout(60000)

async function start() {
  await device.shell(`am start -W -n ${pkg}/.MainActivity`)
  const page = await (await device.webView({ pkg })).page()
  page.setDefaultTimeout(30000)
  return { page, click: (name: string | RegExp) => page.getByRole('button', { name }).first().click() }
}
const shot = async (name: string) => { await new Promise((r) => setTimeout(r, 1500)); await device.screenshot({ path: `${OUT}/android-${name}.png` }) }

await device.shell(`pm clear ${pkg}`)
let { page, click } = await start()
await page.getByRole('button', { name: 'Start the hunt' }).waitFor()
await shot('title')
console.log('web view', await page.evaluate(() => navigator.userAgent.match(/Chrome\/\d+/)?.[0]), 'size', await page.evaluate(() => `${innerWidth}x${innerHeight}`))

await click('Settings')
await page.getByRole('heading', { name: 'Settings' }).waitFor()
await device.shell('input keyevent 4')
await page.getByRole('button', { name: 'Start the hunt' }).waitFor()
console.log('ok   the back button leaves Settings')

await click('Start the hunt')
await click('Skip')
await click('Start day one')
await page.locator('dialog .choices button').first().click()
await click('Get up')
await click(/^Jobs/)
await click('Quick Apply')
await shot('jobs')
const edges = await page.evaluate(() => ({ top: document.querySelector('.hud button')!.getBoundingClientRect().top, bottom: innerHeight - Math.max(...[...document.querySelectorAll('.dock nav button')].map((b) => b.getBoundingClientRect().bottom)) }))
assert.ok(edges.top >= 0 && edges.bottom >= 0, `controls leave the screen: ${JSON.stringify(edges)}`)
assert.equal(await page.evaluate(() => localStorage.length), 0, 'the app keeps saves in native storage, not web storage')
console.log('ok   plays the first day', JSON.stringify(edges))

await device.shell(`am force-stop ${pkg}`)
;({ page, click } = await start())
await click(/Continue: day 1/)
await click(/^Jobs/)
await page.getByText('In review').first().waitFor()
await shot('continued')
console.log('ok   continues the saved game after the app is closed')
await device.close()
