/**
 * Embeds the IodisUI skills into the CLI package (`data/skills`), so that
 * `iodis ai add` writes the skills of the same version as the packages,
 * offline and without access to the repository.
 *
 * Source: `skills/<name>` of this repository (only the skills, not the
 * scripts and tests next to them).
 *
 * Run by `pnpm build` and `pnpm build:fast` of the CLI, or on its own with
 * `pnpm --filter @iodis-ui/cli embed-skills`.
 */
import { existsSync } from "node:fs"
import {
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  writeFile,
} from "node:fs/promises"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

export const SKILL_NAMES = ["iodis-ui-builder", "iodis-ui-refactor"] as const

export class EmbedSkillsError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "EmbedSkillsError"
  }
}

export interface EmbeddedSkillsManifest {
  generatedAt: string
  skills: { name: string; files: string[] }[]
}

export interface EmbedSkillsOptions {
  /** `skills` of the repository */
  srcDir: string
  /** `packages/cli/data/skills`. It is replaced as a whole. */
  outDir: string
  names?: readonly string[]
  log?: (message: string) => void
}

const OLD_NAME = new RegExp(["cha", "kra"].join(""), "i")

async function listFiles(dir: string): Promise<string[]> {
  const out: string[] = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await listFiles(path)))
    else if (entry.isFile()) out.push(path)
  }
  return out
}

export async function embedSkills(
  options: EmbedSkillsOptions,
): Promise<{ skills: number; files: number }> {
  const { srcDir, outDir, names = SKILL_NAMES, log = () => {} } = options

  // Everything is read and checked before anything is written
  const output = new Map<string, string>()
  const manifest: EmbeddedSkillsManifest = {
    generatedAt: new Date().toISOString(),
    skills: [],
  }
  const problems: string[] = []

  for (const name of names) {
    const dir = join(srcDir, name)
    if (!existsSync(join(dir, "SKILL.md"))) {
      problems.push(`${name}: ${join(dir, "SKILL.md")} is missing`)
      continue
    }
    const files: string[] = []
    for (const file of (await listFiles(dir)).sort()) {
      const path = relative(dir, file).split("\\").join("/")
      const text = await readFile(file, "utf-8")
      if (text.includes("\r")) {
        problems.push(
          `${name}/${path}: carriage return (CR); check it out with LF`,
        )
      }
      if (OLD_NAME.test(text)) problems.push(`${name}/${path}: the old name`)
      files.push(path)
      output.set(`${name}/${path}`, text)
    }
    manifest.skills.push({ name, files })
  }

  if (problems.length > 0) {
    throw new EmbedSkillsError(
      `The skills cannot be embedded:\n- ${problems.join("\n- ")}`,
    )
  }

  // Write to a temporary directory, then swap it in
  const tmpDir = `${outDir}.tmp`
  await rm(tmpDir, { recursive: true, force: true })
  for (const [path, text] of output) {
    await mkdir(dirname(join(tmpDir, path)), { recursive: true })
    await writeFile(join(tmpDir, path), text)
  }
  await writeFile(
    join(tmpDir, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  )
  await mkdir(dirname(outDir), { recursive: true })
  await rm(outDir, { recursive: true, force: true })
  await rename(tmpDir, outDir)

  log(
    `Embedded ${manifest.skills.length} skills (${output.size} files) in ${outDir}`,
  )
  return { skills: manifest.skills.length, files: output.size }
}

const isMain =
  !!process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href

if (isMain) {
  const cliDir = resolve(dirname(fileURLToPath(import.meta.url)), "..")
  embedSkills({
    srcDir: resolve(cliDir, "..", "..", "skills"),
    outDir: join(cliDir, "data", "skills"),
    log: (message) => console.info(`[embed-skills] ${message}`),
  }).catch((error: unknown) => {
    console.error(
      `[embed-skills] ${error instanceof Error ? error.message : String(error)}`,
    )
    process.exit(1)
  })
}
