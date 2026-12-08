# Magnet Crowd 3D 0.1.0 validation report

The 20-puzzle Color Garden vertical slice is packaged for independent player testing. Production expansion, public release approval and CrazyGames submission remain open.

## Delivered

- One-tap magnet selection, three holding slots, variable capacities and fixed-priority attraction. Level 3 teaches an automatic chain with two active magnets. Grand Bloom contains 216 figures and high-capacity magnets.
- Original procedural toy figures, garden scenery, horseshoe magnets, responsive camera, staggered magnetic arcs, sparkles, departure, sound and reduced-motion rendering.
- Startup and reload, home, gameplay, pause, restart and exit confirmations, victory, failure, level picker, world map, memento collection, help, settings, privacy and reset confirmation. A text-based board preserves playable state during WebGL interruption, with reload and storage feedback.
- Free hint and undo, replay, first-clear coins, versioned saves, separate volume controls, graphics quality, crowd symbols and optional vibration. Smaller screens page the inventory to preserve touch target size.
- Production definitions, two verified solution sequences per puzzle, a reproducible fixture generator and standalone and SDK-enabled builds.

The first-visit flow opens directly on a two-magnet puzzle. Most definitions build on the supplied fixtures. The first puzzle and chain tutorial are curated, and the finale expands its reference fixture into 216 figures. See the [design notes](DESIGN.md) for the reference audit, decisions and competitors.

## Verification

| Check | Result |
| --- | --- |
| Strict TypeScript and Vite | Standalone and opt-in CrazyGames builds succeeded. Vite reports a large minified JavaScript chunk, compressed to about 147 kB. |
| Rules and saves | Six automated tests passed. Twenty levels passed witness replay and bounded search. |
| Chrome 158.0.8127.37, Windows | All 17 requested sizes passed initial and final level layout checks. The browser suite exercised keyboard and touch, rapid taps, rotation, reload, progress and reward idempotence, undo, hint, restart, automatic chains, failure, menus, mute, and forced WebGL loss and restore. |
| Edge 158.0.4370.61, Windows | Completed level 1 across 907 × 510 and 390 × 844 layouts without a page exception. |
| Visual regression | Three first-level desktop, short-landscape and portrait captures matched the reviewed baselines within tolerance. Each had 0.00% pixels exceeding the configured color threshold. |
| Repeated play | Twelve first-level clears and replays in one session preserved the 40-coin first-clear balance. |
| CrazyGames | Mock SDK lifecycle, save/restore and SDK-request failure recovery passed. The portal iframe and account storage remain unverified. |

[Chrome results](browser-results.json) · [Verified puzzle solutions](verified-solutions.json) · [Mock SDK results](platform-results.json) · [Visual contact sheet](screenshots/contact-sheet.png)

## Performance and size

- Standalone distribution is **574,976 bytes** unpacked. Production ZIP is **155,025 bytes**. Observed cold page transfer was **155,105 bytes**, including browser-reported response overhead.
- In Chrome on Windows with cache disabled, throttled to 5 Mbps download plus 40 ms latency and software WebGL, approximate first visible board was **7.95 s** at 907 × 510 on level 1. The same transfer conditions in the main test suite yielded **6.17 s** at 1366 × 768 for level 20. These observations include first rendering and miss the two-second target.
- On Intel HD Graphics 520 through Direct3D 11, three isolated Grand Bloom interactions at 1366 × 768 measured **31.4, 57.9 and 58.6 RAF callbacks/s**, with interval peaks of **831, 35 and 45 ms**. The middle tap docked a waiting magnet without pulling figures. The first and third pulled 12 and 15 figures respectively. RAF cadence approximates browser delivery and does not directly measure GPU presentation. The first-use stall remains visible.
- On SwiftShader software WebGL, idle browser callbacks reached **59.1/s** after adaptive idle rendering kicked in. Active pulls measured **0.2–1.6 callbacks/s** in a separate isolated sample, below the 30 FPS fallback target. Supported real mobile GPU performance remains unmeasured.
- Chrome reported **5,229,512 bytes** of collected JavaScript heap after two warm-up rounds and **5,393,940 bytes** after ten more, a difference of **164,428 bytes**. This is one browser sample and excludes GPU memory.

[Hardware GPU benchmark](benchmark-default-gpu.json) · [Software benchmark](benchmark-results.json) · [Endurance results](endurance-results.json)

## Run and release status

In this workspace, run `npm.cmd ci` followed by `npm.cmd run dev`. Build with `npm.cmd run build`, then serve with `npm.cmd run preview -- --port 4173`. For the ZIP, extract it and serve its root over HTTP.

- Standalone production ZIP is `E:\\GapPanicGame\\Magnet-Crowd-3D-v0.1.0.zip`.
- Standalone output is `E:\\GapPanicGame\\dist`.
- Opt-in SDK output is `E:\\GapPanicGame\\dist-crazygames`. Use `npm.cmd run build -- --mode crazygames --outDir dist-crazygames` to reproduce it.
- Capture and player-testing build only. Public release still requires device validation, a first-use animation performance pass, human playtesting, live platform verification and owner approval. The daily challenge, shop, additional worlds, advanced puzzle rules, production marketing assets and larger level sets remain staged after vertical-slice approval.

See [known limitations and release checklist](QA.md), [implementation](ARCHITECTURE.md), [asset inventory](ASSETS.md) and [platform setup](PLATFORM.md).


