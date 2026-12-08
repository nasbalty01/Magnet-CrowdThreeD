# Magnet Crowd 3D opening-slice review

December 8, 2026. This review covers Level 1, its reward sequence, and the transition into playable Level 2. The broader screen and campaign changes are gated on owner approval. The production build is in dist. Start it with `npm.cmd run preview -- --port 4200` and open the [local preview](http://127.0.0.1:4200/).

## Actual gameplay

| Evidence | Capture |
| --- | --- |
| Desktop gameplay with stereo game audio | [1366 × 768 recording](opening-to-level-two-desktop.webm) |
| Portrait gameplay with stereo game audio | [390 × 844 recording](opening-to-level-two-portrait.webm) |
| Level 1 at rest | [Desktop](level-1-1366x768.png) · [Phone portrait](level-1-390x844.png) · [Phone landscape](level-1-844x390.png) · [Tablet portrait](level-1-768x1024.png) |
| In flight | [Figures traveling to the rose dock](crowd-travel-1366x768.png) · [Coins traveling to the desktop wallet](coin-flight-desktop.png) · [Portrait victory](level-1-victory-390x844.png) |
| Level 2 after landing | [Desktop](level-2-1366x768.png) · [Phone portrait](level-2-390x844.png) · [Phone landscape](level-2-844x390.png) · [Tablet portrait](level-2-768x1024.png) |

The desktop and portrait recordings start on a fresh board and show both levels cleared through actual input. FFmpeg verified stereo Opus in both clips and measured a sample peak of −7.5 dBFS in each. The encoded clips run 25.6 seconds and 27.9 seconds, respectively. The recordings use the running game's Web Audio mix. Capture frame cadence is separate from browser performance measurements.

## Before and after

| Cue | Previous v0.3 build | Opening-slice revision |
| --- | --- | --- |
| Crowd | The rule result appeared in the HUD immediately and the figures had a 350 ms transfer. | The first 30 figures keep their complete silhouettes through most of the 820 ms path. They bend toward the dock, disappear into it in order, and advance the counter on arrival. |
| Magnet and environment | [Baseline desktop](../v030/gameplay-1366x768.png) · [Baseline phone](../v030/gameplay-390x844.png) | [Current desktop](level-1-1366x768.png) · [Current phone](level-1-390x844.png). The pieces have shaped cheeks and feet, the magnets have lacquer and warm ferrules, and the lagoon has original surface detail and lilies. |
| Victory and reward | [Baseline victory](../v030/victory-desktop.png) used the original star coin and compact transfer. | [Current victory](level-1-victory-1366x768.png) uses an embossed magnet medal, spinning coins, landing chimes and the name of the next puzzle. Each arrival advances the wallet. |
| Next level | [Prior first-minute footage](../v030/first-minute-desktop.webm) shows the original transition. | Color Bloom lands in a staggered formation and immediately accepts its first move. |

## Motion and audio

- The magnet takes 170 ms to lift and 320 ms to glide into the socket. Figures anticipate and turn before starting their 820 ms arc. Starts are staggered over 520 ms or less in a normal group. The first move in Level 1 settles after 2.255 seconds, including 320 ms for socket release.
- Collection count and dock capacity use each scheduled arrival. The completed dock produces a brighter pitched cue. A longer figure path and wider stagger apply to pulls of 65 or more.
- Seven embossed reward coins travel along separate arcs and reach the wallet over approximately 0.99 seconds. The product stores the first-clear reward once and animates the displayed balance separately.
- The game keeps the four original stereo music arrangements and adds staged pickup, dock, arrival and victory layers. Reduced motion resolves the board immediately. Automatic software WebGL currently uses a short lightweight dock pulse before settling the crowd.

## Verification and review gate

- [Opening regression](opening-checks.json) covers full motion at 1366 × 768, 390 × 844, 768 × 1024 and 844 × 390. The rose move advanced from 0 through at least one intermediate value to 30. The wallet advanced through a partial reward to 40. Level 2 cleared and the two first-clear rewards persisted as 80 coins on reload.
- All 20 levels passed authored-witness replay and independent bounded search. All 8 rule and save tests passed. The production build completed with Vite's large-chunk advisory.
- The [Chrome regression suite](browser-results.json) passed at 17 viewport sizes from 320 × 568 through 2560 × 1440. It exercised keyboard and touch input, rotation, undo, hints, chains, failure recovery, WebGL context recovery, and duplicate reward guards.
- The [Edge smoke test](edge-results.json) cleared Level 1 while resizing from the 907 × 510 embed reference to 390 × 844.
- The 1366 × 768 Chrome run measured Level 20 playable after 1.32 seconds with the test's 40 ms latency and 5 Mbps network profile, transferring 173,977 bytes through that checkpoint. The finale sampled 54.1 animation callbacks per second at rest. Its tested 20-figure pull ran 2.32 seconds across 125 callbacks, with a maximum callback gap of 64 ms. These figures are from one local browser run. They measure callback cadence and cannot establish displayed frame rate on other hardware.
- The [mock CrazyGames SDK run](platform-results.json) verified the game lifecycle, save reload and standalone play when the SDK request failed. The [audio lifecycle test](audio-lifecycle-results.json) confirmed gesture activation and suspension and resumption on simulated browser focus changes.
- Native phones, an independent player study, and validation inside the live CrazyGames embed remain pending. The opening slice is ready for owner review. Commercial and platform release readiness remain open.
- The prior source checkpoints and captures remain available for rollback and comparison. No final release archive was made.

Owner review checklist

- [ ] In desktop and portrait footage, the first tap, magnet transfer and destination feel clear.
- [ ] Figure, magnet, environment and HUD styling meet the bar for the rest of the game.
- [ ] Music and effects feel balanced across startup, collection, victory and the second level.
- [ ] Wallet updates read as coin arrivals, and the next puzzle feels like a natural continuation.
- [ ] Approve the opening benchmark before expanding art, screen and level production.

[Audit and public design references](AUDIT.md) · [Asset inventory](../ASSETS.md) · [Prior checkpoint](../v030/REPORT.md)
