import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { version } from "./lib/version.js"

// The `tools` capability is declared by the SDK when the first tool is
// registered. The server has no prompts or resources, so it declares none.
export const server = new McpServer({
  name: "iodis-ui",
  version,
})
