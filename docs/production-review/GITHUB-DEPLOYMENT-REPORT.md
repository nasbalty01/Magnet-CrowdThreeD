# GitHub review deployment

| Item | Status |
| --- | --- |
| Workspace | E:/GapPanicGame is a standalone source directory. Git found no local repository, branch or remote. The adjacent MagnetCrowd starter is also unversioned. |
| GitHub destination | [Nasir0347/MagnetCrowd](https://github.com/Nasir0347/MagnetCrowd). Verified public, with `main` listed as the default branch and zero branches present. |
| Local rollback | Git commit `f5e328db0dbd8be5eb926ba77708490caa209d6a` on `owner-review` records the source before this revision, in the private local checkpoint under the Windows temp directory. Existing archive checkpoints remain available. |
| Local review candidate | `8cddd22` on `owner-review` adds shared screen polish, visual reference and license manifests, and the manual Pages workflow. |
| Local preview | Version 0.3.0 at http://127.0.0.1:4220/. Use mouse or touch to tap magnets. Tab and Enter work for keyboard play. |
| Push and Actions | GitHub returned HTTP 403 for both the default cached credential and the cached owner credential. The owner credential identifies as `Nasir0347` and the repository API reports account-level push and admin permissions. Git transport still rejects it. An authorized write credential is required before the initial push and workflow dispatch. |
| Actual Pages URL, visibility, deployment timestamp and remote commit | Pages is disabled and the repository has zero branches. Pending a successful push, Pages configuration and workflow run. |
| Hosted screenshots and live verification | Pending deployment. Local nested hosting exercises real assets and gameplay under a Pages-style project path. |

The [workflow](../../.github/workflows/owner-review-pages.yml) runs on manual dispatch, installs lockfile dependencies, verifies all puzzle witnesses, runs unit tests, builds the standalone target and uploads only dist. Its deployed artifact records the source commit and build date in build-info.json. The repository must expose this workflow on its default branch for Actions to accept manual dispatch. Confirm the existing publishing configuration, branch protection and visibility before selecting the review deployment target. A GitHub Pages site can be publicly visible. Preserve any existing approved site. [GitHub custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Pages access control](https://docs.github.com/en/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site) · [Vite static deployment](https://vite.dev/guide/static-deploy.html)

When the Pages job completes, read its actual environment URL, match build-info.json to the intended commit, rerun gameplay smoke tests at that address, inspect failed network requests, and record the live screenshots. Roll back by redeploying the previously approved commit using the repository’s existing Pages process.
