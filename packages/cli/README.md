# @iodis-ui/cli

The official CLI for IodisUI projects: generate theme and recipe typings, add
snippets, eject theme artifacts into your repo, and browse component and
documentation data from the terminal.

After installation, the binary is **`iodis`** (also available via
`npx @iodis-ui/cli`).

## Commands

| Command     | Description                                                        |
| ----------- | ------------------------------------------------------------------ |
| `typegen`   | Generate theme and recipe TypeScript types from your theme file    |
| `snippet`   | Add curated composition snippets to your project                   |
| `ai`        | Add the IodisUI skills and MCP server of this version to a project |
| `eject`     | Write default theme tokens and recipes into your project           |
| `component` | List components, show props, or show examples (reads the docs API) |
| `theme`     | Print theme categories or full theme JSON (reads the docs API)     |
| `docs`      | Search the documentation (reads the docs API)                      |

Run `iodis --help` or `iodis <command> --help` for options.

---

### Type generation (`typegen`)

Generate TypeScript types for your custom theme (conditions, recipes, prop
types, tokens, system types):

```sh
npx @iodis-ui/cli typegen <path/to/your/theme.ts>
```

You can also pass a resolvable package that exports your theme.

```sh
npx @iodis-ui/cli typegen @your-org/io-theme
```

**Options**

| Option              | Description                                               |
| ------------------- | --------------------------------------------------------- |
| `--strict`          | Stricter types for recipe variants and sizes              |
| `--outdir <dir>`    | Where to write generated files (see `--help` for default) |
| `--tsconfig <path>` | Tsconfig used to resolve path aliases                     |
| `--watch [path]`    | Rebuild when dependencies change                          |
| `--clean`           | Remove the output directory before generating             |

> If you delete `node_modules`, regenerate typings by running `typegen` again.

**package.json** (optional):

```json
{
  "scripts": {
    "gen:theme-types": "iodis typegen ./src/theme.ts"
  }
}
```

---

### AI setup (`ai`)

```bash
npx @iodis-ui/cli@<version> ai add
```

Writes the IodisUI skills to `.claude/skills/iodis-ui-builder` and
`.claude/skills/iodis-ui-refactor` (built into the CLI, the same version) and
adds the MCP server `@iodis-ui/react-mcp@<version>` to `.mcp.json`, keeping the
other servers. Running it again with a new version updates both; skills edited
by hand and an `iodis-ui` server with another command are replaced only with
`--force`. Options: `--dry-run`, `--no-skills`, `--no-mcp`, `--cwd <dir>`,
`--platform windows|posix` (how `.mcp.json` starts `npx`: `cmd /c npx` on
Windows; default: this machine).

### Snippets (`snippet`)

Add community-driven composition snippets to your project:

```sh
npx @iodis-ui/cli snippet add
npx @iodis-ui/cli snippet add provider toaster
npx @iodis-ui/cli snippet list
```

The snippets are built into the CLI (`data/snippets`, the registry of the docs
site at build time), so `snippet add` and `snippet list` work offline and need
no configuration. With no names, `snippet add` adds the recommended set:
`provider` (with `color-mode`), `toaster` and `tooltip`, and installs the
packages they need.

`REGISTRY_URL` is optional: set it to read newer snippets from a docs site. When
that site does not respond (or has no such snippet), the command prints one
warning and uses the built-in snippets.

---

### Eject (`eject`)

Export default theme-related files (e.g. global CSS, tokens, recipes) into your
project so you can own them:

```sh
npx @iodis-ui/cli eject
npx @iodis-ui/cli eject --outdir theme
```

---

### Component (`component`)

Uses the IodisUI docs site API (see **Environment**).

```sh
npx @iodis-ui/cli component list
npx @iodis-ui/cli component list --charts
npx @iodis-ui/cli component props button
npx @iodis-ui/cli component example dialog
```

---

### Theme (`theme`)

```sh
npx @iodis-ui/cli theme
npx @iodis-ui/cli theme --json
npx @iodis-ui/cli theme --filter tokens
```

Default output is a summary table; `--json` prints the full payload; `--filter`
prints one category.

---

### Docs search (`docs`)

```sh
npx @iodis-ui/cli docs button
npx @iodis-ui/cli docs theming
```

---

## Environment

The CLI loads `.env` from the current working directory when present.

| Variable         | Purpose                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------- |
| `IODIS_DOCS_URL` | Base URL of the docs site for `/api/types`, `/api/theme`, `/api/search` and examples.   |
| `REGISTRY_URL`   | Optional. Snippet registry with newer snippets (`/compositions/*.json` of a docs site). |
| `HTTPS_PROXY`    | Proxy for outbound HTTP(S) requests.                                                    |

`typegen`, `eject` and `snippet` work offline. `snippet` uses the built-in
snippets unless `REGISTRY_URL` is set (an invalid value is ignored with a
warning). `component`, `theme` and `docs` need `IODIS_DOCS_URL`; there is no
default address, and without it the command stops with an error that says how to
set it.

To use a local docs site, run `pnpm www build` and `pnpm www start` in the
IodisUI repository and set both variables to `http://localhost:3000`, for
example in `.env`:

```sh
IODIS_DOCS_URL=http://localhost:3000
REGISTRY_URL=http://localhost:3000
```
