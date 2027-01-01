import { expect, test } from 'vitest'
import { makeStore } from '../src/platform/storage'

function disk(start: Record<string, string> = {}) {
  const files = { ...start }
  return { files, get: async (k: string) => files[k] ?? null, set: async (k: string, t: string) => void (files[k] = t) }
}
const ok = (v: unknown) => typeof (v as { n?: number }).n === 'number'

test('every save keeps the one before it', async () => {
  const d = disk()
  const s = makeStore(d)
  await s.save('run', { n: 1 })
  await s.save('run', { n: 2 })
  expect(JSON.parse(d.files['thehunt.run'])).toEqual({ n: 2 })
  expect(JSON.parse(d.files['thehunt.run.bak'])).toEqual({ n: 1 })
})
test.each(['{"n":', '{"other":1}'])('a damaged save falls back to the backup: %s', async (text) => {
  const d = disk({ 'thehunt.run': text, 'thehunt.run.bak': '{"n":1}' })
  const s = makeStore(d)
  expect(await s.load('run', ok)).toEqual({ value: { n: 1 }, state: 'restored' })
  expect(d.files['thehunt.run.damaged']).toBe(text)
  await s.save('run', { n: 5 })
  expect(d.files['thehunt.run.bak'], 'the damaged copy never becomes the backup').toBe('{"n":1}')
})
test('says so when both copies are damaged, and stays quiet when there was never a save', async () => {
  expect(await makeStore(disk({ 'thehunt.meta': 'x' })).load('meta', ok)).toEqual({ value: null, state: 'lost' })
  expect(await makeStore(disk()).load('meta', ok)).toEqual({ value: null, state: 'ok' })
})
test('a cleared run stays cleared', async () => {
  const d = disk()
  const s = makeStore(d)
  await s.save('run', { n: 1 })
  await s.save('run', null)
  expect(await makeStore(d).load('run', ok)).toEqual({ value: null, state: 'ok' })
})
test('erasing everything also empties the spare copies', async () => {
  const d = disk({ 'thehunt.wallet.damaged': 'x' })
  const s = makeStore(d)
  await s.save('wallet', { n: 1 })
  await s.save('wallet', { n: 2 })
  await s.eraseCopies('wallet')
  expect(d.files['thehunt.wallet.bak']).toBe('null')
  expect(d.files['thehunt.wallet.damaged']).toBe('null')
})
