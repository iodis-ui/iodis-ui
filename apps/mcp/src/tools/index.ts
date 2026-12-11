import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { DataSource } from "../lib/data.js"
import type { Tool } from "../lib/types.js"
import { customizeThemeTool } from "./customize-theme.js"
import { getComponentExampleTool } from "./get-component-example.js"
import { getComponentPropsTool } from "./get-component-props.js"
import { getSnippetTool } from "./get-snippet.js"
import { getThemeTool } from "./get-theme.js"
import { installationTool } from "./installation.js"
import { listComponentsTool } from "./list-components.js"
import { searchDocsTool } from "./search-docs.js"

const tools: Tool[] = [
  getComponentExampleTool,
  getComponentPropsTool,
  getThemeTool,
  listComponentsTool,
  customizeThemeTool,
  installationTool,
  searchDocsTool,
  getSnippetTool,
]

export const toolNames = tools.map((tool) => tool.name)

// Tools already registered, per server (the HTTP server initializes the same
// server for every connection)
const registered = new WeakMap<McpServer, Set<string>>()

export const initializeTools = async (server: McpServer, data: DataSource) => {
  let names = registered.get(server)
  if (!names) registered.set(server, (names = new Set()))
  const done = names

  await Promise.all(
    tools.map(async (tool) => {
      if (done.has(tool.name)) return
      const toolCtx = await tool.ctx?.(data)
      if (done.has(tool.name)) return
      done.add(tool.name)
      tool.exec(server, {
        name: tool.name,
        description: tool.description,
        ctx: toolCtx,
        data,
      })
    }),
  )
}
