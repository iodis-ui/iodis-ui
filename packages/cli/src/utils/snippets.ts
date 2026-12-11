import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import type { z } from "zod"
import { ConfigError } from "./config"
import {
  type CompositionFile,
  type Compositions,
  compositionFileSchema,
  compositionIndexSchema,
  httpUrlSchema,
} from "./schema"

/**
 * Where `snippet add` and `snippet list` read the snippets from.
 *
 * By default: the snippets built into the CLI (`data/snippets`, written by
 * `scripts/embed-snippets.ts` from the registry of the docs site), so the
 * commands work offline and without configuration. When `REGISTRY_URL` is
 * set, the registry at that address is read first, and the built-in
 * snippets are used when it does not respond or does not have the snippet.
 */

/** The part of `fetch` the source needs. */
export type FetchUrl = (url: string, init?: RequestInit) => Promise<Response>

export interface SnippetManifest {
  generatedAt: string
  snippets: number
}

export interface SnippetSourceOptions {
  /** Directory with the built-in snippets. `null`: the CLI has none. */
  dataDir: string | null
  /** Optional registry, without a trailing slash. */
  registryUrl?: string
  fetch?: FetchUrl
  /** Receives one-line messages for the user. */
  log?: (message: string) => void
  /** Receives one-line warnings (the registry does not respond). */
  warn?: (message: string) => void
  /** Timeout of one request to the registry. */
  timeoutMs?: number
}

const SNIPPET_NAME = /^[a-z0-9][a-z0-9-]*$/

const HOW_TO_BUILD =
  'Rebuild the CLI in the IodisUI repository ("pnpm build"), or set REGISTRY_URL to a running docs site (for example http://localhost:3000).'

function errorMessage(error: unknown): string {
  if (!(error instanceof Error)) return String(error)
  if (error.name === "TimeoutError") return "no response (timeout)"
  const cause = (error as Error & { cause?: { code?: unknown } }).cause
  return cause?.code
    ? `${error.message} (${String(cause.code)})`
    : error.message
}

export class SnippetSource {
  readonly dataDir: string | null
  readonly registryUrl: string | undefined

  private readonly fetchImpl: FetchUrl
  private readonly log: (message: string) => void
  private readonly warn: (message: string) => void
  private readonly timeoutMs: number
  private registryDown = false
  private describedBuiltIn = false

  constructor(options: SnippetSourceOptions) {
    this.dataDir = options.dataDir
    this.registryUrl = options.registryUrl
    this.fetchImpl = options.fetch ?? fetch
    this.log = options.log ?? (() => {})
    this.warn = options.warn ?? this.log
    this.timeoutMs = options.timeoutMs ?? 10_000
  }

  manifest(): SnippetManifest | undefined {
    if (!this.dataDir) return undefined
    try {
      return JSON.parse(
        readFileSync(join(this.dataDir, "manifest.json"), "utf-8"),
      )
    } catch {
      return undefined
    }
  }

  async list(): Promise<Compositions> {
    return this.read("index.json", compositionIndexSchema, "snippet list")
  }

  async get(id: string): Promise<CompositionFile> {
    const name = id.replace(/^\.\//, "")
    if (!SNIPPET_NAME.test(name)) {
      throw new Error(`"${id}" is not a valid snippet name.`)
    }
    return this.read(`${name}.json`, compositionFileSchema, `snippet "${name}"`)
  }

  private async read<T>(
    file: string,
    schema: z.ZodType<T>,
    what: string,
  ): Promise<T> {
    const remote = await this.remote(file, schema)
    if (remote.ok) return remote.value

    if (!this.dataDir) {
      const site = remote.reason
        ? ` The registry at ${this.registryUrl} could not provide it: ${remote.reason}.`
        : " REGISTRY_URL is not set."
      throw new ConfigError(
        `No data for the ${what}: the CLI has no built-in snippets.${site}\n${HOW_TO_BUILD}`,
      )
    }

    this.describeBuiltIn()
    let text: string
    try {
      text = readFileSync(join(this.dataDir, file), "utf-8")
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        throw new Error(
          `IodisUI has no ${what}. Run "npx @iodis-ui/cli snippet list" to see the snippets.`,
        )
      }
      throw error
    }
    return schema.parse(JSON.parse(text))
  }

  private describeBuiltIn() {
    if (this.describedBuiltIn || this.registryUrl) return
    this.describedBuiltIn = true
    const manifest = this.manifest()
    if (manifest) {
      this.log(
        `Using the snippets built into the CLI (${manifest.snippets} snippets, generated ${manifest.generatedAt.slice(0, 10)}). Set REGISTRY_URL to read newer ones from a docs site.`,
      )
    }
  }

  /** Asks the registry. Never throws: on failure it returns `ok: false`. */
  private async remote<T>(
    file: string,
    schema: z.ZodType<T>,
  ): Promise<{ ok: true; value: T } | { ok: false; reason?: string }> {
    if (!this.registryUrl) return { ok: false }
    if (this.registryDown) return { ok: false, reason: "it did not respond" }

    const fallback = this.dataDir ? " Using the built-in snippets." : ""
    const path = `/compositions/${file}`
    try {
      const response = await this.fetchImpl(`${this.registryUrl}${path}`, {
        signal: AbortSignal.timeout(this.timeoutMs),
      })
      if (!response.ok) {
        const reason = `HTTP ${response.status} for ${path}`
        this.warn(
          `The registry at ${this.registryUrl} returned ${reason}.${fallback}`,
        )
        return { ok: false, reason }
      }
      const parsed = schema.safeParse(await response.json())
      if (!parsed.success) {
        const reason = `an invalid response for ${path}`
        this.warn(
          `The registry at ${this.registryUrl} returned ${reason}.${fallback}`,
        )
        return { ok: false, reason }
      }
      return { ok: true, value: parsed.data }
    } catch (error) {
      const reason = errorMessage(error)
      if (!this.registryDown) {
        this.registryDown = true
        this.warn(
          `The registry at ${this.registryUrl} (REGISTRY_URL) does not respond: ${reason}.${fallback}`,
        )
      }
      return { ok: false, reason }
    }
  }
}

/**
 * Finds the built-in snippets next to the running module: `data/snippets`
 * of the package, from `src/utils` (sources) or `dist/esm/utils` (build).
 */
export function findSnippetDir(
  moduleUrl: string = import.meta.url,
): string | null {
  for (const candidate of ["../../data/snippets/", "../../../data/snippets/"]) {
    const dir = fileURLToPath(new URL(candidate, moduleUrl))
    if (existsSync(join(dir, "index.json"))) return dir
  }
  return null
}

/** `REGISTRY_URL` from the environment: optional, an invalid value is ignored. */
export function readRegistryUrl(env: Record<string, string | undefined>): {
  registryUrl?: string
  warning?: string
} {
  const raw = env.REGISTRY_URL?.trim()
  if (!raw) return {}
  if (!httpUrlSchema.safeParse(raw).success) {
    return {
      warning: `REGISTRY_URL is not a valid http(s) URL ("${raw}"); using the built-in snippets.`,
    }
  }
  return { registryUrl: raw.replace(/\/+$/, "") }
}

let defaultSource: SnippetSource | undefined

/** The snippet source of the running CLI, configured from the environment. */
export function getSnippetSource(options: {
  log: (message: string) => void
  warn: (message: string) => void
  fetch?: FetchUrl
}): SnippetSource {
  if (!defaultSource) {
    const { registryUrl, warning } = readRegistryUrl(process.env)
    if (warning) options.warn(warning)
    defaultSource = new SnippetSource({
      dataDir: findSnippetDir(),
      registryUrl,
      ...options,
    })
  }
  return defaultSource
}
