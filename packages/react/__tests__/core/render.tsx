import { IodisProvider, defaultSystem } from "@iodis-ui/react"
import "@testing-library/jest-dom/vitest"
import { type RenderOptions, render as rtlRender } from "@testing-library/react"
import user from "@testing-library/user-event"

const Provider = (props: any) => (
  <IodisProvider {...props} value={defaultSystem} />
)

export interface IodisRenderOptions extends RenderOptions {
  provider?: boolean
}

export function render(
  ui: React.ReactElement,
  opts: IodisRenderOptions = {},
): ReturnType<typeof rtlRender> & { user: typeof user } {
  const { provider = true, ...options } = opts

  if (provider) {
    options.wrapper = Provider
  }

  const result = rtlRender(ui, options)

  return { user, ...result }
}
