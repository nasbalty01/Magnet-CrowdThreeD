# Magnet Crowd 3D — GitHub & Live Preview Deployment Report

**Date:** December 8–9, 2026

| Item | Status |
| --- | --- |
| Authorized Repository | `https://github.com/nasbalty01/Magnet-CrowdThreeD` (public) |
| Active Branch | `main` |
| Previous Rollback Checkpoint | `88f4882efaf709e64e666f2cabb077e01ecb148c` (`first commit` — verified live on GitHub Pages) |
| Verified Live Pages URL | `https://nasbalty01.github.io/Magnet-CrowdThreeD/` |
| Live `build-info.json` Verified | `{"version":"0.3.0","commit":"88f4882efaf709e64e666f2cabb077e01ecb148c","createdAt":"2026-12-08T17:34:01.194Z"}` |
| Live Verification Results | 0 console errors, 0 failed network requests (14/14 assets HTTP 200/206), Level 1 played through Victory (`+40 Coins`), Level 2 & Home continuation verified. |
| Pages Workflow | `.github/workflows/owner-review-pages.yml` (`workflow_dispatch`, runs `npm ci`, `npm run verify`, `npm test`, `npm run build`, writes `dist/build-info.json`, deploys only `dist/`). |

## Publishing the Latest Revision to GitHub Pages

1. This revision is committed cleanly on `main` (without force-pushing) and pushed to `origin/main` (`https://github.com/nasbalty01/Magnet-CrowdThreeD.git`).
2. Because `.github/workflows/owner-review-pages.yml` intentionally uses manual `workflow_dispatch` to preserve the owner-review gate, trigger the workflow at:
   `https://github.com/nasbalty01/Magnet-CrowdThreeD/actions/workflows/owner-review-pages.yml` → **Run workflow** (`main`).
3. Once `build` and `deploy` turn green, verify `https://nasbalty01.github.io/Magnet-CrowdThreeD/build-info.json` matches the new commit hash and test `https://nasbalty01.github.io/Magnet-CrowdThreeD/`.

## Rollback Procedure

To roll back to the previous verified checkpoint (`88f4882`), either revert the new commit on `main` (`git revert <commit>`) or redeploy commit `88f4882` via GitHub Actions. No force-push is ever required.
