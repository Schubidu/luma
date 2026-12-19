# Releasing @schubidu/luma

The GitHub repository is public. npm access is public once a maintainer approves the staged archive. The workflows never directly publish packages or store an npm token.

## Setup

1. Allow GitHub Actions to create pull requests in Settings → Actions → General. Keep the default token read-only. Protect main and review changes to workflows, checks, the lockfile and release scripts independently.
2. Create the npm-production environment and restrict deployments to main. Use GitHub-hosted runners for OIDC.
3. Enable 2FA for npm user schubidu. Check that you control the scope and the package name before staging.

## First release

1. Merge the implementation PRs, then review the generated **Release Luma** PR. Approve its workflow runs if GitHub requires it. Confirm the diff includes the version, lockfile, changelog and consumed changesets. Merge after checks pass.
2. Wait for **Prepare Luma release** to succeed on main and confirm the summary says bootstrap. Open a new [Codespace on main](https://codespaces.new/Schubidu/luma?ref=main) in the browser. Use the default Linux image with gh, unzip, tar and Node 24. If needed, the helper uses nvm to select Node 24.
3. In the Codespace terminal, run one command. No dependency installation or local build is required.

```sh
npm run bootstrap
```

The helper checks the current main checkout and selects an unexpired archive from a successful release.yml run among the 100 latest repository artifacts. It checks the SHA-512 digest, package name, version and public registry settings. Compare the printed digest with the linked workflow summary and review the file list. Type `stage` only if they match.

Open the npm login URL from the terminal in a browser tab and sign in as **schubidu**. Return to the terminal. The helper checks the account and registry again before staging the verified archive. It uses a temporary npm configuration and attempts to log out after staging. If interrupted or logout fails, revoke the session in npm settings. Delete the Codespace when finished.

Staging a new name creates a public 0.0.0-stage placeholder. Review the package, version, tag and archive in Staged Packages on npmjs.com. Approve with 2FA or reject. The intended package contents become public only upon approval.

## Subsequent releases

Before the next release, register a GitHub Actions trusted publisher in the npm package settings. Use owner Schubidu, repository luma, workflow release.yml and environment npm-production. Allow **stage only**. Leave direct publishing and dist-tag management disabled. Disallow long-lived publishing tokens. Configure the publisher close to the next release because npm expires unvalidated configurations after two days.

Every main push with pending changesets updates the version PR. A stable version increase with a corresponding changelog heading and removed changeset triggers a clean build. The read-only plan job uploads the same tarball that passed the offline consumer test. The OIDC job checks its digest and stages it without checkout or lifecycle scripts. Review and approve it on npm. Do not approve an older release after a newer one.

## Confirmation and recovery

Every six hours, or on manual dispatch of **Confirm npm and create GitHub release** on main, the workflow looks for public versions matching successful main release runs. It compares npm dist.integrity with the SHA-512 recorded in the artifact name. A match creates a GitHub release at the original commit. A missing version or digest mismatch creates no release. Check both values manually if confirmation is delayed. Never move a conflicting tag.

Keep the run and its artifact until confirmation (requested retention 90 days, subject to repository limits). After expiration, verify the original archive and SHA manually before any manual recovery. A rejected stage cannot create a release. Fix the issue through a new changeset. For a transient failure, check npm for pending or published copies before retrying the original run. Manual release dispatch evaluates the current main commit, not an arbitrary version. Do not pass npm credentials to a PR job.
