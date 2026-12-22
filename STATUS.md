# Project status

## 2026-12-21

- **Completed** — Phase 1 local pilot. Next.js, PostgreSQL, migrations, the local review flow and the GitHub Actions workflow are in place. The checked-in manifest catalogs 22 sources. The first import created 22 source rows and two drafts. The second created zero rows.
- **Published locally** — `/reports/2006-04-03` from a recovered QuickTime clip and `/reports/2020-05-11` from an official upload. Both returned 404 before review, then rendered their original reading and the historical LA range after approval through the review form. The local ASR pass kept the recovered media offline.
- **Weather** — Retrieved Open-Meteo ERA5-Land ranges for April 3, 2006 (9.3–18.6 °C), May 11, 2020 (13.5–24.9 °C) and December 16, 2022 (6.1–18.6 °C). The two published observations have no verified recording hour, so the date pages show daily context.
- **Pending** — Full playlist reconciliation, media clearance, production authentication and the durable batch worker. Phase 1 requires no DigitalOcean resources.
- **Next milestone** — [Phase 2](PLAN.md) adds the worker, capped downloader batches and evidence verification, then builds on the pilot editor.
