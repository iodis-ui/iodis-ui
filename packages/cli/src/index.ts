import * as p from "@clack/prompts"
import { Command } from "commander"
import { config } from "dotenv"
import { createRequire } from "node:module"
import { AiCommand } from "./commands/ai.js"
import { ComponentCommand } from "./commands/component.js"
import { DocsCommand } from "./commands/docs.js"
import { EjectCommand } from "./commands/eject.js"
import { SnippetCommand } from "./commands/snippet.js"
import { ThemeCommand } from "./commands/theme.js"
import { TypegenCommand } from "./commands/typegen.js"
import { ConfigError } from "./utils/config.js"

config()

process.setMaxListeners(Infinity)

const req = createRequire(import.meta.url)
const packageJson = req("@iodis-ui/cli/package.json")

export async function run() {
  p.intro("Iodis CLI ⚡️")
  const program = new Command()
    .name("iodis-ui")
    .description("The official CLI for IodisUI projects")
    .version(packageJson.version)

  program
    .addCommand(TypegenCommand)
    .addCommand(SnippetCommand)
    .addCommand(EjectCommand)
    .addCommand(ComponentCommand)
    .addCommand(ThemeCommand)
    .addCommand(DocsCommand)
    .addCommand(AiCommand)

  await program.parseAsync().catch((error: unknown) => {
    if (error instanceof ConfigError) {
      p.log.error(error.message)
      process.exit(1)
    }
    throw error
  })
}
