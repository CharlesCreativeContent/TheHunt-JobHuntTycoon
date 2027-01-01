# Adding payments

Players never buy content with money. They get Golden Tickets, by playing or later by buying them, and spend tickets on content.

```
money -> PurchaseProvider -> wallet.credit('purchased') -> tickets -> catalog item
play  -> milestones       -> wallet.credit('earned')    -> tickets -> catalog item
```

## What exists now

- `src/economy/wallet.ts`: a list of entries with unique ids. The same receipt can't be credited twice. Earned and purchased tickets are counted separately, and earned ones are spent first.
- `src/economy/catalog.ts`: what tickets buy. Priced in tickets only.
- `src/platform/purchases.ts`: the `PurchaseProvider` interface, with a placeholder that sells nothing. No screen uses it yet.

## Add content

Add an entry to `CATALOG`. A `theme` works right away. The `path` and `coaching` kinds are reserved names: the game does not yet unlock anything for them. Keep to one rule: nothing bought may change the odds of a run.

## Before selling tickets

1. **Accounts and a server wallet.** Today's wallet is on the device, where anyone can edit it, and it is lost with the device. Keep the same entry format, but make the server the only place that writes it.
2. **Credit from the server.** Never credit because the browser says a payment worked. Credit when the payment service confirms it to your server, using its payment id as the entry id.
3. **Refunds.** Add a negative `purchased` entry on the server with its own id. Decide what happens if the tickets are already spent. `credit()` refuses negative amounts on purpose, so this needs its own function.

## Stripe on the web

1. The client asks your server for a Checkout Session for a pack id. The server sets the price.
2. Stripe sends a signed webhook to your server when the payment completes. Verify the signature, then credit.
3. Write a provider that opens Checkout and reads the wallet back from the server.

## In the iOS and Android apps

Apple and Google generally require their own billing for digital currency used inside an app. There are exceptions that vary by country and change often, so check both policies before launch. Use a store billing provider inside the apps and Stripe on the web. Choose between them with `Capacitor.isNativePlatform()`, as `storage.ts` does.

Also check whether tickets bought on one platform may be spent on another, how each store treats expiry of purchased currency, and the sales tax that applies to you.

## Copied saves

Settings can copy a whole save as text, including the wallet. That is fine while tickets are only earned. Before selling tickets, leave purchased entries out of `exportSave` and `importSave` in `src/ui/store.ts` and restore them from the server, or one purchase could be copied to many devices.
