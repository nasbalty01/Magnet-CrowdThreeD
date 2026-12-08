# Magnet Crowd 3D — GitHub & Live Preview Deployment Report

**Date:** December 8–9, 2026

| Item | Status |
| --- | --- |
| Authorized Repository | `https://github.com/nasbalty01/Magnet-CrowdThreeD` (public) |
| Active Branch | `main` |
| Previous Rollback Checkpoints | `88f4882` (Codex baseline) · `4242d93` (Touch guidance) · `ede784d` (P0 Batch A) · `20f7eda` (P0 Batch B) · `efb4f52` (P1 Batch C) · `40135d6` (Batch D) |
| Verified Live Pages URL | `https://nasbalty01.github.io/Magnet-CrowdThreeD/` |
| Latest Verified Live `build-info.json` | `{"version":"0.3.0","commit":"0c88a181ac14ce2ae789ba6c82d04650db3fde1e","createdAt":"2026-12-08T21:24:33.474Z"}` |
| Successful Actions Workflow Run | `https://github.com/nasbalty01/Magnet-CrowdThreeD/actions/runs/48164763077` (`Magnet Crowd owner review`, `completed` / `success`) |
| Live Verification Results | `hosted-smoke-test.json` status `PASS` across 44 native captures: 0 console errors, 0 page errors, 0 failed network requests, 0 HTTP >= 400 responses. |
| Pages Workflow | `.github/workflows/owner-review-pages.yml` (`workflow_dispatch`, runs `npm ci`, `npm run verify`, `npm test`, `npm run build`, writes `dist/build-info.json`, deploys only `dist/`). |

## Publishing the Latest Revision to GitHub Pages

1. This revision is committed cleanly on `main` (without force-pushing) and pushed to `origin/main` (`https://github.com/nasbalty01/Magnet-CrowdThreeD.git`).
2. Because `.github/workflows/owner-review-pages.yml` intentionally uses manual `workflow_dispatch` to preserve the owner-review gate, trigger the workflow at:
   `https://github.com/nasbalty01/Magnet-CrowdThreeD/actions/workflows/owner-review-pages.yml` → **Run workflow** (`main`).
3. Once `build` and `deploy` turn green, verify `https://nasbalty01.github.io/Magnet-CrowdThreeD/build-info.json` matches the new commit hash and test `https://nasbalty01.github.io/Magnet-CrowdThreeD/`.

## Rollback Procedure

To roll back to the previous verified checkpoint (`88f4882`), either revert the new commit on `main` (`git revert <commit>`) or redeploy commit `88f4882` via GitHub Actions. No force-push is ever required.
