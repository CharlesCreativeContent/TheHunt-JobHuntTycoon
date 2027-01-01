# The Hunt: Job Hunt Tycoon

You have been laid off and lost your apartment. A friend lends you a couch for 30 days. Find a job, find a home, then climb from entry level to executive.

A browser game built to be wrapped for iOS and Android. It runs offline and needs no server.

## Run it

```bash
npm install
```
```bash
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Type-checks and builds to `dist/` |
| `npm test` | Engine, wallet, and balance tests |
| `npm run e2e` | Plays the built game in Chromium (run `build` first; needs Playwright) |
| `npm run balance` | Bots play hundreds of careers and print how hard the game is |

## How it plays

- **Day and night.** Three slots by day, two by night. Act 2 turns days into weeks.
- **Bottleneck to automation.** Do a chore by hand often enough and it can become a routine. Routine slots are limited.
- **Run, fail, learn.** The first run is rarely enough. Experience buys permanent Life Lessons for the next couch.

## Where things are

| Folder | Contents |
|---|---|
| `src/engine` | All rules, as one pure function: `reduce(state, action)`. No browser code. |
| `src/content` | Jobs, companies, events, questions, lessons. Mostly text, safe to edit. |
| `src/economy` | Golden Ticket wallet and the catalog of things they buy |
| `src/platform` | Saving, back button, purchases: the parts that differ between web and apps |
| `src/ui` | Screens, mini-games, and the drawn rooms |

### Tuning difficulty

The main dials are the deposit (`viewApartments` in `engine/reducer.ts`), the interview pass mark (`interviewEdge` in `engine/hiring.ts`), and `PROMOTION` in `engine/act2.ts`. Run `npm run balance` after changing one. Aim for about 5% of first runs ending with a home, and a typical first home around run 3 to 5.

## Wrap it for iOS and Android

Capacitor is already configured. These commands need Node 24 or newer. iOS also needs a Mac with Xcode, and Android needs Android Studio.

```bash
npm install @capacitor/ios @capacitor/android
```
```bash
npx cap add ios
```
```bash
npx cap add android
```
```bash
npm run mobile:sync
```

Then open each project with `npx cap open ios` or `npx cap open android`.

Before the first store build, confirm `appId` in `capacitor.config.ts`, because it can't change after release. `assets/icon.png` is a 1024px source icon. Lock the app to portrait in each native project.

## Payments

Nothing is for sale yet. See [docs/PAYMENTS.md](docs/PAYMENTS.md).
