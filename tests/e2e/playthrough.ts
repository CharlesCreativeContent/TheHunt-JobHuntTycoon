// Plays the built game in a real browser. Run `npm run build` first, then `npm run e2e`.
// Set BROWSER to firefox or webkit to use those engines. Screenshots go to tests/e2e/output.
import type { IncomingMessage, ServerResponse } from 'node:http'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import * as playwright from 'playwright'
import { preview } from 'vite'
import { readFileSync } from 'node:fs'
import * as E from '../../src/engine'
import { makeMembers } from '../../src/engine/rivals'
import type { RunState } from '../../src/engine'

const BROWSER = (process.env.BROWSER ?? 'chromium') as 'chromium' | 'firefox' | 'webkit'
const OUT = 'tests/e2e/output'
mkdirSync(OUT, { recursive: true })
const server = await preview({ preview: { port: 4179 } })
const url = server.resolvedUrls!.local[0]
const browser = await playwright[BROWSER].launch()
const problems: string[] = []
const frames: string[] = []

async function open(size: { width: number; height: number }, saves: Record<string, unknown> = {}, at = url) {
  const ctx = await browser.newContext({ viewport: size, hasTouch: size.width < 800 })
  ctx.setDefaultTimeout(BROWSER === 'chromium' ? 8000 : 20000)
  await ctx.addInitScript('globalThis.__name = (f) => f') // tsx adds calls to this inside functions sent to the page
  const page = await ctx.newPage()
  page.on('console', (m: any) => m.type() === 'error' && problems.push(m.text()))
  page.on('pageerror', (e: Error) => problems.push(String(e)))
  await page.goto(at)
  await page.evaluate((s: Record<string, unknown>) => { for (const k in s) localStorage.setItem(`thehunt.${k}`, JSON.stringify(s[k])) }, saves)
  if (Object.keys(saves).length) await page.reload()
  const click = async (name: string | RegExp) => page.getByRole('button', { name, exact: name === 'Next' }).first().click() // Answers can contain the word too.
  const shot = async (name: string) => {
    await page.waitForTimeout(450)
    const wide = await page.evaluate(() => {
      const bad = [...document.querySelectorAll('body *')].filter((e) => !e.closest('svg') && !e.closest('.rays, .confetti') && !e.closest('pre') && e.getBoundingClientRect().right > innerWidth + 1)
      return bad.slice(0, 3).map((e) => `${e.tagName}.${e.className}`)
    })
    if (wide.length) problems.push(`${name} at ${size.width}px overflows: ${wide.join(', ')}`)
    const small = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5) && !b.closest('.slots') }).map((b) => b.textContent))
    if (small.length) problems.push(`${name}: touch targets under 44px: ${small.join(' | ')}`)
    const clipped = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width > 0 && b.scrollHeight > b.clientHeight + 3).map((b) => b.textContent))
    if (clipped.length) problems.push(`${name} at ${size.width}px: text taller than its button: ${clipped.join(' | ')}`)
    const hidden = await page.evaluate(() => {
      const m = document.querySelector('.message')?.getBoundingClientRect()
      // A sheet opens on top of everything, messages included.
      if (!m || document.querySelector('dialog[open]')) return []
      return [...document.querySelectorAll('button:not(.message button), .scene [data-face]')].filter((e) => { const r = e.getBoundingClientRect(); const clip = e.closest('.panel')?.getBoundingClientRect().top ?? 0; return r.width > 0 && r.bottom > clip + 4 && m.bottom > clip + 1 && r.left < m.right - 1 && r.right > m.left + 1 && r.top < m.bottom - 1 && r.bottom > m.top + 1 }).map((e) => e.textContent || 'a face')
    })
    if (hidden.length) problems.push(`${name} at ${size.width}px: a message covers ${hidden.join(', ')}`)
    await page.screenshot({ path: `${OUT}/${name}-${size.width}.png` })
  }
  /** Dismisses a full-screen moment. */
  const clear = async () => { await page.locator('.moment').waitFor(); await page.keyboard.press('Escape'); await page.locator('.moment').waitFor({ state: 'detached' }) }
  const save = (slot: string) => page.evaluate((k: string) => JSON.parse(localStorage.getItem(k)!), `thehunt.${slot}`)
  /** Goes home, and deals with whatever the evening brings. */
  const evening = async () => {
    await click(/Head home/)
    await page.locator('dialog .choices button').first().waitFor()
    assert.equal((await save('run')).phase, 'event')
    await page.locator('dialog .choices button').first().click()
    await page.locator('dialog').waitFor({ state: 'detached' })
  }
  return { page, click, shot, save, ctx, clear, evening }
}
const base = () => {
  const s = E.newRun(E.newMeta(), 'tech', 'sam', 11)
  Object.assign(s, { phase: 'day', slots: 4, breakChoices: [], breaks: ['blazer'], day: 9, runNo: 2, story: { base: 3, seen: 0 } })
  return s
}
const PHONE = { width: 390, height: 844 }

async function firstRun() {
  const { page, click, shot, save, ctx, evening } = await open(PHONE)
  await shot('title')
  const [name, scene, under, scraps, settings] = await Promise.all(['.title h1', '.title-scene', '.title-sub', '.scraps span', '.to-settings span'].map((q) => page.locator(q).boundingBox()))
  assert.ok(name!.y + name!.height <= scene!.y + 1 && under!.y >= name!.y + name!.height - 1 && under!.y + under!.height <= scene!.y + 1, 'the whole name sits above the picture')
  for (const b of [scraps!, settings!]) assert.ok(b.x > PHONE.width / 2)
  await click('Start the hunt')
  await shot('story')
  for (const b of ['Next', 'Next', 'Move in']) await click(b)
  await click('Change look')
  await page.getByRole('radio', { name: 'Afro' }).check({ force: true })
  await page.getByRole('radio', { name: 'Teal hoodie' }).check({ force: true })
  await shot('creator')
  assert.equal((await save('settings')).look.style, 5)
  await click('Looks good')
  await page.getByRole('button', { name: /^Creative/ }).click()
  await shot('newrun')
  await click('Start day one')
  await shot('break')
  await page.locator('dialog .choices button').first().click()
  await shot('morning')
  await click('Get up')
  await page.getByText(/four time slots/).waitFor()
  await shot('today')
  await click(/Search the board/)
  await click(/^Jobs/)
  await shot('jobs')
  await click('Quick Apply')
  assert.equal((await save('run')).apps.length, 1)
  await page.getByText(/send another/).waitFor()
  await evening()
  await page.getByText(/Study a career skill first/).waitFor()
  await shot('night')
  await page.getByText('Deep', { exact: true }).click()
  await page.getByRole('button', { name: /^Study Design/ }).click()
  await shot('drill')
  const drill = (await save('run')).drill.round as E.QuizRound
  await page.locator('dialog .choices button').nth(drill.answer).click()
  await shot('drill-right')
  await click('Done')
  await click(/^Resume/)
  await page.locator('.lines button:not([aria-pressed=true])').first().click()
  await shot('resume')
  await click(/Save changes/)
  const before = await save('run')
  assert.equal(before.bullets.length, 3)
  await page.reload()
  await click(/Continue: day 1/)
  assert.deepEqual(await save('run'), before, 'a reload keeps the run')
  await click('Go to sleep')
  assert.equal((await save('run')).day, 2)
  await page.getByText("Today's upgrade").waitFor()
  await shot('upgrade')
  await ctx.close()
}

/** Turns the real server off: the service worker should still serve the whole game. */
async function offline() {
  const own = await preview({ preview: { port: 4379 } })
  // Files for the offline copy fail for the first few seconds, as on a bad connection. The app has to try again by itself.
  let began = 0
  own.middlewares.stack.unshift({ route: '', handle: (q: IncomingMessage, r: ServerResponse, next: () => void) => {
    if (q.headers['sec-fetch-dest'] !== 'empty' || !q.url?.includes('/assets/')) return next()
    began ||= Date.now()
    if (Date.now() - began > 2500) return next()
    r.statusCode = 503
    r.end()
  } })
  const { page, ctx, click } = await open(PHONE, { run: base() }, own.resolvedUrls!.local[0])
  const state = await page.evaluate(async () => {
    const sw = navigator.serviceWorker
    for (let i = 0; i < 600 && !sw.controller; i++) await new Promise((r) => setTimeout(r, 50))
    const r = await sw.getRegistration()
    return sw.controller ? 'ready' : `no offline copy after 30 s (installing ${r?.installing?.state}, waiting ${r?.waiting?.state}, active ${r?.active?.state})`
  })
  assert.equal(state, 'ready')
  assert.ok(began)
  const count = problems.length
  // A browser can slip in one more connection while the server closes, so keep hanging up until it has.
  const server = own.httpServer as unknown as { close(done: () => void): void; closeAllConnections(): void }
  const hangUp = setInterval(() => server.closeAllConnections(), 100)
  await new Promise<void>((done) => server.close(done))
  clearInterval(hangUp)
  await page.reload()
  await click(/Continue: day 9/)
  await page.locator('.shift').first().click()
  problems.splice(count) // The browser logs the failed request that the service worker then covers.
  await ctx.close()
}

async function interviewing() {
  for (const round of [1, 2] as const) {
    const s = base()
    for (const k in s.skills) s.skills[k as E.SkillId] = 8
    const app = E.sendApplication(s, { ...s.listings[0], company: 'crumbly' })
    Object.assign(app, { status: 'interview', round, day: 10, note: 'Interview' })
    const { page, click, shot, save, ctx, clear } = await open(PHONE, { run: s })
    await click(/Continue/)
    await click(/Go to your interview/)
    await shot(`jobs-interview${round}`)
    await click(/Go to the interview/)
    await shot(`interview${round}-intro`)
    await click('Sit down')
    const game = (await save('run')).interview.game as E.MiniGame
    for (const r of game.rounds) {
      if (game.kind === 'room') {
        const x = r as E.RoomRound
        await page.getByText(x.replies.find((y) => E.scoreReply(x.mood, y.style) === 1)!.text).click()
      } else if (game.kind === 'star') {
        const x = r as E.StarRound
        for (const p of ['S', 'T', 'A', 'R']) await page.locator('.replies').getByText(x.cards.find((c) => c.part === p)!.text).click()
        await click('Tell the story')
      } else {
        const x = r as E.QuizRound
        await page.locator('.replies button').nth(x.answer).click()
      }
      if (r === game.rounds[0]) await shot(`interview${round}-${game.kind}`)
      await click('Next')
    }
    await shot(`interview${round}-result`)
    await click('Hear the decision')
    await (round === 1 ? page.getByRole('status').getByText(/You passed/) : page.locator('.moment.offer')).waitFor()
    const done = await save('run')
    assert.equal(done.apps[0].status, round === 1 ? 'interview' : 'offer')
    if (round === 2) {
      await shot('offer-moment')
      await clear()
      await shot('offer')
      await click('Negotiate')
      await click(/Say nothing/)
      await click(/Show evidence/)
      await shot('negotiate')
      const n = (await save('run')).negotiation
      assert.ok(n.offer > n.base)
      await click(/Shake on/)
      assert.equal((await save('run')).apps[0].listing.pay, n.offer)
      await click('Accept')
      await clear()
      assert.ok((await save('run')).job)
    }
    await ctx.close()
  }
}

async function networkingAndYou() {
  const s = base()
  s.networkingDay = s.day
  const { page, click, shot, save, ctx } = await open(PHONE, { run: s })
  await click(/Continue/)
  await click(/Networking event/)
  await shot('networking')
  const g = (await save('run')).networking.guests[0]
  await click(/^Talk to/)
  await page.locator('.topics button').nth(g.topics.indexOf(g.interest)).click()
  assert.equal((await save('run')).contacts.length, 1)
  await shot('networking-hit')
  await click(/Leave early|Head out/)
  await click('People')
  await shot('people')
  await click('You')
  await shot('you')
  await ctx.close()
}

async function failAndReturn() {
  const s = base()
  Object.assign(s, { day: 60, phase: 'night', slots: 0, cash: 640, milestones: ['firstApply', 'firstInterview', 'saved500'] })
  const { page, click, shot, save, ctx } = await open(PHONE, { run: s })
  await click(/Continue/)
  await click('Go to sleep')
  await shot('ending')
  const xp = (await save('meta')).xp
  assert.ok(xp > 0)
  await click('Spend it on Life Lessons')
  await shot('lessons')
  await click(/Muscle memory/)
  assert.ok((await save('meta')).xp < xp)
  await click('Find another couch')
  await click('Start day one')
  await page.locator('dialog .choices button').first().click()
  const run = (await save('run')) as RunState
  assert.equal(run.runNo, 2)
  assert.notEqual(run.friend, 'sam')
  await shot('second-run')
  await ctx.close()
}

async function climb() {
  const s = base()
  s.job = { listing: { ...s.listings[0] }, startDay: 3, owed: 0 }
  s.cash = 60000
  const { page, click, shot, save, ctx, clear } = await open(PHONE, { run: s })
  await click(/Continue/)
  await click(/View apartments/)
  await page.waitForTimeout(700)
  await shot('apartments')
  await click(/^Sign/)
  await shot('movein')
  await click('Start the job')
  await page.locator('dialog .choices button').first().click()
  await click('Go to work')
  await page.locator('.panel .choices button').first().click()
  await click(/Work on it/)
  await shot('work')
  // Skip ahead to a promotion.
  const run = (await save('run')) as RunState
  Object.assign(run.career!, { perf: 100, standing: 95, stress: 10 })
  for (const k in run.skills) run.skills[k as E.SkillId] = 9
  await page.evaluate((r: RunState) => localStorage.setItem('thehunt.run', JSON.stringify(r)), run)
  await page.reload()
  await click(/Continue/)
  await click(/Ask for the promotion/)
  await click('Sit down')
  for (const r of (await save('run')).interview.game.rounds as E.StarRound[]) {
    for (const p of ['S', 'T', 'A', 'R']) await page.locator('.replies').getByText(r.cards.find((c) => c.part === p)!.text).click()
    await click('Tell the story')
    await click('Next')
  }
  await click('Hear the decision')
  await shot('promotion')
  await clear()
  const up = (await save('run')) as RunState
  assert.equal(up.career!.level, 1)
  assert.ok((await save('wallet')).entries.some((e: { id: string }) => e.id === 'first:level1'))
  await page.locator('dialog .choices button').first().click()
  await click(/Head home/)
  await shot('encounter')
  await page.locator('dialog .choices button').first().click()
  await shot('evening')
  await page.getByRole('button', { name: 'You', exact: true }).click()
  await shot('you-climb')
  await ctx.close()
}

/** Gigs, sending a batch, and preparing for an interview. */
async function newChoices() {
  const s = base()
  s.shifts = ['dogs', 'catering', 'temp']
  const app = E.sendApplication(s, { ...s.listings[0], id: 900, company: 'crumbly' })
  Object.assign(app, { status: 'interview', day: 11, willReply: true })
  for (let i = 0; i < 4; i++) s.listings.push(E.makeListing(s))
  const { page, click, shot, save, ctx, evening } = await open(PHONE, { run: s })
  await click(/Continue/)
  await page.locator('.shifts').scrollIntoViewIfNeeded()
  await shot('gigs')
  await click(/Serve at an office party/)
  assert.equal((await save('run')).shifts.length, 2)
  await click(/^Jobs/)
  await page.locator('.listing:not(.live) summary').first().click()
  await shot('why')
  await click(/Send the best/)
  assert.equal((await save('run')).apps.length, 3)
  await evening()
  await shot('prepare')
  await click(/Prepare for Crumbly/)
  await click(/^Jobs/)
  await shot('prepared')
  await click('Go to sleep')
  assert.equal((await save('run')).phase, 'break')
  await ctx.close()
}

/** The store, a hobby, a post, and a date, on three sizes of screen and the largest text. */
async function lifeOutside() {
  for (const [size, text] of [[PHONE, 1], [{ width: 320, height: 568 }, 3], [{ width: 1280, height: 800 }, 1]] as const) {
    const s = base()
    Object.assign(s, { phase: 'night', cash: 4000, energy: 100, gear: ['boots'], hobbies: { running: 5 }, online: { followers: 380, posted: 0 } })
    if (text === 3) Object.assign(s, { gear: ['boots', 'lamp'], slots: 7, hobbies: { running: 5, birds: 15 } })
    const tag = `life${text === 3 ? '-big' : ''}`
    const { page, click, shot, save, ctx } = await open(size, { run: s, settings: { text, guide: false } })
    const part = (name: string) => page.locator('.life-seg').getByText(name, { exact: true }).click()
    await click(/Continue/)
    await page.getByText(/^Post on/).scrollIntoViewIfNeeded()
    await shot(`${tag}-tonight`)
    await click(/^Life$/)
    await part('Store')
    await page.locator('.multi-row button').first().click()
    await page.getByText(/Store ×1.12/).waitFor()
    await shot(`${tag}-store`)
    await page.getByRole('button', { name: /\$\d/ }).filter({ hasText: 'Buy' }).first().click()
    assert.equal((await save('run')).gear.length, text === 3 ? 3 : 2)
    await part('Hobbies')
    await shot(`${tag}-hobbies`)
    await click('Practice Running')
    await page.getByRole('status').getByText(/Running is level 3/).waitFor()
    await part('Online')
    await click(/Share five tips/)
    assert.ok((await save('run')).online.followers > 400)
    await shot(`${tag}-online`)
    await part('Partner')
    await click(/Look for a date/)
    await shot(`${tag}-matches`)
    await click(/^Ask out/)
    await shot(`${tag}-partner`)
    assert.equal((await save('run')).partner.bond, 1)
    assert.equal((await save('run')).slots, text === 3 ? 3 : 0)
    await ctx.close()
  }
}

/** Day 30 to day 31: out of patience with one friend, in with another. */
async function secondMonth() {
  for (const size of [PHONE, { width: 320, height: 568 }]) {
    const s = base()
    Object.assign(s, { day: 29, phase: 'night', slots: 1, patience: 30, energy: 90 })
    s.contacts = [{ id: 900, name: 'Noor', company: 'crumbly', interest: 'baking', warmth: 2, talks: 2, usedDay: -9, look: 4 }]
    const { page, click, shot, save, ctx } = await open(size, { run: s, settings: { guide: false } })
    await click(/Continue/)
    await page.getByText(/^After day 30/).scrollIntoViewIfNeeded()
    await shot('couch-plan')
    await click(/^People$/)
    await shot('people-friend')
    await click(/^Ask for a lead/)
    await page.getByText(/^A friend\./).waitFor()
    await page.evaluate((r) => localStorage.setItem('thehunt.run', JSON.stringify(r)), { ...(await save('run')), day: 30, slots: 0 })
    await page.reload()
    await click(/Continue/)
    await click('Go to sleep')
    await page.getByText('A month on the couch').waitFor()
    await shot('second-month')
    await click(/Move in with Noor/)
    assert.equal((await save('run')).host.name, 'Noor')
    await page.locator('dialog .choices button').first().click()
    if ((await save('run')).phase === 'morning') await click('Get up')
    await page.getByText("Noor's patience").waitFor()
    await shot('new-couch')
    await ctx.close()
  }
}

async function friendsAndReviews() {
  // An evening with a friend.
  const s = base()
  Object.assign(s, { story: { base: 2, seen: 0 }, friend: 'otis', slots: 0 })
  const a = await open(PHONE, { run: s })
  await a.click(/Continue/)
  await a.click('Head home')
  await a.page.getByText('It runs').waitFor()
  await a.shot('story-friend')
  for (let i = 0; i < 5; i++) await a.click('Next')
  await a.shot('story-choice')
  await a.page.locator('.story .choices button').first().click()
  assert.equal((await a.save('run')).story.seen, 1)
  assert.ok((await a.save('meta')).achievements.includes('story'))
  assert.ok((await a.save('wallet')).entries.some((e: { id: string }) => e.id === 'ach:story'))
  await a.ctx.close()
  // A quarterly review, then a rival, then a group interview.
  const m = base()
  m.job = { listing: m.listings[0], startDay: 1, owed: 0 }
  E.enterAct2(m, { id: 1, name: 'Studio', quirk: '', deposit: 1, rent: 100, calm: 0 })
  for (const k in m.skills) m.skills[k as E.SkillId] = 9
  Object.assign(m, { phase: 'review', slots: 4, breakChoices: [] })
  Object.assign(m.career!, { level: 1, perf: 100, standing: 95, goalChoices: ['ship', 'grow', 'calm'], reviewDue: true, week: 2 })
  m.career!.project = m.career!.options[0]
  const b = await open(PHONE, { run: m })
  await b.click(/Continue/)
  await b.shot('review')
  await b.click(/Growth plan/)
  await b.shot('rival')
  await b.click(/Outshine them/)
  await b.click(/Ask for the promotion/)
  await b.shot('group-intro')
  await b.click('Sit down')
  for (const r of (await b.save('run')).interview.game.rounds as E.GroupRound[]) {
    await b.page.getByText(r.replies.find((x) => x.value === 1)!.text, { exact: true }).click()
    await b.shot('group')
    await b.click('Next')
  }
  await b.click('Hear the decision')
  await b.clear()
  assert.equal((await b.save('run')).career.members.length, 3)
  await b.ctx.close()
}

async function savesAndRecovery() {
  const old = JSON.parse(readFileSync('tests/fixtures/save-v1.json', 'utf8'))
  const a = await open(PHONE, { run: old.act2, meta: old.meta })
  await a.click(/Continue: week/)
  await a.shot('old-save')
  await a.click('Settings')
  await a.shot('settings')
  await a.click('Copy my save')
  const text = await a.page.getByLabel('Your save').inputValue()
  const cash = (await a.save('run')).cash
  await a.ctx.close()
  const b = await open(PHONE)
  await b.click('Settings')
  await b.click('Load a copied save')
  await b.page.getByLabel('Paste a save here').fill('nonsense')
  await b.click('Replace my save')
  await b.page.getByText(/Nothing was changed/).waitFor()
  await b.page.getByLabel('Paste a save here').fill(text)
  await b.click('Replace my save')
  await b.page.getByRole('button', { name: /Continue: week/ }).waitFor()
  assert.equal((await b.save('run')).cash, cash)
  await b.click('Scrapbook')
  await b.shot('scrapbook')
  for (const t of ['Friends', 'Runs', 'Endings']) { await b.click(t); await b.shot(`scrapbook-${t.toLowerCase()}`) }
  await b.ctx.close()
  // A damaged run must not lock the player out.
  const count = problems.length
  const c = await open(PHONE, { run: { ...base(), job: {} } })
  await c.click(/Continue/)
  await c.page.getByText('Well, that broke').waitFor()
  await c.shot('crash')
  await c.click('Leave this run')
  await c.click(/Start the hunt|Find another couch/)
  problems.splice(count)
  await c.ctx.close()
  // A half-written save falls back to the copy before it.
  const d = await open(PHONE, { run: { ...base(), listings: null }, 'run.bak': { ...base(), cash: 777 } })
  await d.page.getByText(/went back to the one before/).waitFor()
  await d.shot('restored')
  await d.click('Got it')
  await d.click(/Continue/)
  await d.page.locator('.shift').first().click()
  assert.ok((await d.save('run')).cash > 777)
  // A second tab takes over, and the first one stops saving.
  const two = await d.ctx.newPage()
  await two.goto(url)
  await two.getByRole('button', { name: /Continue/ }).waitFor()
  await d.page.getByText('Playing somewhere else').waitFor()
  await d.shot('other-tab')
  await two.close()
  await d.click('Play here instead')
  await d.page.getByRole('button', { name: /Continue/ }).waitFor()
  await d.ctx.close()
}

/** One way to play without touching the screen. `reach` moves focus there one step at a time, as a player would. */
type Press = (what: 'up' | 'down' | 'left' | 'right' | 'choose' | 'back' | 'next' | 'tab') => Promise<void>
function hands(page: playwright.Page, press: Press) {
  const reach = async (name: string | RegExp) => {
    const want = page.getByRole('button', { name }).first()
    await want.waitFor()
    for (let i = 0; i < 45; i++) {
      const way = await want.evaluate((e) => {
        const at = document.activeElement!
        if (at === e) return 'here' as const
        const a = at.getBoundingClientRect(), b = e.getBoundingClientRect()
        if (at === document.body) return 'down' as const
        if (b.top >= a.bottom - 6) return 'down' as const
        if (b.bottom <= a.top + 6) return 'up' as const
        return b.left > a.left ? 'right' as const : 'left' as const
      })
      if (way === 'here') return press('choose')
      await press(way)
    }
    throw new Error(`could not reach ${name}. Focus is on: ${await page.evaluate(() => document.activeElement?.textContent?.slice(0, 60))}`)
  }
  return reach
}
async function withoutTouch(kind: 'keys' | 'pad') {
  const { page, save, shot, ctx } = await open({ width: 1280, height: 800 })
  const press: Press = kind === 'keys'
    ? (w) => page.keyboard.press({ up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', choose: 'Enter', back: 'Escape', next: 'n', tab: 'e' }[w])
    : async (w) => {
      // A pretend controller: hold one button for a few frames, then let go.
      await page.evaluate(async (b) => {
        const w = window as unknown as { pad?: { buttons: { pressed: boolean }[] } }
        if (!w.pad) {
          w.pad = { connected: true, index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) } as never
          navigator.getGamepads = () => [w.pad] as never
          dispatchEvent(new Event('gamepadconnected'))
        }
        const frames = (n: number) => new Promise<void>((done) => { const f = () => (n-- ? requestAnimationFrame(f) : done()); f() })
        w.pad!.buttons[b].pressed = true
        await frames(3)
        w.pad!.buttons[b].pressed = false
        await frames(3)
      }, { up: 12, down: 13, left: 14, right: 15, choose: 0, back: 1, next: 3, tab: 5 }[w])
    }
  const reach = hands(page, press)
  const phase = async () => (await save('run')).phase as string
  await reach('Settings')
  await shot(`${kind}-settings`)
  await press('back')
  await reach('Start the hunt')
  for (const b of ['Next', 'Next', 'Move in', /^Business/, /^Gentle/, 'Start day one']) await reach(b)
  assert.deepEqual([(await save('run')).difficulty, (await save('run')).path], ['gentle', 'business'])
  await press('down')
  await press('choose')
  await reach('Get up')
  await reach(/Search the board/)
  await shot(`${kind}-today`)
  await press('tab')
  await reach('Quick Apply')
  assert.equal((await save('run')).apps.length, 1)
  await press('next')
  assert.equal(await phase(), 'event')
  await press('down')
  await press('choose')
  assert.equal(await phase(), 'night')
  await reach(/^Rest/)
  // Play on to a job, a home, and the first week of Act 2, whatever comes up on the way.
  const s = base()
  for (const k in s.skills) s.skills[k as E.SkillId] = 9
  s.cash = 60000
  const app = E.sendApplication(s, { ...s.listings[0], company: 'crumbly' })
  Object.assign(app, { status: 'interview', round: 2, day: 10, lift: 8 })
  await page.evaluate((r) => localStorage.setItem('thehunt.run', JSON.stringify(r)), s)
  await page.reload()
  await reach(/Continue: day 9/)
  await press('tab')
  await reach(/Go to the interview/)
  await reach('Sit down')
  while (await phase() === 'interview') {
    const game = (await save('run')).interview.game as E.MiniGame
    for (const r of game.rounds) {
      if ('cards' in r) { for (const p of 'STAR') await reach(r.cards.find((c) => c.part === p)!.text); await reach('Tell the story') }
      else if (kind === 'keys') await page.keyboard.press(String(1 + ('mood' in r ? r.replies.findIndex((x) => E.scoreReply(r.mood, x.style) === 1) : 'options' in r ? r.answer : r.replies.findIndex((x) => x.value === 1))))
      else await reach('mood' in r ? r.replies.find((x) => E.scoreReply(r.mood, x.style) === 1)!.text : 'options' in r ? r.options[r.answer] : r.replies.find((x) => x.value === 1)!.text)
      await reach(/^(Next)$/)
    }
    await reach('Hear the decision')
  }
  await page.locator('.moment').waitFor()
  await press('back')
  await reach(/Accept/)
  await page.locator('.moment').waitFor()
  await press('back')
  await page.locator('.moment').waitFor({ state: 'detached' })
  for (let i = 0; i < 7 && (await page.locator('.dock nav [aria-current]').textContent()) !== 'Today'; i++) await press('tab')
  await reach(/View apartments/)
  await reach(/^Sign/)
  await reach('Start the job')
  for (let i = 0; i < 8 && await phase() !== 'day'; i++) { await press('down'); await press('choose'); await page.waitForTimeout(150) }
  assert.deepEqual([(await save('run')).act, await phase()], [2, 'day'])
  await shot(`${kind}-work`)
  await press('next')
  assert.equal(await phase(), 'event')
  await ctx.close()
}
const keyboardOnly = () => withoutTouch('keys')
const controllerOnly = () => withoutTouch('pad')

/** Every main screen at the largest text, in high contrast, with fast animations and less motion. */
async function comfort() {
  await Promise.all([[320, 568], [390, 844], [430, 932], [768, 1024], [844, 390], [1280, 800]].map(async ([width, height]) => {
    const settings = { text: 3, contrast: true, calm: true, fast: true, guide: false }
    const s = base()
    Object.assign(E.sendApplication(s, { ...s.listings[0], id: 900, company: 'crumbly' }), { status: 'interview', day: 10 })
    const { click, shot, ctx, page } = await open({ width, height }, { run: s, settings })
    await shot('comfort-title')
    await click('Settings')
    await shot('comfort-settings')
    await click('Back')
    await click(/Continue/)
    await shot('comfort-today')
    for (const t of [/^Jobs/, /^Resume/, /^People/, /^Life$/, /^You$/]) { await click(t); await shot(`comfort-${String(t).replace(/\W/g, '').toLowerCase()}`) }
    await click(/Head home/)
    await shot('comfort-encounter')
    await page.locator('dialog .choices button').first().click()
    await shot('comfort-night')
    await ctx.close()
  }))
}

/** A daily couch beside a run of your own: neither is lost, and the result can be shared. */
async function dailyCouch() {
  const own = base()
  const meta = { ...E.newMeta(), runs: 3, firstMoveInRun: 2 }
  const { page, click, shot, save, ctx } = await open(PHONE, { run: own, meta })
  await click(/Daily couch/)
  await shot('daily')
  await page.locator('.calendar button').nth(3).click()
  await click('Play this day')
  const daily = await save('run')
  assert.equal(daily.daily, E.dateKey(new Date(Date.now() - 3 * 864e5)))
  assert.equal((await save('parked')).id, own.id)
  await page.reload()
  await shot('title-two-runs')
  await click(/Your run, day 9/)
  assert.deepEqual([(await save('run')).id, (await save('parked')).id], [own.id, daily.id])
  await page.reload()
  await click(/A daily couch, day 1/)
  await page.locator('dialog .choices button').first().click()
  await click('Get up')
  await page.getByRole('button', { name: 'Settings' }).click()
  await click('End this run')
  await page.locator('.danger').click()
  await shot('daily-ending')
  await click('Share this result')
  await page.getByText(/^Copied/).or(page.getByLabel('Your result')).first().waitFor()
  await click('Spend it on Life Lessons')
  assert.equal((await save('run')).id, own.id)
  assert.equal(await save('parked'), null)
  assert.ok((await save('meta')).daily[daily.daily].score >= 0)
  await ctx.close()
  const b = await open(PHONE, { meta })
  await b.click('Find another couch')
  await b.click(/^Hiring freeze/)
  await b.shot('twists')
  await b.click('Start day one')
  assert.equal((await b.save('run')).twist, 'freeze')
  await b.ctx.close()
}

/** Winning opens the AI job market. Plays its new parts, from the choice of market to a machine for a rival. */
async function newGamePlus() {
  const meta = { ...E.newMeta(), runs: 4, wins: 1, firstMoveInRun: 3 }
  const a = await open(PHONE, { meta })
  await a.shot('plus-title')
  await a.click('Find another couch')
  await a.page.getByText('What has changed').scrollIntoViewIfNeeded()
  await a.shot('plus-new')
  await a.click('Start day one')
  assert.equal((await a.save('run')).ai, true)
  await a.ctx.close()
  for (const size of [PHONE, { width: 320, height: 568 }, { width: 1280, height: 800 }]) {
    const s = E.newRun(meta, 'tech', 'sam', 11, { ai: true })
    Object.assign(s, { phase: 'day', slots: 4, breakChoices: [], day: 9, story: { base: 3, seen: 0 } })
    for (const k in s.skills) s.skills[k as E.SkillId] = 8
    s.listings = Array.from({ length: 3 }, () => E.makeListing(s))
    s.listings.forEach((l, i) => { l.ghost = i < 2; l.company = ['crumbly', E.makeListing(s).company, E.makeListing(s).company][i]; if (i < 2) l.blurb = 'This posting helps investors feel that we are growing.' })
    s.contacts = [{ id: 900, name: 'Ana Ruiz', company: 'crumbly', interest: 'music', warmth: 2, talks: 2, usedDay: -9, look: 4 }]
    const app = E.sendApplication(s, { ...E.makeListing(s), company: 'crumbly' })
    Object.assign(app, { status: 'interview', day: 10, prep: E.makeGame(s, 'bot', 'tech') })
    const b = await open(size, { run: s, meta })
    await b.click(/Continue/)
    await b.shot('plus-today')
    await b.click(/^Jobs/)
    await b.click(/^AI writing: off/)
    assert.equal((await b.save('run')).drafting, true)
    await b.page.getByText('"That job is not real."').first().scrollIntoViewIfNeeded()
    await b.shot('plus-jobs')
    await b.click(/Go to the interview/)
    await b.shot('plus-bot-intro')
    await b.click('Sit down')
    for (const r of (await b.save('run')).interview.game.rounds as E.BotRound[]) {
      await b.page.getByText(r.tell).waitFor()
      await b.page.getByText(r.replies.find((x) => E.scoreReply(r.mood, x.style) === 1)!.text).click()
      if (r.updated) await b.shot('plus-bot')
      await b.page.locator('.after button').click()
    }
    await b.click('Hear the decision')
    assert.equal((await b.save('run')).apps[0].round, 2)
    await b.ctx.close()
  }
  // At work: the machine wants your promotion. Then winning a classic run opens all of this.
  for (const level of [0, 2]) {
    const m = E.newRun(meta, 'tech', 'sam', 11, { ai: true })
    m.job = { listing: m.listings[0], startDay: 1, owed: 0 }
    E.enterAct2(m, { id: 1, name: 'Studio', quirk: '', deposit: 1, rent: 100, calm: 0 })
    Object.assign(m, { phase: 'day', slots: 4, breakChoices: [] })
    m.career!.level = level
    for (const k in m.skills) m.skills[k as E.SkillId] = 9
    const c = await open(PHONE, { run: m, meta })
    await c.click(/Continue/)
    await c.page.getByRole('button', { name: /Outshine it/ }).scrollIntoViewIfNeeded()
    await c.shot(`plus-rival${level}`)
    await c.click(/Outshine it/)
    await c.ctx.close()
  }
  const w = base()
  w.job = { listing: w.listings[0], startDay: 1, owed: 0 }
  E.enterAct2(w, { id: 1, name: 'Studio', quirk: '', deposit: 1, rent: 100, calm: 0 })
  Object.assign(w, { phase: 'ended', breakChoices: [], end: { reason: 'executive', xp: 90 } })
  w.career!.level = 4
  const won = { run: w, meta: { ...meta, recordedRuns: [w.id] } }
  const d = await open(PHONE, won)
  await d.click(/See how it ended/)
  await d.page.getByText('New Game+ is open').scrollIntoViewIfNeeded()
  await d.shot('plus-unlock')
  await d.ctx.close()
  // The smallest phone at the largest text.
  const tiny = { width: 320, height: 568 }
  const big = { settings: { text: 3 } }
  const e = await open(tiny, { ...won, ...big })
  await e.click(/See how it ended/)
  await e.page.getByRole('button', { name: /Life Lessons/ }).scrollIntoViewIfNeeded()
  await e.shot('plus-unlock-big')
  await e.ctx.close()
  const j = E.newRun(meta, 'tech', 'sam', 11, { ai: true })
  Object.assign(j, { phase: 'day', slots: 4, breakChoices: [], day: 9, drafting: true })
  const f = await open(tiny, { run: j, meta, ...big })
  await f.click(/Continue/)
  await f.click(/^Jobs/)
  await f.shot('plus-jobs-big')
  await f.ctx.close()
}

/** The free Netlify plan puts a badge over the bottom right corner. No button may end up under it. */
async function hostBadge() {
  for (const size of [PHONE, { width: 320, height: 568 }, { width: 844, height: 390 }, { width: 1280, height: 800 }]) {
    const { page, click, shot, ctx } = await open(size, { run: base() })
    const check = async (name: string) => {
      await page.evaluate(() => {
        if (document.getElementById('nl-badge-frame')) return
        const f = Object.assign(document.createElement('iframe'), { id: 'nl-badge-frame', width: '201', height: '64' })
        f.style.cssText = 'position:fixed;bottom:0;right:0;border:0;z-index:2147483645'
        document.body.append(f)
      })
      await shot(`badge-${name}`)
      const covered = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => {
        b.scrollIntoView({ block: 'nearest' })
        const r = b.getBoundingClientRect()
        return [[r.left + 4, r.top + 4], [r.right - 4, r.bottom - 4]].some(([x, y]) => document.elementFromPoint(x, y)?.id === 'nl-badge-frame')
      }).map((b) => b.textContent))
      assert.deepEqual(covered, [], `the badge covers buttons on ${name} at ${size.width}px`)
    }
    await check('title')
    await click(/Continue/)
    for (const t of [/^Jobs/, /^People/, /^Life$/, /^You$/]) { await click(t); await check(String(t).replace(/\W/g, '').toLowerCase()) }
    await page.reload()
    await click('Settings')
    await check('settings')
    await ctx.close()
  }
}

async function otherSizes() {
  for (const size of [{ width: 320, height: 568 }, { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 844, height: 390 }, { width: 1280, height: 800 }]) {
    const wallet = { v: 1, owned: [], entries: [{ id: 'a', earned: 15, purchased: 0, reason: '', at: 0 }] }
    const a = await open(size, { run: { ...base(), streak: 12, cash: 12345 }, wallet })
    await a.shot('title')
    await a.click(/Continue/)
    await a.shot('today')
    frames.push(`${size.width}px ${await a.page.evaluate(() => new Promise<number>((done) => { const t: number[] = []; const f = (n: number) => { t.push(n); if (t.length < 40) requestAnimationFrame(f); else done(Math.round((t[39] - t[0]) / 39)) }; requestAnimationFrame(f) }))} ms`)
    for (const t of [/^Jobs/, /^Resume/, /^Life$/, /^You$/]) { await a.click(t); await a.shot(String(t).replace(/\W/g, '').toLowerCase()) }
    if (size.width < 350) { await a.page.reload(); await a.click(/^Style/) } else await a.click(/^Style/)
    await a.click('12 tickets')
    assert.equal((await a.save('settings')).theme, 'theme-sorbet')
    await a.shot('decor')
    await a.ctx.close()
    const exec = E.newRun(E.newMeta(), 'business', 'theo', 4)
    exec.job = { listing: exec.listings[0], startDay: 1, owed: 0 }
    E.enterAct2(exec, { id: 1, name: 'Studio', quirk: '', deposit: 1, rent: 100, calm: 0 })
    Object.assign(exec, { phase: 'day', slots: 4, breakChoices: [] })
    Object.assign(exec.career!, { level: 3, home: 3, hopOffer: 'zest', cuts: 3, members: makeMembers(exec, 5), goal: { id: 'loved', due: 6, done: 0 } })
    exec.career!.project = exec.career!.options[0]
    const b = await open(size, { run: exec })
    await b.click(/Continue/)
    await b.shot('director')
    await b.evening()
    await b.shot('loft')
    await b.ctx.close()
  }
}

/** Hints from People skill and saves from charm, in every kind of interview and at an event. */
async function socialHelp() {
  for (const size of [PHONE, { width: 320, height: 568 }]) {
    const settings = { guide: false, text: size.width < 350 ? 3 : 1, untimed: true }
    for (const kind of ['room', 'bot', 'group', 'star', 'skill'] as const) {
      const s = base()
      s.gear = ['cards']
      const app = E.sendApplication(s, { ...s.listings[0], company: 'crumbly' })
      Object.assign(app, { status: 'interview', day: 10 })
      s.interview = E.makeInterview(s, { type: 'job', listing: app.listing.id }, 'crumbly', 'Junior Developer', kind)
      const n = s.interview.game.rounds.length
      Object.assign(s.interview, { hints: 2, saves: Array(n).fill(true) })
      s.phase = 'interview'
      const { page, click, shot, ctx } = await open(size, { run: s, settings })
      await click(/Continue/)
      await page.getByText('People skill: 2 hints').waitFor()
      await shot(`help-${kind}-intro`)
      await click('Sit down')
      const hint = page.getByRole('button', { name: kind === 'star' ? /^Place the next card/ : /^Rule one out/ })
      await hint.click()
      if (kind === 'star') assert.equal(await page.locator('.slots button').count(), 1)
      else assert.equal(await page.locator('.replies .out').count(), 1)
      await shot(`help-${kind}-hint`)
      // Then get it wrong on purpose.
      const round = s.interview.game.rounds[0]
      if (kind === 'star') {
        for (let i = 0; i < 3; i++) await page.locator('.replies button').last().click()
        const order = await page.locator('.slots button').allTextContents()
        const right = ['S', 'T', 'A', 'R'].map((k) => (round as E.StarRound).cards.find((c) => c.part === k)!.text)
        if (order.join() === right.join()) { await page.locator('.slots button').last().click(); await page.locator('.replies button').first().click() }
        await click('Tell the story')
      } else {
        const values = 'replies' in round ? round.replies.map((x) => ('value' in x ? x.value : E.scoreReply((round as E.RoomRound).mood, x.style))) : (round as E.QuizRound).options.map((_, i) => (i === (round as E.QuizRound).answer ? 1 : 0))
        const gone = E.ruleOut(values, [])
        const wrong = values.findIndex((v, i) => !v && i !== gone)
        // Some rounds have only one wrong answer, and the hint took it.
        await page.locator('.replies button').nth(wrong >= 0 ? wrong : values.indexOf(1)).click()
        if (wrong >= 0) await page.getByText(/your charm carried it/).waitFor()
      }
      await shot(`help-${kind}-saved`)
      await ctx.close()
    }
    const s = base()
    s.skills.talk = 5
    s.networkingDay = s.day
    const { page, click, shot, save, ctx } = await open(size, { run: s, settings })
    await click(/Continue/)
    await click(/Networking event/)
    await click(/^Talk to/)
    await click(/^Rule one out \(2 hints/)
    const g = (await save('run')).networking.guests[0]
    assert.deepEqual([g.out.length, await page.locator('.topics .out').count()], [1, 1])
    await shot('help-event')
    await ctx.close()
  }
}

/** What skills open: the lists under You and Life, and second tries from composure. */
async function skillPerks() {
  for (const size of [PHONE, { width: 320, height: 568 }]) {
    const settings = { guide: false, text: size.width < 350 ? 3 : 1, untimed: true }
    const s = base()
    Object.assign(s, { phase: 'night', slots: 4, cash: 5000, energy: 100 })
    Object.assign(s.skills, { code: 5, data: 4, systems: 2, grit: 10, talk: 6 })
    const { page, click, shot, save, ctx } = await open(size, { run: s, settings })
    await click(/Continue/)
    await click(/^You$/)
    await page.locator('.skills summary').first().click()
    await page.getByText(/Level 10, Mastery: Automated yourself/).waitFor()
    await page.locator('.skills').first().scrollIntoViewIfNeeded()
    await shot('perks-skills')
    await click(/^Life$/)
    await page.getByText('Needs Systems 3').scrollIntoViewIfNeeded()
    await shot('perks-store')
    await page.locator('.gear', { hasText: 'A very loud keyboard' }).getByRole('button').click()
    assert.deepEqual((await save('run')).gear, ['keyboard'])
    // The message about it must not cover anyone's face.
    await shot('perks-bought')
    await page.getByText('Hobbies', { exact: true }).click()
    await page.getByText('Needs Systems 5').scrollIntoViewIfNeeded()
    await shot('perks-hobbies')
    await page.getByText('Online', { exact: true }).click()
    await click(/Show something you built/)
    assert.ok((await save('run')).online.followers > s.online.followers)
    await shot('perks-online')
    await page.getByText('Partner', { exact: true }).click()
    await click(/Look for a date/)
    assert.equal((await save('run')).matches[0].kind, 'radio')
    await shot('perks-partner')
    await ctx.close()

    for (const kind of ['room', 'group', 'star', 'skill'] as const) {
      const t = base()
      const app = E.sendApplication(t, { ...t.listings[0], company: 'crumbly' })
      Object.assign(app, { status: 'interview', day: 10 })
      t.interview = E.makeInterview(t, { type: 'job', listing: app.listing.id }, 'crumbly', 'Junior Developer', kind)
      const n = t.interview.game.rounds.length
      Object.assign(t.interview, { hints: 0, saves: Array(n).fill(false), retry: true })
      t.phase = 'interview'
      const x = await open(size, { run: t, settings })
      await x.click(/Continue/)
      await x.click('Sit down')
      const round = t.interview.game.rounds[0]
      if (kind === 'star') {
        const text = (k: string) => (round as E.StarRound).cards.find((c) => c.part === k)!.text
        for (const k of ['S', 'A', 'T', 'R']) await x.page.locator('.replies').getByText(text(k)).click()
        await x.click('Tell the story')
        assert.equal(await x.page.locator('.slots button').count(), 1)
      } else {
        const values = 'replies' in round ? round.replies.map((y) => ('value' in y ? y.value : E.scoreReply((round as E.RoomRound).mood, y.style))) : (round as E.QuizRound).options.map((_, i) => (i === (round as E.QuizRound).answer ? 1 : 0))
        await x.page.locator('.replies button').nth(values.findIndex((v) => !v)).click()
        await x.page.getByText(/one more try/).waitFor()
        await x.shot(`perks-retry-${kind}`)
        await x.page.locator('.replies button').nth(values.indexOf(1)).click()
        await x.page.getByRole('button', { name: 'Next' }).waitFor()
      }
      await x.shot(`perks-after-${kind}`)
      await x.ctx.close()
    }
    const p = base()
    p.networkingDay = p.day
    const q = E.reduce(p, { type: 'network' })
    q.networking!.retry = true
    const y = await open(size, { run: q, settings })
    await y.click(/Continue/)
    await y.click(/^Talk to/)
    const g = q.networking!.guests[0]
    await y.page.locator('.topics button').nth(g.topics.findIndex((k) => k !== g.interest)).click()
    await y.page.getByText(/one more try/).waitFor()
    await y.shot('perks-retry-event')
    await y.page.locator('.topics button').nth(g.topics.indexOf(g.interest)).click()
    assert.equal((await y.save('run')).contacts.length, 1)
    await y.ctx.close()
  }
}

/** Phones start sound paused. The first tap has to wake it, and an iPhone has to be told that this is a game with music. */
async function sound() {
  const { page, click, shot, ctx } = await open(PHONE)
  await page.addInitScript(() => {
    const w = window as unknown as { resumed: number; AudioContext?: typeof AudioContext }
    w.resumed = 0
    Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' }, configurable: true })
    const Real = w.AudioContext
    if (Real) w.AudioContext = class extends Real { resume() { w.resumed++; return super.resume() } }
  })
  await page.reload()
  const state = () => page.evaluate(() => { const w = window as unknown as { resumed: number }; return [w.resumed > 0 || !window.AudioContext, (navigator as unknown as { audioSession: { type: string } }).audioSession.type] })
  await page.getByRole('button', { name: /^Settings/ }).waitFor()
  assert.equal((await state())[1], 'auto')
  await click(/^Settings/)
  assert.deepEqual(await state(), [true, 'playback'])
  await click('Test the sound')
  await page.locator('.sound-test [role=status]').waitFor()
  await shot('sound-test')
  // With the music off, your own music keeps playing.
  await page.getByRole('slider', { name: 'Music' }).fill('0')
  assert.equal((await state())[1], 'ambient')
  await ctx.close()
}

/** Two jobs at once: taking the second, seeing both, quitting one, and choosing a career. */
async function manyJobs() {
  for (const size of [PHONE, { width: 320, height: 568 }, { width: 1280, height: 800 }]) {
    const s = base()
    s.job = { listing: { ...s.listings[0], id: 890, company: 'crumbly', pay: 90 }, startDay: 3, owed: 90 }
    Object.assign(E.sendApplication(s, { ...E.makeListing(s), id: 900, company: 'zest', pay: 140 }), { status: 'offer', day: 12 })
    const big = size.width < 350 ? 3 : 1
    const { page, click, shot, save, ctx, clear } = await open(size, { run: s, settings: { guide: false, text: big } })
    await click(/Continue/)
    await click(/^Jobs/)
    await shot('second-offer')
    await click('Take this job too')
    await clear().catch(() => {})
    await click(/^Today/)
    await page.getByText('Your jobs').last().scrollIntoViewIfNeeded()
    await shot('two-jobs')
    const two = await save('run')
    assert.deepEqual([two.job.listing.id, two.sideJobs[0].listing.id], [890, 900])
    await click(/^Quit Crumbly/)
    await click(/^Yes, quit/)
    assert.deepEqual([(await save('run')).job.listing.id, (await save('run')).sideJobs.length], [900, 0])
    await page.evaluate((r) => localStorage.setItem('thehunt.run', JSON.stringify(r)), { ...two, phase: 'movein', apartments: [{ id: 1, name: 'Studio', quirk: 'It hums.', deposit: 1, rent: 100, calm: 0 }] })
    await page.reload()
    await click(/Continue/)
    await page.getByText('Which job is your career?').scrollIntoViewIfNeeded()
    await shot('choose-career')
    await page.locator('dialog .choices button').nth(1).click()
    const climb = await save('run')
    assert.deepEqual([climb.career.company, climb.sideJobs[0].listing.id], ['zest', 890])
    await page.evaluate((r) => localStorage.setItem('thehunt.run', JSON.stringify(r)), { ...climb, phase: 'night', slots: 2, breakChoices: [], report: [] })
    await page.reload()
    await click(/Continue/)
    await page.getByText('On the side').scrollIntoViewIfNeeded()
    await shot('side-job')
    await ctx.close()
  }
}

/** Changing jobs in the first month, routines by day and night, eyes that stay put, and where old applications go. */
async function requests() {
  const s = base()
  s.job = { listing: { ...s.listings[0], company: 'crumbly', pay: 90 }, startDay: 3, owed: 90 }
  const statuses = ['rejected', 'offer', 'ghosted', 'sent', 'interview'] as const
  for (const [i, status] of statuses.entries()) Object.assign(E.sendApplication(s, { ...E.makeListing(s), id: 900 + i, company: status === 'offer' ? 'zest' : E.makeListing(s).company, pay: 140 }), { status, day: 12, note: status })
  s.routines = { owned: ['alerts'], active: ['alerts'] }
  s.difficulty = 'tough'
  const { page, click, shot, save, ctx, clear, evening } = await open(PHONE, { run: s })
  await click(/Continue/)
  await page.getByText('Look for another job').waitFor()
  await click(/^You$/)
  assert.equal(await page.getByRole('button', { name: /^Turn off/ }).isDisabled(), true)
  await click(/^Jobs/)
  await shot('switch')
  const order = await page.locator('.applist em').evaluateAll((all) => all.map((e) => e.className))
  assert.deepEqual([order[0], ...order.slice(1).sort()], ['sent', 'ghosted', 'rejected'])
  await click(/^Quit .* and switch$/)
  await clear().catch(() => {})
  assert.equal((await save('run')).job.listing.pay, 140)
  await click(/^Today/)
  await evening()
  await click(/^You$/)
  await click(/^Turn off/)
  assert.deepEqual((await save('run')).routines.active, [])
  await shot('routines')
  await ctx.close()
  // An interview on Tough, with the speaker's eyes watched for a few blinks.
  const t = base()
  t.difficulty = 'tough'
  const app = E.sendApplication(t, { ...t.listings[0], company: 'crumbly' })
  Object.assign(app, { status: 'interview', day: 10, prep: E.makeGame(t, 'room', 'tech') })
  const b = await open(PHONE, { run: t })
  await b.click(/Continue/)
  await b.click(/Go to your interview/)
  await b.click(/Go to the interview/)
  await b.click('Sit down')
  await b.shot('tough-room')
  const moved = await b.page.evaluate(async () => {
    const eyes = [...document.querySelectorAll('.iv-face .blink')]
    const start = eyes.map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2 })
    // Hold the animation at its closed point, where the eyes used to drop.
    for (const a of eyes.flatMap((e) => e.getAnimations())) { a.pause(); const d = Number(a.effect!.getTiming().duration); let worst = 0, at = 0; for (let t = 0; t < d; t += d / 200) { a.currentTime = t; const h = (a.effect as KeyframeEffect).target!.getBoundingClientRect().height; if (!worst || h < worst) { worst = h; at = t } } a.currentTime = at }
    return [eyes.length, Math.max(0, ...eyes.map((e, i) => { const r = e.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - start[i]) }))]
  })
  assert.ok(moved[0] > 0 && moved[1] < 1.5, `eyes move ${moved[1]}px in a blink (${moved[0]} found)`)
  await b.ctx.close()
  // Free applications left over and nothing to send them to: searching is free, even with no slots.
  const f = base()
  Object.assign(f, { slots: 0, applyCredit: 3, listings: f.listings.slice(0, 1) })
  const d = await open(PHONE, { run: f })
  await d.click(/Continue/)
  await d.click(/^Jobs/)
  await d.shot('free-search')
  await d.click('Find more listings (free)')
  await d.click('Quick Apply')
  const after = await d.save('run')
  assert.deepEqual([after.slots, after.applyCredit, after.apps.length], [0, 2, 1])
  await d.ctx.close()
  // A team, and what its morale does.
  for (const teamMorale of [25, 85]) {
    const m = base()
    m.job = { listing: m.listings[0], startDay: 1, owed: 0 }
    E.enterAct2(m, { id: 1, name: 'Studio', quirk: '', deposit: 1, rent: 100, calm: 0 })
    Object.assign(m, { phase: 'day', slots: 4, breakChoices: [] })
    Object.assign(m.career!, { level: 1, teamMorale, members: makeMembers(m, 3) })
    const c = await open(PHONE, { run: m })
    await c.click(/Continue/)
    await c.page.locator('.stats').getByText('Team').waitFor()
    await c.page.locator('.team-card').scrollIntoViewIfNeeded()
    await c.shot(`team${teamMorale}`)
    await c.ctx.close()
  }
}

const SCENARIOS: Record<string, () => Promise<void>> = { requests, firstRun, offline, interviewing, networkingAndYou, failAndReturn, climb, newChoices, friendsAndReviews, savesAndRecovery, hostBadge, otherSizes, keyboardOnly, controllerOnly, comfort, dailyCouch, newGamePlus, lifeOutside, secondMonth, manyJobs, sound, socialHelp, skillPerks }
// Name some scenarios to run only those: npm run e2e -- climb firstRun
const chosen = Object.keys(SCENARIOS).filter((k) => process.argv.length < 3 || process.argv.includes(k))
// A few at a time. All at once starves a small machine, and screens stop drawing long enough for taps to time out.
const results: PromiseSettledResult<void>[] = []
const queue = chosen.map((k, i) => [k, i] as const)
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [name, i] = next
    const began = Date.now()
    let timer: NodeJS.Timeout
    const limit = new Promise<never>((_, no) => { timer = setTimeout(() => no(new Error('still running after 3 minutes')), 180_000) })
    ;[results[i]] = await Promise.allSettled([Promise.race([SCENARIOS[name](), limit])])
    clearTimeout(timer!)
    console.log(`${results[i].status === 'fulfilled' ? 'ok  ' : 'FAIL'} ${name} ${Math.round((Date.now() - began) / 1000)} s`)
  }
}))
await browser.close()
server.httpServer.close()
results.forEach((r, i) => { if (r.status === 'rejected') console.log('FAIL', chosen[i], r.reason) })
if (frames.length) console.log('     time per frame:', frames.join(', '))
for (const p of new Set(problems)) console.log('PROBLEM', p)
process.exit(problems.length || results.some((r) => r.status === 'rejected') ? 1 : 0)
