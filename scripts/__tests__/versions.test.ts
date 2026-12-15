// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, test } from "vitest"
import {
  PUBLISHED,
  REGISTRY,
  REPOSITORY_URL,
  VERSIONED_PRIVATE,
  VERSION_PATTERN,
  currentVersion,
  readPackageJson,
  repoRoot,
} from "../release/packages"

const version = currentVersion()

/** Every package.json of the workspace, without node_modules. */
function workspacePackages(): {
  dir: string
  name: string
  private?: unknown
}[] {
  const out: { dir: string; name: string; private?: unknown }[] = []
  for (const group of ["packages", "apps", "sandbox"]) {
    for (const entry of readdirSync(join(repoRoot, group), {
      withFileTypes: true,
    })) {
      if (!entry.isDirectory()) continue
      const dir = `${group}/${entry.name}`
      try {
        const pkg = JSON.parse(
          readFileSync(join(repoRoot, dir, "package.json"), "utf8"),
        )
        out.push({ dir, name: pkg.name, private: pkg.private })
      } catch {
        // not a package
      }
    }
  }
  return out
}

describe("release versions", () => {
  test("the release has a plain x.y.z version", () => {
    expect(version).toMatch(VERSION_PATTERN)
  })

  test("every published and versioned package has the version of the release", () => {
    const versions = Object.fromEntries(
      [...PUBLISHED, ...VERSIONED_PRIVATE].map((pkg) => [
        pkg.name,
        readPackageJson(pkg).version,
      ]),
    )
    const expected = Object.fromEntries(
      Object.keys(versions).map((name) => [name, version]),
    )
    expect(versions).toEqual(expected)
  })

  test("published packages go to GitHub Packages and are linked to the repository", () => {
    for (const pkg of PUBLISHED) {
      const json = readPackageJson(pkg)
      expect(json.name, pkg.dir).toBe(pkg.name)
      expect(json.private, pkg.name).toBeFalsy()
      expect(json.publishConfig, pkg.name).toEqual({ registry: REGISTRY })
      expect(json.repository, pkg.name).toEqual({
        type: "git",
        url: REPOSITORY_URL,
        directory: pkg.dir,
      })
      expect(json.license, pkg.name).toBe("MIT")
      expect(json.scripts, pkg.name).toMatchObject({
        prepack: "tsx ../../scripts/conditions.ts",
        postpack: "tsx ../../scripts/conditions.ts --restore",
      })
    }
  })

  test("dependencies between published packages use workspace:^", () => {
    const published = new Set(PUBLISHED.map((pkg) => pkg.name))
    const wrong: string[] = []
    for (const pkg of PUBLISHED) {
      const json = readPackageJson(pkg)
      for (const field of ["dependencies", "peerDependencies"] as const) {
        for (const [dep, range] of Object.entries(json[field] ?? {})) {
          if (dep.startsWith("@iodis-ui/") && range !== "workspace:^") {
            wrong.push(`${pkg.name} ${field} ${dep}: ${range}`)
          }
          if (dep.startsWith("@iodis-ui/") && !published.has(dep)) {
            wrong.push(`${pkg.name} ${field} ${dep}: not published`)
          }
        }
      }
    }
    expect(wrong).toEqual([])
  })

  test("every other @iodis-ui package of the workspace is private", () => {
    const published = new Set(PUBLISHED.map((pkg) => pkg.name))
    const notPrivate = workspacePackages()
      .filter((pkg) => !published.has(pkg.name) && pkg.private !== true)
      .map(
        (pkg) => `${pkg.dir} (${pkg.name}): private is ${String(pkg.private)}`,
      )
    expect(notPrivate).toEqual([])
  })

  test("the MCP server reports the version of its package, not one of its own", () => {
    for (const file of ["apps/mcp/src/server.ts", "apps/mcp/src/http.ts"]) {
      const text = readFileSync(join(repoRoot, file), "utf8")
      expect(text, file).not.toMatch(/version:\s*["'`]\d/)
      expect(text, file).toMatch(
        /import \{ version \} from "\.\/lib\/version\.js"/,
      )
    }
  })

  test("CHANGELOG.md has a section for the version of the release", () => {
    const changelog = readFileSync(join(repoRoot, "CHANGELOG.md"), "utf8")
    expect(changelog).toMatch(
      new RegExp(`^## ${version.replaceAll(".", "\\.")}(\\s|$)`, "m"),
    )
  })
})
