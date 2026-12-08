# Magnet Crowd 3D opening art review

This revision applies the owner's art feedback to First Attraction and Color Bloom. The wider campaign is still awaiting the opening benchmark decision. The production preview runs on [port 4210](http://127.0.0.1:4210/).

## Review the game

| Evidence | Files |
| --- | --- |
| Opening and Level 2 at full speed | [Desktop with audio](opening-desktop.webm) · [Portrait with audio](opening-portrait.webm) |
| Character movement | [First pull at half speed](magnetic-pull-half-speed.webm) · [Crowd during attraction](crowd-travel-1366x768.png) |
| Level 1 at native resolution | [1366 × 768 desktop](level-1-1366x768.png) · [390 × 844 portrait](level-1-390x844.png) · [768 × 1024 tablet](level-1-768x1024.png) · [844 × 390 landscape](level-1-844x390.png) |
| Redesigned Level 2 | [Desktop](level-2-1366x768.png) · [Portrait](level-2-390x844.png) · [Tablet](level-2-768x1024.png) · [Landscape](level-2-844x390.png) |
| Runtime model studies | [Character turntable](character-turntable.webm) · [Magnet turntable](magnet-turntable.webm) · [Character still](character-front.png) · [Magnet still](magnet-front.png) |
| Celebration and UI | [Desktop victory](level-1-victory-1366x768.png) · [Portrait victory](level-1-victory-390x844.png) · [Coin flight during rotation test](coin-flight.png) · [21-item icon atlas](icon-atlas.png) |
| Original audio previews | [Opening score, 55-second stereo loop](../../public/music/garden-opening.ogg) · [Effects isolated in the running game](effects-preview.webm) |
| Larger layout | [Level 20 queue demonstration](queue-demo.webm) · [Landscape layout](queue-907x510.png) · [Portrait layout](queue-390x844.png) |

The turntables render the runtime models against a studio plinth. The half-speed clip retimes the actual desktop capture. Frame review covered lift, travel, release, victory, and the Color Bloom reveal. FFmpeg verified stereo Opus on both gameplay recordings and the isolated effects take. The roughly 28-second desktop and portrait captures peaked at −12.4 and −11.0 dBFS respectively.

## Before and after

| Area | December opening slice | Current revision |
| --- | --- | --- |
| Board | [Original desktop](../owner-slice/level-1-1366x768.png) · [Original phone](../owner-slice/level-1-390x844.png) | [Fountain, garden bridge and stonework](level-1-1366x768.png) · [Deeper portrait rack](level-1-390x844.png) |
| Characters and magnets | [Original figures in motion](../owner-slice/crowd-travel-1366x768.png) | [Sculpted face, new eye details, independent arm and foot motion](character-turntable.webm) · [Enamel body, smoothed bevels and metallic poles](magnet-turntable.webm) |
| Victory | [Blue rectangular victory panel](../owner-slice/level-1-victory-1366x768.png) | [Golden trophy, dimensional title, cheering figures and next-formation art](level-1-victory-1366x768.png) |
| Color Bloom | [Separated groups](../owner-slice/level-2-1366x768.png) | [Continuous rose flower with a blue center and stem](level-2-1366x768.png) |

### Art and interaction notes

- The garden's limestone finish, recessed jade sockets, asymmetrical terraces, soft water drift and wider landscape framing give the opening its own setting. Portrait and tablet use a deeper tray placement without adding controls.
- The normal 820 ms figure path is retained. Anticipation now flexes the upper body, feet and arms swing along the direction of travel, and figures stay full-size until the final 13% of the transfer. Distinct lane curves improve visibility into the dock. During the final 280 ms of release, the next legal touch can be queued. The simulation still applies commands serially.
- The 60 Color Bloom positions are presentation data. Existing colors, lane counts, dependencies, save format and solver witnesses are preserved. The blue figures at the lower part of the flower supply the opening match. The 19-magnet finale demonstrates the existing six-choice queue with automatic reserve advancement. The panel adds a count for reserves beyond the immediate previews.
- Seven larger coins follow individually staggered paths over 1.26 seconds. Their landing notes, sparkle, wallet bounce and displayed increments use the same arrival count. The stored first-clear reward remains independent of the animation. The next action is available as soon as the celebration opens.
- The new opening music plays continuously across the two levels. The original regional tracks remain for the later campaign. The opening effects include a softer rising arrival phrase, dock cadence, reward chimes and a layered victory cue.
- Match Factory's public product materials are a reference for how distinct silhouettes and material contrast support small 3D objects. Bus Crowd's boarding loop is a reference for keeping groups, destination, and completion readable at once. The opening uses character faces and a garden trophy as its own visual signature. These comparisons use public listings and footage; independent playtesting remains open. [Match Factory](https://apps.apple.com/us/app/match-factory/id6449094229?platform=ipad) · [Bus Crowd](https://apps.apple.com/us/app/bus-crowd-traffic-jam/id6754059516)

## Verification

- [Startup and queue checks](art-review-checks.json) measured from navigation with cache disabled. Desktop first draw and control readiness measured 2.59 s. The test hit-tested the button at 2.66 s and its scripted click reached the game at 3.49 s. Emulated portrait at 40 ms latency and 5 Mbps measured 1.29 s, 1.31 s and 1.45 s respectively. These two samples include differences in graphics initialization between browser contexts. Early input is held until the first real WebGL draw. The standalone entry point has no timed branding hold. Screencast and browser initialization add work to the visible startup in the recordings.
- During the opening pull, the desktop and emulated portrait samples measured about 57 and 60 animation callbacks per second, with maximum gaps of 33 ms and 17 ms. The separate 360-figure Chrome benchmark measured 45.9 callbacks per second at rest and 110 callbacks over the 2.32-second tested transfer. These are callback timings from a local run. Displayed frame rate on physical devices remains unmeasured.
- [Opening regression](opening-checks.json) covers intermediate crowd and reward counts, playable Level 2 and saved rewards across four viewports. [Broader browser checks](browser-results.json) cover the current production preview. All 20 levels passed their authored witnesses and independent bounded search, and 8 rules/save tests passed.
- [Queue and reward regression](rules-and-rewards.json) checks resize during flight, refresh during flight, replay without duplicate reward, reserve advancement and exact undo. [Audio lifecycle](audio-lifecycle-results.json) checks gesture start and focus handling.
- The [mocked CrazyGames SDK test](platform-results.json) passed loading, gameplay lifecycle, save reload, and play after an SDK connection failure.
- Native-device performance, an independent perception and audio listening panel, and live CrazyGames validation remain open. The visual benchmark is an owner decision.

### Owner review checklist

- [ ] Check the first tap and transfer at full speed, then compare the half-speed take.
- [ ] Inspect both opening formations, the turntables, and the trophy and coin sequence in portrait.
- [ ] Listen to the isolated opening score and effects, then the combined take.
- [ ] Approve the opening visual benchmark before wider production.

### Asset provenance

The golden trophy is [a workspace asset](../../public/victory-trophy.webp) generated with the built-in imagegen tool and encoded as a 640 px transparent WebP. Prompt used: “Generate a transparent cutout original victory trophy for a polished miniature botanical garden puzzle game. One large upright gold U-shaped horseshoe magnet trophy with beautifully cast thick rounded legs, bright brushed-metal pole tips, bead-blasted warm golden inner surfaces, polished edges and tiny engraved botanical ornament on its face, mounted on a compact dark jade circular plinth with a thin gold trim and a few tiny ivory wildflowers. Attractive tactile 3D product render, eye-level slightly elevated camera showing front and top, soft diffuse late afternoon key from upper left, warm highlights and jade shadows, cartoony but carefully sculpted like a collectible art toy. Center trophy with entire silhouette and base visible, target subject bounds around 88% of image. No text, UI, rectangular cards, other characters, coin pile, external sparkle, outlines, or background. True transparent RGBA background.”

Live models, surfaces, celebration characters and icon paths are original project code. The score is authored in scripts/score.mjs and the cue synthesis is in src/audio.ts. [License inventory](../ASSETS.md)
