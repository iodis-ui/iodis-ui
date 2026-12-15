import * as p from "@clack/prompts"
import { Command } from "commander"
import createDebug from "debug"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { createRequire } from "node:module"
import { dirname, join, resolve } from "node:path"
import {
  McpJsonError,
  type McpPlatform,
  SKILL_MARKER,
  defaultPlatform,
  findSkillsDir,
  mcpServerConfig,
  readBuiltInSkills,
  skillMarker,
  skillStatus,
  updateMcpJson,
} from "../utils/ai-setup"

const debug = createDebug("iodis:ai")

const req = createRequire(import.meta.url)

/** The version of the CLI, which is the version of the release. */
function cliVersion(): string {
  return req("@iodis-ui/cli/package.json").version
}

const REGISTRY_LINE = /^\s*@iodis-ui:registry\s*=/m

interface AiAddFlags {
  cwd?: string
  force?: boolean
  dryRun?: boolean
  skills?: boolean
  mcp?: boolean
  platform?: string
}

export const AiCommand = new Command("ai")
  .description("Set up the AI layer of IodisUI in a project")
  .addCommand(
    new Command("add")
      .description(
        "Add the IodisUI skills (.claude/skills) and MCP server (.mcp.json) of this version",
      )
      .option("--cwd <dir>", "The project folder", process.cwd())
      .option("-f, --force", "Replace skills and an MCP entry edited by hand")
      .option("-d, --dry-run", "Show what would be written")
      .option("--no-skills", "Do not write the skills")
      .option("--no-mcp", "Do not write .mcp.json")
      .option(
        "--platform <platform>",
        'How .mcp.json starts npx: "windows" (cmd /c npx) or "posix" (npx); default: this machine',
      )
      .action((flags: AiAddFlags) => {
        const cwd = resolve(flags.cwd ?? process.cwd())
        const version = cliVersion()
        const force = !!flags.force
        const dryRun = !!flags.dryRun
        const platform = (flags.platform ?? defaultPlatform()) as McpPlatform
        if (platform !== "windows" && platform !== "posix") {
          p.log.error(`--platform is "windows" or "posix", not "${platform}"`)
          process.exit(1)
        }
        debug("ai add", { cwd, version, force, dryRun, platform })

        const skipped: string[] = []

        if (flags.skills !== false) {
          const dir = findSkillsDir()
          if (!dir) {
            p.log.error(
              'This CLI has no built-in skills. Rebuild it in the IodisUI repository ("pnpm build").',
            )
            process.exit(1)
          }
          for (const skill of readBuiltInSkills(dir)) {
            const target = join(cwd, ".claude", "skills", skill.name)
            const status = skillStatus(target, skill, version)
            const label = `.claude/skills/${skill.name}`
            if (status === "same") {
              p.log.info(`${label}: already ${version}`)
              continue
            }
            if (status === "modified" && !force) {
              p.log.warn(
                `${label}: edited by hand or not written by "ai add"; not replaced (--force replaces it)`,
              )
              skipped.push(label)
              continue
            }
            const verb =
              status === "new"
                ? "added"
                : status === "update"
                  ? "updated"
                  : "replaced"
            if (!dryRun) {
              rmSync(target, { recursive: true, force: true })
              for (const [path, text] of skill.files) {
                const file = join(target, path)
                mkdirSync(dirname(file), { recursive: true })
                writeFileSync(file, text)
              }
              writeFileSync(
                join(target, SKILL_MARKER),
                `${JSON.stringify(skillMarker(skill, version), null, 2)}\n`,
              )
            }
            p.log.success(
              `${label}: ${verb} (${version})${dryRun ? " [dry run]" : ""}`,
            )
          }
        }

        if (flags.mcp !== false) {
          const file = join(cwd, ".mcp.json")
          const existing = existsSync(file)
            ? readFileSync(file, "utf-8")
            : undefined
          try {
            const server = mcpServerConfig(version, platform)
            const { status, text } = updateMcpJson(existing, server, force)
            const command = [server.command, ...server.args].join(" ")
            if (status === "same") {
              p.log.info(`.mcp.json: iodis-ui already starts ${command}`)
            } else if (!text) {
              p.log.warn(
                `.mcp.json: the "iodis-ui" server has another command; not replaced (--force replaces it)`,
              )
              skipped.push(".mcp.json")
            } else {
              if (!dryRun) writeFileSync(file, text)
              p.log.success(
                `.mcp.json: iodis-ui ${status === "new" ? "added" : "updated"}: ${command}${dryRun ? " [dry run]" : ""}`,
              )
            }
          } catch (error) {
            if (error instanceof McpJsonError) {
              p.log.error(error.message)
              process.exit(1)
            }
            throw error
          }

          const npmrc = join(cwd, ".npmrc")
          if (
            !existsSync(npmrc) ||
            !REGISTRY_LINE.test(readFileSync(npmrc, "utf-8"))
          ) {
            p.log.warn(
              "The project's .npmrc has no `@iodis-ui:registry=https://npm.pkg.github.com`: npx cannot find the MCP server without it.",
            )
          }
        }

        if (skipped.length > 0) {
          p.log.error(`Not written: ${skipped.join(", ")}`)
          process.exit(1)
        }
        p.outro(
          dryRun
            ? "Dry run: nothing was written."
            : "Done. Commit .claude/skills and .mcp.json, then restart Claude Code (or run /mcp) to load the server.",
        )
      }),
  )
