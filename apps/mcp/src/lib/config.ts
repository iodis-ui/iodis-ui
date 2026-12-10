/**
 * Server configuration. The MCP server has no built-in data: everything comes
 * from the HTTP API of an IodisUI docs site, whose address is required and has
 * no default.
 */

export const DOCS_URL_ENV = "IODIS_DOCS_URL"

/** Thrown at startup when the configuration is missing or invalid. */
export class ConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ConfigError"
  }
}

const HOW_TO_FIX = [
  "The IodisUI MCP server reads components, examples, theme and search results",
  "from an IodisUI docs site. Start one and point the server at it:",
  "",
  "  1. In the IodisUI repository: pnpm www build && pnpm www start   (serves http://localhost:3000)",
  "  2. Register the server with the address, e.g. in Claude Code:",
  `     claude mcp add iodis-ui --env ${DOCS_URL_ENV}=http://localhost:3000 -- node <path>/apps/mcp/dist/stdio.js`,
].join("\n")

function readDocsUrl(): string {
  const raw = process.env[DOCS_URL_ENV]?.trim()

  if (!raw) {
    throw new ConfigError(`${DOCS_URL_ENV} is not set.\n\n${HOW_TO_FIX}`)
  }

  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new ConfigError(
      `${DOCS_URL_ENV} is not a valid URL: "${raw}".\n\n${HOW_TO_FIX}`,
    )
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ConfigError(
      `${DOCS_URL_ENV} must be an http(s) URL, got "${raw}".\n\n${HOW_TO_FIX}`,
    )
  }

  return raw.replace(/\/+$/, "")
}

let docsUrl: string | undefined

/**
 * Base URL of the docs site, without a trailing slash. Throws a
 * `ConfigError` when `IODIS_DOCS_URL` is missing or invalid.
 */
export function getDocsUrl(): string {
  docsUrl ??= readDocsUrl()
  return docsUrl
}

/**
 * If `error` is a `ConfigError`, prints it without a stack trace and exits.
 * Any other error is left to the caller.
 */
export function exitOnConfigError(error: unknown): void {
  if (error instanceof ConfigError) {
    console.error(`[iodis-ui-mcp] ${error.message}`)
    process.exit(1)
  }
}
