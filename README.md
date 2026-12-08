# Magnet Crowd 3D

One tap activates a physical magnet. Pull matching figures from a crowded island, keep a dock free, and set off chain reactions. The campaign has 20 verified puzzles, three environments, an automatic six-choice rack, and a 360-figure finale.

## Play

Requires Node.js 22.18+ or 24. From this directory:

```powershell
npm.cmd ci
npm.cmd run dev
```

To test the production artifact:

```powershell
npm.cmd run build
npm.cmd run preview -- --port 4220
```

Select magnets with mouse, touch, or Tab and Enter/Space. Reserve pieces enter automatically as rack positions open. Undo, retry, and hints are free. [Local preview](http://127.0.0.1:4220/)

## Verify

```powershell
npm.cmd run verify
npm.cmd test
$env:MAGNET_TEST_URL='http://127.0.0.1:4220/'
$env:MAGNET_SHOTS='docs/production-review'
$env:MAGNET_RESULTS='docs/production-review/browser-results.json'
npm.cmd run test:browser
node --experimental-strip-types tests/owner-slice.mjs
node tests/review-pages.mjs
```

The browser tests use Windows Chrome. The environment variables above write results and screenshots to the opening-slice folder. Build the SDK configuration with `npm.cmd run build -- --mode crazygames --outDir dist-crazygames` and serve it on port 4191 for the mocked platform tests. Set `MAGNET_RESULTS` to a separate output for each run of `tests/platform.mjs` and `tests/audio-lifecycle.mjs`.

The art evidence script, `node --experimental-strip-types tests/art-review.mjs`, uses FFmpeg for the runtime turntables. Set `MAGNET_FFMPEG` if FFmpeg is outside PATH.

[Production review](docs/production-review/VISUAL-QUALITY-REVIEW.md) · [Deployment report](docs/production-review/GITHUB-DEPLOYMENT-REPORT.md) · [Opening art review](docs/art-review/REPORT.md) · [Reference library](design-references/REFERENCE-MANIFEST.md) · [Asset inventory](ASSET-MANIFEST.json)

