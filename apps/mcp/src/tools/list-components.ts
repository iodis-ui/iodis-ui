import { errorResult } from "../lib/result.js"
import type { Tool } from "../lib/types.js"

export const listComponentsTool: Tool = {
  name: "list_components",
  description:
    "List all available components in IodisUI. This tool retrieves the names of all available IodisUI components.",
  exec(server, { name, description, data }) {
    server.tool(name, description, {}, async () => {
      try {
        const componentList = await data.allComponentNames()
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(componentList, null, 2),
            },
          ],
        }
      } catch (error) {
        return errorResult("Failed to list the components", error)
      }
    })
  },
}
