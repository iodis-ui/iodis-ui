# Sandbox: Next.js App Router

Next.js app (App Router, React Server Components) that uses `@iodis-ui/react`
with `next-themes` for color mode.

## Run

From the repository root, build the packages once, then start the sandbox:

```bash
pnpm install
pnpm build
pnpm --filter next-app dev
```

Next.js serves the app on http://localhost:3000. Other checks:
`pnpm --filter next-app build` and `pnpm --filter next-app type-check`.
