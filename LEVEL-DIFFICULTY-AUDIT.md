# Magnet Crowd 3D — 20-Level Difficulty & Depth Audit

All 20 levels were audited before and after queue/lock/mystery tuning using `src/rules.ts` (`validate`, `witness`, `solve`) and simulated player strategies (`leftWin` = always click leftmost unlocked magnet; `maxWin` = always click unlocked magnet with largest immediate pull).

## Summary Comparison (Before vs. After)

| Metric | Before Tuning (v0.3.0 baseline) | After Tuning (Current) |
| --- | --- | --- |
| Levels passing `witness()` + bounded `solve()` | 20 / 20 | 20 / 20 |
| Levels beaten by blind leftmost clicking (`leftWin`) | **18 / 20** | **6 / 20** (intro & breather levels only) |
| Levels beaten by naive greedy max-pull (`maxWin`) | **20 / 20** | **10 / 20** |
| Levels requiring solver backtracking (`searched > magnets`) | **0 / 20** | **8 / 20** |
| Levels with losing opening moves (`loseOpen > 0`) | **0 / 20** | **5 / 20** (all keep `>= 2` winning openings) |
| Levels with locked magnets | 3 (1 lock each) | 6 (1–2 locks each) |
| Mystery formation levels | 0 | 3 (Levels 7, 13, 15) |

## Per-Level Audit Table (Current Verified State)

| Lv | Name | World | Figs | Mags | Slots | Locks | Mystery | Role / Archetype | Searched | Chains | `leftWin` | `maxWin` | Openings (Win / Lose) | Depth-3 Deadlocks | Difficulty |
| -- | --- | --- | --: | --: | --: | --: | --- | --- | --: | --: | --- | --- | --- | --: | --- |
| 1 | First Attraction | Color Garden | 47 | 2 | 3 | 0 | No | Easy intro (1-tap tutorial, art benchmark) | 2 | 0 | Yes | Yes | 2 / 0 | 0 | Very Easy |
| 2 | Color Bloom | Color Garden | 60 | 3 | 3 | 0 | No | Split capacities & safe Undo (art benchmark) | 3 | 1 | Yes | Yes | 3 / 0 | 0 | Very Easy |
| 3 | Magnetic Chain | Color Garden | 72 | 2 | 3 | 0 | No | Waiting-magnet chain reaction tutorial | 2 | 1 | Yes | Yes | 2 / 0 | 0 | Easy |
| 4 | Smart Choice | Color Garden | 64 | 4 | 3 | 0 | No | Relaxing 3-color intro (Gold enters) | 4 | 2 | Yes | Yes | 4 / 0 | 3 | Easy |
| 5 | Mega Heart | Color Garden | 100 | 7 | 3 | 0 | No | Mega collection milestone | 7 | 0 | **No** | Yes | 6 / 0 | 0 | Easy–Med |
| 6 | Butterfly Wings | Color Garden | 100 | 8 | 3 | 0 | No | Capacity-planning & chain setup | 8 | 5 | **No** | Yes | 6 / 0 | 33 | Medium |
| 7 | Garden Mystery | Color Garden | 100 | 8 | 3 | 0 | **Yes** | Mystery formation (2-deep reveal) | 8 | 4 | **No** | Yes | 6 / 0 | 6 | Medium |
| 8 | Ocean Arrival | Tidepool | 100 | 9 | 3 | 0 | No | Relaxing world-entry & 4th color (Violet) | 9 | 3 | Yes | Yes | 6 / 0 | 28 | Easy–Med |
| 9 | Locked Treasure | Tidepool | 120 | 11 | 3 | 1 | No | Strategic lock & key ordering | 393 | 4 | **No** | **No** | 4 / **1** | 2 | Med–Hard |
| 10 | Ocean Mega Wave | Tidepool | 180 | 13 | 3 | 0 | No | Mega collection milestone + chains | 13 | 5 | **No** | **No** | 6 / 0 | 33 | Medium |
| 11 | Coral Colors | Tidepool | 144 | 11 | 3 | 0 | No | Relaxing rhythm breather with chains | 11 | 5 | Yes | Yes | 6 / 0 | 31 | Easy–Med |
| 12 | Twin Attraction | Tidepool | 168 | 15 | 3 | 2 | No | Dual-lock & chain-reaction challenge | 317 | 7 | **No** | **No** | 2 / **2** | 7 | Hard |
| 13 | Hidden Friends | Tidepool | 168 | 16 | 3 | 0 | **Yes** | Deep mystery formation + capacity traps | 16 | 4 | **No** | **No** | 6 / 0 | 30 | Med–Hard |
| 14 | Dolphin Delight | Tidepool | 168 | 14 | 3 | 1 | No | Slot-management & key digging | 173 | 6 | **No** | **No** | 4 / **1** | 9 | Med–Hard |
| 15 | Cloud Discovery | Cloud Orchard | 224 | 15 | 3 | 0 | **Yes** | World-entry mystery milestone | 15 | 6 | **No** | Yes | 6 / 0 | 32 | Medium |
| 16 | Rainbow Path | Cloud Orchard | 168 | 16 | 3 | 0 | No | High-chain cascade showcase | 147 | 8 | **No** | **No** | 6 / 0 | 44 | Med–Hard |
| 17 | Magnetic Maze | Cloud Orchard | 168 | 14 | 3 | 2 | No | Dual-lock strategic maze | 121 | 8 | **No** | **No** | 2 / **2** | 12 | Hard |
| 18 | Crown Collection | Cloud Orchard | 252 | 22 | 3 | 0 | No | Capacity-planning royal milestone | 74 | 9 | **No** | **No** | 6 / 0 | 9 | Med–Hard |
| 19 | Ultimate Chain | Cloud Orchard | 252 | 15 | 3 | 2 | No | Dual-lock penultimate cascade | 163 | 9 | **No** | **No** | 5 / 0 | 30 | Hard |
| 20 | Grand Butterfly | Cloud Orchard | 360 | 19 | 3 | 2 | No | 360-figure mega finale with dual locks | 370 | 8 | **No** | **No** | 3 / **1** | 6 | Hard |

## Verification Status

- `npm.cmd run verify`: **20 / 20 passed** authored-witness replay and independent bounded DFS (max searched states: `393`, well within the `12,000` verification budget and `5,000` runtime Hint budget).
- `npm.cmd test`: **8 / 8 unit tests passed** (`tests/rules.test.mjs`).
- Actual completion durations: measured on Level 1 (~4–6s animated), Level 2 (~7–9s), Level 3 (~5s), and Level 20 single 20-figure pull (`2,323 ms` in `browser.mjs`). Full timed human playthroughs across all 20 levels remain pending independent player testing.
