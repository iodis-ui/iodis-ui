# Sandbox: Panda CSS preset

Vite + React + TypeScript app that uses `@iodis-ui/panda-preset` with Panda CSS
instead of the runtime styled system.

## Run

From the repository root, build the packages once, then start the sandbox:

```bash
pnpm install
pnpm build
pnpm --filter panda-preset dev
```

Vite prints the local address (by default http://localhost:5173). See
`packages/panda-preset/README.md` for the preset options.
