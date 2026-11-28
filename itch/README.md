# itch.io release

Live: https://starquill.itch.io/ludo-pitara

The itch.io page embeds the same game as the website, built for itch:
relative paths, no service worker, and an "Get the app" button that opens
the website's install guide in a new tab. Saves and stats on itch are
separate from the website's.

## Build the upload

```bash
npm run build:itch               # → ludo-pitara-itch.zip (gitignored)
node scripts/gen-itch-cover.mjs  # → itch/cover.png, after refreshing public/screenshots/
```

## Page settings

| Field | Value |
| --- | --- |
| Title | Ludo Pitara |
| Project URL | `ludo-pitara` |
| Short description | Free Ludo and Snakes & Ladders for one phone, friends or bots. No ads. |
| Classification | Games |
| Kind of project | HTML |
| Release status | Released |
| Pricing | No payments (or "Donate" if you want a tip jar) |
| Uploads | `ludo-pitara-itch.zip`, tick **This file will be played in the browser** |
| Viewport dimensions | 960 × 640 |
| Frame options | Mobile friendly ✓ (orientation: Default) · Fullscreen button ✓ · Automatically start on page load ✓ · Scrollbars ✗ |
| Cover image | `itch/cover.png` |
| Screenshots | `public/screenshots/ludo.png`, `snakes-and-ladders.png`, `game-select.png` |
| Genre | Strategy |
| Tags | board-game, ludo, snakes-and-ladders, local-multiplayer, family-friendly, casual, dice, offline, singleplayer |
| Multiplayer | Local multiplayer; player count 1–4 (bots fill the other seats) |
| Input | Mouse, Touchscreen, Keyboard |
| Accessibility | Respects reduced-motion setting |
| Language | English |
| Visibility | Draft first; check the embed on desktop and phone, then Public |

## Description

> **Ludo and Snakes & Ladders, the way you play them at home: one phone,
> passed around the table.**
>
> Ludo Pitara is a free, ad-free board-game box for families and friends.
> No sign-up, no ads, no in-app purchases, and once loaded it plays offline.
>
> **What's in the box**
> - **Ludo** for 2–4 players, with partner mode (two teams of two) and bots
>   at three difficulty levels.
> - **Snakes & Ladders** with a fresh board every game: snakes really do
>   swallow your coin.
> - **Dice**: a single tap-to-roll die for any other game on your table.
>
> **Made for the table**
> - Mix people and bots in any seat.
> - Clear turns: the player whose turn it is glows, and coins you can move
>   bounce.
> - Cards for the far side of the table are shown upside down so everyone
>   can read their own.
> - House rules: start with one coin already out, first coin home wins, and
>   in Snakes & Ladders skip needing a 1 to start.
>
> **Want it on your phone's home screen?** Tap **Get the app** in the game
> (or visit udeshvirk.github.io/ludo-pitara) to install it like an app.
> It works offline.
>
> Open source (MIT): github.com/udeshvirk/ludo-pitara
