import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { DataSource } from "./data.js"

export interface Tool<T = unknown> {
  name: string
  description: string
  /**
   * Prepares data for the tool schema (e.g. the enum of component names) at
   * startup. It must not throw: the server always starts.
   */
  ctx?(data: DataSource): Promise<T> | T
  exec(
    server: McpServer,
    opts: { ctx: T; name: string; description: string; data: DataSource },
  ): Promise<void> | void
}
