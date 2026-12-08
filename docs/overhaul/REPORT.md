# Magnet Crowd 3D 0.2.0 overhaul report

The owner-review build was rebuilt around the game scene. The playable scope is 20 puzzles. The prior source archive and visual baseline are preserved separately.

## Implemented

- Full-viewport Three.js island with recessed holding pads and sculpted magnet choices. The hit targets, color symbols and capacity badges follow the 3D camera projection.
- Forty-seven toy figures in the opening heart. The finale has 216 figures in a winged formation. Camera fitting uses the actual formation footprint. Figure materials, faces, ground contact shadows, model scale, shoreline props, floor tiles and typography were rebuilt.
- Tap, lift, glide, attraction, capacity updates, magnetic rings, sparks, automatic chains and departure. Original synthesized activation, collection and win sounds accompany full motion. Reduced Motion and the software Auto profile use simpler scene updates.
- Fullscreen animated home, branded loader, outcome screens, pause, settings, visual help, level cards, illustrated progression map, daily challenge, collection, shop, unlocks, confirmation and recovery screens. Tidepool and Cloud Orchard are playable groups in the 20-level trail and unlock after levels 7 and 14. The destinations share the island environment.
- Verified level solutions, a 20-level opening audit, and new gated magnets in levels 9, 12 and 17. Existing completion records and settings use the previous save format. The opening retains the previous two move IDs. An incompatible in-flight sequence from a revised puzzle starts at that puzzle’s opening while completion records remain available.

## Device layout, interaction and performance

- Chrome 158 passed opening and final level checks at **17 viewport sizes**, including portrait phone, landscape phone, portrait tablet and widescreen. Keyboard, touch, rapid taps, restart, failure undo, hint, replay rewards, rotation, settings, collection, WebGL interruption and recovery were exercised. [Responsive and browser results](browser-results.json)
- **Seven** automated rule and save tests passed. All **20** campaign definitions passed both authored witness replay and independent bounded search. The opening audit separately records branch counts and any states left unresolved at its explicit search budget. [Verified solutions](../verified-solutions.json) · [Level audit](level-audit.json)
- Chrome on Windows at 1366 × 768 with a 5 Mbps download link, 40 ms simulated latency and cache disabled reached the playable finale in **1.63 s**. The sampled navigation transferred **162.7 kB** by browser resource timing. The 216-figure stage reached **58.0 idle callbacks/s**. Its first 12-figure pull produced **49 callbacks in 848 ms** (about **57.8/s**), with a longest measured callback interval of **43 ms**. Browser callback cadence estimates perceived smoothness. GPU presentation was not directly measured. Reported JavaScript heap in this run was **13.8 MB** and excludes GPU memory.
- The software-rendered Auto profile draws settled scenes and skips full 3D motion. It provides a responsive rules path where the earlier software animation routinely missed its target. Real iOS and Android GPU speeds and 60 FPS sustained on every supported device remain open.
- The daily challenge rotates through verified middle-game layouts using UTC dates and awards 30 coins once per date. Cosmetic sparks use earned coins. The campaign checkpoint is preserved while playing a daily challenge.

Edge completed the opening after resizing between landscape and portrait. Three Chrome visual baselines passed. Mock CrazyGames lifecycle, local SDK save recovery, and network failure tests passed. [Edge results](edge-results.json) · [Platform results](platform-results.json)

The progression test verified the daily reward, cosmetic purchase, reload, and unlocked destination navigation. The standalone ZIP is 194,571 bytes and its extracted files match the 630,187-byte build. Both recordings decoded successfully in Chromium. [Progression results](progression-results.json) · [Download the build](../../Magnet-Crowd-3D-v0.2.0.zip)

## Native screenshots and actual gameplay

- [Desktop gameplay](gameplay-1366x768.png) · [Phone gameplay](gameplay-390x844.png) · [Tablet gameplay](gameplay-768x1024.png) · [Short landscape](gameplay-844x390.png)
- [Grand Bloom on phone](grand-bloom-390x844.png) · [Home](home-desktop.png) · [Victory](victory-desktop.png) · [Failure](deadlock-mobile.png)
- [Levels](levels-desktop.png) · [World map](world-map-unlocked-desktop.png) · [Collection](collection-desktop.png) · [Daily](daily-mobile.png) · [Shop](shop-mobile.png)
- [Before and after](compare.html) · [Internal visual review](ART-REVIEW.md)
- [Opening desktop gameplay](first-minute-desktop.webm) captures the opening, consecutive early levels, undo, magnetic pulls, chain reactions and victory. It is **79.5 seconds**, including the first minute.
- [Mobile retry and finale](retry-and-grand-bloom-mobile.webm) captures a touch deadlock, free retry and play in the 216-figure finale. It is **26.4 seconds**. These are silent browser screencasts.

## Run

Use `npm.cmd ci`, then `npm.cmd run dev`. For production, use `npm.cmd run build` followed by `npm.cmd run preview -- --port 4180`. Extract the standalone ZIP to serve it from an HTTP host. The package and the source checkpoint remain local.

The gate is owner review and independent player validation. Public release, native device QA, live CrazyGames portal validation, multiple distinct world environments and larger-scale level production remain open.

