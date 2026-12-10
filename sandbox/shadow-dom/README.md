# Sandbox: Shadow DOM

Vite + React + TypeScript app that renders IodisUI components inside a shadow
root, to check that Emotion styles and portals work there.

## Run

From the repository root, build the packages once, then start the sandbox:

```bash
pnpm install
pnpm build
pnpm --filter shadow-dom dev
```

Vite prints the local address (by default http://localhost:5173).
