# Magnet Crowd 3D production review

This milestone refines the opening and shared screens under the existing approval gate. Its production build is on the local preview, with a separate workflow prepared for GitHub Pages. [Play locally](http://127.0.0.1:4220/) · [Deployment status](GITHUB-DEPLOYMENT-REPORT.md)

## Screens and gameplay

| Area | Running game evidence |
| --- | --- |
| First session and screen tour | [Gameplay and menu recording with audio](production-review-tour.webm) |
| Home | [Desktop](home-1366x768.png) · [Portrait](home-390x844.png) · [Landscape](home-844x390.png) · [Tablet](home-768x1024.png) |
| World map | [Desktop](map-1366x768.png) · [Portrait](map-390x844.png) · [Landscape](map-844x390.png) · [Tablet](map-768x1024.png) |
| Level selection | [Desktop](levels-1366x768.png) · [Portrait](levels-390x844.png) · [Landscape](levels-844x390.png) |
| Opening and reward | [Level 1 desktop](level-1-1366x768.png) · [Level 2 portrait](level-2-390x844.png) · [Victory portrait](victory-390x844.png) |
| Progression | [Collection](collection-390x844.png) · [Daily challenge](daily-390x844.png) · [Shop](shop-390x844.png) |
| Menu and recovery | [Pause](pause-390x844.png) · [Help](help-390x844.png) · [Settings](settings-390x844.png) · [Privacy](privacy-390x844.png) · [Failed puzzle](deadlock-mobile.png) |
| Confirmations | [Purchase](purchase-390x844.png) · [Insufficient coins](insufficient-coins-390x844.png) · [Spark unlocked](spark-unlocked-390x844.png) · [Restart](confirm-restart-390x844.png) · [Exit](confirm-exit-390x844.png) · [Reset](confirm-reset-390x844.png) |

Home uses original garden artwork with crop and contrast treatment by device. The world map keeps its interactive 3D destination models. Its water and shoreline now supply depth, and each stop shows progress or an unlock threshold. The first portrait pass exposed wrapped and adjoining map labels. A fixed label rhythm, split lines and higher contrast repaired that. Inspecting the production asset requests also revealed a system font override. The game now inherits Fredoka from its root.

Collection and the daily card render the real formations. Shop cards show each spark color, the price and the current balance. A failed puzzle shows the three occupied or empty docks, with Undo as the primary recovery action. The chain cue is timed to the beginning of the follow-on arrival. The asset and reference reports record the choices behind these changes. [Asset selection](ASSET-SELECTION-REPORT.md) · [Reference library](../../design-references/REFERENCE-MANIFEST.md)

The 49.9-second game capture includes the opening, a chain clear, and shared menu routes. FFmpeg decoded stereo Opus from the running game and measured a peak of −12.5 dBFS. Sampled frames confirm the recorded cut includes attraction, victory and the new collection presentation.

## Comparison and review status

- [Earlier Home](../art-review/home-desktop.png) and [current Home](home-1366x768.png) show the change from an in-engine mascot composition to an illustrated setting with a named continuation.
- [Earlier world map](../art-review/world-map-desktop.png) and [current world map](map-1366x768.png) show the new depth cues and progress labels.
- [Opening art milestone](../art-review/REPORT.md) holds the turntables, standalone sound previews, native stills, fast and slow transfer recordings and queue demonstration.
- Expansion into later levels, original assets for every remaining art category, independent player validation and live storefront verification remain pending.

[Responsive quality review](RESPONSIVE-QUALITY-REVIEW.md) · [Audio quality review](AUDIO-QUALITY-REVIEW.md) · [GitHub deployment report](GITHUB-DEPLOYMENT-REPORT.md)
