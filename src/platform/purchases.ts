/**
 * The one place real money will enter the game. Players buy tickets here, then spend tickets on content,
 * so no screen or catalog entry ever needs to know which store was used.
 *
 * Later: a Stripe provider on the web, and an App Store / Google Play provider in the apps.
 * docs/PAYMENTS.md has the steps.
 */
export interface TicketPack {
  id: string
  tickets: number
  /** Already formatted for the player's region by the store. */
  price: string
}
export type PurchaseResult =
  | { status: 'paid'; receiptId: string; tickets: number }
  | { status: 'cancelled' }
  | { status: 'failed'; message: string }

export interface PurchaseProvider {
  available(): boolean
  packs(): Promise<TicketPack[]>
  buy(packId: string): Promise<PurchaseResult>
  /** Receipts already paid for, so a new device can be credited. */
  restore(): Promise<{ receiptId: string; tickets: number }[]>
}

const unavailable: PurchaseProvider = {
  available: () => false,
  packs: async () => [],
  buy: async () => ({ status: 'failed', message: 'Tickets are not for sale yet.' }),
  restore: async () => [],
}
export const purchases: PurchaseProvider = unavailable
