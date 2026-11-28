# Last Bencher

School-bench games in one link: **Pen Fight** (the hero game), **Odd or Even** (hand cricket), **X · O** and **Paper Toss**.
Everything is played against the computer. Progress saves in the phone's browser, with no login.
Design notes: `D:\Musings\_ideas\Last Bencher - Game Design.md` and `Last Bencher - Theme Research.md`.

## How the games fit together
- **Odd or Even** → ₹ pocket money: buy pens at the shops and pay to travel to better ones.
- **X · O** → ★ notoriety: unlocks the next name on the Pen Fight Blacklist.
- **Paper Toss** → ⚙ tuning parts: upgrade pens at the Pen Hospital (pencil box).
- **Pen Fight career:** 30 Blacklist rivals, Class 6 to 10. Every 6th rival is a boss with a 5-chit pink-slip draw. Desk twists get harder each class.

## Run locally
```
npm install
npm run dev        # http://localhost:3000
npm run build      # must pass before deploying
```

## Deploy (Vercel)
Push this folder to GitHub with GitHub Desktop, then import the repo in Vercel. Defaults work: framework Next.js, no environment variables, no API keys.

## Structure
- `app/`: pages (index, blacklist, pencil-box, shops, free-play, pen-fight, odd-or-even, xo, paper-toss).
- `components/pen-fight/`: the canvas game (camera, drawing, desk twists, pink slip).
- `components/odd-or-even/`, `components/xo/`, `components/paper-toss/`: the side games.
- `lib/physics.js`: the pen physics engine (cm, grams, seconds). Covers finger-flick impulse, friction, rolling vs skidding, clip drag, collisions, the balance-point fall rule, desk zones, wind, and the CPU opponent.
- `lib/pens.ts`: the 66 pens. Values and sources are in `PEN_DATA.md`.
- `lib/levels.ts`: the 30 Blacklist rivals.
- `lib/save.ts`: saved progress (localStorage).
- `sandbox/`: the standalone physics sandbox for tuning feel. Open it with `python -m http.server 8766`, then go to `/sandbox/`.
- `layouts/`: the static design mock-ups.
