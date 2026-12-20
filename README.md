# KNOWR — You know ball. Prove it.

Netlify-ready starter for a daily NFL, NBA, MLB and NHL mystery-athlete game.

## What's included
- KNOWR branding and the cream / black / cobalt visual direction.
- Four independent league rounds; one guess per league per Eastern calendar day.
- Shared daily answer selection derived server-side from `DAILY_SECRET`, the Eastern date and league.
- Supabase Postgres persistence with a unique constraint to prevent duplicate daily guesses for the same anonymous browser ID.
- Netlify Function API, ESPN public roster ingestion with in-memory cache, plus curated historical starter players.

## Deploy steps
1. Create a Supabase project.
2. In Supabase → SQL Editor, run `supabase/schema.sql`.
3. In Supabase project settings, copy the Project URL and **service_role** key. Never put the service-role key in frontend code or commit it to GitHub.
4. Generate a long random `DAILY_SECRET`. Keep it unchanged after launch; changing it changes the daily answer.
5. Push this folder to a GitHub repository.
6. In Netlify, import that repository. Build command can be left blank; publish directory is `public` and functions directory is `netlify/functions` (also set in `netlify.toml`).
7. In Netlify → Site configuration → Environment variables, add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `DAILY_SECRET`. Redeploy after adding them.
8. Test `https://YOUR-SITE.netlify.app/api/health`, then test each league and a guess before sharing the site.

## Local development
Requires Node 20+ and Netlify CLI:
```bash
npm install -g netlify-cli
netlify dev
```
Set the three environment variables in a local `.env` file (do not commit it).

## Important launch limitations
- ESPN endpoints are unofficial/undocumented public feeds and may change, rate-limit or block requests. This code attempts to load current rosters and falls back to the curated player pool if ESPN is unavailable.
- The curated historical pool is a small starter list (20 players per league), not a complete all-time database. Historical coverage and player facts need review before marketing this as comprehensive.
- The app currently uses an anonymous browser UUID in localStorage. The database enforces one guess per UUID/league/day, but clearing browser storage or switching devices can create another UUID. Verified one-person enforcement needs authentication.
- ESPN current rosters and the historical starter set have mixed data quality; some fields are incomplete. ESPN pool loading may exceed function limits if a league feed is slow; monitor Netlify function logs and consider scheduled pre-ingestion into Supabase before a public launch.
- Confirm data-provider terms and league/player intellectual-property requirements before commercial use. KNOWR is independent and unaffiliated.
- This is a deployable beta foundation, not a fully verified production launch. Test concurrent submissions, data quality, mobile browsers and the daily rollover in the deployed environment.
