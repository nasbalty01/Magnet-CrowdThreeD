# Magnet Crowd 3D — Responsive Test Report

**Date:** December 8–9, 2026  
**Browser:** Google Chrome `158.0.8127.108` (Playwright, GPU + SwiftShader fallback)  
**Source Results:** `docs/production-review/browser-results.json`, `docs/production-review/review-pages-results.json`, `docs/production-review/opening-checks.json`

## 1. 17-Viewport Automated Sweep (`tests/browser.mjs`)

All **17 required viewports** passed strict automated checks on **Level 1 (`First Attraction`)** and **Level 20 (`Grand Butterfly`, 360 figures)** — verifying zero horizontal scroll, exact fullscreen canvas fit, zero unreachable/occluded buttons, `>= 43×43px` touch targets, and zero console/page errors:

| Device Class | Viewports Tested | Result |
| --- | --- | --- |
| Small / Compact Phones | `320×568`, `360×640`, `360×800`, `375×667` | **PASS** (1st & 20th level) |
| Modern Phones (Portrait) | `390×844`, `412×915`, `430×932` | **PASS** (1st & 20th level) |
| Phones (Landscape) | `667×375`, `844×390` | **PASS** (1st & 20th level) |
| Tablets | `768×1024`, `1024×768` | **PASS** (1st & 20th level) |
| CrazyGames Embed | `907×510` | **PASS** (1st & 20th level) |
| Desktop / Ultrawide | `1280×720`, `1366×768`, `1440×900`, `1920×1080`, `2560×1440` | **PASS** (1st & 20th level) |

## 2. Additional Multi-Viewport Suites Passed

- **`tests/review-pages.mjs` (Nested GitHub Pages path `/magnet-crowd-review/`):** Passed at `1366×768`, `390×844`, `844×390`, and `768×1024` — verified all modal dialogs stay strictly inside viewport bounds, `Fredoka` font loads, all WebP/SVG/OGG assets load with HTTP 200, and saved coin balances survive reload.
- **`tests/owner-slice.mjs` (Full-motion opening slice):** Passed at `1366×768` (mouse), `390×844`, `768×1024`, and `844×390` (touch emulation) — verified intermediate crowd counts (`1 -> 30`), intermediate coin-flight wallet steps (`6 -> 40`), Level 2 completion, and `80` coins persisted after reload.
- **`tests/v030.mjs`:** Passed mid-flight orientation resize (`390×844 -> 844×390`), queue advancement/undo on Level 20, replay reward idempotency, and distinct Tidepool & Cloud Orchard captures.
- **CrazyGames SDK Build:** `npm.cmd run build -- --mode crazygames --outDir dist-crazygames` succeeded cleanly.

## 3. Level 20 (360-Figure) Performance Benchmark (`1366×768`, throttled network — Commit `0c88a18`)

- **Time to playable:** `1,395 ms`
- **Transfer size:** `216,981 bytes`
- **Idle RAF callbacks:** `46.4 fps` (`maxFrameMs: 50 ms`)
- **Active 20-figure pull:** `113` frames over `2,319 ms` (`maxFrameMs: 55 ms`, `0 / 360 -> 20 / 360`)
- **JS Heap:** `15.43 MB`

## 4. Remaining Device Coverage Pending

- Native iOS Safari and physical Android Chrome hardware testing remain pending.
