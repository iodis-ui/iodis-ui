import { log } from "../lib/data.js"
import { componentNameSchema, errorResult, messageOf } from "../lib/result.js"
import { type Tool } from "../lib/types.js"

export const getComponentPropsTool: Tool<{ componentList: string[] }> = {
  name: "get_component_props",
  description:
    "Get detailed properties of a specific IodisUI component. This tool retrieves the properties, attributes, design related props for a component, like size, variant, etc. and configuration options available for a given IodisUI component. Call it before you use a component for the first time: the props, parts (Field.HelperText) and variants differ from other UI libraries.",
  async ctx(data) {
    try {
      return { componentList: await data.regularComponentNames() }
    } catch (error) {
      log(`get_component_props: no component list (${messageOf(error)})`)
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
          "The name of the IodisUI component to get properties for",
        ),
      },
      async ({ component }) => {
        try {
          const json = await data.componentProps(component)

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
            `Failed to get component props for ${component}`,
            error,
          )
        }
      },
    )
  },
}
