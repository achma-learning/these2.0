# These2.0 (FMPM theses) — AI Context File
_Last synced: 2026-12-30 @ 504ebd7_

## 1. What This Is (Plain English)
- **In one sentence:** a fast web app (`https://thesefmpm3.vercel.app`) for searching and exploring all ~4,000 medical doctorate theses defended at Marrakech (FMPM), with live interactive charts and automatic daily updates.
- **Why it exists:** the official FMPM catalogue (`wd.fmpm.uca.ma`) is one plain HTML table per year with no search or stats, and the original These2.0 app (by Akram Ammour) froze in June 2024. This repo keeps the Next.js app current every day, adds live `/stats` charts, and sorts every thesis into FMPM's 42 official specialties.
- **Who uses it:** public (medical students, residents, faculty) via Vercel (`https://thesefmpm3.vercel.app`). Never invent thesis metadata, and always flag guessed specialties as guesses.
- **Vibe:** production-adjacent Next.js web app + daily Python data pipeline (Vercel-only; the static GitHub Pages sibling lives in `achma-learning/theses-maroc/these2/`).

## 2. How To Run It
- **Setup once:** `cd vercel-page && npm ci` (Node 20+) and `pip install -r vercel-page/scripts/requirements.txt` (Python 3.12).
- **Run dev:** `cd vercel-page && npm run dev` → open `http://localhost:3000` (`/search`, `/stats`, `/categories`, `/these/<id>`).
- **Build / typecheck:** `cd vercel-page && ./node_modules/.bin/tsc --noEmit && npm run build`.
- **Refresh data locally:**
  - `python3 vercel-page/scripts/update_theses.py` (reads official FMPM site + OPAC; `--no-opac` skips OPAC)
  - `python3 vercel-page/scripts/reclassify.py && python3 vercel-page/scripts/build_charts.py` (offline reclassify + cover-page jury backfill + rebuild 10 light/dark PNGs + `stats.json`)
- **Deploy:** automatic. `.github/workflows/update-data.yml` runs daily at 07:17 UTC (3 h after `theses-maroc`), downloads the latest `theses-fmpm-specialites.csv`, runs `update_theses.py` + `build_charts.py`, and commits only when data changed (or Mondays for `status.json`). Vercel (Root Directory = `vercel-page`) redeploys on push.
- **Required env vars:** none (`GITHUB_TOKEN` is automatic in GitHub Actions).

## 3. Tech Stack
- **Language + runtime:** TypeScript `^5` / Node `^20` (web app), Python `3.12` (daily pipeline).
- **Framework / key libraries (`vercel-page/package.json`):** Next.js `14.1.0` (App Router), React `^18`, Tailwind CSS `^3.3.0`, Radix UI / shadcn, `react-pdf` `^7.7.0`, `axios` `^1.6.7`, `use-debounce` `^10.0.0`. Pipeline (`vercel-page/scripts/requirements.txt`): `requests`, `beautifulsoup4`, `matplotlib`.
- **What kind of project:** Next.js web app deployed on Vercel (`vercel-page/`) + daily Python ETL/charting pipeline.
- **External services (read-only):** `https://wd.fmpm.uca.ma/biblio/theses/annee-htm/<YEAR>.htm` (official list + PDFs), `https://lib.fmpm.uca.ma/lib/opac_css/` (PMB OPAC), `https://raw.githubusercontent.com/achma-learning/theses-maroc/main/archive/fmpm/theses-fmpm-specialites.csv` (daily classification CSV).

## 4. Code Map (The Important Files Only)
- `vercel-page/scripts/update_theses.py` — **pipeline entry point** (kept identical to `theses-maroc/pipeline/scripts/update_theses.py`): dynamic table headers, HTTP 429/5xx retries, >50% per-year shrinkage guard, Monday OPAC throttling, writes `json/file.json` only on canonical diff + `json/status.json`.
- `vercel-page/scripts/specialites.py` — 42 official FMPM specialties (`GROUPS`), pass 0 classification from `json/theses-fmpm-specialites.csv` + cover-page jury backfill (`load_cover_jury()`), library split, rapporteur history, Naive Bayes (`TITLE_THRESHOLD = 0.9`).
- `vercel-page/scripts/reclassify.py` & `build_charts.py` — offline reclassify (also syncs `json/status.json`) and 10 light/dark matplotlib PNGs + `public/stats/stats.json`.
- `vercel-page/json/file.json` & `json/status.json` — live dataset (4,018 theses; 3,996 with `rapporteur`, 3,995 with `president`) and last-check metadata.
- `vercel-page/app/(routes)/search/page.tsx`, `data/search.ts`, `data/sort.ts`, `components/searchInput.tsx` — multi-word AND search across title, author, year, tags, category, `specialite`, and jury; deterministic sort; debounced pagination reset.
- `vercel-page/app/(routes)/stats/page.tsx` & `lib/dashboard.ts` & `components/dashboard/` — live interactive `/stats` dashboard (`/dashboard` redirects 308 → `/stats`) + PNG download buttons.
- `vercel-page/app/(routes)/these/[theseId]/page.tsx`, `components/these.tsx`, `components/these-card.tsx` — thesis cards & detail pages (handles shared PDFs with multiple theses, shows official `specialite` fallback, guards empty jury links).
- `vercel-page/app/api/get-pdf/route.ts` — PDF proxy locked strictly to `wd.fmpm.uca.ma/biblio/theses/*.pdf` (SSRF-protected, 30 s timeout).
- `vercel-page/app/api/renew-data/route.ts` — returns HTTP 410 (disabled on read-only Vercel; GitHub Actions owns refreshes).
- `these2.0-v1-original.zip` — read-only archival snapshot of Akram Ammour's original v1 code.

## 5. Rules For Editing This Code
- **Never edit or delete `these2.0-v1-original.zip`.**
- **Keep `vercel-page/` self-contained** (Vercel Root Directory = `vercel-page`, and portable back to the original author's repo).
- **Keep the 4 Python scripts identical to `achma-learning/theses-maroc/pipeline/scripts/`** — they auto-detect `json/` vs `these2/data/`.
- **JSON contract:** new fields in `json/file.json` must be optional (`vercel-page/types.d.ts`). Never overwrite library `category`; official classification lives in `specialite` / `groupe` / `specialiteSource`.
- **Keep pipeline deterministic** (`sort_keys=True` diffing, `metadata={"Software": None}` on PNGs) so quiet days trigger zero commits and zero Vercel rebuilds.
- **Keep `/api/get-pdf` allowlisted** to `wd.fmpm.uca.ma/biblio/theses/*.pdf` — never turn it back into an open proxy.
- **Never pass `null` to `history.replaceState`** in Next 14.1 (`dashboard-client.tsx` must pass `window.history.state`).

## 6. Fragile Bits & Landmines
- **Vercel filesystem is read-only:** `/api/renew-data` cannot persist `json/file.json`; it intentionally returns HTTP 410 so bots cannot hammer the FMPM OPAC.
- **GitHub 60-day schedule kill-switch:** `.github/workflows/update-data.yml` relies on Monday `status.json` commits + `if: always() && github.event_name == 'schedule'` on `Keep the schedule alive` (`actions: write`). Runner pinned to `ubuntu-24.04`.
- **Shared thesis PDFs (`2025-214`, `2026-26/36/63`):** two distinct theses share one `theseNN-YY.pdf` filename; `/these/[theseId]` renders all matching records with a warning banner instead of silently picking the first.
- **`statusOf()` alignment:** `lib/dashboard.ts:statusOf` must stay aligned with `build_charts.py:BUCKET` (`catalogue` → `confirmée`, `rapporteur` → `probable`).
- **`/stats` route vs `public/stats/`:** both coexist cleanly in Next 14.1 (verified with `next build`); keep `?v=<stats.version>` cache-busting on PNG URLs.
- **Skip on cleanup passes:** `these2.0-v1-original.zip`, `vercel-page/json/file copy.json` (author's old snapshot), `vercel-page/lib/renew-lib.ts` & `actions/renew-data.ts` (kept for original author reference), `vercel-page/.github/workflows/` (inert template for original author).

## 7. Current State
- **Last shipped (2026-12-30, branch `autonomous-v3` @ `504ebd7`):** synced hardened Python pipeline from `theses-maroc` (HTTP 429/5xx retries, dynamic column detection, >50% shrinkage guard, Monday OPAC throttling, `status.json` sync in `reclassify.py`); backfilled 520 cover-page jurys into `json/file.json` (3,996/4,018 theses now have `rapporteur`, 3,995 `president`) and rebuilt all 10 charts; closed `/api/get-pdf` SSRF; disabled `/api/renew-data` (HTTP 410); upgraded `data/search.ts` to multi-word AND + `specialite`, fixed deterministic `data/sort.ts`, fixed `searchInput.tsx` page-1 reset, aligned `lib/dashboard.ts:statusOf`, displayed official specialty fallback & shared-PDF multi-records in UI, removed hidden personal div in `navbar.tsx`, and hardened `update-data.yml` keep-alive. Verified with `tsc --noEmit` and `npm run build` (0 errors, 9/9 routes).
- **Working on now:** updating `CONTEXT.md`, `CHANGELOG.md`, and `README.md` on `autonomous-v3`.
- **Next up:**
  1. Push `autonomous-v3` and merge PR to `main` to deploy to Vercel (`https://thesefmpm3.vercel.app`).
  2. Optionally share `vercel-page/` updates back with Akram Ammour (original These2.0 author).

## 8. Update Protocol (Verbatim)
> **For the AI Assistant:** When asked to "Update CONTEXT.md":
> 1. Re-run Phase 0 — check for new or changed `CLAUDE.md` / `AGENTS.md` / `GEMINI.md` / `.github/` files, merge what's new, and re-run Phase 3 so each of them still points to `CONTEXT.md`.
> 2. Re-scan the tree, manifests, and `.github/workflows/` for drift.
> 3. Read our recent conversation for new decisions, fragile bits discovered, or shifted goals.
> 4. Refresh the `_Last synced_` line with today's date and current commit SHA.
> 5. Rewrite — do not append. One clean source of truth. Preserve still-true content, revise the rest.
> 6. Keep §1 and §2 in plain English. Keep the file under ~200 lines.
