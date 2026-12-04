# Cosmere Star-Chart & Mood Navigator

Prerequisite-gated reading order, mood matcher, and spoiler-safe crossover tracker.

## Run locally

Requires Node.js 20+.

    npm install
    cp .env.example .env.local
    # Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local
    npm run dev
    npm run build
    npm test

Without Supabase environment variables, the app remains usable with browser-local progress; Google sign-in is disabled.

## Supabase + Google setup

1. Create a Supabase project.
2. In **Project Settings → API**, copy the Project URL and publishable key into `.env.local` and your Netlify environment variables. Use the `sb_publishable_...` key for this browser-based app. Never put a secret/service-role key in browser code.
3. In **Authentication → Providers → Google**, enable Google and enter the OAuth client ID and secret from a Google Cloud OAuth client.
4. In **Authentication → URL Configuration**, add your local URL (for example `http://localhost:5173`) and production URL to the allowed redirect URLs. Add the Supabase OAuth callback URL shown in the provider setup to the Google Cloud OAuth client's authorized redirect URIs.
5. Run `supabase/schema.sql` in the Supabase SQL Editor.
6. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to Netlify's environment variables, then redeploy.

## Data and privacy

Progress is saved locally first and synced to the signed-in user's row in `user_progress`. Readers can track multiple books as currently reading and keep an ordered Up Next queue; each book can only be in one state at a time. Row Level Security restricts each user to their own row. On first sign-in, existing browser progress is copied to the account; if the account already has cloud progress, that account data is loaded into the browser. Signing out does not delete local or cloud progress. Existing local scalar progress is upgraded automatically when loaded. After applying this code update, run the updated `supabase/schema.sql` in the Supabase SQL Editor to add the array columns and migrate existing cloud progress.

## Deploy (Netlify)

`netlify.toml` runs tests before the Vite build and publishes `dist`. Set the production branch to `main`; pull requests get deploy previews.

## Project layout

    index.html            page markup
    src/main.js           app startup and auth initialization
    src/lib/auth.js       Google OAuth session UI
    src/lib/supabase.js   Supabase client configuration
    src/lib/storage.js    local-first progress persistence + cloud sync
    src/data/books.json   book data
    src/ui/               rendering + event wiring
    tests/                unit tests
    supabase/schema.sql   progress table and RLS policies
