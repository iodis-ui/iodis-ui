import { createHash } from "node:crypto"
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

/**
 * What `iodis ai add` writes into a project: the IodisUI skills
 * (`.claude/skills/<name>`) and the MCP server in `.mcp.json`, both of the
 * version of the running CLI, which is the version of every published
 * @iodis-ui package of the release.
 */

export const MCP_SERVER_NAME = "iodis-ui"
export const MCP_PACKAGE = "@iodis-ui/react-mcp"

/** Written into every skill folder, to tell an update from a local edit. */
export const SKILL_MARKER = ".iodis-ui.json"

export interface SkillMarker {
  package: "@iodis-ui/cli"
  version: string
  /** sha256 of every file of the skill, by path */
  files: Record<string, string>
}

export interface BuiltInSkill {
  name: string
  /** path (with "/") → content */
  files: Map<string, string>
}

export const sha256 = (text: string) =>
  createHash("sha256").update(text).digest("hex")

/**
 * Finds the built-in skills next to the running module: `data/skills` of the
 * package, from `src/utils` (sources) or `dist/esm/utils` (build).
 */
export function findSkillsDir(
  moduleUrl: string = import.meta.url,
): string | null {
  for (const candidate of ["../../data/skills/", "../../../data/skills/"]) {
    const dir = fileURLToPath(new URL(candidate, moduleUrl))
    if (existsSync(join(dir, "manifest.json"))) return dir
  }
  return null
}

export function readBuiltInSkills(dir: string): BuiltInSkill[] {
  const manifest = JSON.parse(
    readFileSync(join(dir, "manifest.json"), "utf-8"),
  ) as { skills: { name: string; files: string[] }[] }
  return manifest.skills.map((skill) => ({
    name: skill.name,
    files: new Map(
      skill.files.map((path) => [
        path,
        readFileSync(join(dir, skill.name, path), "utf-8"),
      ]),
    ),
  }))
}

function listFiles(dir: string, base = ""): string[] {
  const out: string[] = []
  for (const entry of readdirSync(join(dir, base))) {
    const path = base ? `${base}/${entry}` : entry
    if (statSync(join(dir, path)).isDirectory())
      out.push(...listFiles(dir, path))
    else out.push(path)
  }
  return out
}

/**
 * - `new`: the folder does not exist
 * - `same`: already this version, unchanged
 * - `update`: written by `ai add` (another version) and not edited since
 * - `modified`: edited by hand, or not written by `ai add`; replaced only
 *   with `--force`
 */
export type SkillStatus = "new" | "same" | "update" | "modified"

export function skillStatus(
  targetDir: string,
  skill: BuiltInSkill,
  version: string,
): SkillStatus {
  if (!existsSync(targetDir)) return "new"
  const markerFile = join(targetDir, SKILL_MARKER)
  if (!existsSync(markerFile)) return "modified"
  let marker: SkillMarker
  try {
    marker = JSON.parse(readFileSync(markerFile, "utf-8"))
  } catch {
    return "modified"
  }
  const present = listFiles(targetDir).filter((path) => path !== SKILL_MARKER)
  const recorded = Object.keys(marker.files ?? {})
  if (present.sort().join("\n") !== recorded.sort().join("\n"))
    return "modified"
  for (const path of present) {
    const text = readFileSync(join(targetDir, path), "utf-8")
    if (sha256(text) !== marker.files[path]) return "modified"
  }
  const sameContent =
    present.length === skill.files.size &&
    present.every(
      (path) =>
        skill.files.get(path) === readFileSync(join(targetDir, path), "utf-8"),
    )
  return sameContent && marker.version === version ? "same" : "update"
}

export function skillMarker(skill: BuiltInSkill, version: string): SkillMarker {
  return {
    package: "@iodis-ui/cli",
    version,
    files: Object.fromEntries(
      [...skill.files].map(([path, text]) => [path, sha256(text)]),
    ),
  }
}

export type McpPlatform = "windows" | "posix"

export interface McpServerConfig {
  command: string
  args: string[]
  [key: string]: unknown
}

/**
 * The MCP server at a fixed version. On Windows, Claude Code starts `npx`
 * through `cmd /c` (npx is a .cmd file there).
 */
export function mcpServerConfig(
  version: string,
  platform: McpPlatform,
): McpServerConfig {
  const npx = ["npx", "-y", `${MCP_PACKAGE}@${version}`]
  return platform === "windows"
    ? { command: "cmd", args: ["/c", ...npx] }
    : { command: npx[0], args: npx.slice(1) }
}

export function defaultPlatform(): McpPlatform {
  return process.platform === "win32" ? "windows" : "posix"
}

/**
 * - `new`: no `iodis-ui` server yet
 * - `same`: already this configuration
 * - `update`: an `iodis-ui` server that starts @iodis-ui/react-mcp (another
 *   version or platform)
 * - `modified`: an `iodis-ui` server with another command; replaced only
 *   with `--force`
 */
export type McpStatus = "new" | "same" | "update" | "modified"

export class McpJsonError extends Error {}

export function updateMcpJson(
  existing: string | undefined,
  server: McpServerConfig,
  force: boolean,
): { status: McpStatus; text: string | undefined } {
  let json: { mcpServers?: Record<string, unknown>; [key: string]: unknown } =
    {}
  if (existing !== undefined && existing.trim()) {
    try {
      json = JSON.parse(existing)
    } catch (error) {
      throw new McpJsonError(
        `.mcp.json is not valid JSON (${(error as Error).message}); fix it, then run the command again.`,
      )
    }
    if (typeof json !== "object" || json === null || Array.isArray(json)) {
      throw new McpJsonError(".mcp.json is not a JSON object.")
    }
  }
  const servers = (json.mcpServers ?? {}) as Record<string, unknown>
  const current = servers[MCP_SERVER_NAME] as McpServerConfig | undefined

  let status: McpStatus
  if (!current) status = "new"
  else if (JSON.stringify(current) === JSON.stringify(server)) status = "same"
  else if (
    Array.isArray(current.args) &&
    current.args.some(
      (arg) => typeof arg === "string" && arg.startsWith(`${MCP_PACKAGE}@`),
    )
  )
    status = "update"
  else status = "modified"

  if (status === "same" || (status === "modified" && !force)) {
    return { status, text: undefined }
  }
  json.mcpServers = { ...servers, [MCP_SERVER_NAME]: server }
  return { status, text: `${JSON.stringify(json, null, 2)}\n` }
}
