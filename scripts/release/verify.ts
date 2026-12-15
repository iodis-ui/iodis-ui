/**
 * Step 7 of a release (docs/RELEASING.md): installs the release like a
 * colleague would, in an empty project with only the scope line in .npmrc and
 * an empty npm cache, and checks that it works:
 *
 * - `npm install` of react, charts and react-mcp at the version of the release;
 * - `npx @iodis-ui/cli@<version> snippet add provider` and `ai add`;
 * - `@iodis-ui/react` imports in Node and has the version of the release;
 * - the MCP server: smoke test of the installed package, and of the server
 *   as `ai add` configured it in .mcp.json.
 *
 *   pnpm release:verify                           GitHub Packages (after publishing)
 *   pnpm release:verify -- --registry <url>       another registry, e.g. the
 *                                                 local registry of ai-eval
 *
 * The token comes from your user .npmrc, as for everyone else.
 */
import { spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { parseArgs } from "node:util"
import { PUBLISHED, REGISTRY, currentVersion, repoRoot } from "./packages"

function main() {
  const { values } = parseArgs({
    args: process.argv.slice(2).filter((arg) => arg !== "--"),
    options: {
      registry: { type: "string", default: REGISTRY },
      version: { type: "string" },
    },
  })
  const version = values.version ?? currentVersion()
  const registry = values.registry!.replace(/\/?$/, "/")
  const dir = mkdtempSync(join(tmpdir(), `iodis-verify-${version}-`))
  const env = { ...process.env, npm_config_cache: join(dir, ".npm-cache") }
  const failures: string[] = []

  const run = (command: string, cwd = dir) => {
    console.log(`\n$ ${command}`)
    const result = spawnSync(command, {
      cwd,
      shell: true,
      stdio: "inherit",
      env,
    })
    if (result.status !== 0) failures.push(`failed: ${command}`)
    return result.status === 0
  }
  const check = (ok: boolean, message: string) => {
    console.log(`${ok ? "ok  " : "FAIL"} ${message}`)
    if (!ok) failures.push(message)
  }

  console.log(`Verifying ${version} from ${registry} in ${dir}`)
  writeFileSync(
    join(dir, "package.json"),
    `${JSON.stringify({ name: "iodis-verify", private: true, type: "module" }, null, 2)}\n`,
  )
  writeFileSync(join(dir, ".npmrc"), `@iodis-ui:registry=${registry}\n`)
  writeFileSync(
    join(dir, "tsconfig.json"),
    `${JSON.stringify({ compilerOptions: { jsx: "react-jsx", baseUrl: ".", paths: { "@/*": ["./src/*"] } } }, null, 2)}\n`,
  )

  const at = (name: string) => `${name}@${version}`
  if (
    run(
      `npm install --no-audit --no-fund ${at("@iodis-ui/react")} ${at("@iodis-ui/charts")} ${at("@iodis-ui/react-mcp")} @emotion/react react react-dom recharts`,
    )
  ) {
    for (const pkg of PUBLISHED.filter((p) => p.name !== "@iodis-ui/cli")) {
      const file = join(
        dir,
        "node_modules",
        ...pkg.name.split("/"),
        "package.json",
      )
      const installed = existsSync(file)
        ? JSON.parse(readFileSync(file, "utf8")).version
        : "missing"
      check(installed === version, `${pkg.name} installed: ${installed}`)
    }
    run(
      `node -e "import('@iodis-ui/react').then(m => { if (!m.createSystem || !m.defaultSystem) process.exit(1) })"`,
    )
  }

  run(`npx --yes ${at("@iodis-ui/cli")} snippet add provider`)
  check(
    existsSync(join(dir, "src", "components", "ui", "provider.tsx")) &&
      existsSync(join(dir, "src", "components", "ui", "color-mode.tsx")),
    "snippet add provider wrote provider.tsx and color-mode.tsx",
  )

  run(`npx --yes ${at("@iodis-ui/cli")} ai add`)
  for (const skill of ["iodis-ui-builder", "iodis-ui-refactor"]) {
    check(
      existsSync(join(dir, ".claude", "skills", skill, "SKILL.md")),
      `ai add wrote .claude/skills/${skill}`,
    )
  }
  const mcpJson = join(dir, ".mcp.json")
  const mcpText = existsSync(mcpJson) ? readFileSync(mcpJson, "utf8") : ""
  check(
    mcpText.includes(`"${at("@iodis-ui/react-mcp")}"`),
    `.mcp.json starts ${at("@iodis-ui/react-mcp")}`,
  )

  const smoke = join(repoRoot, "apps", "mcp", "scripts", "smoke.mjs")
  const server = join(
    dir,
    "node_modules",
    "@iodis-ui",
    "react-mcp",
    "dist",
    "stdio.js",
  )
  run(`node "${smoke}" --server "${server}"`, join(repoRoot, "apps", "mcp"))
  if (mcpText)
    run(
      `node "${smoke}" --mcp-json "${mcpJson}"`,
      join(repoRoot, "apps", "mcp"),
    )

  if (failures.length) {
    console.error(
      `\nVerification of ${version} failed:\n- ${failures.join("\n- ")}`,
    )
    process.exit(1)
  }
  console.log(`\nVerification of ${version} passed (${dir}).`)
}

main()
