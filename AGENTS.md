# Agent instructions

Read [README.md](README.md) and [STATUS.md](STATUS.md) before making changes. Use the proposal for project scope and the roadmap for acceptance checks. Treat proposals as provisional until verified in implementation.

## Development workflow

- Check Git status and preserve existing work. Work in small, coherent commits and run the checks relevant to each change. Keep unrelated formatting and generated artifacts out of commits.
- Keep one source of truth for each decision. Record durable changes to architecture or data semantics in the proposal or a linked decision record. Update `STATUS.md` at milestone boundaries with verification, blockers and the next concrete action.
- Describe design references by their interaction or engineering patterns. Keep names, URLs and checkout paths of unaffiliated reference projects in private chat context.
- Prefer a reproducible local path with seeded data and mocked service calls. Document setup and validation commands in the README once they exist. Keep shared types and validation schemas at the boundary between the app and workflows.
- Check the installed Next.js guides in `node_modules/next/dist/docs/` when changing App Router behavior.

## Archive invariants

- Preserve provenance. Keep report date, source upload date, source evidence, and weather reference distinct. Treat absent or ambiguous data as unknown and route conflicts to review.
- Agents propose versioned drafts. Server-side validation and editorial approval control publication. Reprocessing creates a new draft and preserves approved edits and revision history.
- Keep source media, transcripts, provider payloads, and secrets out of Git. Record media permissions before cloud processing or public playback. Use synthetic or cleared fixtures for tests.
- Keep discovery separate from media retrieval. Default to one video and allow explicit batches of 1, 5 or 10, oldest eligible source first. Use `yt-dlp` only for selected video IDs with a recorded basis for downloading and processing.
- Use the Los Angeles reference as a comparison. Require independent evidence to publish a filming location. Preserve temperature semantics so an observation can only be compared to a compatible observation, and a forecast high to a reference high.
