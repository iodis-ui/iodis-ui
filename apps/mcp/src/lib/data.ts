import Fuse, { type IFuseOptions } from "fuse.js"
import { existsSync, readFileSync } from "node:fs"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { readDocsUrl } from "./config.js"
import { uniq } from "./uniq.js"

/**
 * Data layer of the MCP server.
 *
 * By default every tool reads the docs data built into the package
 * (`data/`, written by `scripts/embed-data.ts`), so the server works without
 * network access and without configuration. When `IODIS_DOCS_URL` is set, the
 * data is read from that docs site first, and the built-in data is used when
 * the site does not respond or does not have the requested item.
 */

export interface ComponentList {
  components: string[]
  charts: string[]
}

export interface SearchItem {
  label: string
  /** Path on the docs site, e.g. `/docs/components/button`. */
  slug: string
  /** Absolute URL. Only set when the address of a docs site is known. */
  url?: string
  description: string
  category: string
}

interface EmbeddedSearchItem {
  label: string
  value: string
  description: string
  category: string
}

interface EmbeddedSearch {
  fuseOptions: IFuseOptions<EmbeddedSearchItem>
  items: EmbeddedSearchItem[]
}

export interface DataManifest {
  formatVersion: number
  generatedAt: string
  components: number
  charts: number
  types: number
  examples: number
  searchItems: number
  /** Missing in data built before the snippets were embedded. */
  snippets?: number
}

/** An entry of the snippet registry (`/compositions/index.json`). */
export interface SnippetIndexEntry {
  type: string
  id: string
  /** File name, e.g. `provider.tsx`. */
  file: string
  component: string
  npmDependencies: string[]
  /** Other snippets, as `compositions/ui/<id>`. */
  fileDependencies: string[]
}

/** A snippet with its code (`/compositions/<id>.json`). */
export interface SnippetFile {
  type: string
  id: string
  file: { name: string; content: string }
  component: string
  npmDependencies: string[]
  fileDependencies: string[]
}

/** A failure with a message meant for the user of a tool. */
export class DataError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "DataError"
  }
}

/** The docs site serves `hstack` and `vstack` props from `stack`. */
const COMPONENT_REDIRECTS: Record<string, string> = {
  hstack: "stack",
  vstack: "stack",
}

const COMPONENT_NAME = /^[a-z0-9][a-z0-9-]*$/

export const NO_DATA_HELP =
  'Rebuild the server in the IodisUI repository ("pnpm mcp build", see docs/BRANDING.md) or set IODIS_DOCS_URL to a running docs site.'

export interface DataSourceOptions {
  /** Directory with the built-in data. `null`: the package has none. */
  dataDir: string | null
  /** Optional docs site, without a trailing slash. */
  docsUrl?: string
  fetch?: typeof fetch
  /** Receives one-line messages for stderr. */
  log?: (message: string) => void
  /** Timeout of one request to the docs site. */
  timeoutMs?: number
  /** After a network failure, the docs site is not asked again for this long. */
  retryAfterMs?: number
  now?: () => number
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    const cause = (error as Error & { cause?: unknown }).cause
    const code =
      cause && typeof cause === "object" && "code" in cause
        ? String((cause as { code: unknown }).code)
        : undefined
    const detail = code ?? (cause instanceof Error ? cause.message : undefined)
    if (error.name === "TimeoutError") return "no response (timeout)"
    return detail ? `${error.message} (${detail})` : error.message
  }
  return String(error)
}

/** Thrown for an HTTP error response, which is not a network failure. */
class HttpError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`)
  }
}

export class DataSource {
  readonly dataDir: string | null
  readonly docsUrl: string | undefined

  private readonly fetchImpl: typeof fetch
  private readonly log: (message: string) => void
  private readonly timeoutMs: number
  private readonly retryAfterMs: number
  private readonly now: () => number

  private remoteDown = false
  private remoteRetryAt = 0
  private readonly cache = new Map<string, Promise<unknown>>()
  private fuse: Promise<Fuse<EmbeddedSearchItem>> | undefined

  constructor(options: DataSourceOptions) {
    this.dataDir = options.dataDir
    this.docsUrl = options.docsUrl
    this.fetchImpl = options.fetch ?? fetch
    this.log = options.log ?? (() => {})
    this.timeoutMs = options.timeoutMs ?? 5000
    this.retryAfterMs = options.retryAfterMs ?? 60_000
    this.now = options.now ?? Date.now
  }

  /** The manifest of the built-in data, or `undefined` if there is none. */
  manifest(): DataManifest | undefined {
    if (!this.dataDir) return undefined
    try {
      return JSON.parse(
        readFileSync(join(this.dataDir, "manifest.json"), "utf-8"),
      )
    } catch {
      return undefined
    }
  }

  /** One line for stderr at startup: where the data comes from. */
  describe(): string {
    const manifest = this.manifest()
    const builtIn = manifest
      ? `the data built into the package (${manifest.components} components, ${manifest.charts} charts${manifest.snippets ? `, ${manifest.snippets} snippets` : ""}, generated ${manifest.generatedAt.slice(0, 10)})`
      : undefined

    if (this.docsUrl) {
      return builtIn
        ? `Reading data from the docs site at ${this.docsUrl}; ${builtIn} is used when the site does not respond.`
        : `Reading data from the docs site at ${this.docsUrl}. The package has no built-in data, so the tools fail while the site does not respond. ${NO_DATA_HELP}`
    }
    return builtIn
      ? `Using ${builtIn}. Set IODIS_DOCS_URL to read newer data from a docs site.`
      : `The package has no built-in data and IODIS_DOCS_URL is not set, so the tools return an error. ${NO_DATA_HELP}`
  }

  async componentList(): Promise<ComponentList> {
    return this.get<ComponentList>(
      "/api/types",
      "types/index.json",
      "the component list",
    )
  }

  async allComponentNames(): Promise<string[]> {
    const list = await this.componentList()
    return uniq([...list.components, ...list.charts])
  }

  async regularComponentNames(): Promise<string[]> {
    const list = await this.componentList()
    return uniq(list.components)
  }

  async componentProps(component: string): Promise<unknown> {
    const name = this.checkName(component)
    const file = COMPONENT_REDIRECTS[name] ?? name
    return this.get(
      `/api/types/${name}`,
      `types/${file}.json`,
      `props for the component "${name}"`,
    )
  }

  async componentExample(component: string): Promise<unknown> {
    const name = this.checkName(component)
    return this.get(
      `/r/examples/${name}.json`,
      `examples/${name}.json`,
      `examples for the component "${name}"`,
    )
  }

  async theme(): Promise<unknown> {
    return this.get("/api/theme", "theme/index.json", "the theme")
  }

  async tokenCategories(): Promise<string[]> {
    return this.get<string[]>(
      "/api/theme/tokens",
      "theme/tokens.json",
      "the token categories",
    )
  }

  /** The snippet registry: provider, color-mode, toaster, tooltip, ... */
  async snippetList(): Promise<SnippetIndexEntry[]> {
    return this.get<SnippetIndexEntry[]>(
      "/compositions/index.json",
      "snippets/index.json",
      "the snippet list",
    )
  }

  async snippet(id: string): Promise<SnippetFile> {
    const name = this.checkName(id, "snippet")
    return this.get<SnippetFile>(
      `/compositions/${name}.json`,
      `snippets/${name}.json`,
      `the snippet "${name}"`,
    )
  }

  async search(query: string): Promise<SearchItem[]> {
    const path = `/api/search?query=${encodeURIComponent(query)}`
    const remote = await this.remote<SearchItem[]>(path)
    if (remote.ok) return remote.value

    if (!this.dataDir) throw this.missing("the docs search index", remote)

    this.fuse ??= this.embedded<EmbeddedSearch>(
      "search.json",
      "the docs search index",
    ).then(({ fuseOptions, items }) => new Fuse(items, fuseOptions))
    const fuse = await this.fuse

    return fuse
      .search(query)
      .sort((a, b) => (a.score || 1) - (b.score || 1))
      .map(({ item }) => ({
        label: item.label,
        slug: `/${item.value}`,
        url: this.docsUrl ? `${this.docsUrl}/${item.value}` : undefined,
        description: item.description,
        category: item.category,
      }))
  }

  private checkName(name: string, what = "component"): string {
    if (!COMPONENT_NAME.test(name)) {
      throw new DataError(`"${name}" is not a valid ${what} name.`)
    }
    return name
  }

  private async get<T>(
    remotePath: string,
    file: string,
    what: string,
  ): Promise<T> {
    const remote = await this.remote<T>(remotePath)
    if (remote.ok) return remote.value
    if (!this.dataDir) throw this.missing(what, remote)
    return this.embedded<T>(file, what)
  }

  private missing(
    what: string,
    remote: { ok: false; reason?: string },
  ): DataError {
    const site = remote.reason
      ? ` The docs site at ${this.docsUrl} could not provide it: ${remote.reason}.`
      : ""
    return new DataError(
      `No data for ${what}: the server has no built-in data.${site} ${NO_DATA_HELP}`,
    )
  }

  private embedded<T>(file: string, what: string): Promise<T> {
    const dataDir = this.dataDir as string
    let pending = this.cache.get(file) as Promise<T> | undefined
    if (!pending) {
      pending = readFile(join(dataDir, file), "utf-8").then(
        (text) => JSON.parse(text) as T,
        (error: NodeJS.ErrnoException) => {
          throw new DataError(
            error.code === "ENOENT"
              ? `IodisUI has no ${what}.`
              : `Could not read ${what} from the data built into the package: ${error.message}`,
          )
        },
      )
      // Failed reads are not cached, so a rebuilt package is picked up
      pending.catch(() => this.cache.delete(file))
      this.cache.set(file, pending)
    }
    return pending
  }

  /**
   * Asks the docs site. Never throws: on failure it returns `ok: false`, and
   * a network failure is reported once (until the site responds again).
   */
  private async remote<T>(
    path: string,
  ): Promise<{ ok: true; value: T } | { ok: false; reason?: string }> {
    if (!this.docsUrl) return { ok: false }
    if (this.remoteDown && this.now() < this.remoteRetryAt) {
      return { ok: false, reason: "it did not respond" }
    }

    const url = `${this.docsUrl}${path}`
    try {
      const response = await this.fetchImpl(url, {
        signal: AbortSignal.timeout(this.timeoutMs),
      })
      if (this.remoteDown) {
        this.remoteDown = false
        this.log(`The docs site at ${this.docsUrl} responds again.`)
      }
      if (!response.ok) throw new HttpError(response.status)
      return { ok: true, value: (await response.json()) as T }
    } catch (error) {
      const fallback = this.dataDir ? " Using the built-in data." : ""
      if (error instanceof HttpError || error instanceof SyntaxError) {
        // The site responds, it just has no usable answer for this path
        const reason =
          error instanceof HttpError
            ? `${error.message} for ${path}`
            : `invalid JSON for ${path}`
        this.log(
          `The docs site at ${this.docsUrl} returned ${reason}.${fallback}`,
        )
        return { ok: false, reason }
      }

      const reason = errorMessage(error)
      this.remoteRetryAt = this.now() + this.retryAfterMs
      if (!this.remoteDown) {
        this.remoteDown = true
        this.log(
          `The docs site at ${this.docsUrl} (IODIS_DOCS_URL) does not respond: ${reason}.${fallback}`,
        )
      }
      return { ok: false, reason }
    }
  }
}

/**
 * Finds the built-in data next to the running module: `dist/../data` for the
 * built server, `src/lib/../../data` when running the sources.
 */
export function findDataDir(
  moduleUrl: string = import.meta.url,
): string | null {
  for (const candidate of ["../data/", "../../data/"]) {
    const dir = fileURLToPath(new URL(candidate, moduleUrl))
    if (existsSync(join(dir, "manifest.json"))) return dir
  }
  return null
}

export function log(message: string): void {
  console.error(`[iodis-ui-mcp] ${message}`)
}

/** The data source for the running server, configured from the environment. */
export function createDataSource(
  env: Record<string, string | undefined> = process.env,
): DataSource {
  const { docsUrl, warning } = readDocsUrl(env)
  if (warning) log(warning)
  const data = new DataSource({ dataDir: findDataDir(), docsUrl, log })
  log(data.describe())
  return data
}
