# Magnet Crowd 3D v0.3.0 owner review

The standalone build and its source are packaged. The source, gameplay recordings and paired screenshots are available locally. The package is for owner review and independent playtesting.

## Gameplay and art

- The six-choice magnet rack advances automatically after a selection. Up to three reserves are previewed, with no navigation required to access a currently selectable magnet. The availability rule is shared by the solver, hint system, move validation, and undo.
- The rebuilt campaign has 20 puzzles with 47 figures in the opening and 360 in the finale. Earlier levels now use denser formations. Locks, waiting magnets, and automatic multi-magnet chains remain deterministic.
- The game has physical round docking sockets with a recessed center, projected capacity badges, richer figure colors, and original toy props. Garden uses ceramic, Tidepool uses a timber pier and coral, and Cloud Orchard uses hex tiles, pink trees and clouds. A fullscreen 3D atlas connects the playable sections.
- Reward accounting stays in the save transaction. Coin particles originate at the victory reward and track the live wallet position through viewport changes. Reduced motion shortens the presentation. On software graphics, a lightweight magnetic effect preserves feedback before the scene settles.
- Four original Ogg Vorbis arrangements run 53–63 seconds, with separate menu, garden, tidepool and orchard mixes. They are paired with original synthesized magnet, collection, chain, reward and navigation effects. Browser playback starts after interaction.

## Verification

- All 20 puzzles passed their authored witness and independent bounded search. Eight rule and save tests passed. The full-motion browser test passed five consecutive levels, including the tutorial chain and next-level interactions. [Solutions](../verified-solutions.json) · [Opening audit](level-audit.json)
- The queue and reward browser test verified automatic reserve entry, exact undo, no previous/next magnet navigation, a wallet target during rotation, and an authoritative balance after replay and mid-flight refresh. Version 1 completions, settings and progression remain supported. A legacy active move sequence that no longer fits the revised rack restarts the active puzzle while preserving completion and wallet records. [Queue and reward results](rules-and-rewards.json)
- Chrome passed all 17 requested viewport sizes on the opening and finale. Edge completed the opening after a landscape-to-portrait resize. The daily challenge, cosmetic purchase, campaign save, map unlock navigation, and mock SDK recovery passed. Simulated blur suspended audio and focus resumed it after the initial user gesture. [Viewport and performance results](browser-results.json) · [Progression results](progression-results.json) · [Edge results](edge-results.json) · [Audio lifecycle](audio-lifecycle-results.json) · [Mock SDK](platform-results.json)
- Windows Chrome recorded 2.94 seconds to the playable finale at 1366 × 768 with cache disabled, 5 Mbps simulated download and 40 ms latency. Resource Timing reported 171.4 kB by that checkpoint. The first pull gathered 20 figures and delivered 46 browser animation callbacks in 899 ms, about 51 callbacks/s. The largest sampled interval was 80 ms. This is browser callback timing. Browser-reported JS heap was 13.0 MB and excludes GPU allocations. The two-second startup goal and stable frame presentation remain open.
- Native Android and iOS GPU behavior, real player feedback and the live CrazyGames portal remain unverified. The private SDK configuration does not include an ad integration for Basic Launch.

## Review assets

- Native screenshots for [desktop](gameplay-1366x768.png), [phone](gameplay-390x844.png), [tablet](gameplay-768x1024.png), [Tidepool](tidepool-landscape.png), [Cloud Orchard](orchard-landscape.png), and the [3D map](world-map-unlocked-desktop.png). [Before and after](compare.html) · [Native screenshot gallery](gallery.html)
- [Landscape cover concept](marketing/landscape-cover.png), [portrait cover concept](marketing/portrait-cover.png), and [square cover concept](marketing/square-cover.png). These are illustrative marketing art. [CrazyGames cover specifications](https://docs.crazygames.com/requirements/game-covers/)
- [Visual and motion specifications](ART-AND-MOTION.md) · [Independent playtest guide](PLAYTEST.md) · [Asset inventory](../ASSETS.md)

- Actual recordings with game audio cover the [first five desktop levels](first-minute-desktop.webm), [portrait retry and 360-figure finale](retry-and-grand-bloom-mobile.webm), and [landscape touch world tour](world-tour-landscape.webm). The world tour uses an unlocked QA save to show all three playable destinations. Media playback durations are 73.4 seconds, 24.0 seconds, and 39.9 seconds. Each clip includes an Opus stream with a nonzero decoded signal. [Audio measurements](clip-audio-results.json)
- [Gameplay trailer](marketing/gameplay-trailer.mp4) · [Silent landscape platform preview](marketing/landscape-preview.mp4) · [Silent portrait platform preview](marketing/portrait-preview.mp4)

## Package and open work

The [standalone ZIP](../../Magnet-Crowd-3D-v0.3.0.zip) is 1,059,735 bytes. Its contents were verified against the 1,553,765-byte build. [Source ZIP](../../Magnet-Crowd-3D-v0.3.0-source.zip) · [v0.2 checkpoint](../pre-v030/source-v0.2.0.zip)

Run `npm.cmd ci`, `npm.cmd run build`, then `npm.cmd run preview -- --port 4190`. To distribute the playable ZIP, serve its extracted root from an HTTP host.

Standard, high-capacity, and keyed magnets are implemented. Separate twin, rainbow, mystery, and bonus magnet rules and models, dedicated character turntables, and an independent art and audio review remain open. Existing formations build on the v0.2 puzzle structures. The implementation does not establish player enjoyment, release readiness, or platform approval.




