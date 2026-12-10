import { httpUrlSchema } from "./schema"

/**
 * Thrown when a command needs a remote address that is not configured.
 * The CLI prints the message on its own, without a stack trace.
 */
export class ConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ConfigError"
  }
}

const URL_VARS = {
  IODIS_DOCS_URL:
    "the IodisUI docs site (component list, props, examples, theme and search)",
  REGISTRY_URL:
    "the snippet registry (/compositions/*.json, served by the IodisUI docs site)",
} as const

export type UrlVar = keyof typeof URL_VARS

function howToFix(name: UrlVar) {
  return [
    `Set ${name} in your shell or in a .env file in the project root, for example:`,
    `  ${name}=http://localhost:3000`,
    `To serve the docs site locally, run "pnpm www build" and "pnpm www start" in the IodisUI repository.`,
  ]
}

/**
 * Reads a required base URL from the environment. There is no default: the
 * CLI only talks to a docs site you point it at. Offline commands (`typegen`,
 * `eject`) never call this.
 */
export function requireUrl(name: UrlVar): string {
  const raw = process.env[name]?.trim()

  if (!raw) {
    throw new ConfigError(
      [
        `${name} is not set. This command reads from ${URL_VARS[name]}.`,
        ...howToFix(name),
      ].join("\n"),
    )
  }

  if (!httpUrlSchema.safeParse(raw).success) {
    throw new ConfigError(
      [`${name} is not a valid http(s) URL: "${raw}".`, ...howToFix(name)].join(
        "\n",
      ),
    )
  }

  return raw.replace(/\/+$/, "")
}
