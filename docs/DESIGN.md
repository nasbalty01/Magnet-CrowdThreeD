# Magnet Crowd 3D vertical slice

The reference archive and its nine files were inspected. The concept presents a pink-lavender tiled park, glossy figures, sculpted horseshoe magnets and legible slots. The screen gallery places the board first in portrait and pairs it with a separate control dock in landscape. The prototype and fixtures use deterministic lane-head selection. Its prototype cycles active magnets once per pass. Production follows the written brief's fixed priority, restarting the scan from the lowest slot after every collection. Production witnesses use the same function as the runtime.

## Research and design choices

- [Rollic’s puzzle catalogue](https://www.rollicgames.com/games), [Bus Jam listing](https://apps.apple.com/id/app/bus-jam-car-crowd-sort-3d/id6760389476?platform=ipad), and [Popcore’s Parking Jam 3D](https://popcore.com/) illustrate one-touch selection, color sorting and blocked movement. The opportunity inferred from these mechanics is to make a parked choice visibly wake up when another magnet clears its path.
- [Apple’s game onboarding guidance](https://developer.apple.com/app-store/onboarding-for-games/) and [George Fan’s GDC tutorial talk](https://gdcvault.com/play/1015541/How-I-Got-My-Mom) inform an immediate first puzzle and staged visual guidance. This build highlights the first magnet and teaches slot planning through play.
- [CrazyGames technical requirements](https://docs.crazygames.com/requirements/technical/), [gameplay requirements](https://docs.crazygames.com/requirements/gameplay/), and the [Basic Launch guide](https://docs.crazygames.com/resources/basic-launch-metrics/) inform the compact local build and iframe layout. Basic Launch SDK use is optional and ads remain disabled. Current evaluation includes average playtime, day-one retention, conversion and CTR. These require actual launch data.
- [Three.js InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) and [MDN WebGL practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) inform instanced parts, adaptive resolution, inexpensive contact shadows and suspended hidden-tab rendering.

## Phase gates

1. Establish responsive garden visual language and accessible controls.
2. Verify fixed-priority collection, auto chains, exact undo, deadlock, restart and reward idempotence against shared rules.
3. Package 20 solvable Color Garden puzzles, compare real screenshots with the reference, record browser measurements and prepare an independent player-testing build.
4. Gather owner approval and independent player feedback before expanding to 100 levels. Special mechanics with new rules, daily puzzles, a cosmetic shop, and nine additional themed worlds belong to expansion. Full Launch integration and campaign assets follow release validation.

Planned themes after Color Garden are Animal Kingdom, Candy World, Ocean World, Emoji Land, Dinosaur Park, Neon City, Space Galaxy, Fantasy World and Mega Universe.
- Subsequent market scan: [Bus Crowd](https://play.google.com/store/apps/details?id=com.anoa.bus.crowd), [Crowd Sort](https://apps.apple.com/us/app/crowd-sort-color-sorting-game/id1584996888), [TapNation Color Water Sort](https://apps.apple.com/na/app/color-water-sort-puzzle-games/id1566301002), [Magnetic Flow](https://apps.apple.com/us/app/magnetic-flow-magnet-sort/id6779617533) and [BallJet](https://apps.apple.com/in/app/balljet-magnet-puzzle-game/id6760736849) document matching, visible lane ends and attraction in adjacent mechanics. Re-activating a parked toy magnet when a lane opens gives this game a tangible chain event while holding-slot pressure supplies the decision.
