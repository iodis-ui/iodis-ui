#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { exitOnConfigError, getDocsUrl } from "./lib/config.js"
import { server } from "./server.js"
import { initializeTools } from "./tools/index.js"

async function main() {
  // Fail fast with a clear message before any tool fetches data
  getDocsUrl()

  await initializeTools(server)

  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch((error) => {
  exitOnConfigError(error)
  console.error("Fatal error in main():", error)
  process.exit(1)
})
