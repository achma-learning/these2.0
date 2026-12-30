# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). This project does **not** follow Semantic Versioning: it is a continuously deployed Vercel Next.js app (`vercel-page/`) with a daily GitHub Actions data pipeline and no version tags.

**How to read this:**
- Newest first. Dates are commit dates. The whole history is here; search it (`Ctrl+F`) for an error message, a file name or a feature.
- `(a3f291)` is a short SHA — `git show a3f291` to see the diff.
- Entries explain symptom + cause, not just "fixed."
- Last known-good commit: search for `✅`. The first hit from the top is the newest version or change that was checked and worked.

---

## [Unreleased]
_Changes since the last dated section._

### Added
- `vercel-page/scripts/specialites.py`: cover-page jury backfill (`load_cover_jury()`) populates missing `president`, `rapporteur`, and `profs` in `json/file.json` from `json/theses-fmpm-specialites.csv` (`3,480` → `3,996` theses with rapporteur) and rebuilds all 10 charts. ✅ verified `(504ebd7)`
- `vercel-page/components/{these,these-card}.tsx`: displays official FMPM `specialite` (with `?` on guesses) as primary fallback when library `category` is missing, links official specialty on detail pages, and guards empty jury links. ✅ verified `(504ebd7)`

### Changed
- `vercel-page/data/search.ts`: upgraded `baseSearch` to multi-word `AND` matching and added `item.specialite` to indexed fields. ✅ verified `(504ebd7)`
- `vercel-page/scripts/{update_theses,specialites,reclassify,build_charts}.py`: unified with `theses-maroc/pipeline/scripts/` (HTTP 429/5xx retries, dynamic column detection, >50% per-year shrinkage guard, truncated title completion, Monday OPAC throttling, `status.json` sync). ✅ verified `(504ebd7)`
- `.github/workflows/update-data.yml`: changed `Keep the schedule alive` to `if: always() && github.event_name == 'schedule'` so failed scheduled runs still renew the 60-day timer. `(504ebd7)`

### Removed
- `vercel-page/app/api/renew-data/route.ts`: disabled obsolete serverless OPAC scraping endpoint (returns HTTP 410; GitHub Actions owns refreshes). ✅ verified `(504ebd7)`
- `vercel-page/components/navbar.tsx` & `app/(routes)/search/page.tsx`: removed hidden personal `<div>` and unused `writeFileSync` import. ✅ verified `(504ebd7)`

### Fixed
- `/these/[theseId]` silently hid the second thesis on shared FMPM PDF numbers (`2025-214`, `2026-26/36/63`) — caused by `data.find(...)`; now renders all matching theses with an explanatory banner. ✅ verified `(504ebd7)`
- Searching from page N > 1 failed to reset pagination cleanly — caused by comparing `debouncedValue != searchQuery` instead of tracking the previous query in `components/searchInput.tsx`. ✅ verified `(504ebd7)`
- `/stats` classified `catalogue` theses as `probable` while PNG charts counted them as `Confirmée` — caused by mismatch in `lib/dashboard.ts:statusOf`; aligned with `build_charts.py`. ✅ verified `(504ebd7)`
- Sorting broke transitivity when optional fields were `undefined` — caused by returning `0` in `data/sort.ts`; now orders missing values deterministically last. ✅ verified `(504ebd7)`

### Security
- `vercel-page/app/api/get-pdf/route.ts`: closed open SSRF vulnerability by restricting proxied URLs to `wd.fmpm.uca.ma/biblio/theses/*.pdf`, adding a 30 s timeout, and sanitizing `Content-Disposition` filenames. ✅ verified `(504ebd7)`

---

## 2026-12-17 — daily classification sync from theses-maroc
### Changed
- `.github/workflows/update-data.yml`: moved daily cron to `17 7 * * *` (3 h after `theses-maroc`) and added download of latest public `theses-fmpm-specialites.csv` before running `update_theses.py`. `(abc055a)`

---

## 2026-10-18 — live /stats dashboard, daily pipeline & pass-0 specialties
### Added
- `vercel-page/app/(routes)/stats/page.tsx` + `components/dashboard/`: live interactive `/stats` dashboard with per-chart `⬇ PNG` download buttons, 308 redirect from `/dashboard`, and official 42-specialty section on `/categories`. `(a06de03, 93b306d)`
- `vercel-page/scripts/reclassify.py` and pass-0 cover-page classification (`json/theses-fmpm-specialites.csv`), cutting unclassified theses from 197 to 2. `(381e595, 7943ce0)`

### Changed
- Architectural: switched `update-data.yml` to daily checks with keep-alive API step, pinned runner to `ubuntu-24.04`, upgraded to Node 24 actions (`checkout@v5`, `setup-python@v6`). `(5c145a5, 8e57d47)`

### Fixed
- Four theses sharing an official FMPM number (`2025-214`, `2026-26/36/63`) were dropped or received the other thesis's specialty — keyed by `(year, ord, author_key)` in `update_theses.py` and `specialites.py`. `(5c145a5, 7943ce0)`

---

## 2026-10-17 — Vercel-only restructure
### Changed
- Architectural: moved `github-page/` and Pages workflow to `achma-learning/theses-maroc` (`these2/`), keeping this repo Vercel-only (`vercel-page/`; prior layout preserved on branch `old`). `(3ed5a8c, 33d5486)`

---

## 2026-10-16 — initial fork, Python pipeline & dashboard
### Added
- Project started: archived Akram Ammour's original These2.0 (`these2.0-v1-original.zip`), added Python refresh pipeline (`update_theses.py`, `specialites.py`, `build_charts.py`, 3,219 → 4,014 theses), change-detected GitHub Actions workflow, userscript CSV fallback, and 10 matplotlib charts. `(e1ef701, 29a96f5, fa862b4, 22431d7)`

---

[Unreleased]: https://github.com/achma-learning/these2.0/compare/504ebd7...HEAD

---

## Update Protocol (Verbatim)
> **For the AI Assistant:** When asked to "Update CHANGELOG.md":
> 1. Quick mode (default): find the most recent SHA cited in the existing file. Full rebuild (only if I ask, or there's no file): start from the first commit.
> 2. Run `git log` and `git diff --stat` for everything since that SHA.
> 3. Apply the WIP Decoder — derive intent from diffs when commit messages are vague.
> 4. Group consecutive same-intent commits into single entries; split when intent changes.
> 5. Skip noise (lockfiles, formatter passes, typos, no-op commits).
> 6. Detect version bumps in manifests — if found, move the `[Unreleased]` entries into a `## [vX.Y.Z] — YYYY-MM-DD` section and add its link reference at the bottom.
> 7. Append new entries above existing ones. **Never rewrite past entries** except to fix factual errors or repair the Keep a Changelog shape (and note the correction inline).
> 8. Keep every past section, however old. Never trim, archive or delete history.
> 9. Keep every entry under 2 lines. The file itself has no length limit.
> 10. Add ✅ markers only for tagged versions and for changes I confirmed or a check passed. For "rescue", follow Rescue Mode.
> 11. Follow [Keep a Changelog](https://keepachangelog.com/en/): bucket order, ISO dates, link references, `[YANKED]`, deprecations and breaking changes always listed.
