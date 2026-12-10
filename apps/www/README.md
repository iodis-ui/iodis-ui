# IodisUI docs site

Next.js app with the IodisUI documentation. It also serves `llms.txt` and the
HTTP API that the MCP server (`apps/mcp`) reads.

## Run locally

From the repository root:

```bash
pnpm install
pnpm www build
pnpm www start
```

The site runs on http://localhost:3000. `pnpm www build` first runs the
generators (`prebuild`) and builds `@iodis-ui/react`.

`pnpm www dev` does not work yet: every page returns 500
(`accordionAnatomy.extendWith is not a function`), because in development the
site uses `@iodis-ui/react` from `src` and `src/anatomy.ts` extends the Ark UI
anatomy inside React Server Components. `next dev` also does not run velite; run
`npx velite build` in `apps/www` first.

## Generated files

Do not edit these by hand; run the generator instead.

| Folder                | Command                         |
| --------------------- | ------------------------------- |
| `public/compositions` | `pnpm www generate:composition` |
| `public/r/examples`   | `pnpm www generate:examples`    |
| `public/r/types`      | `pnpm www generate:types`       |
| `public/r/theme`      | `pnpm www generate:theme`       |

`next build` does not type-check (`typescript.ignoreBuildErrors`). Check the
types with `npx tsc --noEmit -p apps/www` from the repository root.
