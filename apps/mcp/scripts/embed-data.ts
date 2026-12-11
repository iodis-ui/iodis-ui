/**
 * Embeds the docs data into the MCP package (`apps/mcp/data`), so that the
 * server works without network access and without a running docs site.
 *
 * Sources, all generated in this repository by the docs site (`apps/www`):
 *
 * | data/                | from apps/www/                                   |
 * | -------------------- | ------------------------------------------------ |
 * | types/*.json         | public/r/types (`pnpm www generate:types`)       |
 * | examples/*.json      | public/r/examples (`pnpm www generate:examples`) |
 * | theme/index.json     | public/r/theme (`pnpm www generate:theme`)       |
 * | theme/tokens.json    | public/r/theme (`pnpm www generate:theme`)       |
 * | search.json          | .velite/docs.json (velite, run by `www build`)   |
 * | snippets/*.json      | public/compositions (`pnpm www generate:composition`, run by `www build`) |
 *
 * Run by `pnpm mcp build` (prebuild) or on its own with `pnpm mcp embed-data`.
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
import { dirname, join, relative, resolve, sep } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import {
  type DocPage,
  searchFuseOptions,
  toSearchData,
} from "../../www/lib/search-data.ts"

export const DATA_FORMAT_VERSION = 1

/**
 * The name of the project IodisUI started from. It must not reach the
 * embedded data. Split so that a text search of the repository for the name
 * does not find this file.
 */
export const OLD_BRAND = ["cha", "kra"].join("")
const OLD_BRAND_PATTERN = new RegExp(OLD_BRAND, "i")

export class EmbedDataError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "EmbedDataError"
  }
}

export interface EmbedDataOptions {
  /** The docs site app, `apps/www`. */
  wwwDir: string
  /** Output directory, `apps/mcp/data`. It is replaced as a whole. */
  outDir: string
  log?: (message: string) => void
}

export interface EmbedDataResult {
  components: number
  charts: number
  types: number
  examples: number
  searchItems: number
  snippets: number
  bytes: number
}

const HOW_TO_GENERATE = [
  "Generate the docs data first, in the root of the IodisUI repository:",
  "",
  "  pnpm www generate:types   # public/r/types",
  "  pnpm www build            # public/r/examples, public/r/theme, public/compositions and .velite",
  "",
  "then run `pnpm mcp build` again.",
].join("\n")

/** A path relative to the repository root, with forward slashes. */
function rel(root: string, path: string): string {
  return relative(root, path).split(sep).join("/")
}

async function readJson(file: string, root: string): Promise<unknown> {
  const text = await readFile(file, "utf-8")
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new EmbedDataError(
      `${rel(root, file)} is not valid JSON: ${(error as Error).message}`,
    )
  }
}

async function jsonFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name)
    .sort()
}

function isComponentList(
  value: unknown,
): value is { components: string[]; charts: string[] } {
  const v = value as Record<string, unknown> | null
  return (
    !!v &&
    Array.isArray(v.components) &&
    Array.isArray(v.charts) &&
    [...v.components, ...v.charts].every((name) => typeof name === "string")
  )
}

/** Snippets import each other from here in the repository. */
const SNIPPET_SOURCE_DIR = "compositions/ui"

interface SnippetIndexEntry {
  id: string
  file: string
  fileDependencies: string[]
  npmDependencies: string[]
}

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string")

function isSnippetIndex(value: unknown): value is SnippetIndexEntry[] {
  return (
    Array.isArray(value) &&
    value.every((entry: Record<string, unknown> | null) => {
      return (
        !!entry &&
        typeof entry.id === "string" &&
        typeof entry.file === "string" &&
        isStringList(entry.fileDependencies) &&
        isStringList(entry.npmDependencies)
      )
    })
  )
}

function isSnippetFile(
  value: unknown,
): value is { id: string; file: { name: string; content: string } } {
  const v = value as Record<string, unknown> | null
  const file = v?.file as Record<string, unknown> | undefined
  return (
    !!v &&
    typeof v.id === "string" &&
    typeof file?.name === "string" &&
    typeof file?.content === "string"
  )
}

function isDocPage(value: unknown): value is DocPage {
  const v = value as Record<string, unknown> | null
  return (
    !!v &&
    typeof v.title === "string" &&
    typeof v.slug === "string" &&
    typeof v.description === "string" &&
    typeof v.category === "string"
  )
}

export async function embedData(
  options: EmbedDataOptions,
): Promise<EmbedDataResult> {
  const { wwwDir, outDir, log = () => {} } = options
  const root = resolve(wwwDir, "..", "..")

  const src = {
    types: join(wwwDir, "public", "r", "types"),
    examples: join(wwwDir, "public", "r", "examples"),
    theme: join(wwwDir, "public", "r", "theme"),
    docs: join(wwwDir, ".velite", "docs.json"),
    snippets: join(wwwDir, "public", "compositions"),
  }

  const required = [
    join(src.types, "index.json"),
    src.examples,
    join(src.theme, "index.json"),
    join(src.theme, "tokens.json"),
    src.docs,
    join(src.snippets, "index.json"),
  ]
  const missing = required.filter((path) => !existsSync(path))
  if (missing.length > 0) {
    throw new EmbedDataError(
      [
        "The generated docs data is missing:",
        ...missing.map((path) => `  - ${rel(root, path)}`),
        "",
        HOW_TO_GENERATE,
      ].join("\n"),
    )
  }

  // Everything is read and checked before anything is written
  const files = new Map<string, unknown>()

  const index = await readJson(join(src.types, "index.json"), root)
  if (!isComponentList(index)) {
    throw new EmbedDataError(
      'apps/www/public/r/types/index.json has no "components" and "charts" lists.',
    )
  }

  const typeFiles = await jsonFiles(src.types)
  for (const name of typeFiles) {
    files.set(`types/${name}`, await readJson(join(src.types, name), root))
  }

  const exampleFiles = await jsonFiles(src.examples)
  if (exampleFiles.length === 0) {
    throw new EmbedDataError(
      `apps/www/public/r/examples has no JSON files.\n\n${HOW_TO_GENERATE}`,
    )
  }
  for (const name of exampleFiles) {
    files.set(
      `examples/${name}`,
      await readJson(join(src.examples, name), root),
    )
  }

  for (const name of ["index.json", "tokens.json"]) {
    files.set(`theme/${name}`, await readJson(join(src.theme, name), root))
  }

  const docs = await readJson(src.docs, root)
  if (!Array.isArray(docs) || !docs.every(isDocPage)) {
    throw new EmbedDataError(
      "apps/www/.velite/docs.json is not a list of docs pages with title, slug, description and category.",
    )
  }
  const searchItems = Object.values(toSearchData(docs)).flat()
  if (searchItems.length === 0) {
    throw new EmbedDataError(
      "apps/www/.velite/docs.json has no pages for the search index.",
    )
  }
  files.set("search.json", {
    fuseOptions: searchFuseOptions,
    items: searchItems,
  })

  const snippetIndex = await readJson(join(src.snippets, "index.json"), root)
  if (!isSnippetIndex(snippetIndex) || snippetIndex.length === 0) {
    throw new EmbedDataError(
      "apps/www/public/compositions/index.json is not a list of snippets with id, file, fileDependencies and npmDependencies.",
    )
  }
  files.set("snippets/index.json", snippetIndex)
  const brokenSnippets: string[] = []
  for (const entry of snippetIndex) {
    const path = join(src.snippets, `${entry.id}.json`)
    if (!existsSync(path)) {
      brokenSnippets.push(`${entry.id}: no ${rel(root, path)}`)
      continue
    }
    const snippet = await readJson(path, root)
    if (!isSnippetFile(snippet) || snippet.id !== entry.id) {
      brokenSnippets.push(`${entry.id}: no id and file content`)
      continue
    }
    // Imports between snippets must be relative (./tooltip): the
    // repository path does not exist in a project
    if (snippet.file.content.includes(SNIPPET_SOURCE_DIR)) {
      brokenSnippets.push(
        `${entry.id}: the code imports from "${SNIPPET_SOURCE_DIR}"`,
      )
    }
    for (const dep of entry.fileDependencies) {
      // `compositions/ui/close-button` or a relative `./link-button`
      const depId = dep
        .replace(`${SNIPPET_SOURCE_DIR}/`, "")
        .replace(/^\.\//, "")
      if (!snippetIndex.some((other) => other.id === depId)) {
        brokenSnippets.push(`${entry.id}: unknown file dependency "${dep}"`)
      }
    }
    files.set(`snippets/${entry.id}.json`, snippet)
  }
  if (brokenSnippets.length > 0) {
    throw new EmbedDataError(
      [
        "The generated snippets in apps/www/public/compositions are not usable:",
        ...brokenSnippets.map((line) => `  - ${line}`),
        "",
        "Regenerate them with `pnpm www generate:composition`.",
      ].join("\n"),
    )
  }

  const counts = {
    components: index.components.length,
    charts: index.charts.length,
    types: typeFiles.filter((name) => name !== "index.json").length,
    examples: exampleFiles.length,
    searchItems: searchItems.length,
    snippets: snippetIndex.length,
  }
  files.set("manifest.json", {
    formatVersion: DATA_FORMAT_VERSION,
    generatedAt: new Date().toISOString(),
    ...counts,
  })

  // Serialize and check the brand and the line endings before writing
  // anything
  const output = new Map<string, string>()
  const leaked: string[] = []
  const withCarriageReturn: string[] = []
  for (const [path, value] of files) {
    let carriageReturn = false
    const text = JSON.stringify(value, (_key, item: unknown) => {
      if (typeof item === "string" && item.includes("\r")) {
        carriageReturn = true
      }
      return item
    })
    if (OLD_BRAND_PATTERN.test(text)) leaked.push(path)
    if (carriageReturn) withCarriageReturn.push(path)
    output.set(path, text)
  }
  if (leaked.length > 0) {
    throw new EmbedDataError(
      [
        `The generated docs data still mentions "${OLD_BRAND}":`,
        ...leaked.map((path) => `  - ${path}`),
        "",
        "Fix the source in apps/www and regenerate the data.",
      ].join("\n"),
    )
  }
  if (withCarriageReturn.length > 0) {
    throw new EmbedDataError(
      [
        "The generated docs data contains carriage returns (\\r, CRLF line endings):",
        ...withCarriageReturn.map((path) => `  - ${path}`),
        "",
        "The sources in the working tree have CRLF line endings. Check them out",
        "again with LF (.gitattributes: eol=lf, core.autocrlf=false) and",
        "regenerate the data in apps/www.",
      ].join("\n"),
    )
  }

  // Write to a temporary directory, then swap it in
  const tmpDir = `${outDir}.tmp`
  await rm(tmpDir, { recursive: true, force: true })
  let bytes = 0
  for (const [path, text] of output) {
    const file = join(tmpDir, path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, text)
    bytes += Buffer.byteLength(text)
  }
  await rm(outDir, { recursive: true, force: true })
  await rename(tmpDir, outDir)

  log(
    `Embedded docs data in ${rel(root, outDir)}: ` +
      `${counts.components} components, ${counts.charts} charts, ` +
      `${counts.types} props files, ${counts.examples} example files, ` +
      `${counts.searchItems} search entries, ${counts.snippets} snippets, ${(bytes / 1024 / 1024).toFixed(1)} MB`,
  )

  return { ...counts, bytes }
}

const isMain =
  !!process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href

if (isMain) {
  const mcpDir = resolve(dirname(fileURLToPath(import.meta.url)), "..")
  embedData({
    wwwDir: resolve(mcpDir, "..", "www"),
    outDir: join(mcpDir, "data"),
    log: (message) => console.info(message),
  }).catch((error: unknown) => {
    // Expected failures are EmbedDataError; either way, no stack trace
    console.error(
      `[embed-data] ${error instanceof Error ? error.message : String(error)}`,
    )
    process.exit(1)
  })
}
