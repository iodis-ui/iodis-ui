import { log } from "../lib/data.js"
import { componentNameSchema, errorResult, messageOf } from "../lib/result.js"
import type { Tool } from "../lib/types.js"

export const getComponentExampleTool: Tool<{ componentList: string[] }> = {
  name: "get_component_example",
  description:
    "Retrieve comprehensive example code and usage patterns for a specific IodisUI component. This tool provides practical implementation examples including basic usage, advanced configurations, and common use cases with complete code snippets.",
  async ctx(data) {
    try {
      return { componentList: await data.allComponentNames() }
    } catch (error) {
      log(`get_component_example: no component list (${messageOf(error)})`)
      return { componentList: [] }
    }
  },
  exec(server, { ctx, name, description, data }) {
    server.tool(
      name,
      description,
      {
        component: componentNameSchema(
          ctx.componentList,
          "The name of the IodisUI component to get example code for",
        ),
      },
      async ({ component }) => {
        try {
          const json = await data.componentExample(component)

          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(json),
              },
            ],
          }
        } catch (error) {
          return errorResult(
            `Failed to get examples for component ${component}`,
            error,
          )
        }
      },
    )
  },
}
