# The Hunt: Job Hunt Tycoon

You have been laid off and lost your apartment. A friend lends you a couch for 30 days, and for 30 more if you earn them. Find a job, find a home, then climb from entry level to executive.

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

- **Day and night.** Four slots by day and four by night. Each job takes one day slot, and you can hold several at once, even after you move out. Act 2 turns days into weeks. Every morning brings an upgrade to choose, and every evening an encounter.
- **Two months.** After day 30 you stay if your friend's patience is 85 or more, or move in with a contact you wrote to on three evenings. Each host has their own perk.
- **Multipliers.** The store, three hobbies, followers on Thrilled, and a partner all multiply pay, study, charm, rest, and work, and each other. They also unlock extra slots and special powers.
- **People skill and charm.** People skill gives hints that rule out wrong answers in interviews and at events. Charm can save a wrong answer, and both followers and charm raise the odds of a post.
- **Skills open things.** Every skill adds something at every level, puts an item in the store at level 3, opens routines, posts, hobbies, or partners after that, and gives a big bonus at level 10. Composure also gives second tries and patience in salary talks.
- **Bottleneck to automation.** Do a chore by hand often enough and it can become a routine, in both acts. Routine slots are limited, routines change only at night, and one that runs for six days or weeks gets half as strong again.
- **Run, fail, learn.** The first run is rarely enough. Experience buys permanent Life Lessons for the next couch, and each friend has a three-part story that ends in a lasting perk.
- **The climb.** Projects, a rival at every level, quarterly goals, a team whose morale helps or hurts you, and layoffs you can see coming.

## Where things are

| Folder | Contents |
|---|---|
| `src/engine` | All rules, as one pure function: `reduce(state, action)`. No browser code. |
| `src/content` | Jobs, companies, events, questions, friend stories, achievements. Mostly text, safe to edit. |
| `src/economy` | Golden Ticket wallet and the catalog of things they buy |
| `src/platform` | Saving, sound, vibration, back button, purchases: the parts that touch the device |
| `src/ui` | Screens, mini-games, and the drawn rooms. `fx.ts` turns each change in the game into sound and motion. |

### Controls and comfort

Everything can be played by touch, keyboard, or controller. `platform/input.ts` moves focus between whatever controls are on screen, so new screens work without extra code. Put answers in `.choices` or `.replies` to give them number keys. Text size, contrast, motion, and animation speed are attributes on the root element, set in `ui/comfort.ts`.

### New Game+

Reaching executive opens the AI job market. It is a flag on the run (`ai`), chosen on the new run screen and selected by default until the player goes back to classic. Its numbers are in `engine/ai.ts` and its writing is in `content/ai.ts`.

- **Fake listings:** a quarter of the board. Each uses a blurb from `GHOST_BLURBS`, and no real one does. A contact at the company also gives it away.
- **Screener and AI writing:** both are parts of the reply chance, so the "Why?" panel explains them.
- **Bot interviews:** the first round. A label hints at the style the bot likes, and one update changes it.
- **At work:** AI rivals, riskier layoffs, and standing that fades faster.

Bots play it with `playPlus` in `tests/bots.ts`, from the save of someone who has just won. Experts find a home on about 4 in 10 first tries, against nearly every time in a classic run from the same save. Typical players rarely do on the first try. Everyone wins within 12 tries.

### Daily couch and twists

`engine/daily.ts` turns a date into the same starting run for everyone, without a server. Adding a friend, twist, shift, or company changes past days, so expect old results to stop being comparable after a content update. Twists are data in `engine/twists.ts`.

### Tuning difficulty

The main dials are:

- `DEPOSITS` in `engine/difficulty.ts`: what a first home costs
- `BAR`, `PILE`, `PLAY_POINTS`, `PREP_POINTS`, and `PRACTICE` in `engine/hiring.ts`: replies and interviews
- `BIG_DAYS` in `engine/act1.ts` and `content/upgrades.ts`: which mornings bring a big upgrade, and what the everyday ones give
- `CHARM`, `FAME_ODDS`, and `HINT_LEVELS` in `engine/social.ts`: saved answers, post odds, and hints
- `SKILL_PERKS` in `content/mastery.ts`, and `needs` on any item, routine, post, hobby, or partner: what each skill opens
- `RETRY` in `engine/social.ts`: second tries from composure
- `WEAR` and `PATIENCE` in `engine/helpers.ts`: what each night takes from morale and from your host
- `JUGGLE` and `maxJobs` in `engine/helpers.ts`: what extra jobs cost, and how many fit in a day
- `STAGE_DAY`, `STAY_PATIENCE`, and `FRIEND_TALKS` in `engine/life.ts`: what a second month takes
- `GEAR`, `HOBBIES`, `FAME`, `POSTS`, `PARTNERS`, and `HOSTS` in `content/life.ts`: every multiplier and power. `multi` in `engine/helpers.ts` adds them up
- `ROUTINES` in `content/routines.ts` and `engine/routines.ts`: what runs by itself, and how it unlocks
- `TEAM` in `engine/act2.ts`: what high and low team morale do
- `SHIFTS` in `content/shifts.ts`: what each gig pays and gives
- `DEEP` in `engine/reducer.ts`: how much a practice question is worth
- `PROMOTION` in `engine/act2.ts`, and the rival and layoff numbers in `engine/rivals.ts`

Gentle and Tough are sets of modifiers in `engine/difficulty.ts`. `makeGame` in `engine/hiring.ts` also gives Tough more answers, more rounds, harder questions, and no labels.

Rooms bought with Golden Tickets give a small bonus (`mods` in `economy/catalog.ts`). Daily couches ignore it, so that everyone plays the same day.

The targets below are for Standard.

Run `npm run balance` after changing one. A typical bot should find a home on about 5 to 15% of first runs, and around run 3 to 5 on average. An expert bot, which plans everything and plays the mini-games almost perfectly, should manage it nearly every time. Both should lose some of their Act 2 attempts, about 5 to 20%.

### Changing what is saved

Raise `SAVE_VERSION` in `engine/helpers.ts`, upgrade old saves in `migrateRun` in `engine/meta.ts`, and add a fixture next to `tests/fixtures/save-v1.json`.

## Web release

The game is live at https://job-hunt-tycoon.netlify.app, on the Netlify site `job-hunt-tycoon`. `netlify.toml` holds the build, caching, and security headers. The browser tests run under the same content policy, so a blocked script or font fails the checks.

`scripts/share.mjs` takes the picture shown when someone shares the link.

## iPhone and Android apps

The app projects are in `ios/` and `android/`. They hold the same game, with saves in native storage, the phone's share sheet, and vibration.

The `Apps` check on GitHub builds both after a merge to `main`, or when started by hand from the Actions tab, and plays them, Android in an emulator and iPhone in Apple's simulator. Open a finished run to download `the-hunt-android-test-app`, which installs on an Android phone.

To run them yourself, use Node 24 or newer. iPhone needs a Mac with Xcode 26 or newer, and Android needs Android Studio.

```bash
npm ci
```
```bash
npm run mobile:sync
```
```bash
npx cap open ios
```
```bash
npx cap open android
```

Run `npm run mobile:sync` again after every change to the game. `node scripts/icons.mjs` redraws every icon and launch image from `public/icon.svg`.

Before the first store release:

- **App ID:** confirm `com.charlescreativecontent.thehunt` in `capacitor.config.ts`. It can't change after release.
- **Signing:** choose your Apple team in Xcode, and create an upload key in Android Studio. Keep the key out of this repository and back it up.
- **Version:** raise the version and build number in each project for every upload.

## Payments

Nothing is for sale yet. See [docs/PAYMENTS.md](docs/PAYMENTS.md).
