# Vertical slice release checklist

- [x] Inspect the supplied concept, prototype, screen gallery, documentation and all fixture definitions.
- [x] Verify all 20 authored witnesses and independent bounded-search paths using runtime rules.
- [x] Build standalone and optional CrazyGames variants.
- [x] Verify keyboard and touch selection, replay reward guard, automatic chains, undo, deadlock and restart.
- [x] Exercise WebGL loss and restoration and mocked platform lifecycle, storage and network fallback.
- [x] Capture and review real gameplay and interface states in desktop and mobile proportions.
- [ ] Verify an integrated build in the CrazyGames developer preview and on real iOS and Android hardware.
- [ ] Meet measured load and active animation budgets on target hardware.
- [ ] Conduct independent player tests for teaching, difficulty and voluntary replay.
- [ ] Obtain approval for expansion and prepare gameplay video and campaign covers.
- [ ] Obtain owner approval before any public submission or publishing.

## Known issues and design limits

- Current environment uses Chromium software WebGL. Auto quality reduces resolution and skips decorative idle rendering on software. Active animation needs performance validation on actual target GPUs and real devices.
- Compact layouts page the inventory when it exceeds four choices. The user-visible page controls and free hint locate off-page magnets.
- The toy park uses stylized, procedurally modeled assets. Early fixtures favor visible lanes and quick learning, and the large finale uses a packed crowd instead of the concept image’s full butterfly silhouette.
- Color Garden ships as one world with a memento collection. Daily, shop, collectible skins, secondary worlds, advanced color-changing or blocking rules, player analytics and production advertising remain expansion or release work.
- No participant testing, iOS Safari compatibility, Android GPU performance, live SDK integration or platform success metrics are established by this build.

