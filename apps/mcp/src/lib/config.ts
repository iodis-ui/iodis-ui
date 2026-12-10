/**
 * Server configuration. The MCP server ships with the docs data built into the
 * package (`data/`) and needs no configuration. `IODIS_DOCS_URL` is optional:
 * when it is set, the server reads newer data from that IodisUI docs site and
 * falls back to the built-in data when the site does not respond.
 */

export const DOCS_URL_ENV = "IODIS_DOCS_URL"

export interface DocsUrlConfig {
  /** Base URL of the docs site, without a trailing slash. */
  docsUrl?: string
  /** Set when the variable has a value that cannot be used. */
  warning?: string
}

/**
 * Reads `IODIS_DOCS_URL`. Never throws: a missing value means "built-in data
 * only", an invalid one is ignored with a warning.
 */
export function readDocsUrl(
  env: Record<string, string | undefined> = process.env,
): DocsUrlConfig {
  const raw = env[DOCS_URL_ENV]?.trim()
  if (!raw) return {}

  let url: URL | undefined
  try {
    url = new URL(raw)
  } catch {
    url = undefined
  }

  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) {
    return {
      warning: `${DOCS_URL_ENV} is not a valid http(s) URL ("${raw}"). Ignoring it and using the data built into the package.`,
    }
  }

  return { docsUrl: raw.replace(/\/+$/, "") }
}
