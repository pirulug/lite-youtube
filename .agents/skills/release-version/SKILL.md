---
name: release-version
description: >-
  Guides the end-to-end release workflow for @pirulug/lite-youtube using npm
  and GitHub CLI (gh). Use this skill when the user asks to bump a version,
  update the changelog, tag a release, or publish a new version on GitHub.
---

# Release Version Workflow (`@pirulug/lite-youtube`)

Use this runbook whenever publishing a new version of `@pirulug/lite-youtube`.

## Prerequisites

1. Verify GitHub CLI authentication and repository status:
   ```sh
   gh auth status
   git status
   git tag --sort=-v:refname | head -n 5
   ```
2. If `gh` is not logged in, stop and ask the user to run `gh auth login`.
3. Inspect commits since the previous tag to prepare accurate changelog entries:
   ```sh
   git log <previous-tag>..HEAD --oneline
   ```

## Step 1: Determine the Next Version

Follow [Semantic Versioning](https://semver.org/):
- **Patch (`0.0.x`)**: bug fixes, documentation, or internal refactors without breaking changes.
- **Minor (`0.x.0`)**: backwards-compatible new features or attributes.
- **Major (`x.0.0`)**: breaking API or behavior changes.

If the user did not specify the target version (`X.Y.Z`), propose the next version based on the commits and confirm before publishing.

## Step 2: Update Version Files

Update the following files to the new version `X.Y.Z`:

1. `package.json`: update `"version"` to `"X.Y.Z"`.
2. `README.md` and `README.es.md`: update the jsDelivr CDN URL to `@pirulug/lite-youtube@X.Y.Z/dist/lite-youtube.js`.
3. `CHANGELOG.md`: add a new section at the top using *Keep a Changelog* format (without `---` horizontal rules):
   ```markdown
   ## [X.Y.Z] - YYYY-MM-DD

   ### Added / Changed / Fixed / Removed

   - Concise summary of each change.
   ```
   Also add the version comparison link at the bottom of `CHANGELOG.md`:
   ```markdown
   [X.Y.Z]: https://github.com/pirulug/lite-youtube/compare/v<prev>...vX.Y.Z
   ```

## Step 3: Format and Build

Run formatting and TypeScript compilation using `npm` (never `yarn` or `pnpm`):

```sh
npm run format && npm run build
```

Verify that `dist/` contains only the clean compiled artifacts:
- `dist/lite-youtube.js`
- `dist/lite-youtube.d.ts`

## Step 4: Commit and Push

Stage the updated files, commit, and push to the remote branch (`master`):

```sh
git add package.json CHANGELOG.md README.md README.es.md
git commit -m "chore: release vX.Y.Z"
git push
```

## Step 5: Create the GitHub Release

Publish the tag and release via GitHub CLI (`gh`), attaching the compiled `dist/` files as release assets and using the new `CHANGELOG.md` entries as notes:

```sh
gh release create vX.Y.Z dist/lite-youtube.js dist/lite-youtube.d.ts \
  --title "vX.Y.Z" \
  --notes "<release notes from CHANGELOG.md>"
```

## Step 6: Verification

Confirm the release is live and has both assets attached:

```sh
gh release view vX.Y.Z
```

Report the published release URL and commit hash to the user.
