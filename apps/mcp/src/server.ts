import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"

// The `tools` capability is declared by the SDK when the first tool is
// registered. The server has no prompts or resources, so it declares none.
export const server = new McpServer({
  name: "iodis-ui",
  version: "1.0.0",
})
