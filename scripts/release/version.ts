/**
 * Sets the version of a release in every published package and in the
 * private packages versioned with it (scripts/release/packages.ts), and adds
 * a section for it to CHANGELOG.md when there is none.
 *
 *   pnpm release:version 1.1.0
 */
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import {
  CHANGELOG_PLACEHOLDER,
  PUBLISHED,
  VERSIONED_PRIVATE,
  VERSION_PATTERN,
  currentVersion,
  packageJsonPath,
  repoRoot,
} from "./packages"

function compare(a: string, b: string): number {
  const pa = a.split(".").map(Number)
  const pb = b.split(".").map(Number)
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i]
  return 0
}

function main() {
  const next = process.argv.slice(2).find((arg) => arg !== "--")
  if (!next || !VERSION_PATTERN.test(next)) {
    console.error("Usage: pnpm release:version <x.y.z>")
    process.exit(1)
  }
  const current = currentVersion()
  if (compare(next, current) <= 0) {
    console.error(`${next} is not higher than the current version ${current}.`)
    process.exit(1)
  }

  for (const pkg of [...PUBLISHED, ...VERSIONED_PRIVATE]) {
    const file = packageJsonPath(pkg)
    const text = readFileSync(file, "utf8")
    // Only the top-level "version" (two spaces), so the formatting stays
    const updated = text.replace(
      /^ {2}"version": "[^"]*"/m,
      `  "version": "${next}"`,
    )
    if (updated === text) {
      console.error(`${file}: no top-level "version" field`)
      process.exit(1)
    }
    writeFileSync(file, updated)
    console.log(`${pkg.name}: ${current} -> ${next}`)
  }

  const changelogFile = join(repoRoot, "CHANGELOG.md")
  const changelog = readFileSync(changelogFile, "utf8")
  if (
    !new RegExp(`^## ${next.replaceAll(".", "\\.")}\\s*$`, "m").test(changelog)
  ) {
    const firstSection = changelog.search(/^## /m)
    const section = `## ${next}\n\n${CHANGELOG_PLACEHOLDER}\n\n`
    writeFileSync(
      changelogFile,
      firstSection === -1
        ? `${changelog.trimEnd()}\n\n${section}`
        : changelog.slice(0, firstSection) +
            section +
            changelog.slice(firstSection),
    )
    console.log(`CHANGELOG.md: section ${next} added; write its notes.`)
  }

  console.log(
    `\nNext: write the notes in CHANGELOG.md, commit "chore(release): v${next}", then pnpm release:prepare (docs/RELEASING.md).`,
  )
}

main()
