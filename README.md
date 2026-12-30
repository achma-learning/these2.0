# These2.0 (FMPM)

> Fast Next.js search engine and live stats dashboard for all ~4,000 Marrakech medical doctorate theses (FMPM), updated automatically every day.

**Quick start:** 1. `git clone https://github.com/achma-learning/these2.0.git && cd these2.0/vercel-page` · 2. `npm ci && npm run dev` · 3. open `http://localhost:3000/search` (or visit the live site at [thesefmpm3.vercel.app](https://thesefmpm3.vercel.app/search)).

![FMPM theses per year chart](./vercel-page/public/stats/by-year.png)

## What it is

The official Marrakech medical faculty thesis catalogue (`wd.fmpm.uca.ma`) is one plain HTML table per year with no search and no charts, and the original [These2.0](https://thesefmpm.vercel.app/) by Akram Ammour stopped updating in June 2024. This Vercel-only fork keeps the Next.js app current every day via GitHub Actions, sorts every thesis into FMPM's 42 official specialties, backfills missing jury/rapporteur names from PDF cover pages (`3,996/4,018` theses), and adds an interactive `/stats` dashboard with downloadable light/dark PNGs.

The one weird thing: the Next.js app reads a single committed JSON file (`vercel-page/json/file.json`) so searches are instant and zero-database, while the daily Python pipeline only commits when the official site actually changes. The static GitHub Pages sibling lives in [`achma-learning/theses-maroc`](https://github.com/achma-learning/theses-maroc).

## Install & run

**Web app (Node 20+):**

```bash
git clone https://github.com/achma-learning/these2.0.git
cd these2.0/vercel-page
npm ci
npm run dev          # http://localhost:3000
npm run build        # production build
```

**Data pipeline (Python 3.12+, optional — runs automatically every day at 07:17 UTC in GitHub Actions):**

```bash
pip install -r vercel-page/scripts/requirements.txt
python3 vercel-page/scripts/update_theses.py      # check official site + OPAC (~1 min)
python3 vercel-page/scripts/reclassify.py         # offline reclassify + cover-page jury backfill
python3 vercel-page/scripts/build_charts.py       # redraw vercel-page/public/stats/
```

No environment variables are required.

## Usage

Open `/search` (or press `Ctrl+F` / `Cmd+F` on the search page) and type multiple words in any order — titles, authors, years, official specialties, and supervisors all match together:

```text
lupus marrakech 2024
```

Click `/stats` for interactive charts filtered in real time (each chart has a **⬇ PNG** button for its matplotlib image), `/categories` to browse FMPM's 42 official specialties, or any thesis card to view its PDF, jury, and specialty. When two theses share the same official PDF number (`2025-214`, `2026-26/36/63`), `/these/<id>` displays all matching records instead of hiding one.

## What's new

- **2026-12-30** — backfilled 520 cover-page jurys (`3,996/4,018` theses now have `rapporteur`), closed `/api/get-pdf` SSRF, upgraded search to multi-word AND + official specialty, fixed shared-PDF detail pages and pagination resets, and hardened pipeline retries. [Full changelog →](./CHANGELOG.md)

## Why I built this

I loved Akram Ammour's original These2.0, but its data froze in mid-2024 right when I needed to check recent Marrakech theses and supervisors. Wiring a daily GitHub Actions updater and official specialty classification onto the Next.js app keeps it useful without manual scraping.

## See also

- [`CONTEXT.md`](./CONTEXT.md) — for AI assistants joining the project
- [`CHANGELOG.md`](./CHANGELOG.md) — what shipped when
- [`achma-learning/theses-maroc`](https://github.com/achma-learning/theses-maroc) — static GitHub Pages site, daily OCR classifier, and public FMPM userscripts
