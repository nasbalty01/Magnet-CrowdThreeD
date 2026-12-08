# Magnet Crowd 3D — Asset Research & Provenance Report

**Date:** December 8–9, 2026  
**Manifest:** [ASSET-MANIFEST.json](ASSET-MANIFEST.json) · [ASSET-LICENSES.md](ASSET-LICENSES.md) · [design-references/REFERENCE-MANIFEST.md](design-references/REFERENCE-MANIFEST.md)

## 1. Commercial Reference Benchmarks Studied

All competitor references are link-only studies stored under `design-references/`; no third-party proprietary artwork is copied or bundled.

| Reference Game / Resource | Focus Areas | Applied Design Takeaways |
| --- | --- | --- |
| **Bus Crowd / Bus Jam** | Queue readability, docking slots, boarding flow | Single-frame arena + 3 physical docking sockets + 6-card automatic reserve (`INCOMING` pill); staggered figure travel arcs without teleporting. |
| **Screw Jam / Parking Jam 3D** | Blocked states, slot-full deadlocks, Undo-first recovery | Recessed jade sockets with live remaining badges; failure popup (`A little tangled`) shows actual occupied slots and makes `Undo last move` the primary CTA. |
| **Match Factory** | High-density 3D piece legibility, silhouettes | Distinct glossy enamel magnet poles vs. silver tips, color-blind-safe chest symbols (`●`, `◆`, `★`, `▲`), mystery cloaked back rows, and real solver-backed formation previews in Collection & Daily. |
| **Royal Match / Toon Blast** | Home key art, Victory trophy, button bevels, typography | Illustrated Home backdrop (`garden-cover.webp`) with dark left negative space for controls; trophy-led Victory stage (`victory-trophy.webp`) with cheering characters and next-level preview; bundled `Fredoka` variable font. |
| **Kenney UI Pack / Interface Sounds & Quaternius Stylized Nature** | CC0 candidate evaluation | Audited official CC0 license status; retained project-authored Three.js instanced geometry, SVG icon atlas, and Web Audio/OGG cues to guarantee exact scale, draw-call batching, and event timing. |

## 2. Runtime Asset Licensing & Provenance

| Asset Category | Files | License / Rights | Commercial Use |
| --- | --- | --- | --- |
| 3D Characters, Magnets, Docks, 3 Worlds, 3D Atlas | `src/scene.ts`, `src/garden-art.ts`, `src/region-art.ts`, `src/atlas.ts` | Project-authored procedural Three.js | Yes |
| Branding, Wordmark, Magnet Icon, Embossed Coin | `public/wordmark.svg`, `public/magnet.svg`, `public/coin-token.svg` | Project-authored SVG | Yes |
| Home Key Art & Victory Trophy | `public/garden-cover.webp`, `public/victory-trophy.webp` | Project-specific generated artwork (WebP) | Yes |
| Regional Music (5 Stereo OGG Loops) | `scripts/score.mjs`, `public/music/*.ogg` | Project-authored synthesis | Yes |
| Sound Effects | `src/audio.ts` | Project-authored Web Audio synthesis | Yes |
| Font (`Fredoka Variable`) | `@fontsource-variable/fredoka`, `public/FREDOKA-LICENSE.txt` | SIL Open Font License 1.1 | Yes |
| 3D Engine (`Three.js`) | `three`, `public/THREE-LICENSE.txt` | MIT License | Yes |

No paid assets were purchased or introduced.
