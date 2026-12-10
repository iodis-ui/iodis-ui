# IodisUI: brand and local AI layer

IodisUI has no public domain and no published npm packages yet. This file says
how to run the AI layer (docs site, llms.txt, MCP server, skills) on your own
machine, and lists every place to change once the project has a domain.

## Names

| What          | Value                                      |
| ------------- | ------------------------------------------ |
| Name          | IodisUI                                    |
| npm scope     | `@iodis-ui/*`                              |
| Provider      | `IodisProvider`                            |
| Style factory | `iodis` (`iodis.div`, `iodis(Component)`)  |
| CSS variables | `--io-*`                                   |
| CSS classes   | `io-*` (`io-button`, `.io-theme`)          |
| CLI binary    | `iodis`                                    |
| Logo          | `media/` (temporary wordmark and logomark) |

## Run the AI layer locally

All commands run from the repository root.

1. Install and build the packages:

   ```bash
   pnpm install
   pnpm build
   ```

2. Generate the data the docs site serves (component props, examples, theme):

   ```bash
   pnpm www generate:types
   pnpm www generate:examples
   pnpm www generate:theme
   ```

3. Build and start the docs site on port 3000:

   ```bash
   pnpm www build
   pnpm www start
   ```

   Check that `http://localhost:3000/llms.txt` and
   `http://localhost:3000/api/types` answer.

   Do not use `pnpm www dev` for now: every page returns 500
   (`accordionAnatomy.extendWith is not a function`), and `next dev` does not
   run velite. Both problems come from the code base IodisUI started from.

4. Build the MCP server:

   ```bash
   pnpm --filter @iodis-ui/react-mcp build
   ```

5. Register the server with your assistant. Replace `<path>` with the absolute
   path of the repository.

   Claude Code:

   ```bash
   claude mcp add iodis-ui --env IODIS_DOCS_URL=http://localhost:3000 -- node <path>/apps/mcp/dist/stdio.js
   ```

   Cursor (`.cursor/mcp.json`), Claude Desktop and other JSON configurations:

   ```json
   {
     "mcpServers": {
       "iodis-ui": {
         "command": "node",
         "args": ["<path>/apps/mcp/dist/stdio.js"],
         "env": { "IODIS_DOCS_URL": "http://localhost:3000" }
       }
     }
   }
   ```

   VS Code (`.vscode/mcp.json`):

   ```json
   {
     "servers": {
       "iodis-ui": {
         "command": "node",
         "args": ["<path>/apps/mcp/dist/stdio.js"],
         "env": { "IODIS_DOCS_URL": "http://localhost:3000" }
       }
     }
   }
   ```

   The docs site must keep running: the server reads all its data from it. If
   `IODIS_DOCS_URL` is missing, the server stops at startup with an error that
   says how to fix it.

6. Copy the skills into your project:

   ```bash
   mkdir -p .claude/skills
   cp -r <path>/skills/iodis-ui-builder <path>/skills/iodis-ui-refactor .claude/skills/
   ```

7. Smoke test. In a project with the MCP server and the skills, ask:

   > Build a login form with IodisUI: email, password and a submit button.

   Expected: the assistant calls `list_components` or `get_component_example`,
   imports only from `@iodis-ui/react` and wraps the app in `IodisProvider`.

The MCP server has 7 tools: `list_components`, `get_component_props`,
`get_component_example`, `get_theme`, `customize_theme`, `installation` and
`search_docs`.

## When the project has a domain

| Place                                                             | What to change                                                                                                                                         |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_URL` (environment of the docs site)                  | Set it to the domain. `apps/www/lib/constants.ts` builds `BASE_URL` from it                                                                            |
| `BASE_URL` users                                                  | No change: `sitemap.ts`, `robots.ts`, `metadataBase` in `app/layout.tsx`, `app/api/search/route.ts`, the llms routes and `lib/stackblitz.ts` follow it |
| `IODIS_DOCS_URL` (MCP server, CLI)                                | Point it to the domain in the assistant configurations and `.env` files                                                                                |
| `REGISTRY_URL` (CLI `snippet`)                                    | Point it to the domain                                                                                                                                 |
| `apps/mcp/src/lib/config.ts`, `packages/cli/src/utils/config.ts`  | The help text in the startup errors uses `http://localhost:3000`                                                                                       |
| `apps/www/content/docs/get-started/ai/llms.mdx`, `mcp-server.mdx` | Local instructions and `http://localhost:3000` examples                                                                                                |
| `apps/www/content/docs/get-started/ai/skills.mdx`                 | Local copy of the skills; can become a URL                                                                                                             |
| `apps/www/content/docs/get-started/cli.mdx`                       | `REGISTRY_URL` example                                                                                                                                 |
| `apps/mcp/README.md`, `packages/cli/README.md`                    | Local instructions and `http://localhost:3000` examples                                                                                                |
| `README.md`, `apps/www/README.md`, `CLAUDE.md`, this file         | Local instructions                                                                                                                                     |
| `.storybook/storybook-theme.ts`                                   | Add `brandUrl`                                                                                                                                         |

Once the packages are on npm:

- `apps/www/lib/stackblitz.ts`: the "Open in StackBlitz" button installs
  `@iodis-ui/react` and `@iodis-ui/cli` from npm. Until they are published, the
  button opens a project that cannot install.
- `apps/www/content/docs/get-started/ai/mcp-server.mdx` and
  `apps/mcp/README.md`: `node <path>/apps/mcp/dist/stdio.js` can become
  `npx -y @iodis-ui/react-mcp`.

## Replacing the logo

The logo is temporary. Replace these files together:

- `apps/www/components/logo.tsx` (keep `"use client"`)
- `apps/www/app/favicon.ico`, `apps/www/public/og-image.png`,
  `apps/www/public/open-graph-bg.png`
- `media/*`
- `.storybook/storybook-logo.svg` (restart Storybook afterwards)
- `sandbox/*/public/static/logo.svg`, `sandbox/react-router/public/favicon.ico`
  and `sandbox/remix-ts/public/favicon.ico`
