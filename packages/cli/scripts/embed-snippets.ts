/**
 * Embeds the snippet registry into the CLI package (`data/snippets`), so that
 * `snippet add` and `snippet list` work offline and without REGISTRY_URL.
 *
 * Source: `apps/www/public/compositions`, generated in this repository by
 * `pnpm www generate:composition` (also run by `pnpm www build`). It is the
 * same data the docs site serves as the registry and the MCP server embeds
 * for `get_snippet`.
 *
 * Run by `pnpm build` and `pnpm build:fast` of the CLI, or on its own with
 * `pnpm --filter @iodis-ui/cli embed-snippets`.
 */
import { existsSync } from "node:fs"
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import {
  compositionFileSchema,
  compositionIndexSchema,
} from "../src/utils/schema.ts"

export class EmbedSnippetsError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "EmbedSnippetsError"
  }
}

/** Snippets import each other from here in the repository. */
const SOURCE_DIR = "compositions/ui"

const HOW_TO_GENERATE =
  "Generate the snippets first, in the root of the IodisUI repository: `pnpm www generate:composition`."

export interface EmbedSnippetsOptions {
  /** `apps/www/public/compositions` */
  srcDir: string
  /** `packages/cli/data/snippets`. It is replaced as a whole. */
  outDir: string
  log?: (message: string) => void
}

async function readJson(file: string): Promise<unknown> {
  const text = await readFile(file, "utf-8")
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new EmbedSnippetsError(
      `${file} is not valid JSON: ${(error as Error).message}`,
    )
  }
}

export async function embedSnippets(
  options: EmbedSnippetsOptions,
): Promise<{ snippets: number }> {
  const { srcDir, outDir, log = () => {} } = options

  const indexFile = join(srcDir, "index.json")
  if (!existsSync(indexFile)) {
    throw new EmbedSnippetsError(
      `The snippet registry is missing: ${indexFile}\n${HOW_TO_GENERATE}`,
    )
  }

  const index = compositionIndexSchema.safeParse(await readJson(indexFile))
  if (!index.success || index.data.length === 0) {
    throw new EmbedSnippetsError(
      `${indexFile} is not a list of snippets.\n${HOW_TO_GENERATE}`,
    )
  }

  // Everything is read and checked before anything is written
  const output = new Map<string, string>()
  output.set("index.json", JSON.stringify(index.data))
  const problems: string[] = []
  const ids = new Set(index.data.map((entry) => entry.id))

  for (const entry of index.data) {
    const file = join(srcDir, `${entry.id}.json`)
    if (!existsSync(file)) {
      problems.push(`${entry.id}: no ${entry.id}.json`)
      continue
    }
    const snippet = compositionFileSchema.safeParse(await readJson(file))
    if (!snippet.success || snippet.data.id !== entry.id) {
      problems.push(`${entry.id}: not a snippet file with id and content`)
      continue
    }
    const { content } = snippet.data.file
    if (content.includes(SOURCE_DIR)) {
      problems.push(`${entry.id}: the code imports from "${SOURCE_DIR}"`)
    }
    if (content.includes("\r")) {
      problems.push(`${entry.id}: carriage returns (CRLF) in the code`)
    }
    for (const dep of entry.fileDependencies) {
      const id = dep.replace(`${SOURCE_DIR}/`, "").replace(/^\.\//, "")
      if (!ids.has(id)) {
        problems.push(`${entry.id}: unknown file dependency "${dep}"`)
      }
    }
    output.set(`${entry.id}.json`, JSON.stringify(snippet.data))
  }

  if (problems.length > 0) {
    throw new EmbedSnippetsError(
      [
        `The snippets in ${srcDir} are not usable:`,
        ...problems.map((line) => `  - ${line}`),
        "",
        HOW_TO_GENERATE,
      ].join("\n"),
    )
  }

  output.set(
    "manifest.json",
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      snippets: index.data.length,
    }),
  )

  // Write to a temporary directory, then swap it in
  const tmpDir = `${outDir}.tmp`
  await rm(tmpDir, { recursive: true, force: true })
  await mkdir(tmpDir, { recursive: true })
  for (const [name, text] of output) {
    await writeFile(join(tmpDir, name), text)
  }
  await mkdir(dirname(outDir), { recursive: true })
  await rm(outDir, { recursive: true, force: true })
  await rename(tmpDir, outDir)

  log(`Embedded ${index.data.length} snippets in ${outDir}`)
  return { snippets: index.data.length }
}

const isMain =
  !!process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href

if (isMain) {
  const cliDir = resolve(dirname(fileURLToPath(import.meta.url)), "..")
  embedSnippets({
    srcDir: resolve(
      cliDir,
      "..",
      "..",
      "apps",
      "www",
      "public",
      "compositions",
    ),
    outDir: join(cliDir, "data", "snippets"),
    log: (message) => console.info(`[embed-snippets] ${message}`),
  }).catch((error: unknown) => {
    console.error(
      `[embed-snippets] ${error instanceof Error ? error.message : String(error)}`,
    )
    process.exit(1)
  })
}
