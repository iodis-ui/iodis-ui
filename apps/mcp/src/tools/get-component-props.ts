import { log } from "../lib/data.js"
import { componentNameSchema, errorResult, messageOf } from "../lib/result.js"
import { type Tool } from "../lib/types.js"

export const getComponentPropsTool: Tool<{ componentList: string[] }> = {
  name: "get_component_props",
  description:
    "Get detailed properties of a specific IodisUI component: the types and descriptions of the props of every part, like size, variant, etc. and configuration options. get_component_example already lists the prop names and values with the examples; call this tool when you need a prop, part or value that the examples do not show, or its type. Do not guess props from other UI libraries: the props, parts (Field.HelperText) and variants differ.",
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
