<p align="center">
  <img src="media/logo.svg" alt="IodisUI" width="240" />
</p>

# IodisUI

IodisUI is a React component system for building accessible, high-quality web
applications and design systems. It works with Next.js (including React Server
Components), Vite, Remix and React Router.

The packages are not published to npm yet. Everything runs from this repository.

## Packages

| Package                  | Folder                  | Contents                                    |
| ------------------------ | ----------------------- | ------------------------------------------- |
| `@iodis-ui/react`        | `packages/react`        | Components, styled system and default theme |
| `@iodis-ui/charts`       | `packages/charts`       | Chart components (built on Recharts)        |
| `@iodis-ui/cli`          | `packages/cli`          | `iodis` CLI: typegen, snippets, eject       |
| `@iodis-ui/panda-preset` | `packages/panda-preset` | Panda CSS preset generated from the theme   |
| `@iodis-ui/react-mcp`    | `apps/mcp`              | MCP server for AI assistants                |
| docs site                | `apps/www`              | Documentation, llms.txt and the API for MCP |

## Getting started

Requirements: Node 22 or newer and pnpm (the version is set in `packageManager`
in `package.json`).

```sh
pnpm install
pnpm build
pnpm test --run
```

Wrap your application in `IodisProvider` and import components from
`@iodis-ui/react`:

```tsx
import { Button, IodisProvider, defaultSystem } from "@iodis-ui/react"

export const App = () => (
  <IodisProvider value={defaultSystem}>
    <Button>Click me</Button>
  </IodisProvider>
)
```

## Documentation

Build and start the docs site locally (http://localhost:3000):

```sh
pnpm www build
pnpm www start
```

`docs/BRANDING.md` explains how to run the AI layer (MCP server, llms.txt,
skills) locally and what to change once the project has its own domain.

## Common commands

| Command          | What it does                                |
| ---------------- | ------------------------------------------- |
| `pnpm build`     | Build all packages                          |
| `pnpm test`      | Run the tests (Vitest)                      |
| `pnpm typecheck` | Type-check the workspace and the MCP server |
| `pnpm lint`      | ESLint                                      |
| `pnpm storybook` | Storybook on port 6006                      |

## License

MIT. See [LICENSE](LICENSE).
