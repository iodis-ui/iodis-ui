// @vitest-environment node
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { afterEach, beforeEach, describe, expect, test } from "vitest"
import {
  EmbedSkillsError,
  SKILL_NAMES,
  embedSkills,
} from "../scripts/embed-skills.ts"
import { AiCommand } from "../src/commands/ai"
import {
  type BuiltInSkill,
  McpJsonError,
  SKILL_MARKER,
  mcpServerConfig,
  readBuiltInSkills,
  skillMarker,
  skillStatus,
  updateMcpJson,
} from "../src/utils/ai-setup"

const repoSkills = resolve(
  fileURLToPath(new URL("../../../skills", import.meta.url)),
)
const cliVersion: string = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf-8"),
).version

let root: string

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "iodis-cli-ai-"))
})

afterEach(() => rmSync(root, { recursive: true, force: true }))

function writeSkill(target: string, skill: BuiltInSkill, version: string) {
  for (const [path, text] of skill.files) {
    mkdirSync(join(target, path, ".."), { recursive: true })
    writeFileSync(join(target, path), text)
  }
  writeFileSync(
    join(target, SKILL_MARKER),
    JSON.stringify(skillMarker(skill, version)),
  )
}

describe("embedded skills", () => {
  test("are the skills of the repository, file by file", async () => {
    const outDir = join(root, "data", "skills")
    await embedSkills({ srcDir: repoSkills, outDir })
    const skills = readBuiltInSkills(outDir)
    expect(skills.map((s) => s.name)).toEqual([...SKILL_NAMES])
    for (const skill of skills) {
      expect(skill.files.has("SKILL.md")).toBe(true)
      for (const [path, text] of skill.files) {
        expect(text, `${skill.name}/${path}`).toBe(
          readFileSync(join(repoSkills, skill.name, path), "utf-8"),
        )
      }
    }
    expect(skills[0].files.has("references/charts.md")).toBe(true)
  })

  test("refuse a missing skill and carriage returns, and keep the old data", async () => {
    const src = join(root, "src")
    const outDir = join(root, "out")
    mkdirSync(join(src, "a"), { recursive: true })
    writeFileSync(join(src, "a", "SKILL.md"), "line\r\n")
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, "manifest.json"), "old")

    const error = await embedSkills({
      srcDir: src,
      outDir,
      names: ["a", "b"],
    }).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(EmbedSkillsError)
    expect((error as Error).message).toMatch(/b: .*SKILL\.md is missing/)
    expect((error as Error).message).toMatch(/a\/SKILL\.md: carriage return/)
    expect(readFileSync(join(outDir, "manifest.json"), "utf-8")).toBe("old")
  })
})

describe("skillStatus", () => {
  const skill: BuiltInSkill = {
    name: "s",
    files: new Map([
      ["SKILL.md", "# S\n"],
      ["references/x.md", "x\n"],
    ]),
  }

  test("new, same, update, modified", () => {
    const target = join(root, ".claude", "skills", "s")
    expect(skillStatus(target, skill, "1.0.0")).toBe("new")

    writeSkill(target, skill, "1.0.0")
    expect(skillStatus(target, skill, "1.0.0")).toBe("same")
    // another version of the CLI, files not edited: updated without --force
    expect(skillStatus(target, skill, "1.1.0")).toBe("update")
    const newer = {
      ...skill,
      files: new Map([...skill.files, ["SKILL.md", "# S2\n"]]),
    }
    expect(skillStatus(target, newer, "1.1.0")).toBe("update")

    writeFileSync(join(target, "SKILL.md"), "# edited\n")
    expect(skillStatus(target, skill, "1.0.0")).toBe("modified")
  })

  test("an extra file or no marker is a local edit", () => {
    const target = join(root, "s")
    writeSkill(target, skill, "1.0.0")
    writeFileSync(join(target, "notes.md"), "mine\n")
    expect(skillStatus(target, skill, "1.0.0")).toBe("modified")

    rmSync(join(target, "notes.md"))
    rmSync(join(target, SKILL_MARKER))
    expect(skillStatus(target, skill, "1.0.0")).toBe("modified")
  })
})

describe(".mcp.json", () => {
  test("npx at the fixed version; cmd /c on Windows", () => {
    expect(mcpServerConfig("1.2.3", "posix")).toEqual({
      command: "npx",
      args: ["-y", "@iodis-ui/react-mcp@1.2.3"],
    })
    expect(mcpServerConfig("1.2.3", "windows")).toEqual({
      command: "cmd",
      args: ["/c", "npx", "-y", "@iodis-ui/react-mcp@1.2.3"],
    })
  })

  test("adds the server and keeps the other servers", () => {
    const other = { command: "node", args: ["other.js"] }
    const { status, text } = updateMcpJson(
      JSON.stringify({ mcpServers: { other } }),
      mcpServerConfig("1.0.0", "posix"),
      false,
    )
    expect(status).toBe("new")
    expect(JSON.parse(text!).mcpServers).toEqual({
      other,
      "iodis-ui": mcpServerConfig("1.0.0", "posix"),
    })
    expect(
      updateMcpJson(undefined, mcpServerConfig("1.0.0", "posix"), false).status,
    ).toBe("new")
  })

  test("same, update to another version, and a server edited by hand", () => {
    const v1 = JSON.stringify({
      mcpServers: { "iodis-ui": mcpServerConfig("1.0.0", "posix") },
    })
    expect(updateMcpJson(v1, mcpServerConfig("1.0.0", "posix"), false)).toEqual(
      {
        status: "same",
        text: undefined,
      },
    )
    const updated = updateMcpJson(
      v1,
      mcpServerConfig("1.1.0", "windows"),
      false,
    )
    expect(updated.status).toBe("update")
    expect(JSON.parse(updated.text!).mcpServers["iodis-ui"].args).toContain(
      "@iodis-ui/react-mcp@1.1.0",
    )

    const own = JSON.stringify({
      mcpServers: { "iodis-ui": { command: "node", args: ["C:/x/stdio.js"] } },
    })
    expect(
      updateMcpJson(own, mcpServerConfig("1.1.0", "posix"), false),
    ).toEqual({
      status: "modified",
      text: undefined,
    })
    expect(
      updateMcpJson(own, mcpServerConfig("1.1.0", "posix"), true).text,
    ).toContain("@iodis-ui/react-mcp@1.1.0")
  })

  test("invalid JSON is an error, not overwritten", () => {
    expect(() =>
      updateMcpJson("{ nope", mcpServerConfig("1.0.0", "posix"), true),
    ).toThrow(McpJsonError)
  })
})

describe("iodis ai add", () => {
  async function aiAdd(...args: string[]) {
    await AiCommand.parseAsync(
      ["add", "--cwd", root, "--platform", "posix", ...args],
      {
        from: "user",
      },
    )
  }

  test("writes the skills and .mcp.json of the version of the CLI", async () => {
    writeFileSync(
      join(root, ".npmrc"),
      "@iodis-ui:registry=https://npm.pkg.github.com\n",
    )
    await aiAdd()

    for (const name of SKILL_NAMES) {
      const dir = join(root, ".claude", "skills", name)
      expect(readFileSync(join(dir, "SKILL.md"), "utf-8")).toBe(
        readFileSync(join(repoSkills, name, "SKILL.md"), "utf-8"),
      )
      expect(
        JSON.parse(readFileSync(join(dir, SKILL_MARKER), "utf-8")).version,
      ).toBe(cliVersion)
    }
    expect(JSON.parse(readFileSync(join(root, ".mcp.json"), "utf-8"))).toEqual({
      mcpServers: {
        "iodis-ui": {
          command: "npx",
          args: ["-y", `@iodis-ui/react-mcp@${cliVersion}`],
        },
      },
    })

    // Running it again changes nothing
    const before = readFileSync(join(root, ".mcp.json"), "utf-8")
    await aiAdd()
    expect(readFileSync(join(root, ".mcp.json"), "utf-8")).toBe(before)
  })

  test("--dry-run writes nothing", async () => {
    await aiAdd("--dry-run")
    expect(existsSync(join(root, ".claude"))).toBe(false)
    expect(existsSync(join(root, ".mcp.json"))).toBe(false)
  })
})
