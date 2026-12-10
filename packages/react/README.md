# @iodis-ui/react

IodisUI is a component system for building products with speed. Accessible React
components for building high-quality web apps and design systems. Works with
Next.js RSC.

- **Works out of the box.** A set of polished React components with sensible
  defaults.
- **Flexible & composable.** Components are built on top of headless UI
  primitives ([Ark UI](https://ark-ui.com)) for endless composability.
- **Accessible.** Components follow the WAI-ARIA guidelines and are tested
  against common accessibility issues.
- **Themeable.** Customize every part of the components with design tokens,
  recipes, and semantic tokens. Dark mode included.

## Documentation

The documentation is the docs site in `apps/www` of the IodisUI repository. Run
it locally with `pnpm www build` and `pnpm www start` (http://localhost:3000).

## Installation

Install the `@iodis-ui/react` package and its peer dependency:

```sh
# with npm
npm i @iodis-ui/react @emotion/react

# with yarn
yarn add @iodis-ui/react @emotion/react

# with pnpm
pnpm add @iodis-ui/react @emotion/react

# with bun
bun add @iodis-ui/react @emotion/react
```

## Getting started

1. Wrap your application with the `IodisProvider` component:

```tsx
import { IodisProvider, defaultSystem } from "@iodis-ui/react"

export const App = ({ children }) => (
  <IodisProvider value={defaultSystem}>{children}</IodisProvider>
)
```

2. Start using components:

```tsx
import { Button } from "@iodis-ui/react"

const Demo = () => <Button>I just consumed some ⚡️Iodis!</Button>
```

For framework-specific setup (Next.js, Vite, etc.), see the installation guide
on the docs site (`/docs/get-started/installation`).

## License

MIT. See the `LICENSE` file in the repository root.
