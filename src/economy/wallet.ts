/**
 * Golden Tickets. The wallet is an append-only list of entries, never a bare number, so that:
 *  - the same reward or receipt can't be paid twice (ids are unique),
 *  - purchased and earned tickets stay separate, which refunds and store rules need.
 * It is stored on the device for now. Move it to a server before selling tickets: see docs/PAYMENTS.md.
 */
export interface Entry {
  id: string
  earned: number
  purchased: number
  reason: string
  at: number
}
export interface Wallet {
  v: number
  entries: Entry[]
  owned: string[]
}
export const newWallet = (): Wallet => ({ v: 1, entries: [], owned: [] })

export function balance(w: Wallet) {
  let earned = 0
  let purchased = 0
  for (const e of w.entries) {
    earned += e.earned
    purchased += e.purchased
  }
  return { earned, purchased, total: earned + purchased }
}

/** Adds tickets. Returns the same wallet if this id was already paid. */
export function credit(w: Wallet, source: 'earned' | 'purchased', id: string, amount: number, reason: string, at = Date.now()): Wallet {
  if (!Number.isInteger(amount) || amount <= 0 || w.entries.some((e) => e.id === id)) return w
  return { ...w, entries: [...w.entries, { id, reason, at, earned: source === 'earned' ? amount : 0, purchased: source === 'purchased' ? amount : 0 }] }
}

/** Buys a catalog item. Earned tickets are spent first. Returns the same wallet if it can't be bought. */
export function buy(w: Wallet, item: { id: string; price: number; name: string }, at = Date.now()): Wallet {
  const b = balance(w)
  if (w.owned.includes(item.id) || b.total < item.price) return w
  const earned = Math.min(b.earned, item.price)
  return {
    ...w,
    owned: [...w.owned, item.id],
    entries: [...w.entries, { id: `buy:${item.id}`, earned: -earned, purchased: -(item.price - earned), reason: item.name, at }],
  }
}

export function migrateWallet(raw: unknown): Wallet {
  const w = raw as Partial<Wallet> | null
  return w && Array.isArray(w.entries) && Array.isArray(w.owned) ? { v: 1, entries: w.entries, owned: w.owned } : newWallet()
}
