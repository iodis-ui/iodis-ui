/**
 * The packages of a release. Every script of the release and the version test
 * read this list, so it is the only place to change when a package starts or
 * stops being published.
 */
import { readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

export const repoRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
)

export const REGISTRY = "https://npm.pkg.github.com"
export const REPOSITORY_URL = "git+https://github.com/iodis-ui/iodis-ui.git"

export interface ReleasePackage {
  name: string
  /** Folder in the repository, with forward slashes. */
  dir: string
}

/**
 * Published to GitHub Packages, in the order they are published: every
 * package comes after the packages it depends on.
 */
export const PUBLISHED: ReleasePackage[] = [
  { name: "@iodis-ui/react", dir: "packages/react" },
  { name: "@iodis-ui/charts", dir: "packages/charts" },
  { name: "@iodis-ui/cli", dir: "packages/cli" },
  { name: "@iodis-ui/react-mcp", dir: "apps/mcp" },
]

/**
 * Private, but versioned with the release, so that no package carries a
 * version of its own.
 */
export const VERSIONED_PRIVATE: ReleasePackage[] = [
  { name: "iodis-ui", dir: "." },
  { name: "@iodis-ui/panda-preset", dir: "packages/panda-preset" },
]

export interface PackageJson {
  name: string
  version: string
  private?: boolean
  license?: string
  files?: string[]
  publishConfig?: Record<string, unknown>
  repository?: { type?: string; url?: string; directory?: string }
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  exports?: Record<string, unknown>
  [key: string]: unknown
}

export function packageJsonPath(pkg: ReleasePackage): string {
  return join(repoRoot, pkg.dir, "package.json")
}

export function readPackageJson(pkg: ReleasePackage): PackageJson {
  return JSON.parse(readFileSync(packageJsonPath(pkg), "utf8"))
}

/** `1.2.3`, without pre-release or build parts. */
export const VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

/** The version of the release: the version of the first published package. */
export function currentVersion(): string {
  return readPackageJson(PUBLISHED[0]).version
}

/** File name of the tarball `pnpm pack` writes for a package. */
export function tarballName(name: string, version: string): string {
  return `${name.replace(/^@/, "").replace("/", "-")}-${version}.tgz`
}

/** `release/v1.2.3`: tarballs and the manifest of a release (not in git). */
export function releaseDir(version: string): string {
  return join(repoRoot, "release", `v${version}`)
}

/** Written by `pnpm release:version` into a new CHANGELOG section. */
export const CHANGELOG_PLACEHOLDER = "_Write the notes of this release here._"

/** Files every tarball must have, besides package.json and LICENSE. */
export const EXPECTED_FILES: Record<string, string[]> = {
  "@iodis-ui/react": [
    "dist/esm/index.js",
    "dist/cjs/index.cjs",
    "dist/types/index.d.ts",
  ],
  "@iodis-ui/charts": [
    "dist/esm/index.js",
    "dist/cjs/index.cjs",
    "dist/types/index.d.ts",
  ],
  "@iodis-ui/cli": [
    "bin/index.js",
    "data/snippets/index.json",
    "data/skills/manifest.json",
  ],
  "@iodis-ui/react-mcp": ["dist/stdio.js", "data/manifest.json"],
}

/** What `pnpm release:prepare` writes to release/v<version>/manifest.json. */
export interface ReleaseManifest {
  version: string
  commit: string
  createdAt: string
  packages: { name: string; file: string; integrity: string; size: number }[]
}

export function readManifest(version: string): ReleaseManifest {
  return JSON.parse(
    readFileSync(join(releaseDir(version), "manifest.json"), "utf8"),
  )
}
