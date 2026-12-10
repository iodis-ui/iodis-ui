#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { createDataSource, log } from "./lib/data.js"
import { messageOf } from "./lib/result.js"
import { server } from "./server.js"
import { initializeTools } from "./tools/index.js"

async function main() {
  // Needs no configuration: built-in data by default, IODIS_DOCS_URL optional
  const data = createDataSource()

  await initializeTools(server, data)

  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch((error) => {
  // Only the stdio transport itself can fail here; report it without a stack
  log(`Could not start the server: ${messageOf(error)}`)
  process.exit(1)
})
