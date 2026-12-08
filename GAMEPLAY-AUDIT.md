# Magnet Crowd 3D — Gameplay Enjoyment Audit

**Audit Date:** December 8–9, 2026  
**Owner Question:** *Is the game genuinely enjoyable, or is it merely a beautiful animation where players repeatedly tap matching colors?*

## Honest Verdict

### Before This Revision
The owner's concern was **100% validated** by both live playtesting and deterministic analysis:
- **18 of 20 levels** (including Level 5, Level 10, and the Level 20 *Grand Butterfly* finale) could be beaten by **blindly clicking the leftmost unlocked magnet** without looking at the board.
- **20 of 20 levels** were solved on the very first branch by a naive greedy heuristic (`pick whichever magnet pulls the most figures right now`) with **zero solver backtracking** (`searched === sequence.length` on every level).
- **0 of 20 levels** had any opening move that led to a proven deadlock (`openingsProvenUnsolvable: 0` across the entire campaign).
- Levels named *Garden Mystery* (7), *Hidden Friends* (13), and *Cloud Discovery* (15) had no mystery mechanic.
- Locked magnets only appeared in 3 levels (1 lock each) and hid which key unlocked them until the player tapped and triggered a tray-blocking toast.

In short, the presentation, character travel physics, chain animations, and coin flight were already tactile and appealing, **but the underlying puzzle rarely asked the player to think**.

### Root Cause
`scripts/generate.mjs` generated magnets strictly from currently exposed lane heads, and `scripts/expand-campaign.mjs` wrote each level's `queue` in nearly exact `witness` order. That placed the winning move on the left side of the 6-card rack on almost every turn.

## Changes Made to Deepen Gameplay

1. **Graduated Strategic Curve (Levels 4–20):** Re-engineered `queue` ordering and lock placements while keeping all 20 formations, lane layouts, figure counts, and Levels 1–3 intact:
   - **Intro & Breathers (Levels 1–4, 8, 11):** Remain welcoming and forgiving so new players and world transitions feel relaxing.
   - **Strategic & Milestone Levels (Levels 5–7, 9–10, 12–20):** Blind leftmost clicking now **loses on all 14 strategic levels**.
   - **Lookahead & Slot-Management Levels (Levels 9, 10, 12–14, 16–20):** Naive greedy max-pull now **loses on 10 of 20 levels**, requiring players to look 1–2 moves ahead, avoid clogging all 3 slots with premature mega magnets, and set up 2- to 3-magnet chains.
   - **Turn-1 Consequences Without Brittleness:** Levels 9, 12, 14, 17, and 20 include 1–2 genuine losing opening traps while preserving 2–4 valid winning lines (never a brittle single-pixel solution).
2. **Mystery Formations (Levels 7, 13, 15):** Back-row figures (`2+` cohorts behind the exposed front of each lane) wear a slate mystery cloak and reveal their true color as front cohorts clear. Because the front 2 cohorts of every lane are always visible, players enjoy discovery without blind RNG.
3. **Readable Blocked & Locked States (No Math Required):**
   - Locked magnets now display a color-coded key pill (e.g. `🔒●35`) directly on the magnet card so players immediately see the prerequisite without guessing.
   - Hovering or keyboard-focusing any unlocked magnet highlights matching exposed front-row ground rings on the 3D board.
   - Free Undo, free Retry, free Hint, and no timers remain intact.

## Honest Remaining Limitations

- **Passing solver checks does not prove commercial retention:** Automated solver backtracking and trap counts prove the puzzles now contain genuine decisions, but only independent human playtesting can verify whether the mid/late difficulty curve hits the ideal "easy to learn, satisfying to master" sweet spot.
- **Economy depth:** Coin rewards remain fixed at `+40` per first clear and `+30` per Daily Challenge (preserving `save.ts` schema compatibility) with 3 Spark Shop cosmetics. Longer-term meta progression (e.g., additional worlds or cosmetic categories) remains a future milestone.
