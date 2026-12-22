# David Lynch Weather Report Archive

A historical archive for exploring David Lynch’s daily weather reports and the things he talked about along the way. The project also documents how an agent-assisted pipeline turns source material into a reviewable public archive.

## Run the local pilot

Use Node 24 and Docker Compose, or point `DATABASE_URL` to a local PostgreSQL database you already run.

```bash
cp .env.example .env.local
npm ci
docker compose up -d --wait db
npm run db:migrate
npm run pilot:import
npm run pilot:weather -- 2006-04-03 2020-05-11 2022-12-16
npm run dev -- --port 3100
```

Open [the review queue](http://127.0.0.1:3100/admin/review), inspect the two pending drafts and choose **Approve and publish** for each. They appear on the [archive index](http://127.0.0.1:3100/) and on the [April 3, 2006](http://127.0.0.1:3100/reports/2006-04-03) and [May 11, 2020](http://127.0.0.1:3100/reports/2020-05-11) date pages. Public pages read only the approved revisions. Importing the manifest again preserves both review history and published edits.

The review UI is a local pilot, enabled by `PILOT_REVIEW_ENABLED=1` in development and served on loopback by `npm run dev`. The production build serves the archive; production authentication and batch workflows are Phase 2 work. No DigitalOcean setup is required for Phase 1.

The [pilot manifest](data/pilot.json) records 22 candidates and two evidence notes. It includes a confirmed interlude, items with ambiguous classification, and the December 2022 upload. Recovered media stays on disk. The YouTube report links to the official upload. LA weather comes from a fixed downtown reference using Open-Meteo ERA5-Land. A stated current temperature with an unknown recording hour is shown beside the daily LA range as context.

## Verify changes

GitHub Actions runs lint, type checking, migrations against a fresh PostgreSQL service, integration tests and a production build. Tests use a local test database and a stubbed weather API. Set `DATABASE_URL` to a separate migrated test database before running `npm test` locally.

## Project documents

- [Project proposal](docs/proposal.md)
- [Implementation roadmap](PLAN.md)
- [DigitalOcean deployment runbook](docs/digitalocean.md)
- [Agent instructions](AGENTS.md)
- [Current status](STATUS.md)
