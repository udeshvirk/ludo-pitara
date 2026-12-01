# Shared project memory

Read this file alongside `AGENTS.md` and `ARCHITECTURE.md` before changing
Ludo Pitara. This is repository-level context for all coding agents;
`CLAUDE.md` points here as well. New explicit user instructions take precedence.

## Product and design decisions

- “For kids” means engaging animation, magical moments, and readable play.
  It does **not** mean childish artwork, smiling characters, easier rules,
  or removing scary snakes and major setbacks.
- The user rejected both bright/light pastel colours (eye strain) and muddy,
  faded colours that made controls look disabled. Keep rich, distinct colours,
  dark surroundings, clear contrast, and readable button text.
- The user explicitly likes the current pointed snake head with angular eyes.
  Preserve it unless asked to change it.
- No floating commentary bubbles for snake bites, ladders, safe squares, etc.
  Movement effects and brief capture/home celebrations are fine. This does not
  prohibit functional dialogs such as exit confirmation or token selection.
- Player cards contain a name strip, avatar + dice tray, and a full-width
  turn-status footer. Earlier subtle restyles were not noticeable enough.
- Turn clarity (user: whose turn was unclear in both games): the active card's
  glow pulses continuously and a bouncing chevron in the player's colour sits
  beside it, pointing at the card (restored from the older design at the
  user's suggestion).
- While a human must CHOOSE a coin (Ludo 'selecting'), the card goes quiet: no
  arrow, no pulse (still highlighted), bold footer "Tap a coin" / "Bring out or
  move"; the selectable coins and their ▼ markers bob instead. User found the
  arrow during selection made players think they had to roll again.
- Coins all use one diamond emblem (user: "keep one for all"); the per-colour
  heart/leaf/star/diamond set was dropped. Star avoided (safe squares use stars).
- Nov 2026 review pass: 11px minimum UI text (on-board stack badge excepted).
  The active player is highlighted in their own colour (card glow, footer,
  Ludo instruction strip accent), not shared gold, so yellow's turn reads
  clearly. Active cards lift slightly; a human's die wiggles when a roll is
  available and again every 4s while waiting (off under reduced motion).
- Game select: header holds How to play (left), Stats and Settings (right);
  no back button. The big intro was cut to a one-line tagline so all three
  games fit on screen with both Continue strips showing.
- Colours: confetti uses the player palette, about half in the winner's colour;
  the old bright gold `rgb(245,184,0)` was replaced with palette `--gold`.
- Portrait-phone game boards are limited by screen width, so the empty space
  above and below the player rows on tall phones cannot be used to grow the board.
- SNL number circles only where a move starts (snake head red, ladder base
  green); snake tails and ladder tops use plain number labels (user choice,
  Nov 2026). Ladder endpoint rings and the ladder-base arrow were removed.
  Square 1 shows "1" plus a centred green flag (no "START" text), mirroring
  the crown on 100.
- Dice lift, tumble, land, and bounce, ending on the correct face even when
  rolling the same value twice. Keyboard interaction and reduced motion matter.

## First-time player guidance

- User feedback: beginners cannot tell what to do after rolling a six or when
  Ludo is waiting for coin selection. Keep the next action visibly explicit.
- The Ludo instruction strip above the board was REMOVED at the user's request
  (Nov 2026; not a fan of it), along with its Settings toggle and turnGuidance.ts.
  Guidance now lives in the card footer: "Tap dice", "Tap a coin", and after a
  six "Bring out or move" / "Bring a coin out". Selectable coins keep their
  steady outlines/arrows. Do not re-add a separate instruction bar.
- Sound feedback calls for subtler effects. The shared audio output is reduced,
  capture uses triangle harmonics, and move/tap envelopes have soft attacks.
- Guidance checked locally at 320×568, 390×844, 430×932, 768×1024, 844×390,
  including keyboard selection and reduced motion. Device listening remains unverified.
  Coin markers and accessible announcements (LiveRegion) remain available.

## Snakes & Ladders: final placement decision

The user explicitly requested returning to the **original range-based
placement logic with the new looks**. That is the current implementation in
`src/games/snl/generator.ts`; do not reintroduce the discarded preset layouts.

- Seven primary snakes, two possible additional snakes, nine ladder specs.
- One large snake from 98 or 99 to 2–5. Never snakes on both 98 and 99.
- Unique endpoints; no consecutive-number snake heads; cells 1 and 100 reserved.
- These checks constrain endpoints, not complete rendered paths. Do not claim
  the original generator guarantees zero visual crossings.
- Attempts at four curated layouts, broad sweeping routes, fewer snakes, and
  evenly distributed ladder groups were rejected. Their `layouts.ts` was removed.
- Optional `sweeping` geometry remains only for compatibility with games saved
  during that experiment. New games use the original curves. Drawing and slide
  animation must use the same geometry.
- Existing saves retain placement. Start a **new game** to assess generator
  changes; do not clear a user's save without their instruction.

## Responsive layout and timing

- Both game boards must be **square on every device**. SNL's former mobile
  5:6 ratio stretched the cells and artwork; it was removed at the user's request.
- `useLayoutMode` uses side rails when landscape width is at least 640px.
  Test phone portrait, landscape, tablet portrait, and all four player cards.
- Checked viewport sizes: 320×568, 390×844, 430×932, 768×1024, 844×390.
  These are browser viewport checks, not a claim of physical iPhone/iPad testing.
- Kid-delight motion (Nov 2026): walking coins hop once per cell via
  `components/ui/StepHop.tsx` (inner element only, 90ms, so the matched walk
  tween is untouched); rolling a 6 pops the die and bursts gold sparks
  (`.six-burst` in Pod); a snake lunges at the coin (`.snake-gulp`) and the
  coin rides down the body at half size, popping out at the tail. All are
  off under reduced motion.
- Walk steps/tweens remain matched at 90ms. Dice animation is 780ms and game
  stores settle rolls at 800ms. SNL `slideDurationMs` is shared between rendering
  and store completion: ladders 550ms, short snakes 850ms, falls ≥45 cells 1450ms.
- Respect reduced motion, including changes while a die is rolling.

## SNL phone proportions

- Screenshot feedback (18 Nov): SNL player cards dominate the board on phones;
  iPad and laptop proportions are already good.
- Portrait phone layout only (<600px): cards are 108px wide, omit the redundant
  avatar, retain name/status and the 40px die, and use tighter spacing. Board
  gutters are 9px; the board remains square. Tablet and wide layouts unchanged.
- The mobile screenshot report was clarified: the card TOP BORDER, not its
  name, was obscured. Phone player rows must paint above the positioned board
  and its deep shadow. S25 Ultra/Chrome still showed the lower card rim
  obscured after stacking changes. User confirmed 30px physical clearance
  fixes the border on S25 Ultra/Chrome, then requested consistent spacing.
  User then requested tighter spacing: use equal 24px gaps above and below
  the board on portrait phones. Device confirmation of 24px remains pending.
  Explicit name line height/wrapping remains in place.
- Checked 320×568, 390×844, 430×932, 768×1024 and 844×390 with four players.
  Publishing includes refreshed screenshots and social preview assets.

## iPad bottom strip investigation

- User reports a thick bottom bar in both iPad orientations, not phone/laptop.
- Simulated nonzero safe-area insets reproduce an exposed body-background strip:
  body padding placed the phone frame above the bottom inset. Local fix moves
  safe-area padding to `.phone-frame` so its background paints behind the inset
  while content stays protected. Simulated 20px bottom strip becomes 0px in
  portrait/landscape. Published for user verification; actual iPad confirmation
  remains pending.

## Publishing, previews, and validation

- Production: https://ludopitara.starquill.org/ (moved 28 Nov 2026 from
  udeshvirk.github.io/ludo-pitara at the user's request, to match Stumpflare).
  Cloudflare Pages project `ludo-pitara`, Git-connected, builds on push to main.
  Old GitHub Pages address now only serves a redirect + retiring sw.js
  (`scripts/build-redirect.mjs`, deployed by CI). Old-origin saves don't carry over.
- Local Vite preview normally: http://localhost:5173/
- No local `npm run deploy` command.
- Published app commits: `750c9cd` (visual/card/dice refresh with original SNL
  placement restored), `4cafce2` (square SNL board on mobile).
- At this handoff, lint, authoritative `npm run build`, and all 65 tests pass.
  Browser checks covered responsive sizing, slides, all six dice results,
  repeated results, keyboard rolling, and reduced motion.
- The user is testing the published app on mobile and iPad. Await actual device
  feedback; do not interpret deployment success as physical-device validation.
- Share cards and install screenshots are separate static assets. UI deployments
  alone do not refresh them. After significant visual changes, refresh all four
  `public/screenshots/` PNGs (585×1266), run `node scripts/gen-og.mjs`, and inspect
  the resulting 1200×630 card before publishing.
- Current share image: `public/og-image-0e17afe504.png` (28 Nov 2026), from
  screenshots captured headless at 390×844 @1.5x with four human players
  (Mia/Leo/Ari/Zoe), auto-played to a mid-game state. install.png was not
  recaptured in that refresh.
- The social-card generator versions the image URL by content hash and updates
  Open Graph/Twitter metadata. Keep `og-image*.png` and screenshots out of PWA
  precache. Existing chat messages may retain third-party cached previews;
  a freshly shared URL can be needed to force a fresh page scrape.

## itch.io

- Nov 2026: itch.io release prepared (user's choice: free, no forced ads,
  unlike Poki/CrazyGames). `npm run build:itch` builds with `--mode itch`:
  relative base, PWA disabled, Install button becomes "Get the app" linking
  to the site's /#/install (`src/lib/target.ts`). Page copy, settings and
  cover live in `itch/`.
- PUBLISHED 28 Nov 2026 (Public, user's choice) at
  https://starquill.itch.io/ludo-pitara (account "starquill", project id
  5463545). No payments, comments on, AI disclosure = Yes (user confirmed),
  embed 960×640, mobile friendly, autostart, fullscreen button, genre Strategy.
  Metadata: players 1–4 (bots fill seats), Local multiplayer.
  To update: `npm run build:itch`, then upload the new zip on the itch edit page
  and tick "played in the browser" (delete the old upload).
- Same pass: CI on Node 24 via `.nvmrc` (actions checkout/setup-node v7,
  pages artifact/deploy v5); Vitest 5 and vite-plugin-pwa 2 (needs
  workbox-build/window as dev deps). Remaining audit item: workbox-build's
  old glob (moderate, build-time only, no upstream fix). Deferred majors:
  TypeScript 7, framer-motion 14.

## Maintaining this memory

Keep durable preferences here, technical behaviour in `ARCHITECTURE.md`, and
short startup guidance in `AGENTS.md`/`CLAUDE.md`. Update conflicting old notes
when decisions change. Repository files are shared project memory, not a claim
that every agent's private or account-wide memory was changed.

## Android (Google Play, TWA)

- Package `org.starquill.ludopitara`, built with PWABuilder (Bubblewrap) on
  28 Nov 2026, version 1.0.0.0 / code 1. Package, upload key and passwords
  live OUTSIDE the repo in `~/ludo-pitara-android/v1/` (user must back up
  `signing.keystore` + `signing-key-info.txt`; never commit them).
- `public/.well-known/assetlinks.json` holds the upload-key fingerprint
  (9E:AB:…) AND Google's Play App Signing key (23:B7:…), added 1 Dec 2026.
- Play Console: personal account "Starquill" (id 6288043413843765372),
  verified. App "Ludo Pitara" created 1 Dec 2026 (app id 4975449704931431932):
  Game / Board / Free; all App content declarations done (no ads, no data
  collected, no sign-in, content rating Everyone/PEGI 3). Target audience is
  13+ ONLY (user's choice, to avoid Families-policy review); kids' age groups
  may be added later. Store listing done (images generated into
  `~/ludo-pitara-android/store/`). Closed testing - Alpha: 178 countries,
  release 1.0.0 (code 1). Feedback URL = GitHub issues. Closed test APPROVED
  and published 1 Dec 2026. Opt-in link
  https://play.google.com/apps/testing/org.starquill.ludopitara; then
  12+ testers for 14 days before applying for production.
- Testers: shared group starquill-testers@googlegroups.com (one group for all
  Starquill games; anyone can join). Swap from ludo-pitara-testers sent for
  review 1 Dec 2026. Once approved, delete ludo-pitara-testers (its members
  are already in starquill-testers).
- Stumpflare (cricket, repo `cricket-rush`) uses the same Play account: app
  `org.starquill.stumpflare`, closed test sent for review 1 Dec 2026. Its
  Play notes live in that repo's AGENT_MEMORY.md.
- Privacy policy: https://ludopitara.starquill.org/privacy (Cloudflare drops .html).
