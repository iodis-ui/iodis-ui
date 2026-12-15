/**
 * Steps 0-4 of a release (docs/RELEASING.md): checks the repository, builds
 * everything, runs every check and packs the tarballs that will be published
 * into release/v<version>/, with a manifest (commit, sha512 of every tarball).
 * Publishing is a separate step (`pnpm release:publish`), after the
 * regression set of the AI layer has run on these tarballs.
 *
 *   pnpm release:prepare              all steps
 *   pnpm release:prepare --pack-only  only step 4 (after a stopped run)
 */
import { spawnSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"
import {
  CHANGELOG_PLACEHOLDER,
  EXPECTED_FILES,
  PUBLISHED,
  REGISTRY,
  type ReleaseManifest,
  currentVersion,
  releaseDir,
  repoRoot,
  tarballName,
} from "./packages"
import { integrityOf, readTarball } from "./tarball"

/** Errors of `tsc -p apps/www` known before the first release (inherited). */
const WWW_TYPE_ERRORS_BASELINE = 5

const OLD_NAME = ["cha", "kra"].join("")

class StepError extends Error {}

function run(command: string, options: { capture?: boolean } = {}) {
  console.log(`\n$ ${command}`)
  const result = spawnSync(command, {
    cwd: repoRoot,
    shell: true,
    stdio: options.capture ? ["ignore", "pipe", "pipe"] : "inherit",
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })
  return {
    ok: result.status === 0,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  }
}

function must(command: string) {
  if (!run(command).ok) throw new StepError(`failed: ${command}`)
}

function git(args: string): string {
  const result = run(`git ${args}`, { capture: true })
  if (!result.ok) throw new StepError(`git ${args}: ${result.stderr.trim()}`)
  return result.stdout.trim()
}

function step(title: string) {
  console.log(`\n=== ${title}`)
}

function checkRepository(version: string) {
  step("0. Repository")
  if (git("status --porcelain")) {
    throw new StepError(
      "the working tree has changes: commit or stash them first",
    )
  }
  run("git fetch origin --quiet")
  const behind = git("rev-list --count HEAD..origin/main")
  if (behind !== "0") {
    throw new StepError(
      `HEAD is ${behind} commit(s) behind origin/main: merge it first`,
    )
  }

  step("1. Version and CHANGELOG")
  const changelog = readFileSync(join(repoRoot, "CHANGELOG.md"), "utf8")
  const match = changelog.match(
    new RegExp(
      `^## ${version.replaceAll(".", "\\.")}\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`,
      "m",
    ),
  )
  if (!match) throw new StepError(`CHANGELOG.md has no section "## ${version}"`)
  if (match[1].includes(CHANGELOG_PLACEHOLDER) || !match[1].trim()) {
    throw new StepError(
      `the CHANGELOG.md section of ${version} has no notes yet`,
    )
  }
  console.log(`version ${version}, CHANGELOG section found`)
}

function build() {
  step("2. Build")
  must("pnpm install --frozen-lockfile")
  must("pnpm build")
  must("pnpm www build")
  must("pnpm mcp build")
  const changed = git("status --porcelain")
  if (changed) {
    throw new StepError(
      `the build changed tracked files (generated data that is not committed):\n${changed}`,
    )
  }
}

function checks() {
  step("3. Checks")
  must("pnpm test --run")
  must("pnpm typecheck")
  must("pnpm lint")
  must("pnpm format:check")
  const www = run("npx tsc --noEmit -p apps/www", { capture: true })
  const errors = (www.stdout.match(/error TS\d+/g) ?? []).length
  console.log(
    `apps/www: ${errors} type errors (known: ${WWW_TYPE_ERRORS_BASELINE})`,
  )
  if (errors > WWW_TYPE_ERRORS_BASELINE) {
    console.log(www.stdout)
    throw new StepError(`apps/www has new type errors (${errors})`)
  }
  must("pnpm mcp smoke")
  const grep = run(`git grep -il ${OLD_NAME}`, { capture: true })
  const files = grep.stdout.split("\n").filter(Boolean)
  if (files.join() !== "LICENSE") {
    throw new StepError(`the old name is in: ${files.join(", ")}`)
  }
  console.log("old name: only LICENSE")
}

function pack(version: string): ReleaseManifest {
  step("4. Tarballs")
  const outDir = releaseDir(version)
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })

  const manifest: ReleaseManifest = {
    version,
    commit: git("rev-parse HEAD"),
    createdAt: new Date().toISOString(),
    packages: [],
  }

  for (const pkg of PUBLISHED) {
    must(`pnpm --filter "${pkg.name}" pack --pack-destination "${outDir}"`)
    const file = tarballName(pkg.name, version)
    const path = join(outDir, file)
    if (!existsSync(path)) throw new StepError(`${file} was not written`)

    const files = readTarball(path)
    const problems: string[] = []
    const manifestText = files.get("package/package.json")?.toString("utf8")
    if (!manifestText) problems.push("no package.json")
    const json = JSON.parse(manifestText ?? "{}")
    if (json.name !== pkg.name) problems.push(`name ${json.name}`)
    if (json.version !== version) problems.push(`version ${json.version}`)
    if (json.publishConfig?.registry !== REGISTRY)
      problems.push("publishConfig.registry")
    if (manifestText?.includes("workspace:"))
      problems.push('"workspace:" in package.json')
    if (manifestText && /"dev":\s*"\.\/src\//.test(manifestText)) {
      problems.push('the "dev" export condition is still there')
    }
    if (!files.has("package/LICENSE")) problems.push("no LICENSE")
    for (const expected of EXPECTED_FILES[pkg.name] ?? []) {
      if (!files.has(`package/${expected}`)) problems.push(`no ${expected}`)
    }
    for (const name of files.keys()) {
      if (/package\.backup\.json$|\.license-copied$|[\\/]src[\\/]/.test(name)) {
        problems.push(`unexpected file ${name}`)
      }
    }
    if (problems.length) throw new StepError(`${file}: ${problems.join("; ")}`)

    manifest.packages.push({
      name: pkg.name,
      file,
      integrity: integrityOf(path),
      size: statSync(path).size,
    })
    console.log(`${file}: ${files.size} files, ok`)
  }

  // pack runs prepack/postpack: the tree must be as it was
  const changed = git("status --porcelain")
  if (changed) throw new StepError(`packing changed tracked files:\n${changed}`)

  writeFileSync(
    join(outDir, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  )
  return manifest
}

function main() {
  const packOnly = process.argv.includes("--pack-only")
  const version = currentVersion()
  try {
    if (!packOnly) {
      checkRepository(version)
      build()
      checks()
    }
    const manifest = pack(version)
    console.log(
      `\nRelease ${version} is ready in ${releaseDir(version)} (commit ${manifest.commit.slice(0, 7)}):`,
    )
    for (const p of manifest.packages) {
      console.log(
        `  ${p.name}@${version}  ${p.file}  ${(p.size / 1024).toFixed(0)} KB`,
      )
    }
    console.log(
      "\nNext: the regression set of the AI layer on these tarballs (ai-eval/README.md), then pnpm release:publish -- --regression <folder>.",
    )
  } catch (error) {
    if (error instanceof StepError) {
      console.error(`\nRelease stopped: ${error.message}`)
      process.exit(1)
    }
    throw error
  }
}

main()
