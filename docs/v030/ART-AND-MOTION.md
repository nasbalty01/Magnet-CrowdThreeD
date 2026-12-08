# Visual and motion references

Runtime art lives in src/scene.ts, src/garden-art.ts, src/region-art.ts, src/atlas.ts, and src/formations.ts. The graphical logo and app icon live in public. The two marketing images are authored concepts for the island and Cloud Orchard, with the original game wordmark added from public/wordmark.svg. Gameplay screenshots carry the separate evidence of the shipped renderer.

## Runtime palette and materials

- Rose, sky, gold, and violet are paired with symbols in the rack and on crowd figures.
- Charcoal-blue and warm brass physical sockets distinguish dock targets from pale rail pads. The indicator updates on a collection wave.
- Garden uses ceramic tile, vegetation and turquoise water. Tidepool uses a pier deck, stacked coastal shelves and coral. Cloud Orchard uses hexagonal ceramic tile, a cut stone slab, gem props and clouds. The map uses small 3D landmarks and projected buttons.
- The entrance target, control-safe areas, and extra rows use projected positions. Short landscape uses one row of six magnets. Portrait uses up to three per row.

## Motion reference

| Event | Visible sequence | Timing and state |
| --- | --- | --- |
| Attraction | Press, lift, arc to dock, field ring, incoming figures, sparks, departure | The rule transaction commits first. The wave animates from the prior scene, then settles into the resulting state. Reduced motion settles directly. The software renderer uses a lightweight magnetic pulse. |
| Chain | Additional occupied dock starts pulling after a match is exposed | Collection order comes from the deterministic solver. Rising notes and the chain label describe the accepted turn. |
| Coins | Reward stamp, outward fan, curved coin trajectories, wallet bounce | Seven visual coins represent the credited amount. Source and wallet positions are sampled during motion. Navigation or reload reconciles the displayed number with the committed reward. |
| Next level | Victory dismisses, brief light reveal over the arriving scene | Existing music stays in the same destination and crossfades when the destination changes. The reveal layer accepts no pointer events. |

## Captures

[Desktop](gameplay-1366x768.png) · [Portrait](gameplay-390x844.png) · [Tablet](gameplay-768x1024.png) · [Tidepool](tidepool-landscape.png) · [Cloud Orchard](orchard-landscape.png) · [Coin flight](coin-flight.png) · [Interactive map](world-map-desktop.png) · [Before and after](compare.html)

Standalone turntables, animation pose sheets, and individual commercial art review are pending.

