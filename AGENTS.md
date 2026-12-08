# Magnet Crowd 3D — Persistent Agent Instructions (`AGENTS.md`)

This document incorporates and supersedes the operational guidance from [CODEX.md](CODEX.md) for ongoing development in Google Antigravity.

## Core Architecture & Gameplay Invariants

- **One-tap controls & deterministic rules:** Preserve one-tap selection, fixed docking-slot and lane priority, free Undo, free Retry, free Hint, and an immediate playable first puzzle on load.
- **Engine isolation:** Keep `src/rules.ts` 100% deterministic and independent of Three.js. Every shipped level in `src/levels.json` must pass `validate()`, authored `witness()` replay, and independent bounded DFS `solve()` without budget exhaustion. A search timeout fails verification.
- **Automatic magnet queue:** Rack availability (`rackSize = 6`) is shared by input and solver (`rack()`). Keep stable magnet IDs when changing presentation or queue ordering. No tray pagination.
- **Visible collection & reward integrity:** Characters must visibly travel along arcs toward magnets (never teleport). Dock capacity and crowd counters must follow visible arrivals (`src/scene.ts`, `src/attraction.ts`). Reward coin flight (`src/reward.ts`) is presentation-only and must never allocate coins; `src/save.ts` remains the single source of truth for coin normalization (`completed * 40 + daily * 30 - owned`).
- **Mystery formations:** Optional `mystery: true` metadata on levels veils figures 2+ cohorts behind the exposed front of each lane (`index - head >= 2 * cohort`) without altering deterministic rules or forcing blind guessing.
- **Locked magnets:** Locked magnets display a key-color/capacity indicator (`--key`) directly on the rack card and unlock only when their key magnet completes (not while parked).
- **Software rendering fallback:** Keep lightweight motion feedback and WebGL context-loss fallback intact.

## Owner Approval Gates & Release Constraints

- **Opening art benchmark:** Levels 1 (`First Attraction`) and 2 (`Color Bloom`) remain the art benchmark, and the owner approved propagating the opening Color Garden architecture (honey-limestone terraces, fountain, timber footbridge, lagoon, lily pads) across all of World 1 (Levels 1–7). Tidepool (8–14) and Cloud Orchard (15–20) maintain their distinct world environments.
- **Preserve historical evidence:** Keep existing source ZIPs, `design-references/`, `docs/owner-slice/`, `docs/art-review/`, and `docs/v030/` evidence intact.
- **No unauthorized publishing:** Do not create a final release ZIP, purchase paid assets, submit to CrazyGames, force-push, or publicly announce the game without explicit owner approval.
- **GitHub Pages review workflow:** `.github/workflows/owner-review-pages.yml` uses `workflow_dispatch` and publishes only `dist/` with `dist/build-info.json`. Always verify the actual hosted URL and `build-info.json` before reporting a live preview.

## Required Verification Commands

After changing progression, controls, layout, solver, levels, or rendering, run:

```powershell
npm.cmd run verify
npm.cmd test
npm.cmd run build
```

Then serve `dist/` via `npm.cmd run preview -- --port 4220` and run the browser verification suites against the preview URL:

```powershell
node tests/review-pages.mjs
$env:MAGNET_TEST_URL='http://127.0.0.1:4220/'
$env:MAGNET_SHOTS='docs/production-review'
$env:MAGNET_RESULTS='docs/production-review/browser-results.json'
npm.cmd run test:browser
node --experimental-strip-types tests/owner-slice.mjs
node --experimental-strip-types tests/v030.mjs
$env:MAGNET_RESULTS='docs/production-review/audio-lifecycle-results.json'
node tests/audio-lifecycle.mjs
```

Keep `ASSET-MANIFEST.json`, `ASSET-LICENSES.md`, and `design-references/REFERENCE-MANIFEST.md` updated whenever assets or visual references change.
