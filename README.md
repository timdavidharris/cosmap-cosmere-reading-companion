# The CosMap

The CosMap is a spoiler-conscious reading companion for Brandon Sanderson's Cosmere. It helps readers find a comfortable place to begin, understand which books are ready to read, discover what interests them, and keep their reading progress organized.

Whether you're new to the collection or already making your way through it, The CosMap is designed to make the next step easier without prescribing one universally correct reading order.

## Explore at your own pace

- **Find your next read:** Browse the book collection and follow a curated starting path, or choose your own direction.
- **Understand reading readiness:** See which entries are ready and which have prerequisite groundwork, with gated details kept out of the way.
- **Browse your way:** Search and filter by reading status, world or system, and mood; sort by several reading and publication attributes.
- **Keep your place:** Track completed books, multiple current reads, and an ordered Up Next queue.
- **Make it yours:** Switch between card and table layouts and choose a light or dark theme.
- **Keep progress available:** Progress is saved locally first, with optional Google sign-in and account sync through Supabase.

The CosMap favors reader choice, transparent guidance, and spoiler safety. Its suggested path is one useful route into the collection—not a rule that every reader must follow.

## Project status

The current application version is **v0.1.2** (maintenance and product-polish increment).

See the [project roadmap](ROADMAP.md) for forward-looking priorities, the [changelog](CHANGELOG.md) for release history and updates, and the [feature catalog](FEATURES.md) for capabilities included in the MVP baseline.

## For contributors

### Project layout

- `index.html` — application shell and modal markup.
- `src/main.js` — startup, initialization, and event setup.
- `src/lib/` — progress rules, actions, filtering, storage, and authentication helpers.
- `src/ui/` — DOM rendering and interface controls.
- `src/styles/main.css` — application styling and theme rules.
- `src/data/works.json` — canonical work catalog (follow the spoiler and data guidelines before inspecting or editing).
- `tests/` — Vitest tests.
- `supabase/schema.sql` — progress table and row-level security policies.

### Prerequisites and local development

Requires Node.js 20 or newer and npm.

```sh
npm install
cp .env.example .env.local
# Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY when using Supabase.
npm run dev
```

Run the test suite and production build with:

```sh
npm test
npm run build
```

Without Supabase environment variables, the app remains usable with browser-local progress and Google sign-in is disabled. `VITE_TALLY_FORM_ID` can optionally override the feedback form ID.

### Supabase and Google sign-in setup

1. Create a Supabase project.
2. In **Project Settings → API**, copy the Project URL and publishable key into `.env.local` and your Netlify environment variables. Use the `sb_publishable_...` key for this browser-based app. Never put a secret or service-role key in browser code.
3. In **Authentication → Providers → Google**, enable Google and enter the OAuth client ID and secret from a Google Cloud OAuth client.
4. In **Authentication → URL Configuration**, add your local URL (for example, `http://localhost:5173`) and production URL to the allowed redirect URLs. Add the Supabase OAuth callback URL shown in the provider setup to the Google Cloud OAuth client's authorized redirect URIs.
5. Run `supabase/schema.sql` in the Supabase SQL Editor.
6. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to Netlify's environment variables, then redeploy.

### Deployment

Netlify uses `npm test && npm run build` and publishes `dist`. Set the production branch to `main`; pull requests receive deploy previews. The Netlify configuration currently specifies Node.js 22.

### Data and privacy

Progress is saved locally first and synced to the signed-in user's row in `user_progress`. Readers can track multiple books as currently reading and keep an ordered Up Next queue; each book can only be in one state at a time. Row Level Security restricts each user to their own row. On first sign-in, existing browser progress is copied to the account; if the account already has cloud progress, that account data is loaded into the browser. Signing out does not delete local or cloud progress. Existing local scalar progress is upgraded automatically when loaded.

After applying a schema update, run the current `supabase/schema.sql` in the Supabase SQL Editor to add the array columns and migrate existing cloud progress. Only the Supabase publishable key belongs in browser configuration; never expose a service-role or secret key.

## Unofficial fan project

The CosMap is an unofficial, fan-created project and is not affiliated with, sponsored by, or endorsed by Brandon Sanderson, Dragonsteel Entertainment, or any publisher. The Cosmere and all associated intellectual property belong to their respective rights holders. This project is intended for informational and entertainment purposes.
