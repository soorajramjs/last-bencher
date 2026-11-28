# Deploying Last Bencher

Everything is ready: `npm run build` passes, there are no API keys and no environment variables.

## 1. Put it on GitHub (GitHub Desktop)
1. Open **GitHub Desktop** → **File → Add local repository…** → choose `D:\Musings\last-bencher`.
2. It will say this isn't a Git repository yet → click **create a repository** (name: `last-bencher`; leave Git ignore as "None", since the folder already has a `.gitignore`).
3. Check the file list on the left. You should **not** see `node_modules`, `.next` or `tsconfig.tsbuildinfo` (the `.gitignore` excludes them).
4. Write a summary like "First version of Last Bencher" → **Commit to main**.
5. Click **Publish repository**. Public or private both work with Vercel.

## 2. Deploy on Vercel
1. Go to vercel.com → **Add New… → Project** → pick the `last-bencher` repo → **Import**.
2. Leave the defaults: Framework **Next.js**, Root directory `./`, Build command `next build`, no environment variables.
3. Click **Deploy**. In a minute or two you get a link like `last-bencher.vercel.app`.

From then on, every time you commit and push in GitHub Desktop, Vercel redeploys automatically.

## 3. After it's live: quick checks on your phone
- Open the link, play a round of each game, and check a Pen Fight match fits the screen.
- **Add to Home Screen** (Chrome menu → "Add to Home screen" / Safari share → "Add to Home Screen"). It should open full-screen with the notebook icon.
- Share the link on WhatsApp: the preview card should show "Last Bencher" with the two pens.
- Note: progress saved on `localhost` doesn't carry over to the live site. Saves live in each browser, per address.

## What's included / excluded
- **Included:** `app/`, `components/`, `lib/`, `package.json`, `package-lock.json`, configs, plus `sandbox/`, `layouts/`, `PEN_DATA.md` and `README.md`. The extra folders are harmless reference material and aren't served by the app.
- **Excluded by `.gitignore`:** `node_modules`, `.next`, `.vercel`, `.env*`, `next-env.d.ts`, `*.tsbuildinfo`, `data/`.
