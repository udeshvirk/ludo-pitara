# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Shared context for all agents

Read `AGENTS.md` and `MEMORY.md` at the start of work. `MEMORY.md` holds the
user’s latest design decisions, rejected directions, published state, and
validation limits. Update it when those decisions change.

## What this is

Ludo Pitara — a React 19 + TypeScript + Vite PWA hosted on Cloudflare Pages
(`ludopitara.starquill.org`, served from the domain root). Two single-device games: Ludo and
Snakes & Ladders, with optional CPU opponents, plus standalone Dice mode. No backend, no runtime
network calls — sounds are synthesised in WebAudio so the app is fully
offline once installed.

Stack: React 19, Vite 8, Zustand, framer-motion, react-router-dom,
vite-plugin-pwa, Tailwind 4.

Licensed MIT (see `LICENSE`). Public repo, intentionally permissive —
fine to suggest changes that broaden adoption (e.g. better docs,
shareable links) without worrying about leaking proprietary IP.

## Commands

```bash
npm run dev                # Vite dev server
npm run build              # tsc -b && vite build → dist/  (the pre-push gate)
npm run build:itch         # itch.io upload → ludo-pitara-itch.zip (see itch/README.md)
npm test                   # vitest run (full suite, ~300 ms)
npm run test:watch         # vitest watch
npm test -- src/lib/persist.test.ts   # run a single test file
npm test -- -t "partial name"         # run tests matching a name
npm run lint               # eslint .
npm run preview            # serve dist/
```

`npm run build` is the authoritative type-check. **Do not substitute
`tsc --noEmit`** — the project uses `tsc -b` (project references) which
is stricter and catches `noUnusedLocals` / unused imports that
`--noEmit` lets through. Run `npm run build` before pushing.

Pre-commit hook (`.husky/pre-commit`) runs `lint-staged` (eslint --fix
on staged `.ts/.tsx`) and `npm test`. The CI workflow
(`.github/workflows/`) runs lint + test + build on every PR and pushes
to main. Cloudflare Pages (Git-connected, project `ludo-pitara`) builds
and deploys the game on every push to main. On main, CI also deploys
`scripts/build-redirect.mjs` to GitHub Pages so the old
`udeshvirk.github.io/ludo-pitara` address redirects. There is no `deploy` script.

## Architecture

`ARCHITECTURE.md` in the repo root is the authoritative tour — read it
before making non-trivial changes. Highlights worth knowing up front:

- **State**: four Zustand stores. `useFlow` (cross-screen setup —
  chosen game, players, options), `useLudoStore`, `useSNLStore`,
  `useSettings`. Each game store subscribes to itself and snapshots
  to `localStorage` under the `ludopitara.v1.` prefix (`src/lib/persist.ts`).
  Transient fields (`isRolling`, `flyingCaptures`, `sliding`) are zeroed
  in the snapshot so a refresh mid-animation can't restore a broken
  in-flight state.
- **Setup pipeline**: `Splash → GameSelect → PlayerSetup → game page`.
  Game pages read `useFlow` on mount and call the per-game store's
  `initGame()`. Bots are per-slot via the Human/Bot toggle on each
  PlayerSetup row.
- **Code layout**: each game lives in `src/games/<game>/` — `store.ts`
  (Zustand + chained-timeout animation), `types.ts`, `constants.ts`,
  `timing.ts`, `components/`. Ludo's rules are pure functions in
  `moves.ts` (move outcome, captures, game-over) and `cpu.ts`
  (`pickCpuToken`); keep new rule logic in pure modules rather than the store.
  SNL's board layout comes from `snl/generator.ts`, which picks each
  snake/ladder from fixed inclusive cell ranges — preserve that
  range-based placement when changing board art. Tests are colocated
  `*.test.ts` files run by Vitest in the `node` environment (no jsdom),
  so only pure modules are unit-tested; verify UI/animation changes in
  the browser. Route pages are in `src/pages/` (routes in `App.tsx`).
- **Routing** uses a data router (`createHashRouter` in `main.tsx`, with
  `App`'s own `<Routes>` under a `*` route) so game pages can catch the
  phone's Back button: `useBackGuard` / `useWakeLock` in
  `src/lib/useGameGuards.ts` hold Back for the "Leave the game?" prompt and
  keep the screen on while a game is in progress.
- **Dice mode** (`/dice`, `src/pages/DiceGame.tsx`) is a standalone
  tap-to-roll die with local component state only — no store, no
  `useFlow`, no persistence. `GameId` in `useFlow` is still just
  `'ludo' | 'snl'`.
- **Game-rules options system**: per-game toggles
  (`ludo.oneTokenOut`, `ludo.firstHomeWins`, `ludo.cpuDifficulty`,
  `ludo.partners`, `snl.autoStart`; types + `DEFAULT_OPTIONS` in
  `src/games/flow/store.ts`) live on
  `useFlow.options`, are forwarded into the per-game store at
  `initGame` time, and are persisted to `lastSetup` so they pre-fill on
  the next session. When adding a new option, thread it through all
  four points (FlowPlayer types → useFlow → initGame signature → store
  field) and update the PlayerSetup UI.
- **Ludo partner mode** (`ludo.partners`): forces 4 seats in two
  diagonal teams (blue+green vs red+yellow). A seat's `team` is set
  only when partners is on, so store code checks
  `player.team !== undefined`. On its turn a team may move either
  colour; teammates' tokens are friendly (no capture), the team wins
  only with all 8 tokens home, and `firstHomeWins` is ignored.
  When teammate tokens of different colours share a cell and both can
  move, tapping the cell opens a colour-picker popup (`LudoCells.tsx`).
- **Animation = cell-by-cell walk + framer-motion `layoutId`**. The
  move action chains `setTimeout(..., 90 ms)` updates to `pathIndex` /
  `position` one cell at a time. `layoutId` tweens the motion element
  between renders. **The tween duration on the motion element must
  match the step interval (90 ms)** — longer durations look smoother
  in isolation but visually cut corners on multi-cell walks because
  the tween is re-aimed before reaching its target. Both are linear.
  All gameplay delays are named constants in `src/games/<game>/timing.ts`
  (`LUDO_TIMING.cellStepMs` etc.) — change them there, not inline.
- **`actionGen` generation counter** (Ludo store): module-level int
  bumped on `rollDice` / `selectToken` / `resetGame`. Every chained
  `setTimeout` captures the gen at start and bails before doing work
  if it's stale. Without it, Reset mid-walk or mid-animation navigation
  races with pending timeouts. If you add a new chained-setTimeout
  flow, gate it with `stillCurrent(myGen)` too.
- **Three animation layers** — cell walk, snake/ladder slide (SNL),
  capture-arc flight (Ludo). Each uses `layoutId` / `keyframes`
  differently and is tuned to feel right; consolidating risks
  regressing the feel. Capture/safe/home/snake/ladder flourishes go
  through `src/lib/gameMoments.ts`, a presentation-only store that is
  never persisted or used to advance gameplay.
- **Stats**: `src/lib/stats.ts` — single localStorage blob with
  per-game `byPlayer` maps and a capped `recent` list. The shared
  `useRecordOnFinish` hook handles the once-per-game dedupe.

## Conventions and gotchas

- **Visual conflicts: fill, don't hide.** When a colour/identity
  collision happens (e.g. an empty Ludo yard, a name clash), substitute
  or randomize the conflicting element rather than hiding it. Keep the
  visual real-estate filled.
- **English-only UI**; turn status belongs inside the player card; coin tokens
  (not pawn-shape); default colour order is fixed; CPU players are
  named "Bot N".
- **Layout sizing**: `useLayoutMode` (`src/lib/useLayout.ts`) drives
  breakpoints; game pages use a height-primary aspect-ratio calc so the
  board fits between the player rows. Both boards stay square on every device;
  do not restore SNL’s old 5:6 phone aspect ratio. Landscape widths ≥640px
  use side rails.
- Fonts (Fredoka, Inter) are self-hosted from `@fontsource-variable`
  via `src/fonts.css`, Latin + Latin-ext subsets only. Don't import
  Fontsource's own CSS (it ships every script subset into the
  precache), and don't re-add Google Fonts: the app makes no
  third-party requests, which the install page advertises.
- Sounds are WebAudio-synthesised in `src/lib/sound.ts`. To add a
  sound, write a `play*` function there and call it from the relevant
  game store at the appropriate moment.
- The PWA service worker is generated by `vite-plugin-pwa` at build
  time; icons are pre-generated by `scripts/gen-icons.mjs` via the
  `prebuild` script.
- `/#/install` is the public install guide shared on social media
  (platform detection in `lib/install.ts`). The social preview card
  `public/og-image.png` is regenerated by hand with
  `node scripts/gen-og.mjs` after refreshing `public/screenshots/`.
