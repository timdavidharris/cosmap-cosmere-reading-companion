# Cosmere Star-Chart & Mood Navigator

Prerequisite-gated Cosmere reading order, mood matcher, and spoiler-safe crossover tracker.

## Run locally
Requires Node.js 20+.

    npm install
    npm run dev        # http://localhost:5173
    npm run build      # outputs static site to dist/
    npm test           # unit tests (vitest)

## Project layout
    index.html            page markup (shell)
    src/main.js           entry point: loads saved progress, renders, binds events
    src/state.js          the one shared state object
    src/data/books.json   all book data (edit this to add/change books)
    src/lib/progress.js   getStatus / getMissingPrereqs (pure functions)
    src/lib/actions.js    all progress changes: mark read, reading, up next, clear
    src/lib/filters.js    tab, mood, world, search filtering + sorting
    src/lib/storage.js    load/save progress (localStorage now; Supabase later)
    src/ui/               rendering + event wiring
    tests/                unit tests for actions, progress rules, storage
    src/styles/main.css   all styles

## Deploy (Netlify)
`netlify.toml` already holds the settings: build command `npm test && npm run build`, publish dir `dist`, Node 22.

One-time setup:
1. Push the project to GitHub (public repo; see notes below).
2. Netlify -> Add new project -> Import from Git -> pick the repo. Accept the detected settings.
3. Site configuration -> Build & deploy -> Branches and deploy contexts: set production branch to `main`.

Day-to-day workflow (keeps production deploys, which cost 15 credits each on the free plan, to a minimum):
1. `git checkout -b feature/short-name` and work there. Pushing a branch costs nothing.
2. Open a pull request: Netlify builds a Deploy Preview at a temporary URL. Check it there.
3. Merge into `main` only when it's good: that single merge is one production deploy.
Batch small fixes into one merge where you can.

Other static hosts (Cloudflare Pages, GitHub Pages) also work with the same build output.
`vite.config.js` uses a relative base, so no path config is needed anywhere.

## Roadmap
1. [done] Split single HTML file into modules, deploy
2. [done] Per-user state: no hardcoded defaults; reading/up-next are saved and settable
3. Supabase auth + cloud sync behind src/lib/storage.js
4. Google sign-in
