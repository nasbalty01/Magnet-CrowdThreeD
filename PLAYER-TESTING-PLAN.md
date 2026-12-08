# Magnet Crowd 3D — Independent Player-Testing Plan

**Purpose:** Validate actual human comprehension, enjoyment, difficulty pacing, and retention across desktop and mobile before full campaign art propagation or public store launch.

## 1. Test Cohort & Devices

- **Cohort size:** 10–15 independent casual puzzle players (no prior coaching or developer hints).
- **Split:**
  - 6–8 mobile touch players (native iOS Safari + Android Chrome across portrait & landscape).
  - 4–7 desktop mouse/trackpad players (1366×768 and 1920×1080, plus CrazyGames-sized 907×510 embed).

## 2. Unmoderated Session Protocol (20–30 Minutes)

1. **First-minute onboarding (Levels 1–3):** Observe without speaking. Note whether the player immediately understands one-tap magnet selection, holding docks, and Level 3's waiting-magnet chain reaction.
2. **Core progression (Levels 4–12):** Let players play at their own pace through *Mega Heart* (5), *Garden Mystery* (7), *Ocean Arrival* (8), *Locked Treasure* (9), *Ocean Mega Wave* (10), and *Twin Attraction* (12).
3. **Late showcase (Levels 13–20):** Allow players to sample *Hidden Friends* (13), *Cloud Discovery* (15), and *Grand Butterfly* (20) to evaluate mystery reveals, dual locks, and 360-figure readability.
4. **Meta loop check:** Ask players to visit Home, World Map, Daily Challenge, Shape Collection, and Spark Shop.

## 3. Metrics & Observation Checklist

| Dimension | Behavioral Metric | Post-Session Prompt (1–5 Scale + Open Note) |
| --- | --- | --- |
| **First-time comprehension** | Time to first tap; errors on Levels 1–3; whether lock-key pills (`🔒●35`) and dashed waiting badges are understood without help | "Did you immediately understand which magnets could pull right now vs. wait in a dock?" |
| **Enjoyment & satisfaction** | Unprompted positive reactions during arcs, chains, and coin flight; voluntary play past Level 5 | "Did pulling figures and triggering chain reactions feel rewarding?" |
| **Difficulty & fairness** | Undos, Hints, and deadlocks per level; abandonment points; whether mystery levels felt curious vs. unfair | "Which level felt too easy, just right, or frustrating? Did mystery rows ever feel unfair?" |
| **Frustration & recovery** | Reaction to `A little tangled` fail screen; whether players naturally tap `Undo last move` vs. quit | "When you ran out of dock slots, was it clear why and easy to recover?" |
| **Replay desire & motivation** | Interest in unlocking Tidepool / Cloud Orchard, Spark Shop items, and Daily Challenge | "Would you return tomorrow for the next world or Daily Challenge?" |
| **Audio & readability** | Volume adjustments or muting; squinting/mis-taps on phones | "Were the colors, symbols, numbers, music, and sound effects comfortable over 15+ minutes?" |

## 4. Go / No-Go Gates Before Public Release

- **>= 90%** clear Level 1–3 without verbal explanation.
- **Zero** unrecoverable confusion on locked magnets or mystery rows.
- **< 20%** players describing Levels 5–12 as "mindless / just tapping any color" AND **< 20%** abandoning due to perceived unfairness.
- Native iOS Safari & Android Chrome confirm smooth 60 fps (or stable 30+ fps on low-end devices) and clean audio focus handling.

## 5. Owner Manual Physical-Device & Live Smoke-Test Checklist

Run this 5-minute check on the live GitHub Pages URL (`https://nasbalty01.github.io/Magnet-CrowdThreeD/`) after triggering `workflow_dispatch`:

- **Build Verification:** Confirm `https://nasbalty01.github.io/Magnet-CrowdThreeD/build-info.json` matches the latest `main` commit hash.
- **Physical Android Chrome & iPhone Safari (Portrait & Landscape):**
  - Tap Level 1–3: verify comfortable touch targets, visible character travel arcs, coin flight into wallet, and audio wake on first tap.
  - Check **Tidepool (Level 8–9)** and **Cloud Orchard (Level 15 / Level 20)** in portrait: verify complete miniature island visibility (no cropped piers or flat empty bottom void) and world-themed docking sockets.
  - Rotate device mid-pull and during coin flight: confirm camera reframes cleanly without losing progress or misplacing coins.
  - Background the browser tab / lock screen, then return: confirm music suspends and resumes cleanly.
- **Desktop Chrome / Edge & CrazyGames-Sized Embed (`907×510`):**
  - Verify World Map (3D islands visible above compact labels), Level Selection (real formation previews), Settings (custom pill toggles & sliders with no scrollbar), Mystery Level 7 (amethyst mystery capsules + golden stars), Locked Level 9 (key badge + gold pulse on tap), and reload persistence.
