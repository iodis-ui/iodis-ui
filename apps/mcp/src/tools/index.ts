import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { Tool } from "../lib/types.js"
import { customizeThemeTool } from "./customize-theme.js"
import { getComponentExampleTool } from "./get-component-example.js"
import { getComponentPropsTool } from "./get-component-props.js"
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
]

const registeredToolCache = new Map<string, Tool>()

export const initializeTools = async (server: McpServer) => {
  await Promise.all(
    tools.map(async (tool) => {
      const toolCtx = await tool.ctx?.()
      if (registeredToolCache.has(tool.name)) {
        return
      }
      registeredToolCache.set(tool.name, tool)
      tool.exec(server, {
        name: tool.name,
        description: tool.description,
        ctx: toolCtx,
      })
    }),
  )
}
