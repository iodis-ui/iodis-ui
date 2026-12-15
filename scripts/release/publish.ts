/**
 * Step 6 of a release (docs/RELEASING.md): publishes the tarballs of
 * release/v<version>/ to GitHub Packages, only when
 *
 * - HEAD is the commit the tarballs were packed from, and the tree is clean;
 * - every tarball is unchanged (sha512 of the manifest);
 * - the regression set of the AI layer ran on these same tarballs and passed:
 *   every task by every criterion, and no access outside the project.
 *
 * Packages are published in the order of scripts/release/packages.ts. A
 * version that is already in the registry is skipped, so the script can run
 * again after a failure. It never publishes a version with other content.
 *
 *   pnpm release:publish -- --regression <ai-eval folder> [--dry-run]
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { parseArgs } from "node:util"
import {
  PUBLISHED,
  REGISTRY,
  currentVersion,
  readManifest,
  releaseDir,
  repoRoot,
} from "./packages"
import { integrityOf } from "./tarball"

/** Number of tasks of the regression set (ai-eval/README.md). */
const REGRESSION_TASKS = 8

interface RegressionSource {
  commit?: string
  release?: { version: string; tarballs: { file: string; integrity: string }[] }
}

interface RegressionReport {
  now?: {
    criteria?: { all?: { pass: number; of: number; failed: string[] } }
    usage?: { outside?: number }
  }
}

function run(command: string, capture = false) {
  const result = spawnSync(command, {
    cwd: repoRoot,
    shell: true,
    stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
    encoding: "utf8",
  })
  return {
    ok: result.status === 0,
    out: `${result.stdout ?? ""}${result.stderr ?? ""}`,
  }
}

function fail(message: string): never {
  console.error(`\nNot published: ${message}`)
  process.exit(1)
}

function readJson<T>(file: string): T {
  if (!existsSync(file)) fail(`${file} is missing`)
  return JSON.parse(readFileSync(file, "utf8")) as T
}

function main() {
  const { values } = parseArgs({
    args: process.argv.slice(2).filter((arg) => arg !== "--"),
    options: {
      regression: { type: "string" },
      "dry-run": { type: "boolean", default: false },
    },
  })
  const dryRun = values["dry-run"]
  if (!values.regression) {
    fail("give the folder of the regression run: --regression <ai-eval folder>")
  }

  const version = currentVersion()
  const dir = releaseDir(version)
  const manifest = readManifest(version)

  // The commit and the tarballs
  const head = run("git rev-parse HEAD", true).out.trim()
  if (head !== manifest.commit) {
    fail(
      `HEAD is ${head.slice(0, 7)}, the tarballs are from ${manifest.commit.slice(0, 7)}`,
    )
  }
  if (run("git status --porcelain", true).out.trim())
    fail("the working tree has changes")
  for (const pkg of manifest.packages) {
    if (integrityOf(join(dir, pkg.file)) !== pkg.integrity)
      fail(`${pkg.file} changed after packing`)
  }

  // The regression set ran on these tarballs and passed
  const evalDir = resolve(values.regression)
  const source = readJson<RegressionSource>(
    join(evalDir, "setup", "source.json"),
  )
  if (source.release?.version !== version) {
    fail(
      `the regression run in ${evalDir} is not for ${version} (prepare it with --tarballs)`,
    )
  }
  for (const pkg of manifest.packages) {
    const tested = source.release.tarballs.find((t) => t.file === pkg.file)
    if (tested?.integrity !== pkg.integrity) {
      fail(`the regression run did not test this ${pkg.file}`)
    }
  }
  const report = readJson<RegressionReport>(join(evalDir, "report.json"))
  const all = report.now?.criteria?.all
  if (!all || all.of !== REGRESSION_TASKS || all.pass !== all.of) {
    fail(
      `the regression set is ${all ? `${all.pass}/${all.of}` : "missing"}${all?.failed.length ? ` (failed: ${all.failed.join(", ")})` : ""}, not ${REGRESSION_TASKS}/${REGRESSION_TASKS}`,
    )
  }
  const outside = report.now?.usage?.outside
  if (outside !== 0)
    fail(
      `the regression set has ${outside ?? "unknown"} accesses outside the project`,
    )
  console.log(
    `Regression set: ${all.pass}/${all.of}, 0 accesses outside the project.`,
  )

  // Publish, in order
  for (const pkg of PUBLISHED) {
    const entry = manifest.packages.find((p) => p.name === pkg.name)
    if (!entry) fail(`${pkg.name} is not in the manifest`)
    const spec = `${pkg.name}@${version}`
    if (!dryRun) {
      const view = run(`npm view ${spec} version --registry ${REGISTRY}`, true)
      if (view.ok && view.out.trim() === version) {
        console.log(`${spec}: already published, skipped`)
        continue
      }
      if (/E401|E403|ENEEDAUTH/.test(view.out)) {
        fail(
          `no access to ${REGISTRY} (token with write:packages in your user .npmrc?):\n${view.out}`,
        )
      }
    }
    const tarball = join(dir, entry.file)
    const result = run(
      `npm publish "${tarball}" --registry ${REGISTRY}${dryRun ? " --dry-run" : ""}`,
    )
    if (!result.ok)
      fail(`npm publish ${entry.file} failed; fix it and run the script again`)
    console.log(`${spec}: ${dryRun ? "dry run ok" : "published"}`)
  }

  console.log(
    dryRun
      ? "\nDry run: nothing was published."
      : `\nPublished ${version}. Next: pnpm release:verify, then the tag (docs/RELEASING.md).`,
  )
}

main()
