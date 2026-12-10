# Sandbox: Remix

Remix (Vite) app in TypeScript that uses `@iodis-ui/react`.

## Run

From the repository root, build the packages once, then start the sandbox:

```bash
pnpm install
pnpm build
pnpm --filter remix-ts dev
```

Remix prints the local address (by default http://localhost:5173). Production
build: `pnpm --filter remix-ts build`, then `pnpm --filter remix-ts start`.
