// Plays the built game in a real browser. Run `npm run build` first, then `npm run e2e`.
// Needs Playwright with Chromium (global or local). Screenshots go to tests/e2e/output.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import * as E from '../../src/engine'
import type { RunState } from '../../src/engine'

const { chromium } = createRequire(import.meta.url)('playwright')
const OUT = 'tests/e2e/output'
mkdirSync(OUT, { recursive: true })
const server = await preview({ preview: { port: 4179, strictPort: true } })
const url = 'http://localhost:4179/'
const browser = await chromium.launch()
const problems: string[] = []

async function open(size: { width: number; height: number }, saves: Record<string, unknown> = {}) {
  const ctx = await browser.newContext({ viewport: size, hasTouch: size.width < 800 })
  ctx.setDefaultTimeout(8000)
  const page = await ctx.newPage()
  page.on('console', (m: any) => m.type() === 'error' && problems.push(m.text()))
  page.on('pageerror', (e: Error) => problems.push(String(e)))
  await page.goto(url)
  await page.evaluate((s: Record<string, unknown>) => { for (const k in s) localStorage.setItem(`thehunt.${k}`, JSON.stringify(s[k])) }, saves)
  if (Object.keys(saves).length) await page.reload()
  const click = async (name: string | RegExp) => page.getByRole('button', { name }).first().click()
  const shot = async (name: string) => {
    await page.waitForTimeout(450)
    const wide = await page.evaluate(() => {
      const bad = [...document.querySelectorAll('body *')].filter((e) => !e.closest('svg') && !e.closest('pre') && e.getBoundingClientRect().right > innerWidth + 1)
      return bad.slice(0, 3).map((e) => `${e.tagName}.${e.className}`)
    })
    if (wide.length) problems.push(`${name} at ${size.width}px overflows: ${wide.join(', ')}`)
    const small = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5) && !b.closest('.slots') }).map((b) => b.textContent))
    if (small.length) problems.push(`${name}: touch targets under 44px: ${small.join(' | ')}`)
    await page.screenshot({ path: `${OUT}/${name}-${size.width}.png` })
  }
  const save = (slot: string) => page.evaluate((k: string) => JSON.parse(localStorage.getItem(k)!), `thehunt.${slot}`)
  return { page, click, shot, save, ctx }
}
const base = () => {
  const s = E.newRun(E.newMeta(), 'tech', 'sam', 11)
  Object.assign(s, { phase: 'day', slots: 3, breakChoices: [], breaks: ['blazer'], day: 9 })
  return s
}
const PHONE = { width: 390, height: 844 }

async function firstRun() {
  const { page, click, shot, save, ctx } = await open(PHONE)
  await shot('title')
  await click('Start the hunt')
  await shot('story')
  for (const b of ['Next', 'Next', 'Move in']) await click(b)
  await page.getByRole('radio', { name: /Creative/ }).click()
  await shot('newrun')
  await click('Start day one')
  await shot('break')
  await page.locator('dialog .choices button').first().click()
  await shot('morning')
  await click('Get up')
  await click(/Search the board/)
  await shot('today')
  await click(/^Jobs/)
  await shot('jobs')
  await click('Quick Apply')
  assert.equal((await save('run')).apps.length, 1)
  await click(/Head home/)
  await shot('night')
  await page.getByRole('button', { name: /^Study Design/ }).click()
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
  // Offline: the service worker should serve the whole game.
  await page.evaluate(() => navigator.serviceWorker.ready)
  await ctx.setOffline(true)
  await page.reload()
  await page.getByRole('button', { name: /Continue: day 2/ }).waitFor()
  await ctx.close()
}

async function interviewing() {
  for (const round of [1, 2] as const) {
    const s = base()
    for (const k in s.skills) s.skills[k as E.SkillId] = 8
    const app = E.sendApplication(s, { ...s.listings[0], company: 'crumbly' })
    Object.assign(app, { status: 'interview', round, day: 10, note: 'Interview' })
    const { page, click, shot, save, ctx } = await open(PHONE, { run: s })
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
    await page.getByRole('status').getByText(round === 1 ? /You passed/ : /made you an offer/).waitFor()
    const done = await save('run')
    assert.equal(done.apps[0].status, round === 1 ? 'interview' : 'offer')
    if (round === 2) {
      await shot('offer')
      await click('Accept')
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
  Object.assign(s, { day: 30, phase: 'night', slots: 0, cash: 640, milestones: ['firstApply', 'firstInterview', 'saved500'] })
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
  s.cash = 4000
  const { page, click, shot, save, ctx } = await open(PHONE, { run: s })
  await click(/Continue/)
  await click(/View apartments/)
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
  const up = (await save('run')) as RunState
  assert.equal(up.career!.level, 1)
  assert.ok((await save('wallet')).entries.some((e: { id: string }) => e.id === 'first:level1'))
  await page.locator('dialog .choices button').first().click()
  await click(/Head home/)
  await shot('evening')
  await ctx.close()
}

async function otherSizes() {
  for (const size of [{ width: 320, height: 568 }, { width: 430, height: 932 }, { width: 1280, height: 800 }]) {
    const wallet = { v: 1, owned: [], entries: [{ id: 'a', earned: 15, purchased: 0, reason: '', at: 0 }] }
    const a = await open(size, { run: base(), wallet })
    await a.shot('title')
    await a.click(/Continue/)
    await a.shot('today')
    for (const t of [/^Jobs/, /^Resume/, /^You$/]) { await a.click(t); await a.shot(String(t).replace(/\W/g, '').toLowerCase()) }
    await a.click(/Decor/)
    await a.click('12 tickets')
    assert.equal((await a.save('settings')).theme, 'theme-sorbet')
    await a.shot('decor')
    await a.ctx.close()
    const exec = E.newRun(E.newMeta(), 'business', 'theo', 4)
    exec.job = { listing: exec.listings[0], startDay: 1, owed: 0 }
    E.enterAct2(exec, { id: 1, name: 'Studio', quirk: '', deposit: 1, rent: 100, calm: 0 })
    Object.assign(exec, { phase: 'day', slots: 3, breakChoices: [] })
    Object.assign(exec.career!, { level: 3, team: 6, home: 3, hopOffer: 'zest' })
    const b = await open(size, { run: exec })
    await b.click(/Continue/)
    await b.shot('director')
    await b.click(/Head home/)
    await b.shot('loft')
    await b.ctx.close()
  }
}

const results = await Promise.allSettled([firstRun(), interviewing(), networkingAndYou(), failAndReturn(), climb(), otherSizes()])
await browser.close()
server.httpServer.close()
results.forEach((r, i) => console.log(r.status === 'fulfilled' ? 'ok  ' : 'FAIL', ['first run, reload, offline', 'interviews and offer', 'networking', 'fail, learn, run again', 'move in and promotion', 'other screen sizes'][i], r.status === 'rejected' ? r.reason : ''))
for (const p of new Set(problems)) console.log('PROBLEM', p)
process.exit(problems.length || results.some((r) => r.status === 'rejected') ? 1 : 0)
