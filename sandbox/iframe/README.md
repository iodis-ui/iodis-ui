# Sandbox: iframe

Vite + React + TypeScript app that renders IodisUI components inside an
`iframe`, to check that styles and portals reach the frame's document.

## Run

From the repository root, build the packages once, then start the sandbox:

```bash
pnpm install
pnpm build
pnpm --filter sandbox-iframe dev
```

Vite prints the local address (by default http://localhost:5173).
