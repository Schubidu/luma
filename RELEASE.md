# Releasing @schubidu/luma

The GitHub repository is public. npm access is public once a maintainer approves the staged archive. The workflows never directly publish packages or store an npm token.

## Setup

1. Allow GitHub Actions to create pull requests in Settings → Actions → General. Keep the default token read-only. Protect main and review changes to workflows, checks, the lockfile and release scripts independently.
2. Create the npm-production environment and restrict deployments to main. Use GitHub-hosted runners for OIDC.
3. Enable 2FA for npm user schubidu. Check that you control the scope and the package name before staging.

## First release

1. Merge the implementation PRs, then review the generated **Release Luma** PR. Approve its workflow runs if GitHub requires it. Confirm the diff includes the version, lockfile, changelog and consumed changesets. Merge after checks pass.
2. If the public npm registry returns 404, the release workflow prepares a bootstrap artifact. Download that run's artifact and unzip it into a clean directory. Confirm the SHA-512 of luma.tgz matches the run summary. Inspect the files and package metadata. Stop if the package already exists or the owner is unclear.
3. With Node 24 and npm 11.15 or newer, run the following from the extracted directory. Verify npm whoami returns schubidu.

```sh
npm login --registry=https://registry.npmjs.org/
npm whoami --registry=https://registry.npmjs.org/
npm stage publish ./luma.tgz --access public --ignore-scripts --registry=https://registry.npmjs.org/
```

Staging a new name creates a public 0.0.0-stage placeholder. Review the package, version, tag and archive in Staged Packages on npmjs.com. Approve with 2FA or reject. The intended package contents become public only upon approval.

## Subsequent releases

Before the next release, register a GitHub Actions trusted publisher in the npm package settings. Use owner Schubidu, repository luma, workflow release.yml and environment npm-production. Allow **stage only**. Leave direct publishing and dist-tag management disabled. Disallow long-lived publishing tokens. Configure the publisher close to the next release because npm expires unvalidated configurations after two days.

Every main push with pending changesets updates the version PR. A stable version increase with a corresponding changelog heading and removed changeset triggers a clean build. The read-only plan job uploads the same tarball that passed the offline consumer test. The OIDC job checks its digest and stages it without checkout or lifecycle scripts. Review and approve it on npm. Do not approve an older release after a newer one.

## Confirmation and recovery

Every six hours, or on manual dispatch of **Confirm npm and create GitHub release** on main, the workflow looks for public versions matching successful main release runs. It compares npm dist.integrity with the SHA-512 recorded in the artifact name. A match creates a GitHub release at the original commit. A missing version or digest mismatch creates no release. Check both values manually if confirmation is delayed. Never move a conflicting tag.

Keep the run and its artifact until confirmation (requested retention 90 days, subject to repository limits). After expiration, verify the original archive and SHA manually before any manual recovery. A rejected stage cannot create a release. Fix the issue through a new changeset. For a transient failure, check npm for pending or published copies before retrying the original run. Manual release dispatch evaluates the current main commit, not an arbitrary version. Do not pass npm credentials to a PR job.
