# IodisUI: notes for Claude

## Project overview

**IodisUI** is a React component system for building accessible, high-quality
web applications and design systems. It works with modern frameworks such as
Next.js (including React Server Components), Vite and Remix.

- **npm scope:** `@iodis-ui/*`, published to GitHub Packages
  (`https://npm.pkg.github.com`, organization `iodis-ui`, private)
- **License:** MIT (see `LICENSE`)
- **Package manager:** pnpm 12 (`packageManager` in the root `package.json`)
- **Node:** `>=22.x`
- **Package versions:** every published package (`react`, `charts`, `cli`,
  `react-mcp`) has the same version, set with `pnpm release:version`; see
  `CHANGELOG.md` and `docs/RELEASING.md`. `panda-preset` is private

Naming used everywhere in the code:

| What                  | Value                                          |
| --------------------- | ---------------------------------------------- |
| Provider              | `IodisProvider` (`IodisProviderProps`)         |
| Style factory         | `iodis` (`iodis.div`, `iodis(Component, ...)`) |
| Props type            | `HTMLIodisProps`                               |
| CSS variables         | `--io-*` (prefix `io`)                         |
| CSS classes           | `io-*` (for example `io-button`, `.io-theme`)  |
| CLI binary            | `iodis` (`npx @iodis-ui/cli ...`)              |
| Environment variables | `IODIS_DOCS_URL`, `REGISTRY_URL`               |

## Project structure

```
iodis-ui/
├── packages/          # Published packages
│   ├── react/         # @iodis-ui/react: components, styled system, theme
│   ├── charts/        # @iodis-ui/charts: chart components (recharts)
│   ├── cli/           # @iodis-ui/cli: typegen, snippets, eject
│   └── panda-preset/  # @iodis-ui/panda-preset: Panda CSS preset (generated)
├── apps/
│   ├── www/           # Docs site (Next.js), also serves llms.txt and the API used by MCP
│   ├── mcp/           # @iodis-ui/react-mcp: MCP server for AI assistants
│   └── compositions/  # Examples and snippets used by the docs and the registry
├── skills/            # Claude Code skills (iodis-ui-builder, iodis-ui-refactor)
├── sandbox/           # Test apps for frameworks and environments
├── scripts/           # Build and utility scripts
└── .storybook/        # Storybook configuration (stories in packages/react/__stories__)
```

Sandboxes: `next-app`, `next-app-streaming`, `next-pages`, `vite-ts`,
`vite-jsx`, `remix-ts`, `react-router`, `tanstack-router`, `storybook-ts`,
`shadow-dom`, `iframe`, `panda-preset`.

## Styled system

The styling engine is in `packages/react/src/styled-system/`:

- `system.ts`: creates the system (tokens, breakpoints, conditions, utilities,
  CSS output). The default `cssVarsPrefix` is `io`.
- `cva.ts` / `sva.ts`: recipes and slot recipes (variants, compound variants,
  default variants).
- `token-dictionary.ts`: token resolution, semantic tokens, color palettes.
- `breakpoints.ts`, `conditions.ts`, `utility.ts`, `calc.ts`: responsive values,
  conditions (pseudo selectors, data attributes, media queries), property
  mapping and `calc()` helpers.
- `generated/`: generated files (for example `conditions.gen.ts`); regenerate
  with `pnpm build:tokens`, do not edit by hand.

Theme: `packages/react/src/theme/` (tokens, semantic tokens, recipes in
`theme/recipes`, slot recipes, global CSS). `cssVarsRoot` is
`:where(html, .io-theme)`.

Style resolution, in short: style objects are normalized (array values become
responsive objects, `["red", "green"]` → `{ base: "red", sm: "green" }`), tokens
are resolved from the token dictionary, conditions are applied and the CSS is
emitted in layers.

### Recipes

```ts
const button = system.cva({
  base: {},
  variants: {},
  compoundVariants: [],
  defaultVariants: {},
})

const card = system.sva({
  slots: ["root", "header", "body", "footer"],
  base: {},
  variants: {},
})
```

## Commands

```bash
pnpm build              # Build all packages (postbuild regenerates token types)
pnpm build:fast         # Build without type checking
pnpm dev                # Watch mode for all packages
pnpm test               # Vitest (use `pnpm test --run` for a single run)
pnpm typecheck          # tsgo for the workspace + tsc for apps/mcp
pnpm lint               # ESLint
pnpm format:check       # Prettier check
pnpm format:write       # Prettier format
pnpm storybook          # Storybook on port 6006
pnpm build:tokens       # Generate TypeScript types from the tokens
pnpm react <script>     # Run a script in @iodis-ui/react
pnpm www <script>       # Run a script in the docs site
pnpm mcp <script>       # Run a script in the MCP server
pnpm release:version <x.y.z>  # Set the version of every published package
pnpm release:prepare    # Build, check and pack a release (docs/RELEASING.md)
pnpm release:publish    # Publish it (after the regression set of ai-eval)
pnpm release:verify     # Install a release in an empty project and check it
```

Docs site (`apps/www`):

```bash
pnpm www build                  # prebuild runs the generators below
pnpm www start                  # http://localhost:3000 (after build)
pnpm www dev                    # does not work yet, see docs/BRANDING.md
pnpm www generate:composition   # public/compositions (snippet registry)
pnpm www generate:examples      # public/r/examples
pnpm www generate:types         # public/r/types (builds @iodis-ui/react first)
pnpm www generate:theme         # public/r/theme
```

`apps/www/public/r`, `apps/www/public/compositions` and
`packages/panda-preset/src` are generated: regenerate them, do not edit them by
hand. `next build` skips type checking (`typescript.ignoreBuildErrors`), so
check the docs site with `npx tsc --noEmit -p apps/www`.

## AI layer

- **MCP server** (`apps/mcp`): works offline with no configuration.
  `pnpm mcp build` embeds the docs data (`public/r`, the velite index) in
  `apps/mcp/data` (generated, not committed), so run `pnpm www build` first.
  Point the assistant to `apps/mcp/dist/stdio.js`. `IODIS_DOCS_URL` is optional:
  newer data from a running docs site, with the built-in data as fallback.
  Tests: `pnpm test --run apps/mcp`, `pnpm mcp smoke`. See `docs/BRANDING.md`.
- **llms.txt**: generated by the docs site from `apps/www/content/docs` and
  `apps/compositions` (`/llms.txt`, `/llms-full.txt`, `/llms-components.txt`,
  ...).
- **Snippets** (`provider`, `color-mode`, `toaster`, ...): generated into
  `apps/www/public/compositions` from `apps/compositions/src/ui`, embedded in
  the MCP server (`get_snippet`) and in the CLI (`packages/cli/data`, generated,
  not committed), so `snippet add` works offline; `REGISTRY_URL` is optional.
- **Skills** (`skills/`): plain Markdown, copied into `.claude/skills/`.
  `skills/__tests__/skill-code.test.ts` type-checks every code block and checks
  tokens and component names; run it after editing a skill. Examples in the
  skills (charts) are generated from the MCP examples with
  `pnpm skills:generate` (also run by `pnpm www build`), never written by hand;
  `skills/__tests__/skill-examples.test.ts` fails when they drift.

IodisUI APIs are imported only from `@iodis-ui/react` (charts from
`@iodis-ui/charts`).

## Key technologies

React 19, TypeScript 5.9, Vite 8, Vitest 4, Storybook 10, Next.js (docs site),
Emotion (runtime styling), Ark UI and Zag.js (headless primitives), Panda CSS
preset.

## Testing

- Unit tests with Vitest (`packages/*/__tests__`)
- Accessibility tests with vitest-axe
- Component tests with @testing-library/react
- Integration tests in the sandbox apps
- Storybook for visual checks

## Design principles

1. Accessibility first (WAI-ARIA)
2. Type safety
3. Performance of style resolution
4. Developer experience
5. Composability
6. Responsive, mobile first
7. Themeable through design tokens
