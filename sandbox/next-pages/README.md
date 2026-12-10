# Sandbox: Next.js Pages Router

Next.js app (Pages Router) that uses `@iodis-ui/react` with `next-themes` for
color mode.

## Run

From the repository root, build the packages once, then start the sandbox:

```bash
pnpm install
pnpm build
pnpm --filter next-pages dev
```

Next.js serves the app on http://localhost:3000. Other checks:
`pnpm --filter next-pages build` and `pnpm --filter next-pages type-check`.
