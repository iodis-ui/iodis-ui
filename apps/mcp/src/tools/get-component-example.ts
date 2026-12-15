import { type DataSource, log } from "../lib/data.js"
import { PROPS_NOTE, propsSummary } from "../lib/props-summary.js"
import { componentNameSchema, errorResult, messageOf } from "../lib/result.js"
import type { Tool } from "../lib/types.js"

export const getComponentExampleTool: Tool<{ componentList: string[] }> = {
  name: "get_component_example",
  description:
    "Retrieve comprehensive example code and usage patterns for a specific IodisUI component. This tool provides practical implementation examples including basic usage, advanced configurations, and common use cases with complete code snippets. The answer also lists the props of every part of the component (with the values of variant, size and the like), so one call shows what the component accepts.",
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
          const json = await examplesWithProps(data, component)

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

/**
 * The examples, and a short list of the props of the component (charts have
 * no props data: their props are those of Recharts and useChart).
 */
export async function examplesWithProps(
  data: DataSource,
  component: string,
): Promise<unknown> {
  const [json, props] = await Promise.all([
    data.componentExample(component),
    data.componentProps(component).catch(() => undefined),
  ])
  const summary = propsSummary(props)
  if (Object.keys(summary).length === 0 || !json || typeof json !== "object") {
    return json
  }
  return { ...json, props: summary, propsNote: PROPS_NOTE }
}
