import { expect, test } from 'vitest'
import { CATALOG } from '../src/economy/catalog'
import { balance, buy, credit, migrateWallet, newWallet } from '../src/economy/wallet'

const item = { id: 'x', price: 10, name: 'X' }

test('the same id is only ever paid once', () => {
  let w = credit(newWallet(), 'purchased', 'receipt-1', 50, 'pack')
  w = credit(w, 'purchased', 'receipt-1', 50, 'pack')
  expect(balance(w)).toEqual({ earned: 0, purchased: 50, total: 50 })
})
test('bad amounts are refused', () => {
  for (const n of [0, -5, 1.5, NaN]) expect(balance(credit(newWallet(), 'earned', 'a', n, '')).total).toBe(0)
})
test('cannot overspend or buy twice', () => {
  const poor = credit(newWallet(), 'earned', 'a', 9, '')
  expect(buy(poor, item)).toBe(poor)
  const once = buy(credit(poor, 'earned', 'b', 20, ''), item)
  expect(balance(once).total).toBe(19)
  expect(buy(once, item)).toBe(once)
})
test('earned tickets are spent before purchased ones', () => {
  let w = credit(newWallet(), 'earned', 'a', 4, '')
  w = credit(w, 'purchased', 'b', 20, '')
  expect(balance(buy(w, item))).toEqual({ earned: 0, purchased: 14, total: 14 })
})
test('unreadable wallets fall back to empty', () => {
  for (const bad of [null, 'x', { entries: 3 }]) expect(migrateWallet(bad)).toEqual(newWallet())
})
test('catalog ids are unique and every theme has colors', () => {
  expect(new Set(CATALOG.map((c) => c.id)).size).toBe(CATALOG.length)
  for (const c of CATALOG) if (c.kind === 'theme') expect(c.theme).toBeTruthy()
})
