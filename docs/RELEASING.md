# Releasing

A release publishes `@iodis-ui/react`, `@iodis-ui/charts`, `@iodis-ui/cli` and
`@iodis-ui/react-mcp` to GitHub Packages (`https://npm.pkg.github.com`), all
with the same version. The list is in `scripts/release/packages.ts`;
`scripts/__tests__/versions.test.ts` fails when the versions differ.

Releases are made locally: the regression set of the AI layer (ai-eval) runs in
Claude Code sessions on the release machine and is a condition for publishing.

## Versions

Semantic versioning of IodisUI itself: a change that breaks an API is a major
version; new components, props or an update of the code base IodisUI is built on
are a minor version; fixes are a patch.

## What you need

- A clean checkout of `main`, not behind `origin/main`.
- A personal access token (classic) with `write:packages` and `read:packages`,
  short-lived (7 to 30 days), in your user `.npmrc`:
  `npm login --scope=@iodis-ui --auth-type=legacy --registry=https://npm.pkg.github.com`.
- The ai-eval folder next to the repository (`../ai-eval`, see its README).

## Steps

1. **Version.** On a branch `release/vX.Y.Z`:

   ```sh
   pnpm release:version X.Y.Z
   ```

   Write the notes of the release in the new section of `CHANGELOG.md`, then
   commit `chore(release): vX.Y.Z`.

2. **Build, checks and tarballs.**

   ```sh
   pnpm release:prepare
   ```

   Stops on the first problem: changes in the tree,
   `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm www build`,
   `pnpm mcp build` (generated files must already be committed), tests,
   typecheck, lint, format, the type errors of `apps/www` (no new ones), the MCP
   smoke test, the old name (only in `LICENSE`). Then it packs the tarballs into
   `release/vX.Y.Z/` (not in git) and checks each one: version, no `workspace:`
   ranges, no `dev` export condition, `LICENSE` and the expected files.
   `release/vX.Y.Z/manifest.json` has the commit and the sha512 of every
   tarball. `--pack-only` repeats only the packing.

3. **Regression set** on these tarballs (`../ai-eval/README.md`, "Регресионен
   набор"): a new folder from `f4`, then
   `node setup/prepare.mjs --tarballs "<repo>/release/vX.Y.Z"`, the local
   registry, the 8 tasks, the build, the checks and the report. The threshold is
   8/8 by every criterion and no access outside the project. Look at the
   screenshots of the charts and of the dark mode.

4. **Check of the install path** against the local registry of ai-eval (it
   serves the same tarballs), while it runs:

   ```sh
   pnpm release:verify -- --registry http://127.0.0.1:4873
   ```

5. **Publish** (only after the go-ahead of the owner of the project):

   ```sh
   pnpm release:publish -- --regression ../ai-eval/<folder> --dry-run
   pnpm release:publish -- --regression ../ai-eval/<folder>
   ```

   It refuses when HEAD is not the commit of the tarballs, a tarball changed, or
   the regression run is not for these tarballs or not 8/8. It publishes in the
   order of `packages.ts` and skips a version that is already published, so it
   can run again after a failure. A published version is never published again
   with other content: fix it in a new patch version.

6. **Check after publishing**, from GitHub Packages, with your user token:

   ```sh
   pnpm release:verify
   ```

7. **Tag and push.** Merge `release/vX.Y.Z` into `main`, then:

   ```sh
   git tag -a vX.Y.Z -m "IodisUI X.Y.Z"
   git push origin main vX.Y.Z
   ```

   Create a GitHub release from the tag with the notes of `CHANGELOG.md`.

## Packages on GitHub

Every published package has `repository` pointing to `iodis-ui/iodis-ui`, so it
is linked to the repository and inherits its access: whoever can read the
repository can install the packages. A new package is private. For the CI of a
product repository, add that repository under "Manage Actions access" in the
settings of each package.
