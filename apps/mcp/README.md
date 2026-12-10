# IodisUI MCP Server

An MCP server that gives AI assistants access to IodisUI components, props,
examples, theme tokens and documentation search.

The server has no built-in component data. Every tool reads from the HTTP API of
an IodisUI docs site (`/api/types`, `/r/examples`, `/api/theme`, `/api/search`),
so a docs site must be running and its address set in `IODIS_DOCS_URL`.

## Available Tools

- `list_components` - List all IodisUI components
- `get_component_props` - Get component properties and configuration
- `get_component_example` - Retrieve usage examples and code patterns
- `get_theme` - Get theme tokens, semantic tokens, text styles and layer styles
- `customize_theme` - Show how to customize the theme
- `installation` - Installation steps for supported frameworks
- `search_docs` - Search the documentation

## Environment Variables

| Variable         | Required | Purpose                                                          |
| ---------------- | -------- | ---------------------------------------------------------------- |
| `IODIS_DOCS_URL` | yes      | Base URL of the IodisUI docs site, e.g. `http://localhost:3000`. |
| `PORT`           | no       | Port of the HTTP server (`src/http.ts`), default `3000`.         |

There is no default for `IODIS_DOCS_URL`. If it is missing or invalid, the
server stops at startup with an error that says how to fix it.

## Running locally

1. Start the docs site from the repository root (serves
   `http://localhost:3000`):

   ```bash
   pnpm www build
   pnpm www start
   ```

2. Build the server:

   ```bash
   pnpm --filter @iodis-ui/react-mcp build
   ```

3. Register it with your assistant, using the absolute path to
   `apps/mcp/dist/stdio.js`.

   Claude Code:

   ```bash
   claude mcp add iodis-ui --env IODIS_DOCS_URL=http://localhost:3000 -- node <path>/apps/mcp/dist/stdio.js
   ```

   Claude Desktop, Cursor and other JSON configurations:

   ```json
   {
     "mcpServers": {
       "iodis-ui": {
         "command": "node",
         "args": ["<path>/apps/mcp/dist/stdio.js"],
         "env": {
           "IODIS_DOCS_URL": "http://localhost:3000"
         }
       }
     }
   }
   ```

The HTTP transport (`pnpm --filter @iodis-ui/react-mcp serve`) also listens on
port `3000` by default. When the docs site runs on the same machine, set `PORT`
to another value.

## Development

```bash
pnpm install
pnpm build
pnpm dev
```

## License

MIT
