# Technical architecture

- rules.ts owns the settled state, immutable moves, fixed-priority resolution, validation, witness replay and bounded depth-first search. Search uses visited-state memoization, favors productive moves and merges equivalent inventory choices.
- levels.json contains the production definitions. Levels 1 and 3 teach first selection and a waiting-magnet chain. Most early and middle definitions come from the supplied verified fixtures. Level 20 expands the fixture to three actual figures per cohort with proportional capacities. scripts/generate.mjs produces seeded development fixtures. scripts/verify.mjs validates the shipped set and writes both solution sequences.
- scene.ts renders the garden with an orthographic camera, instanced body parts and symbols, shared materials, reused matrices, procedural shadows and bounded instanced particles. Gameplay commits a complete turn before scene motion. Level changes and undo restore the scene from a settled state.
- main.ts connects puzzle sessions, progression and dialogs. ui.ts owns stable HUD markup and original icon paths. CSS has independent short-landscape and portrait arrangements. Small layouts show four selectable magnets per page with explicit controls.
- save.ts validates versioned data, migrates v0 and normalizes the frontier. Each completed level contributes a single 40-coin reward. Reload reconstructs the current puzzle by replaying its exact move IDs. The single-write save can be lost if browser storage is unavailable or cleared.
- audio.ts generates an original low-volume accompaniment and envelopes through Web Audio. Sound begins after interaction and suspends in a hidden or blurred page.
- platform.ts keeps standalone saves local and provides an opt-in SDK initialization path, lifecycle events and SDK Data storage.

The fixed ordering and level IDs support content expansion without adding per-level engine code. Additional magnet types must enter both the shared rules and validation before shipping.
