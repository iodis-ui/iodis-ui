# IodisUI MCP Server

An MCP server that gives AI assistants access to IodisUI components, props,
examples, snippets, theme tokens and documentation search.

The server works offline and needs no configuration. The docs data (component
props, examples, snippets, theme, search index) is built into the package
(`data/`) when the server is built. A running docs site is optional: set
`IODIS_DOCS_URL` to read newer data from it.

## Available Tools

- `list_components` - List all IodisUI components
- `get_component_props` - Get component properties and configuration (types and
  descriptions)
- `get_component_example` - Retrieve usage examples and code patterns, with the
  props of every part (names, and the values of props such as `variant` and
  `size`) so that one call shows what a component accepts
- `get_theme` - Get theme tokens, semantic tokens, text styles and layer styles
- `customize_theme` - Show how to customize the theme
- `installation` - Installation steps for supported frameworks
- `search_docs` - Search the documentation
- `get_snippet` - A snippet (`provider`, `color-mode`, `toaster`, `tooltip`,
  ...). The answer starts with the CLI command (`cli`,
  `npx @iodis-ui/cli snippet add <name>`, which works offline and writes the
  files exactly) and `instructions`: only without a shell, write every file of
  `files` without any change (each file has its line count in `lines`). Then the
  npm packages to install and how to use the snippet. The Provider, the color
  mode and the Toaster are never written by hand; `toaster` only when the app
  shows toasts

## Where the data comes from

| Tool                    | Built-in data (`data/`)            | With `IODIS_DOCS_URL`          |
| ----------------------- | ---------------------------------- | ------------------------------ |
| `list_components`       | `types/index.json`                 | `/api/types`                   |
| `get_component_props`   | `types/<component>.json`           | `/api/types/<component>`       |
| `get_component_example` | `examples/<component>.json`        | `/r/examples/<component>.json` |
| `get_theme`             | `theme/index.json`                 | `/api/theme`                   |
| `customize_theme`       | `theme/tokens.json` + text in code | `/api/theme/tokens`            |
| `search_docs`           | `search.json` (Fuse.js index)      | `/api/search?query=`           |
| `installation`          | text in code                       | (none)                         |
| `get_snippet`           | `snippets/<name>.json` + `index`   | `/compositions/<name>.json`    |

Every component of the index has props and examples (charts: examples only).
Names whose data lives under another name, such as `radio` (props of
`radio-group`) or `toast` (examples of the "Toast" page, `toaster-*`), get a
copy of that data from the generators of the docs site; the links are listed in
`apps/www/utils/component-data-links.ts`. Search results from the built-in index
give the page path (`/docs/components/button`); with `IODIS_DOCS_URL` set they
also give the full URL.

## Environment Variables

| Variable         | Required | Purpose                                                                         |
| ---------------- | -------- | ------------------------------------------------------------------------------- |
| `IODIS_DOCS_URL` | no       | Base URL of an IodisUI docs site with newer data, e.g. `http://localhost:3000`. |
| `PORT`           | no       | Port of the HTTP server (`src/http.ts`), default `3000`.                        |

The server never stops at startup because of the configuration or the network:

- Without `IODIS_DOCS_URL` it uses the built-in data.
- With `IODIS_DOCS_URL` it asks the docs site first. When the site does not
  respond, it prints one line on stderr (no stack trace), for example
  `The docs site at http://localhost:3000 (IODIS_DOCS_URL) does not respond: fetch failed (ECONNREFUSED). Using the built-in data.`,
  and asks the site again after a minute. When the site has no answer for an
  item (HTTP 404), the item comes from the built-in data.
- An invalid `IODIS_DOCS_URL` is ignored with a warning.
- When a tool has no data, it returns a clear error (`isError`).

At startup the server prints on stderr where its data comes from.

## Using the published server

The server is published to GitHub Packages as `@iodis-ui/react-mcp`, with the
same version as the other `@iodis-ui` packages. In a project (registry set up as
in `docs/GETTING-STARTED.md`), `npx @iodis-ui/cli@<version> ai add` adds it to
`.mcp.json`, or by hand:

```bash
claude mcp add --scope project iodis-ui -- npx -y @iodis-ui/react-mcp@<version>
```

On Windows: `... -- cmd /c npx -y @iodis-ui/react-mcp@<version>`. The server
reports the version of its package (`src/lib/version.ts`).

## Running locally

1. Build the server (this embeds the docs data, see below):

   ```bash
   pnpm mcp build
   ```

2. Register it with your assistant, using the absolute path to
   `apps/mcp/dist/stdio.js`.

   Claude Code:

   ```bash
   claude mcp add iodis-ui -- node <path>/apps/mcp/dist/stdio.js
   ```

   Claude Desktop, Cursor and other JSON configurations:

   ```json
   {
     "mcpServers": {
       "iodis-ui": {
         "command": "node",
         "args": ["<path>/apps/mcp/dist/stdio.js"]
       }
     }
   }
   ```

   To read from a docs site, add `--env IODIS_DOCS_URL=http://localhost:3000`
   (Claude Code) or `"env": { "IODIS_DOCS_URL": "http://localhost:3000" }`.

The HTTP transport (`pnpm mcp serve`) also listens on port `3000` by default.
When the docs site runs on the same machine, set `PORT` to another value.

## Updating the built-in data

`pnpm mcp build` runs `scripts/embed-data.ts` first (`prebuild`). It copies the
data that the docs site generates in this repository into `data/`:

| `data/`                           | Source in `apps/www`  | Generated by                                     |
| --------------------------------- | --------------------- | ------------------------------------------------ |
| `types/`                          | `public/r/types`      | `pnpm www generate:types`                        |
| `examples/`                       | `public/r/examples`   | `pnpm www generate:examples` (in `www build`)    |
| `theme/index.json`, `tokens.json` | `public/r/theme`      | `pnpm www generate:theme` (in `www build`)       |
| `search.json`                     | `.velite/docs.json`   | velite (in `pnpm www build`)                     |
| `snippets/`                       | `public/compositions` | `pnpm www generate:composition` (in `www build`) |

After a change to components, examples, theme or docs pages:

```bash
pnpm www generate:types   # when props changed
pnpm www build            # examples, theme and the docs index
pnpm mcp build            # embeds the data and builds the server
```

The step stops with a clear message when generated data is missing or invalid,
when it still mentions the name of the project IodisUI started from, when it
contains carriage returns (CRLF sources in the working tree), or when a snippet
imports from the repository path (`compositions/ui`) or names a file dependency
that is not in the registry. The previous `data/` is kept in that case. `data/`
is generated and not committed; it is part of the published package (`files`).

## Tests

```bash
pnpm test --run apps/mcp   # unit tests: data layer, tools, embed step, data coverage
pnpm mcp smoke             # built server + MCP client: offline, unreachable site
pnpm mcp smoke -- --site http://localhost:3000   # also: data from a running site
```

`data-coverage.test.ts` reads the generated data of the docs site
(`apps/www/public/r`) through the data layer and fails when a component of the
index has no props or no examples, when a props table of the docs finds no
props, when a setup snippet is missing or a snippet does not resolve, or when a
generated JSON file contains a carriage return.

`pnpm mcp smoke` starts `dist/stdio.js` without `IODIS_DOCS_URL` and with the
network blocked in the server process, then with an address where nothing
listens. Every case checks that `tools/list` has the 8 tools and that every tool
returns data (`get_snippet` for `provider`, with `color-mode`, and `toaster`).

## Development

```bash
pnpm install
pnpm mcp build
pnpm mcp dev     # tsup --watch (does not refresh data/)
```

## License

MIT
