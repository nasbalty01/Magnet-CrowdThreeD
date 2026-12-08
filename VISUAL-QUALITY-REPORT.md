# Magnet Crowd 3D — Visual Quality & Popup Inspection Report

**Date:** December 8–9, 2026  
**Screenshots:** `docs/production-review/`

## 1. Visual Strengths Verified in Live Play

- **Characters & Magnets:** Sculpted 3D heads with blinking eyes, blush, arms, boots, ground contact shadows, and color-blind-safe chest symbols (`●`, `◆`, `★`, `▲`). Enamel horseshoe magnets with distinct silver poles, lift-glide-dock arcs, and visible character travel streams.
- **Three Distinct Worlds:**
  - *Color Garden* (Levels 1–7): Honey limestone terrace, fountain, timber footbridge, jade lagoon, lily pads (opening art benchmark preserved on Levels 1–2).
  - *Tidepool* (Levels 8–14): Timber boardwalk planks, mooring posts, turquoise shallows, coral clusters, wave rings.
  - *Cloud Orchard* (Levels 15–20): Lavender hexagonal sky tiles, floating clouds, glowing crystals, pastel canopies.
- **Popups & Screens:** Tailored color-coded palettes and emblem headers across Home, World Map, Levels, Victory, Failure (`A little tangled`), Pause, Settings, Help, Privacy, Collection, Daily Challenge, Shop, Purchase, Insufficient Coins, Spark Unlocked, Restart/Exit/Reset confirmations, and WebGL recovery fallback.

## 2. Visual Defects Found During Playtesting & Fixed

| # | Defect Observed | Fix Implemented | Verified In |
| --- | --- | --- | --- |
| 1 | `"X magnets chained!"` toast overlapped middle tray magnets and z-fought with capacity badges | Repositioned `.chain.visible` above the crowd (`top: max(114px, 15dvh)`, `z-index: 6`, `pointer-events: none`) with compact-landscape placement | `src/production-review.css` |
| 2 | Locked-magnet toast covered tray magnets and intercepted clicks | Moved `.toast` to top clear band with `pointer-events: none` and added inline key-color lock pills (`🔒●35`) directly on locked cards | `src/main.ts`, `src/production-review.css`, `grand-bloom-390x844.png` |
| 3 | Desktop `Collected X / Y` pill overlapped back-center crowd row | Shifted desktop camera `target` (`0.93 -> 0.68`) and tightened `.arena-head` vertical padding | `src/scene.ts`, `gameplay-1366x768.png` |
| 4 | Portrait & tablet docked slot badges touched Row 1 magnet poles | Increased non-opening portrait/tablet `trayDepth` (`4.53 -> 4.92`) and tightened `.slot-remaining` offset (`81% -> 46%`) | `src/scene.ts`, `src/production-review.css`, `grand-bloom-390x844.png` |
| 5 | Settings modal clipped `Privacy` / `Reset progress` behind a scrollbar at `1366×768` | Tightened `.sheet-settings` padding and row min-height (`35px`) | `settings-1366x768.png` |
| 6 | Levels modal locked pills had low contrast & cramped corner badges | Solidified locked pill gradient/contrast and styled `✓`/`▶`/`·` inside clean circular corner pills | `levels-1366x768.png` |
| 7 | Mobile landscape (`844×390`) World Map island cards collided with bottom buttons | Added `compactLandscape` layout in `src/atlas.ts` flattening Z-stagger | `map-844x390.png` |
| 8 | Spark Shop lacked explanation of what sparks customize & clear unaffordable styling | Added subtitle (`"Customize your magnetic flight trails and arrival bursts."`) and `.unaffordable` button state | `shop-390x844.png` |
| 9 | Mystery levels had no visual veil; Level 20 victory lacked finale copy | Added slate mystery cloak rendering (rows 2+ cohorts behind front) in `src/scene.ts`, hover front-row ring highlights, singular/plural reserve label fix, and Level 20 finale banner | `src/scene.ts`, `src/main.ts` |

## 3. Additional Visual Upgrades Completed (Batches A–C)

- **Mobile Complete-World Composition:** Tidepool (`tidepool-mobile-390x844.png`) now frames a complete coastal pier with upper/lower pierheads, shells, starfish, and turquoise shallows; Cloud Orchard (`grand-bloom-390x844.png`) cradles the floating island with top/side/bottom sky clouds and glowing corner crystals, eliminating empty flat void.
- **World-Themed Physical Docks & Mystery Art:** Distinct dock materials per world (Garden jade/gold preserved, Tidepool ocean ceramic/coral, Cloud Orchard amethyst/gold); veiled mystery characters upgraded from flat grey to enchanted amethyst capsules with golden star crests (`mystery-level-7-1366x768.png`).
- **World Map, Level Selection & Settings Redesign:** 3D miniature islands sit clearly above compact destination labels (`map-1366x768.png`, `map-844x390.png`); Level Selection tiles render actual crowd formation previews (`levels-1366x768.png`); Settings uses custom pill toggles, golden-knob sliders, and a beveled selector (`settings-1366x768.png`).

## 4. Approval Gate Status

- Levels 1–2 remain the opening art benchmark, and the owner approved propagating the opening Color Garden architecture (honey-limestone terraces, fountain, timber footbridge, moss, lily pads, jade lagoon) across all of World 1 (Levels 1–7) in commit `0c88a18`. Tidepool (8–14) and Cloud Orchard (15–20) maintain their distinct world environments.
