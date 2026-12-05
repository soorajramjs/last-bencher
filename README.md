<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
    <img src="docs/assets/banner-light.svg" alt="Last Bencher: Pen Fight, Odd or Even, X·O and Paper Toss on a notebook page" width="100%">
  </picture>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1d3a9a?style=flat-square" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Next.js-16-1d3a9a?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/login-none-d23a2f?style=flat-square" alt="Login: none">
  <img src="https://img.shields.io/badge/API%20keys-none-d23a2f?style=flat-square" alt="API keys: none">
</p>

<p align="center">
  <b>The games we played on the last bench, in one link.</b><br>
  Pen Fight, Odd or Even, X · O and Paper Toss. All against the computer, saved in your browser.
</p>

<p align="center">
  <a href="#how-it-works">How it works</a> ·
  <a href="#what-you-get">What you get</a> ·
  <a href="#run-your-own">Run your own</a> ·
  <a href="docs/setup.md">Setup guide</a>
</p>

<br>

## What is this

Four school-bench games on one notebook-paper site.

**Pen Fight** is the hero game: flick your pen and knock the other one off the desk. **Odd or Even** (hand cricket), **X · O** and **Paper Toss** are the side games.

Everything is played against the computer. There's no login. Progress saves in the phone's browser.

The side games aren't separate. Each one earns something you spend in the Pen Fight career.

## Why open source

The useful part is the pen physics.

`lib/physics.js` covers the finger flick, friction, rolling vs skidding, clip drag, collisions and the balance-point fall rule, in real centimetres and grams.

The 66 pens carry real weights and sizes where I could find them. Every number and its source is in [`PEN_DATA.md`](PEN_DATA.md).

Fork it, tune the feel, add your own pens.

## Caveats

- **Saves live in one browser.** Clear browser data and you start over. Progress on `localhost` doesn't carry over to the live site.
- **Some physics numbers are estimates.** Rolling resistance, rubber-grip and steel friction have no measured source yet. `PEN_DATA.md` marks each value High, Med or Low confidence.
- **No multiplayer.** It's you against the computer, in every game.
- **Built for a phone.** The layout is one phone-width column, portrait.
- **Pens are nods to real ones.** In-game names are made up (e.g. "Grip King"). The real pen that inspired each one sits in the code, not on screen.

## How it works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/how-it-works-dark.svg">
    <img src="docs/assets/how-it-works-light.svg" alt="Odd or Even earns pocket money, X·O earns notoriety, Paper Toss earns tuning parts, all feeding the Pen Fight career" width="100%">
  </picture>
</p>

| Side game | Earns | Spent on |
|---|---|---|
| Odd or Even | ₹ pocket money | Buying pens at the shops, and the fare to better shops |
| X · O | ★ notoriety | Unlocking the next name on the Pen Fight Blacklist |
| Paper Toss | ⚙ tuning parts | Upgrading pens at the Pen Hospital (pencil box) |

The **Pen Fight career** runs Class 6 to 10: 30 Blacklist rivals. Every 6th rival is a boss. Beat one and you draw from 5 chits; one of them hides the boss's pen. Desk twists get harder each class.

## What you get

| | |
|---|---|
| **Pen Fight career** | 30 rivals across Class 6 to 10, up to 3 stars a match, a boss at the end of each class |
| **Pink-slip draw** | Beat a boss, pick 1 of 5 face-down chits. Missed the pen? Beat them again for a new draw |
| **Desk twists** | Eraser and sharpener, ink spill and compass dents, a ceiling fan, a ruler wall and open geometry box, farewell-day clutter |
| **Real pen physics** | Light pens fly, heavy pens hold. Round pens roll, hex pencils don't. A pen falls only when its balance point goes over the edge |
| **66 pens, 5 shops** | School-gate shop, neighbourhood stationery, town book shop, big-city pen street, Diwali pen fair. Stock changes every day |
| **Pen Hospital** | Tape, rubber band, coins and clip. Each one changes the real physics, not a made-up stat |
| **Free Play** | Any pen vs any pen, on the desk of your choice |
| **Pen Showcase** | Window-shop all 66 pens |
| **Extras** | A first-run match, a Chapter 1 comic, and a "Science of Pen Fight" page |
| **Add to Home Screen** | Opens full-screen like an app, with its own icon and link preview |

## Run your own

You need Node 20.9+. No accounts, no keys, no environment variables.

```bash
git clone https://github.com/soorajramplum-netizen/last-bencher
cd last-bencher
npm install
npm run dev        # http://localhost:3000
```

The [setup guide](docs/setup.md) covers building, deploying to Vercel, the physics sandbox and the folder structure.

## Files that matter

| File | What it holds |
|---|---|
| [`lib/physics.js`](lib/physics.js) | The pen physics engine (cm, grams, seconds) and the computer opponent |
| [`lib/pens.ts`](lib/pens.ts) | The 66 pens and the 5 shops |
| [`lib/levels.ts`](lib/levels.ts) | The 30 Blacklist rivals |
| [`lib/save.ts`](lib/save.ts) | Saved progress (localStorage) |
| [`PEN_DATA.md`](PEN_DATA.md) | Where every pen weight, size and friction number comes from |
| `components/pen-fight/` | The canvas game: camera, drawing, desk twists, pink slip |
| `sandbox/` | A standalone physics sandbox for tuning feel |

## License

MIT. Use it, fork it, flick it.

Third-party pieces, none of them bundled in this repo:

- **Next.js and React** (MIT), installed from npm.
- **Fonts in the app:** Kalam, Gochi Hand and Caveat (SIL Open Font License 1.1), fetched from Google Fonts at build time by `next/font`.
- **Fonts in the mock-ups** (`layouts/`, `sandbox/`), loaded from Google Fonts: Baloo 2, Bangers, Bebas Neue, Caveat, Courier Prime, Gochi Hand, Kalam, Oswald, Patrick Hand and Rozha One (SIL OFL 1.1); Permanent Marker and Special Elite (Apache 2.0).

Pen names in the game are fond nods, not brands. Real brand names appear only as notes in the code and as sources in `PEN_DATA.md`, and belong to their owners.
